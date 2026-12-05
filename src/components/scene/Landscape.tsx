import "./landscape.css";

/*
  THE COUNTRYSIDE LANDSCAPE
  -------------------------
  A fixed, decorative background behind the public pages.

  ONE composition is used for both moods. The hills, farmhouse, trees and
  flower garden are drawn once; their colours come from CSS variables that
  change between morning and night (see landscape.css). So their shapes and
  positions are identical in both modes — only light and atmosphere change.

  Layers, back to front:
    sky (day + night gradients, cross-faded) → Milky Way → stars → moon
    → birds → ground SVG (sun behind the hills, hills, trees, farmhouse,
      garden, fireflies)

  It is purely decorative: aria-hidden hides it from screen readers, and
  pointer-events: none means it can never block a click or tap.
  There is no JavaScript here: everything is driven by CSS and the
  <html data-theme="…"> attribute.
*/

// A tiny "seeded" random number generator: the same sequence every time,
// so stars and flowers sit in identical places on every visit (and on the
// server and in the browser alike).
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const r1 = seeded(7);
const STARS = Array.from({ length: 90 }, (_, i) => ({
  x: Math.round(r1() * 1000),
  y: Math.round(r1() * 520),
  r: +(0.6 + r1() * 1.4).toFixed(2),
  twinkle: i % 4 === 0,
  delay: +(r1() * 5).toFixed(2),
}));

// Faint, dense stars along a diagonal band: the Milky Way's "dust".
const r2 = seeded(42);
const MILKY_WAY_STARS = Array.from({ length: 120 }, () => {
  const t = r2();
  return {
    x: Math.round(80 + t * 860 + (r2() - 0.5) * 120),
    y: Math.round(470 - t * 400 + (r2() - 0.5) * 110),
    r: +(0.35 + r2() * 0.7).toFixed(2),
  };
});

const FLOWER_KINDS = ["pink", "yellow", "lavender", "white", "pink", "coral"] as const;
const r3 = seeded(99);
const FLOWERS = Array.from({ length: 64 }, (_, i) => ({
  x: Math.round((i / 64) * 1600 + r3() * 22),
  y: Math.round(440 + r3() * 70),
  scale: +(0.8 + r3() * 0.6).toFixed(2),
  kind: FLOWER_KINDS[Math.floor(r3() * FLOWER_KINDS.length)],
})).sort((a, b) => a.y - b.y); // draw back rows first so front flowers overlap them

const r4 = seeded(5);
const FIREFLIES = Array.from({ length: 16 }, (_, i) => ({
  x: Math.round(120 + r4() * 1360),
  y: Math.round(330 + r4() * 170),
  delay: +(r4() * 6).toFixed(2),
  duration: +(5 + r4() * 5).toFixed(2),
  path: i % 3, // three different drifting paths
}));

// "top" is within the birds' band of sky (below the header, above the hills).
const BIRDS = [
  { top: "30%", duration: 34, delay: -4, size: 38 },
  { top: "45%", duration: 34, delay: -5.2, size: 30 },
  { top: "12%", duration: 46, delay: -24, size: 32 },
  { top: "62%", duration: 52, delay: -38, size: 26 },
  { top: "4%", duration: 40, delay: -14, size: 24 },
];

const TREES = [
  { x: 120, y: 268, r: 34 },
  { x: 330, y: 246, r: 28 },
  { x: 545, y: 300, r: 30 },
  { x: 880, y: 318, r: 26 },
  { x: 1130, y: 262, r: 34 },
  { x: 1330, y: 282, r: 28 },
  { x: 1500, y: 262, r: 32 },
];

