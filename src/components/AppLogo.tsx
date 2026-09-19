import React from 'react';

export interface AppLogoProps {
  /** Size in pixels (applies to width & height) or CSS dimension */
  size?: number | string;
  /** Extra Tailwind / CSS classes */
  className?: string;
}

export const AppLogo: React.FC<AppLogoProps> = ({
  size = 40,
  className = '',
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      width={size}
      height={size}
      fill="none"
      aria-label="PU Timetable App Logo"
      className={`select-none ${className}`}
    >
      <defs>
        {/* Deep Cosmic Twilight Canvas */}
        <linearGradient id="app-ult-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0e0c28" />
          <stop offset="30%" stopColor="#19194d" />
          <stop offset="68%" stopColor="#2c2a7e" />
          <stop offset="100%" stopColor="#4c1d95" />
        </linearGradient>

        {/* Top-Right Cyan Radiance Flare */}
        <radialGradient id="app-ult-flare-cyan" cx="82%" cy="18%" r="65%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.45" />
          <stop offset="45%" stopColor="#6366f1" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#0e0c28" stopOpacity="0" />
        </radialGradient>

        {/* Bottom-Left Violet Bloom Flare */}
        <radialGradient id="app-ult-flare-violet" cx="18%" cy="82%" r="58%">
          <stop offset="0%" stopColor="#c084fc" stopOpacity="0.35" />
          <stop offset="50%" stopColor="#818cf8" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#0e0c28" stopOpacity="0" />
        </radialGradient>

        {/* Architectural Diamond Grid from Reference Image */}
        <pattern id="app-ult-grid" width="12" height="12" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="12" stroke="#818cf8" strokeWidth="0.85" strokeOpacity="0.2" />
          <line x1="0" y1="0" x2="12" y2="0" stroke="#818cf8" strokeWidth="0.85" strokeOpacity="0.2" />
        </pattern>

        {/* Precision Glass Rim Highlight */}
        <linearGradient id="app-ult-rim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="25%" stopColor="#a5b4fc" stopOpacity="0.55" />
          <stop offset="70%" stopColor="#38bdf8" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.15" />
        </linearGradient>

        {/* Top Optical Lens Glass Sheen */}
        <linearGradient id="app-ult-gloss" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.42" />
          <stop offset="32%" stopColor="#ffffff" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        {/* Masterpiece Color Grade: Electric Cyan -> Vivid Sky -> Electric Indigo -> Orchid */}
        <linearGradient id="app-ult-tt-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="32%" stopColor="#60a5fa" />
          <stop offset="68%" stopColor="#818cf8" />
          <stop offset="100%" stopColor="#c084fc" />
        </linearGradient>

        {/* Drop Shadows for Realistic Physical Depth */}
        <filter id="app-ult-squircle-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#030511" floodOpacity="0.55" />
        </filter>

        <filter id="app-ult-glyph-shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="4.5" stdDeviation="4" floodColor="#020617" floodOpacity="0.5" />
        </filter>
      </defs>

      {/* 1. Squircle Canvas */}
      <rect x="4" y="4" width="120" height="120" rx="30" ry="30" fill="url(#app-ult-bg)" filter="url(#app-ult-squircle-shadow)" />
      <rect x="4" y="4" width="120" height="120" rx="30" ry="30" fill="url(#app-ult-flare-cyan)" />
      <rect x="4" y="4" width="120" height="120" rx="30" ry="30" fill="url(#app-ult-flare-violet)" />

      {/* 2. Diamond Grid (Reference Image Texture) */}
      <rect x="4" y="4" width="120" height="120" rx="30" ry="30" fill="url(#app-ult-grid)" />

      {/* 3. Top Optical Glass Sheen */}
      <path d="M 6 34 C 6 18, 18 6, 34 6 L 94 6 C 110 6, 122 18, 122 34 C 122 45, 96 62, 64 62 C 32 62, 6 48, 6 34 Z" fill="url(#app-ult-gloss)" />

      {/* 4. Precision Inner Bevel Rim Highlight */}
      <rect x="4.75" y="4.75" width="118.5" height="118.5" rx="29.25" ry="29.25" fill="none" stroke="url(#app-ult-rim)" strokeWidth="1.5" />

      {/* 5. Exactly Matched Diagonal Dual-T Monogram from Reference Image */}
      <g transform="rotate(45 64 64)" filter="url(#app-ult-glyph-shadow)">
        {/* Top-Right T (Crossbar + Stem pointing UP) */}
        <rect x="30" y="43.5" width="68" height="14.5" rx="3.5" fill="url(#app-ult-tt-grad)" />
        <rect x="56.75" y="19" width="14.5" height="27" rx="3.5" fill="url(#app-ult-tt-grad)" />

        {/* Center Parallel Diagonal Gap of 13px */}

        {/* Bottom-Left T (Crossbar + Stem pointing DOWN) */}
        <rect x="30" y="70" width="68" height="14.5" rx="3.5" fill="url(#app-ult-tt-grad)" />
        <rect x="56.75" y="82" width="14.5" height="27" rx="3.5" fill="url(#app-ult-tt-grad)" />
      </g>
    </svg>
  );
};
