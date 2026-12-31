# Building on Toolcraft

Toolcraft is a third-party, MIT-licensed starter from Pixel Point. It needs Node.js and a terminal, and installs npm packages, so follow the user's usual rules for installing dependencies. These notes were tested with version 0.0.28.

## Set up

```bash
npx @pixel-point/toolcraft@latest create <folder> --name <name> --yes --no-skills
```

`--no-skills` skips a separate install of extra agent skills; the app works without them.

1. Read the generated `AGENTS.md`, then the files in `docs/toolcraft/` that it points to. They are the contract for the app, except where the next section differs.
2. Run `npm run dev` and give the user the address, so they can play with the tool while you change it.

## Keep the brand locked

Toolcraft is made for open-ended creative tools, so its defaults give the user more freedom than a brand allows. In a brand tool:

- **Size:** set `canvas.sizing` to `{ mode: "fixed-output" }`, which removes the size and Infinity controls. Offer the brief's formats as a `segmented` or `select` control, and dispatch `canvas.setSize` when it changes.
- **Colour and type:** offer named brand options with `segmented`, `select` or `imagePicker`. The `color`, `gradient`, `palette` and `fontPicker` controls let the user leave the brand.
- **Background:** leave out Toolcraft's Background controls and draw the brand's background in the tool's own drawing code.
- **Shuffle and Export:** put both in one `panelActions` control and handle them in `actions.onPanelAction`. Shuffle sets a seed that is a control value, so undo works.
- **First view:** the controls panel floats over the canvas. Set the starting zoom and position so that it doesn't cover the result.
- **Social preview:** `index.html` ships with Toolcraft's own preview image and text. Replace them with the brand's.

## Export at exact sizes

`imageExportModule()` offers only 2K, 4K and 8K, so it can't make a 1200 × 630 PNG. When the brief names an exact size, leave the module out and export from your own action: draw into an `OffscreenCanvas` of that size with the same function as the preview, then call `convertToBlob()`. This is a deliberate exception to the "never encode files in product code" rule in `AGENTS.md`; say so in a comment beside it.

Use Toolcraft's modules for the rest: `videoExportModule()` with its "current" resolution for video, and `svgExportModule()` for artwork that is entirely vector.

## Test handle

Set `window.brandTool` from an effect in the canvas component. `set` and `shuffle` dispatch `controls.apply`, then wait two animation frames; `export` calls the same function as the Export button.

## Finish

1. Run `npm run verify`. It checks the code, builds, and tries the controls and the Export button in a browser. If `AGENTS.md` names a different final check, use that. If a check can't pass on this machine, tell the user which one and why.
2. The `dist` folder is the finished tool, for the root of any static host. To host it in a subfolder, build with `npm run build -- --base ./`. It needs a web address and doesn't open by double-click.
3. Tell the user where the source folder is and to keep it: later changes are made there, not in `dist`.
