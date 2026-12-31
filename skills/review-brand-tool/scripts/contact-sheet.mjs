#!/usr/bin/env node
// Exports many results from a brand tool, checks them, and lays them out on one page.
// The tool must expose `window.brandTool` (see build-a-brand-tool/CRAFT.md).
// Needs Playwright in the current folder: playwright, playwright-core or @playwright/test.

import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { parseArgs } from "node:util";
import { pathToFileURL } from "node:url";

const USAGE = "Usage: contact-sheet.mjs <tool.html or URL> [--out contact-sheet] [--seeds 12]";

function stop(message) {
  console.error(message);
  process.exit(2);
}

let args;
try {
  args = parseArgs({
    allowPositionals: true,
    options: { out: { type: "string", default: "contact-sheet" }, seeds: { type: "string", default: "12" } },
  });
} catch (error) {
  stop(`${error.message}\n${USAGE}`);
}

const [target] = args.positionals;
const seeds = Number(args.values.seeds);
const out = path.resolve(args.values.out);
if (!target) stop(USAGE);
if (!Number.isInteger(seeds) || seeds < 1) stop("--seeds must be a whole number of 1 or more.");

const isWeb = /^https?:/.test(target);
if (!isWeb && !existsSync(target)) stop(`No such file: ${target}`);
const url = isWeb ? target : pathToFileURL(path.resolve(target)).href;

function loadChromium() {
  const require = createRequire(path.join(process.cwd(), "noop.js"));
  for (const name of ["playwright", "playwright-core", "@playwright/test"]) {
    try {
      return require(name).chromium;
    } catch (error) {
      if (error.code !== "MODULE_NOT_FOUND") throw error;
    }
  }
  return stop("Playwright isn't installed in this folder. Run `npm install playwright-core` in a temporary folder and start the script from there.");
}

async function launch(chromium) {
  try {
    return await chromium.launch({ channel: "chrome" });
  } catch {
    try {
      return await chromium.launch();
    } catch (error) {
      return stop(`No browser to run. Install Google Chrome, or run \`npx playwright install chromium\`.\n${error.message}`);
    }
  }
}

const failures = [];
const warnings = [];
const fail = (message) => failures.includes(message) || failures.push(message);
const warn = (message) => warnings.includes(message) || warnings.push(message);

const browser = await launch(loadChromium());
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.setDefaultTimeout(60_000);

page.on("pageerror", (error) => fail(`Page error: ${error.message}`));
page.on("console", (message) => {
  if (message.type() === "error") fail(`Console error: ${message.text()}`);
});
await page.route(/^https?:/, (route) => {
  const address = route.request().url();
  if (!isWeb) {
    fail(`Needs the network: ${address}`);
    return route.abort();
  }
  if (new URL(address).origin !== new URL(url).origin) warn(`Loads from another site: ${address}`);
  return route.continue();
});

async function finish(items) {
  await browser.close();
  await writeFile(path.join(out, "report.json"), `${JSON.stringify({ tool: target, seeds, failures, warnings, items }, null, 2)}\n`);
  for (const message of failures) console.log(`FAIL  ${message}`);
  for (const message of warnings) console.log(`WARN  ${message}`);
  console.log(`${items.length} exports, ${failures.length} failures, ${warnings.length} warnings: ${out}`);
  process.exit(failures.length > 0 ? 1 : 0);
}

await mkdir(path.join(out, "exports"), { recursive: true });
await page.goto(url);
// App bundles can add the handle a moment after the page has loaded.
await page.waitForFunction(() => window.brandTool, null, { timeout: 10_000 }).catch(() => {});

const tool = await page.evaluate(async () => {
  const handle = window.brandTool;
  if (!handle) return null;
  await handle.ready;
  return { formats: handle.formats, samples: Object.keys(handle.samples ?? {}) };
});

if (!tool?.formats?.length) {
  fail("The tool has no `window.brandTool` handle with formats.");
  await finish([]);
}
for (const name of ["typical", "longest", "shortest", "empty"]) {
  if (!tool.samples.includes(name)) warn(`No "${name}" sample.`);
}