export function Landscape() {
  return (
    <div className="scene" aria-hidden="true">
      {/* --- Sky ------------------------------------------------------- */}
      <div className="scene-sky scene-sky--day" />
      <div className="scene-sky scene-sky--night" />
      <div className="scene-milkyway" />

      <svg className="scene-stars" viewBox="0 0 1000 560" preserveAspectRatio="xMidYMin slice">
        <g className="scene-milkyway-stars">
          {MILKY_WAY_STARS.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} />
          ))}
        </g>
        {STARS.map((s, i) => (
          <circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={s.r}
            className={s.twinkle ? "scene-star scene-star--twinkle" : "scene-star"}
            style={s.twinkle ? { animationDelay: `${s.delay}s` } : undefined}
          />
        ))}
      </svg>

      <div className="scene-moon">
        <svg viewBox="0 0 100 100">
          <defs>
            <radialGradient id="moon-face" cx="40%" cy="38%" r="65%">
              <stop offset="0%" stopColor="#fffbea" />
              <stop offset="70%" stopColor="#f6ecc6" />
              <stop offset="100%" stopColor="#e6d9a8" />
            </radialGradient>
          </defs>
          <circle cx="50" cy="50" r="46" fill="url(#moon-face)" />
          <circle cx="36" cy="40" r="7" fill="#e9dcae" opacity="0.7" />
          <circle cx="60" cy="62" r="10" fill="#e9dcae" opacity="0.6" />
          <circle cx="64" cy="32" r="4.5" fill="#e9dcae" opacity="0.6" />
          <circle cx="42" cy="70" r="3.5" fill="#e9dcae" opacity="0.55" />
        </svg>
      </div>

      {/* --- Birds (morning only) -------------------------------------- */}
      <div className="scene-birds">
        {BIRDS.map((b, i) => (
          <span
            key={i}
            className="scene-bird"
            style={{ top: b.top, width: b.size, animationDuration: `${b.duration}s`, animationDelay: `${b.delay}s` }}
          >
            <svg viewBox="0 0 40 20" className="scene-bird-wings" style={{ animationDelay: `${(i * 0.17).toFixed(2)}s` }}>
              <path d="M2 10 Q 10 2, 20 11 Q 30 2, 38 10" />
            </svg>
          </span>
        ))}
      </div>

      {/* --- Ground: one composition for both moods -------------------- */}
      <svg className="scene-ground" viewBox="0 0 1600 520" preserveAspectRatio="xMidYMax slice">
        <defs>
          <radialGradient id="sun-glow">
            <stop offset="0%" stopColor="#fff4c4" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#ffd98a" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#ffd98a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="window-glow">
            <stop offset="0%" stopColor="#ffd27a" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#ffb84d" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="firefly-glow">
            <stop offset="0%" stopColor="#fffbd0" />
            <stop offset="35%" stopColor="#f7ec7a" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#d9e86a" stopOpacity="0" />
          </radialGradient>
          {/* One flower, reused 64 times. Petals take the colour of each <use>. */}
          <symbol id="scene-flower" viewBox="-12 -12 24 24" overflow="visible">
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cx="0" cy="-5.5" rx="3.6" ry="5.4" transform={`rotate(${a})`} />
            ))}
            <circle r="2.6" className="scene-flower-centre" />
          </symbol>
        </defs>

        {/* The sun rises from behind the far hills */}
        <g className="scene-sun">
          <circle cx="960" cy="205" r="150" fill="url(#sun-glow)" />
          <circle cx="960" cy="205" r="58" className="scene-sun-disc" />
        </g>

        {/* Far hills */}
        <path
          className="scene-hill-far"
          d="M0 250 C 160 200, 330 190, 480 225 S 780 282, 960 232 S 1260 168, 1420 208 S 1600 236, 1600 236 V520 H0 Z"
        />
        {/* Trees on the hills */}
        {TREES.map((t, i) => (
          <g key={i} className="scene-tree">
            <rect x={t.x - 3} y={t.y + t.r * 0.6} width="6" height={t.r * 0.9} className="scene-trunk" />
            <circle cx={t.x} cy={t.y} r={t.r} className="scene-tree-crown" />
            <circle cx={t.x - t.r * 0.35} cy={t.y - t.r * 0.3} r={t.r * 0.45} className="scene-tree-light" />
          </g>
        ))}
        {/* Middle hills */}
        <path
          className="scene-hill-mid"
          d="M0 330 C 200 282, 380 272, 560 300 S 860 352, 1040 318 S 1380 268, 1600 300 V520 H0 Z"
        />

        {/* The farmhouse */}
        <g className="scene-house">
          <path d="M716 342 C 712 380, 690 410, 660 440 L 700 440 C 722 410, 730 380, 728 342 Z" className="scene-path" />
          <rect x="740" y="248" width="14" height="34" className="scene-roof" />
          <rect x="650" y="290" width="124" height="54" className="scene-wall" />
          <rect x="774" y="306" width="46" height="38" className="scene-wall-shade" />
          <polygon points="774,306 797,286 820,306" className="scene-roof" />
          <polygon points="636,294 712,240 788,294" className="scene-roof" />
          <rect x="636" y="292" width="152" height="5" className="scene-trim" />
          <rect x="706" y="312" width="22" height="32" rx="2" className="scene-door" />
          <circle cx="723" cy="329" r="1.6" className="scene-trim" />

          {/* Window glows (night) — soft light spilling around each window */}
          <g className="scene-window-glows">
            <circle cx="677" cy="313" r="26" fill="url(#window-glow)" className="scene-glow scene-glow--1" />
            <circle cx="757" cy="313" r="26" fill="url(#window-glow)" className="scene-glow scene-glow--2" />
            <circle cx="797" cy="322" r="20" fill="url(#window-glow)" className="scene-glow scene-glow--3" />
            <circle cx="712" cy="270" r="18" fill="url(#window-glow)" className="scene-glow scene-glow--4" />
          </g>
          {/* Windows: sky-blue glass by day, warm lamplight by night */}
          <rect x="666" y="303" width="22" height="20" rx="2" className="scene-window scene-window--1" />
          <rect x="746" y="303" width="22" height="20" rx="2" className="scene-window scene-window--2" />
          <rect x="789" y="314" width="16" height="16" rx="2" className="scene-window scene-window--3" />
          <circle cx="712" cy="270" r="8" className="scene-window scene-window--4" />
          {/* Window frames */}
          <path d="M677 303 V323 M666 313 H688 M757 303 V323 M746 313 H768 M797 314 V330 M789 322 H805 M704 270 H720 M712 262 V278" className="scene-frame" />
          {/* A little fence */}
          <path d="M580 352 H640 M800 352 H880 M584 344 V360 M600 344 V360 M616 344 V360 M632 344 V360 M808 344 V360 M824 344 V360 M840 344 V360 M856 344 V360 M872 344 V360" className="scene-fence" />
        </g>

        {/* Front meadow and flower garden */}
        <path
          className="scene-hill-near"
          d="M0 420 C 260 396, 520 388, 800 404 S 1340 422, 1600 398 V520 H0 Z"
        />
        <g className="scene-garden">
          {FLOWERS.map((f, i) => (
            <g key={i} transform={`translate(${f.x} ${f.y}) scale(${f.scale})`}>
              <path d="M0 0 C 1 14, -1 24, 0 34" className="scene-stem" />
              <ellipse cx="5" cy="16" rx="5" ry="2.2" transform="rotate(-30 5 16)" className="scene-leaf" />
              <use href="#scene-flower" x="-12" y="-12" width="24" height="24" className={`scene-flower scene-flower--${f.kind}`} />
            </g>
          ))}
        </g>

        {/* Fireflies (night only) */}
        <g className="scene-fireflies">
          {FIREFLIES.map((f, i) => (
            <circle
              key={i}
              cx={f.x}
              cy={f.y}
              r="9"
              fill="url(#firefly-glow)"
              className={`scene-firefly scene-firefly--path${f.path}`}
              style={{ animationDelay: `${f.delay}s, ${f.delay}s`, animationDuration: `${f.duration}s, ${(f.duration / 2.5).toFixed(2)}s` }}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
