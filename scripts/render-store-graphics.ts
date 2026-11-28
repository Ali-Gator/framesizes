// Renders the store graphics the Chrome set lacks. Run once, commit the PNGs:
//   node scripts/render-store-graphics.ts [edge|opera]   (no argument renders both)
// Name one store to leave the other's approved PNGs untouched.
// Playwright's Chromium screenshots HTML snippets. For Microsoft Edge Add-ons (store/edge/): the
// 300 × 300 logo from icon.svg, and the 1400 × 560 large promotional tile in the small tile's style
// (yellow, the mark, Schibsted Grotesk). For Opera add-ons (store/opera/): each 1280 × 800
// screenshot scaled to 612 wide and centred on a 612 × 408 page in its own top-left colour, so
// nothing is cropped.
import fs from "node:fs";
import path from "node:path";
import { stdout } from "node:process";

import { chromium } from "@playwright/test";

const root = path.resolve(import.meta.dirname, "..");
const store = path.join(root, "apps/extension/store");
const out = path.join(store, "edge");
const opera = path.join(store, "opera");
// The 128 icon's stroke: the mark reads the same at any larger size.
const svg = fs
  .readFileSync(path.join(root, "apps/extension/icon.svg"), "utf8")
  .replaceAll("STROKE", "4.5");
const font = fs
  .readFileSync(
    path.join(
      root,
      "apps/extension/node_modules/@fontsource/schibsted-grotesk/files/schibsted-grotesk-latin-800-normal.woff2",
    ),
  )
  .toString("base64");
const HEADLINE = "Plan your gallery wall at true size";

const tile = `<!doctype html><style>
@font-face { font-family: "Schibsted Grotesk"; font-weight: 800; src: url(data:font/woff2;base64,${font}); }
html, body { margin: 0; }
body { width: 1400px; height: 560px; background: #FFC21A; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 40px; }
svg { width: 192px; height: 192px; }
h1 { margin: 0; font: 800 68px/1 "Schibsted Grotesk"; color: #14181C; letter-spacing: -0.01em; }
</style>${svg}<h1>${HEADLINE}</h1>`;

const logo = `<!doctype html><style>html, body { margin: 0; background: transparent; }
svg { display: block; width: 300px; height: 300px; }</style>${svg}`;

const only = process.argv[2];
if (only && only !== "edge" && only !== "opera")
  throw new Error(`Unknown store "${only}": use edge or opera`);
const browser = await chromium.launch();
if (only !== "opera") fs.mkdirSync(out, { recursive: true });
for (const [file, html, width, height] of only === "opera"
  ? []
  : ([
      ["logo-300.png", logo, 300, 300],
      ["promo-large-1400x560.png", tile, 1400, 560],
    ] as const)) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(out, file), omitBackground: true });
  stdout.write(`${path.join(out, file)}\n`);
}

if (only !== "edge") fs.mkdirSync(opera, { recursive: true });
for (const n of only === "edge" ? [] : [1, 2, 3]) {
  const source = fs.readdirSync(store).find((f) => f.startsWith(`screenshot-${n}-`));
  if (!source) throw new Error(`No store/screenshot-${n}-*.png`);
  const png = fs.readFileSync(path.join(store, source)).toString("base64");
  const page = await browser.newPage({ viewport: { width: 612, height: 408 } });
  await page.setContent(`<!doctype html><style>html, body { margin: 0; }
body { width: 612px; height: 408px; display: flex; align-items: center; }
img { display: block; width: 612px; }</style><img src="data:image/png;base64,${png}">`);
  // The bands above and below take the screenshot's own backdrop colour.
  await page.evaluate(async () => {
    const img = document.querySelector("img") as HTMLImageElement;
    await img.decode();
    const canvas = new OffscreenCanvas(1, 1);
    const ctx = canvas.getContext("2d") as OffscreenCanvasRenderingContext2D;
    ctx.drawImage(img, 0, 0);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    document.body.style.background = `rgb(${r}, ${g}, ${b})`;
  });
  const file = path.join(opera, `screenshot-${n}-612x408.png`);
  await page.screenshot({ path: file });
  stdout.write(`${file}\n`);
}
await browser.close();
