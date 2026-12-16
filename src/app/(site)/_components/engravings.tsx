import { rank } from "@/features/shelf/slate/plate";

// Small cuts for the index, legible even when the plate is off screen.
export function ChapterMark({ step }: { step: number }) {
  const cuts = [
    <g key="shelf">
      <path d="M2 34h54M7 34V15h12v19M6 12h14M27 34V22q0-4 4-8V5h6v9q4 4 4 8v12M31 9h6M46 34V22h8v12" />
      <path d="M10 18v12m3-12v12m3-12v12M28 25h12M46 27h8M46 30h8" strokeWidth="1.1" />
    </g>,
    <g key="lamp">
      <path d="M4 34h24M17 34 6 19 29 6l4 4L10 20l10 14M33 7l10 1 7 11-17 6-4-11z" />
      <path d="M37 24q6 9 11-4M32 18l11-4M31 15l10-3" />
    </g>,
    <g key="span">
      <path d="M2 27h54M9 30V8q20 24 40 0v22m-34-16v13m7-8v8m7-7v7m7-8v8m7-13v13M3 33q7-3 14 0t14 0 14 0 11 0" />
    </g>,
    <g key="lift">
      <path d="M4 10h51v4H4zM12 34V14M18 34V14M7 34h16M5 10l10-7 35 7M12 15l6 6-6 6 6 7M40 14v8l-9 8h18l-9-8" />
      <path d="M4 14h6v5H4zM31 30h18v2H31z" fill="currentColor" />
    </g>,
    <g key="car">
      <path d="M1 4q28 13 56 1M17 21l10-9 11 9M14 21h27l-2 12q-1 2-4 2H20q-4 0-4-3zM20 21v11m15-11v11M16 32h23" />
      <circle cx="23" cy="12" r="2.2" />
      <circle cx="32" cy="12" r="2.2" />
    </g>,
  ];
  return (
    <svg
      className="ob-emblem"
      aria-hidden="true"
      viewBox="0 0 58 40"
      fill="none"
      stroke="currentColor"
      strokeLinejoin="round"
      strokeWidth="1.65"
    >
      {cuts[step]}
    </svg>
  );
}

export function Signal() {
  return (
    <svg className="ob-signal" aria-hidden="true" viewBox="0 0 76 34" fill="currentColor">
      {Array.from({ length: 8 }, (_, i) =>
        Array.from({ length: 5 }, (_, j) => {
          const a = i % 4,
            d = Math.hypot(a, (j - 2) * 0.85);
          return (
            <circle
              key={i * 5 + j}
              cx={38 + (i < 4 ? -1 : 1) * (17 + 5 * a)}
              cy={17 + (j - 2) * 5}
              r={Math.max(0.19, 1.68 - 0.38 * d + 0.21 * rank(i, j))}
              style={{ animationDelay: 0.045 * (4 - a + rank(i, j)) + "s" }}
            />
          );
        }),
      )}
      <path d="M38 7v19m-8-8 8 8 8-8" stroke="currentColor" strokeWidth="1.65" fill="none" />
    </svg>
  );
}
