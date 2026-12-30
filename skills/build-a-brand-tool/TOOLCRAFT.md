# Start from Toolcraft

Toolcraft is a third-party, MIT-licensed starter from Pixel Point. It brings a canvas, controls panel, export and checks. It needs Node.js and a terminal, and installs npm packages, so follow the user's usual rules for installing dependencies.

```bash
npx @pixel-point/toolcraft@latest create <folder> --name <name> --yes --no-skills
```

`--no-skills` skips a separate install of extra agent skills; the app works without them.

1. Read the generated `AGENTS.md` first. It is the contract for everything inside the app.
2. Run `npm run dev` and give the user the address, so they can play with the tool while you change it.
3. Run `npm run verify` when it is ready. If `AGENTS.md` names a different final check, use that. If a check can't pass on this machine, tell the user which one and why.
4. Run `npm run build`. The `dist` folder is the finished tool and goes on any static host. Unlike a single HTML file, it may not open by double-click.

At handover, tell the user where the source folder is and to keep it: later changes are made there, not in `dist`.

If the install fails, build a single HTML file instead.
