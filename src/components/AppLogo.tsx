import React from 'react';

export interface AppLogoProps {
  /** Size in pixels (applies to width & height) or CSS dimension */
  size?: number | string;
  /** Extra Tailwind / CSS classes */
  className?: string;
  /** Whether the live emerald beacon pulses */
  animated?: boolean;
}

export const AppLogo: React.FC<AppLogoProps> = ({
  size = 40,
  className = '',
  animated = true,
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      width={size}
      height={size}
      fill="none"
      aria-label="PU Timetable Logo"
      className={`select-none ${className}`}
    >
      <defs>
        {/* Rich Royal Twilight Gradient */}
        <linearGradient id="tt-bg-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#181438" />
          <stop offset="30%" stopColor="#2a236d" />
          <stop offset="65%" stopColor="#4338ca" />
          <stop offset="100%" stopColor="#6d28d9" />
        </linearGradient>

        {/* Ambient Cyan Flare (top right) */}
        <radialGradient id="tt-flare-cyan" cx="82%" cy="18%" r="62%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.45" />
          <stop offset="45%" stopColor="#6366f1" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#181438" stopOpacity="0" />
        </radialGradient>

        {/* Ambient Neon Violet Flare (bottom left) */}
        <radialGradient id="tt-flare-violet" cx="18%" cy="82%" r="55%">
          <stop offset="0%" stopColor="#c084fc" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#181438" stopOpacity="0" />
        </radialGradient>

        {/* Glass Rim Highlight */}
        <linearGradient id="tt-rim-highlight" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.88" />
          <stop offset="25%" stopColor="#a5b4fc" stopOpacity="0.55" />
          <stop offset="70%" stopColor="#38bdf8" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.15" />
        </linearGradient>

        {/* Top Gloss Reflection */}
        <linearGradient id="tt-gloss-sheen" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
          <stop offset="35%" stopColor="#ffffff" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        {/* T1 Pure Crisp White & Ice Platinum Gradient */}
        <linearGradient id="tt-t1-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#e0e7ff" />
        </linearGradient>

        {/* T2 Radiant Cyan to Electric Indigo to Orchid Gradient */}
        <linearGradient id="tt-t2-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="40%" stopColor="#60a5fa" />
          <stop offset="75%" stopColor="#818cf8" />
          <stop offset="100%" stopColor="#c084fc" />
        </linearGradient>

        {/* Card Subtle Glass Tint */}
        <linearGradient id="tt-card-glass" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.04" />
        </linearGradient>

        {/* Drop Shadows */}
        <filter id="tt-squircle-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#050814" floodOpacity="0.55" />
        </filter>

        <filter id="tt-glyph-shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="3.5" stdDeviation="3.5" floodColor="#020617" floodOpacity="0.45" />
        </filter>

        <filter id="tt-beacon-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* 1. Squircle Base with Deep Gradients */}
      <rect x="4" y="4" width="120" height="120" rx="30" ry="30" fill="url(#tt-bg-grad)" filter="url(#tt-squircle-shadow)" />
      <rect x="4" y="4" width="120" height="120" rx="30" ry="30" fill="url(#tt-flare-cyan)" />
      <rect x="4" y="4" width="120" height="120" rx="30" ry="30" fill="url(#tt-flare-violet)" />

      {/* 2. Apple-Style Optical Top Sheen */}
      <path d="M 6 34 C 6 18, 18 6, 34 6 L 94 6 C 110 6, 122 18, 122 34 C 122 45, 96 62, 64 62 C 32 62, 6 48, 6 34 Z" fill="url(#tt-gloss-sheen)" />

      {/* 3. Inner Bevel Highlight Rim */}
      <rect x="4.75" y="4.75" width="118.5" height="118.5" rx="29.25" ry="29.25" fill="none" stroke="url(#tt-rim-highlight)" strokeWidth="1.5" />

      {/* 4. Frosted Glass Timetable Card Plate */}
      <rect x="18" y="24" width="92" height="82" rx="18" fill="url(#tt-card-glass)" stroke="rgba(255, 255, 255, 0.22)" strokeWidth="1" />

      {/* 5. Timetable Header Track: Minimalist Dots & Days */}
      <g opacity="0.9">
        <circle cx="28" cy="33" r="2.2" fill="#10b981" />
        <circle cx="35" cy="33" r="2.2" fill="#38bdf8" />
        <circle cx="42" cy="33" r="2.2" fill="#f59e0b" />
        <line x1="52" y1="33" x2="100" y2="33" stroke="rgba(255, 255, 255, 0.2)" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="4 3" />
      </g>

      {/* 6. Precision 9:30 Time Dial in the Center Backdrop */}
      <g transform="translate(64, 66)">
        {/* Outer fine ring */}
        <circle cx="0" cy="0" r="31" stroke="rgba(255, 255, 255, 0.14)" strokeWidth="1" />
        <circle cx="0" cy="0" r="31" stroke="url(#tt-t2-grad)" strokeWidth="1.5" strokeDasharray="194" strokeDashoffset="60" strokeLinecap="round" opacity="0.75" />
        
        {/* 9:30 Time ticks (Parul University lecture start: 09:30 AM) */}
        {/* Hour hand at 9:30 (pointing left-upwards) */}
        <line x1="0" y1="0" x2="-14" y2="-2" stroke="#38bdf8" strokeWidth="2.2" strokeLinecap="round" opacity="0.9" />
        {/* Minute hand at 30 mins (pointing straight down) */}
        <line x1="0" y1="0" x2="0" y2="18" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.95" />
        <circle cx="0" cy="0" r="2.5" fill="#ffffff" />
      </g>

      {/* 7. Bespoke Monogram: Unified Seamless "T T" with crisp 3.5px space gap */}
      {/* Left T (Time) */}
      <path
        d="
          M 24 45
          C 24 42.24, 26.24 40, 29 40
          L 59 40
          C 61.2 40, 62.5 41.5, 62.5 45
          C 62.5 48.5, 61.2 50, 59 50
          L 48.5 50
          L 48.5 84
          C 48.5 86.76, 46.26 89, 43.5 89
          C 40.74 89, 38.5 86.76, 38.5 84
          L 38.5 50
          L 29 50
          C 26.24 50, 24 47.76, 24 45
          Z"
        fill="url(#tt-t1-grad)"
        filter="url(#tt-glyph-shadow)"
      />

      {/* Right T (Table) */}
      <path
        d="
          M 65.5 45
          C 65.5 41.5, 66.8 40, 69 40
          L 99 40
          C 101.76 40, 104 42.24, 104 45
          C 104 47.76, 101.76 50, 99 50
          L 89.5 50
          L 89.5 84
          C 89.5 86.76, 87.26 89, 84.5 89
          C 81.74 89, 79.5 86.76, 79.5 84
          L 79.5 50
          L 69 50
          C 66.8 50, 65.5 48.5, 65.5 45
          Z"
        fill="url(#tt-t2-grad)"
        filter="url(#tt-glyph-shadow)"
      />

      {/* 8. Micro Timetable Active Slot Pills at Bottom */}
      <g opacity="0.9">
        <rect x="28" y="94" width="22" height="3.5" rx="1.75" fill="#10b981" />
        <rect x="53" y="94" width="22" height="3.5" rx="1.75" fill="#38bdf8" />
        <rect x="78" y="94" width="22" height="3.5" rx="1.75" fill="#f59e0b" />
      </g>

      {/* 9. Live Pulse Beacon (Top Right Corner) */}
      <g filter="url(#tt-beacon-glow)">
        <circle
          cx="106"
          cy="22"
          r="7.5"
          fill="#10b981"
          fillOpacity="0.25"
          className={animated ? 'animate-pulse' : undefined}
        />
        <circle cx="106" cy="22" r="4.5" fill="#10b981" />
        <circle cx="106" cy="22" r="2" fill="#ffffff" />
      </g>
    </svg>
  );
};
