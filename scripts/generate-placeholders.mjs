/*
  Generates the illustrated placeholder images in public/placeholders/.
  Run with:  node scripts/generate-placeholders.mjs

  These are simple drawings, NOT photographs of Nitu's work. Every image
  carries a "Sample illustration" label. Nitu will replace them with her own
  photos through the admin dashboard (Phase 3).
*/
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const outDir = join(process.cwd(), "public", "placeholders");
mkdirSync(outDir, { recursive: true });

const palettes = {
  rose: { bg: "#f5e1dc", main: "#d49a96", dark: "#9e5656", accent: "#9fb495" },
  sage: { bg: "#e3eadc", main: "#9fb495", dark: "#56704d", accent: "#d49a96" },
  cream: { bg: "#f1e6d6", main: "#e0b98f", dark: "#8a6240", accent: "#d49a96" },
};

const shapes = {
  flower: (p) => `
    <path d="M300 330 C 300 400, 290 450, 300 520" stroke="${p.accent}" stroke-width="10" fill="none" stroke-linecap="round"/>
    <ellipse cx="255" cy="440" rx="42" ry="18" fill="${p.accent}" transform="rotate(-30 255 440)"/>
    <ellipse cx="345" cy="470" rx="42" ry="18" fill="${p.accent}" transform="rotate(30 345 470)"/>
    ${[0, 60, 120, 180, 240, 300]
      .map(
        (a) =>
          `<ellipse cx="300" cy="200" rx="48" ry="80" fill="${p.main}" stroke="${p.dark}" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round" transform="rotate(${a} 300 280)"/>`,
      )
      .join("")}
    <circle cx="300" cy="280" r="46" fill="#f3d58a" stroke="${p.dark}" stroke-width="4" stroke-dasharray="2 8" stroke-linecap="round"/>`,

  plush: (p) => `
    <ellipse cx="300" cy="430" rx="120" ry="100" fill="${p.main}"/>
    <circle cx="205" cy="175" r="48" fill="${p.main}"/><circle cx="205" cy="175" r="24" fill="${p.bg}"/>
    <circle cx="395" cy="175" r="48" fill="${p.main}"/><circle cx="395" cy="175" r="24" fill="${p.bg}"/>
    <circle cx="300" cy="270" r="125" fill="${p.main}" stroke="${p.dark}" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round"/>
    <ellipse cx="300" cy="315" rx="58" ry="42" fill="${p.bg}"/>
    <circle cx="255" cy="250" r="11" fill="${p.dark}"/><circle cx="345" cy="250" r="11" fill="${p.dark}"/>
    <ellipse cx="300" cy="300" rx="16" ry="11" fill="${p.dark}"/>
    <path d="M285 325 Q300 340 315 325" stroke="${p.dark}" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="225" cy="295" r="16" fill="${p.accent}" opacity="0.6"/><circle cx="375" cy="295" r="16" fill="${p.accent}" opacity="0.6"/>`,

  bag: (p) => `
    <path d="M230 230 C 230 120, 370 120, 370 230" stroke="${p.dark}" stroke-width="16" fill="none" stroke-linecap="round"/>
    <path d="M160 230 H440 L415 490 Q412 510 392 510 H208 Q188 510 185 490 Z" fill="${p.main}" stroke="${p.dark}" stroke-width="4"/>
    ${[270, 310, 350, 390, 430, 470]
      .map((y) => `<path d="M178 ${y} H422" stroke="${p.dark}" stroke-width="3" stroke-dasharray="3 10" stroke-linecap="round" opacity="0.55"/>`)
      .join("")}
    <circle cx="300" cy="330" r="30" fill="${p.accent}"/><circle cx="300" cy="330" r="12" fill="#f3d58a"/>`,

  keychain: (p) => `
    <circle cx="300" cy="140" r="52" fill="none" stroke="#b8aca4" stroke-width="12"/>
    <path d="M300 192 V250" stroke="#b8aca4" stroke-width="10" stroke-dasharray="14 6"/>
    <path d="M300 490 C 160 400, 150 290, 220 265 C 260 252, 290 275, 300 300 C 310 275, 340 252, 380 265 C 450 290, 440 400, 300 490 Z"
      fill="${p.main}" stroke="${p.dark}" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round"/>
    <circle cx="255" cy="330" r="14" fill="#fff" opacity="0.5"/>`,

  accessory: (p) => `
    ${Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2;
      const x = 300 + Math.cos(a) * 150;
      const y = 300 + Math.sin(a) * 150;
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="62" fill="${i % 2 ? p.main : p.dark}" opacity="${i % 2 ? 1 : 0.85}"/>`;
    }).join("")}
    <circle cx="300" cy="300" r="105" fill="${p.bg}"/>
    <circle cx="300" cy="300" r="150" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="3 12" stroke-linecap="round" opacity="0.7"/>`,

  custom: (p) => `
    <circle cx="280" cy="320" r="150" fill="${p.main}"/>
    ${[-50, -20, 10, 40]
      .map((o) => `<path d="M${170 + o} 220 Q ${300 + o} 320, ${200 + o} 450" stroke="${p.dark}" stroke-width="5" fill="none" opacity="0.5"/>`)
      .join("")}
    <path d="M180 300 Q 290 260, 420 330" stroke="${p.dark}" stroke-width="5" fill="none" opacity="0.5"/>
    <path d="M420 400 C 470 440, 500 470, 520 520" stroke="${p.main}" stroke-width="6" fill="none"/>
    <path d="M380 110 L470 430" stroke="#b8aca4" stroke-width="14" stroke-linecap="round"/>
    <path d="M380 110 q -14 -6 -10 16" stroke="#b8aca4" stroke-width="10" fill="none" stroke-linecap="round"/>`,
};

function svg(shape, paletteName) {
  const p = palettes[paletteName];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
  <defs>
    <pattern id="knit" width="28" height="24" patternUnits="userSpaceOnUse">
      <path d="M4 6 L14 18 L24 6" stroke="${p.dark}" stroke-width="2" fill="none" opacity="0.08" stroke-linecap="round"/>
    </pattern>
  </defs>
  <rect width="600" height="600" fill="${p.bg}"/>
  <rect width="600" height="600" fill="url(#knit)"/>
  ${shapes[shape](p)}
  <text x="300" y="575" text-anchor="middle" font-family="Georgia, serif" font-size="20" fill="${p.dark}" opacity="0.7">Sample illustration</text>
</svg>
`;
}

let count = 0;
for (const shape of Object.keys(shapes)) {
  for (const paletteName of Object.keys(palettes)) {
    writeFileSync(join(outDir, `${shape}-${paletteName}.svg`), svg(shape, paletteName));
    count++;
  }
}
console.log(`Wrote ${count} placeholder illustrations to ${outDir}`);
