# Craft

Reference for drawing, export and testing in a brand tool.

## Export

- **Size:** draw at the output's real pixel size. The preview is a scaled view of the same drawing, and screen pixel density must not change the export.
- **Fonts:** await `document.fonts.load()` for every weight before drawing to canvas. In SVG exports, embed the font or convert text to outlines.
- **Images:** embed them as data URLs. A remote image without CORS headers blocks canvas export.
- **WebGL:** read the pixels in the same task as the draw, or set `preserveDrawingBuffer`. Check the drawing at export size, because line weights set in pixels change with scale.
- **Video:** check the codec with `VideoEncoder.isConfigSupported` or `MediaRecorder.isTypeSupported`. Many browsers record WebM rather than MP4, so tell the user which one they get.
- **File name:** build it from the content and format, such as `near-quantum-limited-1200x630.png`.

## Opening from disk

For a tool built as a single HTML file. On `file://`, `fetch` of local files and external module scripts fail, and so do decoder files loaded at run time. Put everything inline, and decompress models at build time. Escape `</script` inside inlined code.

## Text

- Fit in this order: wrap, then shrink to a stated minimum size, then warn. Never clip silently.
- Balance headline lines, and avoid a single word on the last one.
- Test accented letters and the symbols the brand uses, such as µ, Ω, ² and ±. A missing glyph falls back to another font without any error.

## Photos

- Apply the photo's orientation, scale down very large files, and keep the subject in frame with a movable focus point.
- If text sits on a photo, the treatment guarantees the contrast, whatever the photo is.

## The tool's own interface

Keep it quiet, so the result stands out. Use plain labels ("Close-up", not "Crop mode 2"), make every control work by keyboard, and keep it usable on a phone if the brief mentions one.

## Test handle

Expose this on `window`, so that a script or an agent can check the tool without clicking through it:

```js
window.brandTool = {
  formats: [{ id: "share", width: 1200, height: 630, type: "image/png" }],
  samples: { typical: {/* inputs */}, longest: {}, shortest: {}, empty: {} },
  ready: Promise.resolve(),        // resolves when fonts, images and models have loaded
  set(inputs) {},                  // same path as typing in the interface
  shuffle(seed) {},                // same path as the Shuffle button
  async export(formatId) {},       // same path as the Export button; returns a Blob
};
```

Take the samples from the brief's "longest or worst" column. Use real content, not lorem ipsum. The functions may be async.
