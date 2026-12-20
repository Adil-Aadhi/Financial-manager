// Renders the iOS startup images (public/startup/launch-WxH.png): the first frame of the
// light launch splash with its mark already in place, so iOS hands over to the page with no jump.
// Run after changing the logo, the light launch colours or the mark's size: node scripts/generate-startup-images.mjs
// Keep the colours and geometry below in step with the `app launch` section of src/app/globals.css.
import { mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import devices from "../src/components/pwa/startupDevices.json" with { type: "json" };

const LIGHT = {
  canvas: "#f6f7fb", // --launch-light-canvas
  canvasDeep: "#e8ecf4", // --launch-light-canvas-deep
  halo: [239, 63, 44, 0.07], // --launch-light-halo
};
// Shared by both themes (.app-launch-aurora and .app-launch-mark::before).
const AURORA = [
  { x: 0.2, y: 0.85, color: [255, 138, 61, 0.08], stop: 0.28 },
  { x: 0.82, y: 0.12, color: [239, 63, 44, 0.07], stop: 0.25 },
];
const GLOW = { color: [255, 104, 47, 0.28], box: 96, stop: 0.68, blur: 14, opacity: 0.65, scale: 0.92 };
// BrandMark size "xl" (80px) scaled 1.28 by `.app-launch-mark > img`, with BrandMark's drop-shadow.
const MARK = { size: 80 * 1.28, shadow: { y: 6 * 1.28, blur: 5 * 1.28, color: "rgb(240,68,36)", opacity: 0.28 } };

const rgb = ([r, g, b]) => `rgb(${r},${g},${b})`;

// CSS `radial-gradient(circle at x y, color, transparent stop)`: radius is the distance to the farthest corner.
function radial(id, w, h, { x, y, color, stop }) {
  const cx = x * w;
  const cy = y * h;
  const r = Math.max(Math.hypot(cx, cy), Math.hypot(w - cx, cy), Math.hypot(cx, h - cy), Math.hypot(w - cx, h - cy));
  return {
    def: `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">
      <stop offset="0" stop-color="${rgb(color)}" stop-opacity="${color[3]}"/>
      <stop offset="${stop}" stop-color="${rgb(color)}" stop-opacity="0"/>
    </radialGradient>`,
    rect: `<rect width="${w}" height="${h}" fill="url(#${id})"/>`,
  };
}

// CSS `linear-gradient(160deg, a, b)`.
function linear(w, h, angle, from, to) {
  const a = (angle * Math.PI) / 180;
  const dx = Math.sin(a);
  const dy = -Math.cos(a);
  const half = (Math.abs(w * dx) + Math.abs(h * dy)) / 2;
  return `<linearGradient id="bg" gradientUnits="userSpaceOnUse"
    x1="${w / 2 - dx * half}" y1="${h / 2 - dy * half}" x2="${w / 2 + dx * half}" y2="${h / 2 + dy * half}">
    <stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>
  </linearGradient>`;
}

function svg(w, h, ratio, logo) {
  const cx = w / 2;
  const cy = h / 2;
  const halo = radial("halo", w, h, { x: 0.5, y: 0.42, color: LIGHT.halo, stop: 0.34 });
  const auroras = AURORA.map((layer, i) => radial(`aurora${i}`, w, h, layer));
  const glowR = (GLOW.box / 2) * Math.SQRT2 * GLOW.stop * GLOW.scale;
  const s = MARK.size;
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
    width="${w * ratio}" height="${h * ratio}" viewBox="0 0 ${w} ${h}">
  <defs>
    ${linear(w, h, 160, LIGHT.canvas, LIGHT.canvasDeep)}
    ${halo.def}
    ${auroras.map((a) => a.def).join("")}
    <radialGradient id="glow" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${glowR}">
      <stop offset="0" stop-color="${rgb(GLOW.color)}" stop-opacity="${GLOW.color[3]}"/>
      <stop offset="1" stop-color="${rgb(GLOW.color)}" stop-opacity="0"/>
    </radialGradient>
    <filter id="glowBlur" filterUnits="userSpaceOnUse" x="${cx - 150}" y="${cy - 150}" width="300" height="300">
      <feGaussianBlur stdDeviation="${GLOW.blur * GLOW.scale}"/>
    </filter>
    <filter id="shadow" filterUnits="userSpaceOnUse" x="${cx - s}" y="${cy - s}" width="${s * 2}" height="${s * 2}">
      <feGaussianBlur in="SourceAlpha" stdDeviation="${MARK.shadow.blur}"/>
      <feOffset dy="${MARK.shadow.y}" result="blur"/>
      <feFlood flood-color="${MARK.shadow.color}" flood-opacity="${MARK.shadow.opacity}"/>
      <feComposite in2="blur" operator="in"/>
      <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  ${halo.rect}
  ${auroras.map((a) => a.rect).join("")}
  <circle cx="${cx}" cy="${cy}" r="${glowR}" fill="url(#glow)" opacity="${GLOW.opacity}" filter="url(#glowBlur)"/>
  <image x="${cx - s / 2}" y="${cy - s / 2}" width="${s}" height="${s}" filter="url(#shadow)"
    xlink:href="data:image/png;base64,${logo}"/>
</svg>`;
}

const logo = (await readFile(new URL("../public/assets/account-tracker-mark.png", import.meta.url))).toString("base64");
const outDir = new URL("../public/startup/", import.meta.url);
await mkdir(outDir, { recursive: true });

for (const { width, height, ratio } of devices) {
  const name = `launch-${width * ratio}x${height * ratio}.png`;
  await sharp(Buffer.from(svg(width, height, ratio, logo)))
    .png({ compressionLevel: 9, palette: false })
    .toFile(fileURLToPath(new URL(name, outDir)));
  console.log(name);
}
