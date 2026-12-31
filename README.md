# brand-tool-skills

![A dark poster with the words “brand-tool-skills” and “Give every brand its own tools.” Below them, artwork for many invented brands rises in arcs: pottery, woven cloth, cyanotype plants, star trails, paper maps and striped fabric.](assets/poster.png)

Agent skills for building **brand tools**: small web apps that let a team make one kind of on-brand asset themselves, such as share images, patterns or badges.

They use the open `SKILL.md` format and don't depend on any service.

Tools are built on [Toolcraft](https://www.npmjs.com/package/@pixel-point/toolcraft), an open-source starter app, which needs Node.js and a terminal. Without those, the skill builds a single HTML file instead.

## The flow

```
brand-rules  →  shape-brand-tool  →  build-a-brand-tool  →  review-brand-tool
 BRAND.md          TOOL.md               the tool             contact sheet
```

Start with `build-a-brand-tool`. It calls the others when it needs them. Each one also works by itself.

| Skill | Use it to | Leaves behind |
|---|---|---|
| `brand-rules` | Turn guidelines, a website or a codebase into exact rules, each with a source | `BRAND.md`, reused by every tool for that brand |
| `shape-brand-tool` | Decide which tool is worth making, by interview and quick sketches | `TOOL.md`, a one-screen brief |
| `build-a-brand-tool` | Build the tool, starting from a piece the brand has already approved | The tool and its source |
| `review-brand-tool` | Judge real exports on two axes: Brand and Job | A contact sheet and a list of findings |

## Install

```bash
npx skills add aleksihuusko/brand-tool-skills
```

Pick all four skills when asked. Add `-g` to have them in every project. This needs Node.js and works with Claude Code, Codex, Cursor and other agents.

To install by hand:

| Agent | How |
|---|---|
| Claude Code | Copy the folders in `skills/` to `~/.claude/skills/`, or to a project's `.claude/skills/` |
| Codex | Copy them to `~/.agents/skills/`, or to a repository's `.agents/skills/` |
| ChatGPT | Skills > Add > Upload from your computer, once per skill. Depends on plan and workspace settings |
| Anything else | Paste `skills/build-a-brand-tool/SKILL.md` into the chat. It has a short version of the other three |

## Contact sheet

`skills/review-brand-tool/scripts/contact-sheet.mjs` exports dozens of results from a finished tool, checks them, and puts them on one page. It needs Node.js and Playwright, and works with tools that have the test handle described in `skills/build-a-brand-tool/CRAFT.md`.

## Licence

[MIT](LICENSE)
