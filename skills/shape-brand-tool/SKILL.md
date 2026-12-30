---
name: shape-brand-tool
description: Work out which brand tool is worth building and what it should do, through a short interview and quick sketches, ending in a TOOL.md brief. Use when the user wants a brand tool but the job is vague, asks what tools a brand could use, or wants to compare directions before building.
---

# Shape a brand tool

Settle what to build before building it. The result is `TOOL.md`, a brief of about one screen. Production code comes later.

## 1. Look before asking

Facts are yours to find and decisions are the user's to make. Read `BRAND.md` if there is one; otherwise call the `brand-rules` skill, or note the brand's colours, type, logo and signature yourself if it isn't installed. Then look for evidence of repeated work: posts, event graphics, covers, badges, anything made by hand more than twice.

## 2. Offer jobs

Skip this step if the user has already named one.

Propose two to four **jobs**. A job is one kind of output, made often, by someone who isn't a designer. For each, say who uses it, what they put in, what comes out, and why it beats a template. Prefer jobs that use the brand's signature. Recommend one.

If a template in the software they already use would do the job as well, say so.

Done when the user has picked one job.

## 3. Interview

Ask in **rounds**. Each round holds only questions that can be answered now, numbered, each with a recommended answer, so that "yes to all" is a full reply. Hold back any question that depends on another answer. Two rounds are usually enough.

Cover what is still open:

- **Who and where**: who uses it, how often, on what device
- **Inputs**: what they bring, and the longest, shortest and worst realistic version of it
- **Output**: formats, exact sizes, file types, and where each one is posted or printed
- **Freedom**: what they may change, and what stays fixed
- **Success**: a finished piece this should be able to sit next to

Done when every line of the brief can be filled without guessing.

## 4. Sketch directions

Do this when the look is still open. Skip it when approved work already shows it.

Make three **throwaway** sketches on one HTML page, with real content at the real output size. They should differ in structure, such as composition, crop or the role of the signature. The same layout in three colours is one sketch. The user picks one, or combines parts: "the crop from A with the type from C".

Done when a direction is chosen and written down.

## 5. Write the brief

Save `TOOL.md` in the tool's folder, and get the user's yes.

```md
# <Tool name>

**Job:** <output> from <inputs>, for <who>, exported as <type and sizes>.
**Matches:** <the approved piece it should sit next to>
**Direction:** <the look in two sentences>

## Inputs
| Input | Typical | Longest or worst | When empty |
|---|---|---|---|

## Outputs
| Format | Size | Type | Goes to |
|---|---|---|---|

## Controls
<each free control and its allowed values; everything else is locked>

## Out of scope
<what was considered and left out>
```

Then offer to build it with the `build-a-brand-tool` skill.
