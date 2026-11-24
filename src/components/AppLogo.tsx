import React from 'react';

export function AppLogo({
  size = 140,
  showBg = true,
  className = "",
  isCircle = false
}: {
  size?: number;
  showBg?: boolean;
  className?: string;
  isCircle?: boolean;
}) {
  const bgFill = "#2ecc71";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {showBg && (
        <rect width="512" height="512" rx={isCircle ? "256" : "104"} fill={bgFill} />
      )}

      {/* Centered group scaled down by 15% to create 15% more space/margins around the white logo */}
      <g transform="translate(256, 256) scale(0.85) translate(-256, -256)">
        {/* Chimney */}
        <rect x="335" y="120" width="40" height="90" fill="white" />

        {/* House Base Body & Roof (All in White to form the silhouette) */}
        <path
          d="M256 94L96 238V394C96 406.15 105.85 416 118 416H394C406.15 416 416 406.15 416 394V238L256 94Z"
          fill="white"
        />

        {/* Dollar sign circle over chimney */}
        <circle cx="355" cy="78" r="29" fill="white" />
        <text
          x="355"
          y="88"
          fill={bgFill}
          fontSize="34"
          fontWeight="bold"
          textAnchor="middle"
          fontFamily="sans-serif"
        >
          $
        </text>

        {/* Clock cut-out (Green on White house background) */}
        <circle cx="188" cy="236" r="34" fill={bgFill} />

        {/* Clock hands */}
        <path
          d="M188 214V236H204"
          stroke="white"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Upward Zigzag Arrow cutout (Green) */}
        <path
          d="M182 320 L220 285 L254 292 L290 252 L320 236"
          stroke={bgFill}
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Arrow Head */}
        <path
          d="M302 234 L322 235 L321 254"
          stroke={bgFill}
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Bar Chart Cutouts (Green) */}
        <rect x="180" y="344" width="22" height="36" rx="5" fill={bgFill} />
        <rect x="214" y="320" width="22" height="60" rx="5" fill={bgFill} />
        <rect x="248" y="296" width="22" height="84" rx="5" fill={bgFill} />
        <rect x="282" y="272" width="22" height="108" rx="5" fill={bgFill} />
      </g>
    </svg>
  );
}
