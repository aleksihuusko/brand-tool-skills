---
name: review-brand-tool
description: Review a brand tool on two separate axes, Brand (is every result on brand?) and Job (does it work for the people using it?), from a contact sheet of real exports. Use when a brand tool has been built or changed, or when asked to check, test or critique one.
---

# Review a brand tool

Judge what the tool **makes**, not only its code. The two axes stay separate because a tool can pass one and fail the other: perfectly on brand and useless, or handy and off brand.

Report first. Fix only if the user or the calling skill asked for fixes.

## 1. Collect

Find the tool, its `BRAND.md` and `TOOL.md`, and the approved pieces they name. If `BRAND.md` is missing, take the rules from the brand's own files and say the review is weaker for it.

## 2. Make a contact sheet

A **contact sheet** shows many exports on one page, so that a weak result stands out.

With a terminal, and a tool that has the `window.brandTool` test handle, run this from a folder where Playwright is installed, which includes any Toolcraft app. Give a Toolcraft app's running address, not its `index.html`:

```bash
node <this skill's folder>/scripts/contact-sheet.mjs <tool.html or URL> --out <folder> --seeds 12
```

It exports every format with shuffled and extreme inputs, checks dimensions, repeatability, console errors and network requests, then writes `contact-sheet.html`, `contact-sheet.png` and `report.json`. It exits with 1 if a check fails.

Playwright is an npm package. If the project doesn't have it, install it in a temporary folder, following the user's usual rules for dependencies. The script uses the Chrome already on the machine when it can.

Without the handle or a terminal, make the same set by hand: twelve shuffles in each format, plus the longest, shortest and empty inputs.

Done when you have looked at the exports themselves. A clean report says nothing about how they look.

## 3. Review both axes

If you can run subagents, give each axis to its own, in parallel, with the contact sheet, the approved pieces and only the files its axis needs. Fresh eyes matter, because whoever built the tool has stopped seeing it. Otherwise review one axis fully, then the other.

**Brand**, against `BRAND.md` and the approved pieces:

- Put an export beside an approved piece. What gives the tool's version away?
- Is the signature there, and strong enough to recognise with the logo covered?
- Which shuffles would the brand's designer reject? Name them by seed.
- Can any combination of controls produce something off brand? Try to.
- Does every colour, font and size in the code trace back to `BRAND.md`?

**Job**, against `TOOL.md`:

- Go from opening the tool to a finished export as a first-time user. Where do you hesitate?
- Do the longest, shortest, empty and wrong inputs all end well?
- Are exports sharp, correctly sized and sensibly named?
- Is anything in the brief missing, or in the tool but not the brief?
- Does it work in more than one browser and by keyboard? If it is a single HTML file, does it also work from disk and offline?

## 4. Report

Use two headings, **Brand** and **Job**. Under each, list findings with the worst first:

- **Blocker**: an off-brand or broken result can leave the tool
- **Fix**: noticeably weaker than it should be
- **Polish**: worth doing if there is time

Each finding names its evidence (a seed, format, file or `BRAND.md` rule) and the change you suggest. End with the worst finding on each axis and what you couldn't check.

When a finding shows that a rule is missing or wrong, suggest the change to `BRAND.md` too, so the next tool starts from it.
