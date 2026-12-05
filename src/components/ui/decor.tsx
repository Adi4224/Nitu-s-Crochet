/*
  Small decorative drawings used around the site.
  aria-hidden="true" tells screen readers to skip them — they are decoration only.
*/

export function FloralSprig({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 40" className={className} aria-hidden="true" fill="none">
      <path d="M8 22 C 35 10, 85 34, 112 18" stroke="var(--color-sage)" strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx="34" cy="14" rx="7" ry="3.2" fill="var(--color-sage)" transform="rotate(-25 34 14)" />
      <ellipse cx="80" cy="30" rx="7" ry="3.2" fill="var(--color-sage)" transform="rotate(20 80 30)" />
      <g transform="translate(60 21)">
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="0" cy="-5.5" rx="3.6" ry="5.5" fill="var(--color-rose)" transform={`rotate(${a})`} />
        ))}
        <circle r="2.6" fill="#f0cf7f" />
      </g>
    </svg>
  );
}

/** A dashed "stitch" line, like a row of crochet. */
export function StitchLine({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 8" preserveAspectRatio="none" className={className} aria-hidden="true">
      <path d="M2 4 H198" stroke="currentColor" strokeWidth="2" strokeDasharray="5 7" strokeLinecap="round" />
    </svg>
  );
}

/** Loose floral corner used behind hero / section backgrounds. */
export function FloralCorner({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true" fill="none">
      <path d="M10 190 C 40 120, 90 80, 190 60" stroke="var(--color-sage)" strokeWidth="2" strokeLinecap="round" />
      <path d="M60 128 C 55 100, 70 90, 85 95" stroke="var(--color-sage)" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="120" cy="88" rx="12" ry="5" fill="var(--color-sage)" opacity="0.7" transform="rotate(-20 120 88)" />
      <ellipse cx="45" cy="150" rx="12" ry="5" fill="var(--color-sage)" opacity="0.7" transform="rotate(-50 45 150)" />
      {[
        [150, 66, 1],
        [88, 98, 0.75],
      ].map(([x, y, s]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${s})`}>
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse key={a} cx="0" cy="-11" rx="7" ry="11" fill="var(--color-rose)" opacity="0.85" transform={`rotate(${a})`} />
          ))}
          <circle r="5" fill="#f0cf7f" />
        </g>
      ))}
    </svg>
  );
}
