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
        {/* Rich Indigo-Violet Linear Gradient */}
        <linearGradient id="app-logo-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3730a3" />
          <stop offset="45%" stopColor="#4f46e5" />
          <stop offset="100%" stopColor="#6366f1" />
        </linearGradient>

        {/* Subtle Inner Bevel Highlight */}
        <linearGradient id="app-logo-rim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.6" />
          <stop offset="40%" stopColor="#a5b4fc" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.1" />
        </linearGradient>

        {/* Top Gloss Reflection */}
        <linearGradient id="app-logo-sheen" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.25" />
          <stop offset="40%" stopColor="#ffffff" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        {/* Drop Shadow on Squircle */}
        <filter id="app-logo-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="7" stdDeviation="6" floodColor="#090d16" floodOpacity="0.35" />
        </filter>

        {/* Drop Shadow on TT Monogram */}
        <filter id="app-logo-tt-shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2.5" floodColor="#020617" floodOpacity="0.3" />
        </filter>
      </defs>

      {/* Squircle Base */}
      <rect
        x="4"
        y="4"
        width="120"
        height="120"
        rx="30"
        ry="30"
        fill="url(#app-logo-bg)"
        filter="url(#app-logo-shadow)"
      />

      {/* Subtle Top Glass Reflection */}
      <path
        d="M 6 36 C 6 18, 18 6, 36 6 L 92 6 C 110 6, 122 18, 122 36 C 122 46, 96 60, 64 60 C 32 60, 6 48, 6 36 Z"
        fill="url(#app-logo-sheen)"
      />

      {/* Inner Bevel Border */}
      <rect
        x="4.75"
        y="4.75"
        width="118.5"
        height="118.5"
        rx="29.25"
        ry="29.25"
        fill="none"
        stroke="url(#app-logo-rim)"
        strokeWidth="1.5"
      />

      {/* Simple, Bold, Clean TT Monogram */}
      <g filter="url(#app-logo-tt-shadow)" fill="#ffffff">
        {/* Left T */}
        <rect x="22" y="38" width="38" height="12" rx="6" />
        <rect x="35" y="44" width="12" height="46" rx="6" />

        {/* Right T */}
        <rect x="68" y="38" width="38" height="12" rx="6" />
        <rect x="81" y="44" width="12" height="46" rx="6" />
      </g>
    </svg>
  );
};
