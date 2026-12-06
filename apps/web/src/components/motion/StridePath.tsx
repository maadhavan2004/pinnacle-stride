import React from 'react';

export const StridePath: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden"
    >
      {/* Very faint edge-masked dot grid */}
      <div className="ps-hero-dots absolute inset-0" />

      {/* Ascending stride line matching brand mark angle, hidden below 640px */}
      <svg
        className="ps-stride-mask hidden sm:block absolute inset-x-0 top-0 w-full h-[390px]"
        viewBox="0 0 1440 390"
        fill="none"
        preserveAspectRatio="xMaxYMid slice"
      >
        <path
          d="M 40 360 L 580 275 L 700 315 L 1060 155 L 1160 190 L 1320 76"
          pathLength={1}
          stroke="rgb(var(--accent-rgb) / 0.35)"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          className="ps-stride-line"
        />
        <circle
          cx={1320}
          cy={76}
          r={4}
          fill="rgb(var(--accent-rgb) / 0.5)"
          className="ps-stride-dot"
        />
      </svg>
    </div>
  );
};