/** Runs in the page: one export, with what can be measured about it. */
async function exportOne({ format, sample, seed }) {
  const handle = window.brandTool;
  if (handle.samples?.[sample]) await handle.set(handle.samples[sample]);
  await handle.shuffle(seed);
  const blob = await handle.export(format);
  if (!(blob instanceof Blob)) throw new Error("export() did not return a Blob");

  const data = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1] ?? "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
  const result = { type: blob.type.split(";")[0], data };
  if (!blob.type.startsWith("image/")) return result;

  const image = new Image();
  const address = URL.createObjectURL(blob);
  image.src = address;
  await image.decode();
  result.width = image.naturalWidth;
  result.height = image.naturalHeight;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(image, 0, 0, 64, 64);
  URL.revokeObjectURL(address);
  const pixels = new Uint32Array(context.getImageData(0, 0, 64, 64).data.buffer);
  result.blank = pixels.every((pixel) => pixel === pixels[0]);
  return result;
}

const extensions = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/svg+xml": "svg", "video/mp4": "mp4", "video/webm": "webm" };
const items = [];

async function run(format, sample, seed, keep = true) {
  const label = `${format.id}, ${sample}, seed ${seed}`;
  let result;
  try {
    result = await page.evaluate(exportOne, { format: format.id, sample, seed });
  } catch (error) {
    fail(`${label}: ${error.message.split("\n")[0]}`);
    return null;
  }

  const bytes = Buffer.from(result.data, "base64");
  const hash = createHash("sha256").update(bytes).digest("hex");
  if (!keep) return hash;

  if (bytes.length === 0) fail(`${label}: the file is empty`);
  if (format.type && result.type !== format.type) fail(`${label}: is ${result.type || "untyped"}, not ${format.type}`);
  if (result.width && (result.width !== format.width || result.height !== format.height)) {
    fail(`${label}: is ${result.width} × ${result.height}, not ${format.width} × ${format.height}`);
  }
  if (result.blank) fail(`${label}: is one flat colour`);

  const file = `exports/${`${format.id}-${sample}-${seed}`.replaceAll(/[^\w-]/g, "_")}.${extensions[result.type] ?? "bin"}`;
  await writeFile(path.join(out, file), bytes);
  items.push({ format: format.id, sample, seed, file, type: result.type, width: result.width, height: result.height, hash });
  return hash;
}

const usual = tool.samples.includes("typical") ? "typical" : "current";
for (const format of tool.formats) {
  const hashes = [];
  for (let seed = 1; seed <= seeds; seed++) hashes.push(await run(format, usual, seed));
  const drawn = hashes.filter(Boolean);
  if (drawn.length > 1 && new Set(drawn).size === 1) fail(`${format.id}: Shuffle never changes the result`);

  const again = drawn.length > 0 && hashes[0] ? await run(format, usual, 1, false) : null;
  if (again && again !== hashes[0]) warn(`${format.id}: seed 1 gave a different file the second time`);

  for (const sample of tool.samples.filter((name) => name !== "typical")) await run(format, sample, 1);
}

const escape = (text) => String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
const cell = ({ file, type, sample, seed }) => {
  const media = type.startsWith("video/") ? `<video src="${file}" muted autoplay loop></video>` : `<img src="${file}" alt="">`;
  return `<figure>${media}<figcaption>${escape(sample)} · seed ${seed}</figcaption></figure>`;
};
const sections = tool.formats.map((format) => {
  const cells = items.filter((item) => item.format === format.id).map(cell).join("");
  return `<h2>${escape(format.id)} <small>${format.width} × ${format.height}</small></h2><div class="grid">${cells}</div>`;
});

await writeFile(
  path.join(out, "contact-sheet.html"),
  `<!doctype html><html lang="en"><meta charset="utf-8"><title>Contact sheet</title><style>
body{margin:32px;background:#808080;color:#fff;font:14px/1.4 system-ui,sans-serif}
h2{margin:32px 0 12px;font-size:18px}small{font-weight:400}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:20px}
figure{margin:0}img,video{display:block;width:100%}figcaption{margin-top:6px}
</style>${sections.join("")}</html>`,
);

const sheet = await browser.newPage({ viewport: { width: 1800, height: 1000 } });
await sheet.goto(pathToFileURL(path.join(out, "contact-sheet.html")).href);
await sheet.screenshot({ path: path.join(out, "contact-sheet.png"), fullPage: true });

await finish(items);
