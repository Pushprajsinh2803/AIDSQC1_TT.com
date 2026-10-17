import React, { useState, useEffect } from 'react';
import { GenderMode } from '../types';

export interface AppLogoProps {
  /** Size in pixels (applies to width & height) or CSS dimension */
  size?: number | string;
  /** Extra Tailwind / CSS classes */
  className?: string;
  /** Optional gender mode override ('male' | 'female'). If omitted, auto-detects from DOM / localStorage */
  genderMode?: GenderMode;
  /** Optional dark mode override (true | false). If omitted, auto-detects from document.documentElement */
  darkMode?: boolean;
}

export const AppLogo: React.FC<AppLogoProps> = ({
  size = 40,
  className = '',
  genderMode,
  darkMode,
}) => {
  // 1. Reactive state for dark mode
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (darkMode !== undefined) return darkMode;
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });

  // 2. Reactive state for gender mode
  const [activeGender, setActiveGender] = useState<GenderMode>(() => {
    if (genderMode !== undefined) return genderMode;
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('pu-timetable-gender-mode');
      if (saved === 'female' || saved === 'male') return saved;
      const attr = document.documentElement.getAttribute('data-gender');
      if (attr === 'female' || attr === 'male') return attr;
    }
    return 'male';
  });

  // Synchronize when props change
  useEffect(() => {
    if (darkMode !== undefined) {
      setIsDark(darkMode);
    }
  }, [darkMode]);

  useEffect(() => {
    if (genderMode !== undefined) {
      setActiveGender(genderMode);
    }
  }, [genderMode]);

  // Observe document changes (classes & data-gender) so logo updates automatically
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const updateFromDom = () => {
      if (darkMode === undefined) {
        setIsDark(document.documentElement.classList.contains('dark'));
      }
      if (genderMode === undefined) {
        const attr = document.documentElement.getAttribute('data-gender');
        if (attr === 'female' || attr === 'male') {
          setActiveGender(attr);
        } else {
          const saved = localStorage.getItem('pu-timetable-gender-mode');
          if (saved === 'female' || saved === 'male') {
            setActiveGender(saved);
          }
        }
      }
    };

    updateFromDom();

    const observer = new MutationObserver(updateFromDom);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-gender'],
    });

    return () => observer.disconnect();
  }, [darkMode, genderMode]);

  const isFemale = activeGender === 'female';

  // Mode Prefix:
  // bl = Boy Light
  // bd = Boy Dark (Original Cosmic Twilight)
  // gl = Girl Light (Sakura Rose Blossom)
  // gd = Girl Dark (Midnight Velvet Orchid)
  const modeKey = isFemale 
    ? (isDark ? 'gd' : 'gl') 
    : (isDark ? 'bd' : 'bl');

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      width={size}
      height={size}
      fill="none"
      aria-label="PU Timetable App Logo"
      className={`select-none transition-transform duration-200 ${className}`}
    >
      <defs>
        {/* ================================================================ */}
        {/* 1. BOY LIGHT MODE (bl): Electric Sky & Azure Canvas             */}
        {/* ================================================================ */}
        <linearGradient id="app-logo-bl-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="35%" stopColor="#0369a1" />
          <stop offset="70%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#4338ca" />
        </linearGradient>

        <radialGradient id="app-logo-bl-flare-1" cx="82%" cy="18%" r="65%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.6" />
          <stop offset="50%" stopColor="#60a5fa" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="app-logo-bl-flare-2" cx="18%" cy="82%" r="58%">
          <stop offset="0%" stopColor="#818cf8" stopOpacity="0.45" />
          <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
        </radialGradient>

        <pattern id="app-logo-bl-grid" width="12" height="12" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="12" stroke="#bae6fd" strokeWidth="0.85" strokeOpacity="0.22" />
          <line x1="0" y1="0" x2="12" y2="0" stroke="#bae6fd" strokeWidth="0.85" strokeOpacity="0.22" />
        </pattern>

        <linearGradient id="app-logo-bl-rim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="30%" stopColor="#bae6fd" stopOpacity="0.65" />
          <stop offset="70%" stopColor="#38bdf8" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.25" />
        </linearGradient>

        <linearGradient id="app-logo-bl-tt-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="35%" stopColor="#e0f2fe" />
          <stop offset="70%" stopColor="#67e8f9" />
          <stop offset="100%" stopColor="#93c5fd" />
        </linearGradient>

        <filter id="app-logo-bl-squircle-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="7" stdDeviation="6" floodColor="#0c4a6e" floodOpacity="0.45" />
        </filter>

        <filter id="app-logo-bl-glyph-shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#082f49" floodOpacity="0.4" />
        </filter>


        {/* ================================================================ */}
        {/* 2. BOY DARK MODE (bd): The Original Cosmic Twilight Masterpiece */}
        {/* ================================================================ */}
        <linearGradient id="app-logo-bd-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0e0c28" />
          <stop offset="30%" stopColor="#19194d" />
          <stop offset="68%" stopColor="#2c2a7e" />
          <stop offset="100%" stopColor="#4c1d95" />
        </linearGradient>

        <radialGradient id="app-logo-bd-flare-1" cx="82%" cy="18%" r="65%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.45" />
          <stop offset="45%" stopColor="#6366f1" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#0e0c28" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="app-logo-bd-flare-2" cx="18%" cy="82%" r="58%">
          <stop offset="0%" stopColor="#c084fc" stopOpacity="0.35" />
          <stop offset="50%" stopColor="#818cf8" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#0e0c28" stopOpacity="0" />
        </radialGradient>

        <pattern id="app-logo-bd-grid" width="12" height="12" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="12" stroke="#818cf8" strokeWidth="0.85" strokeOpacity="0.2" />
          <line x1="0" y1="0" x2="12" y2="0" stroke="#818cf8" strokeWidth="0.85" strokeOpacity="0.2" />
        </pattern>

        <linearGradient id="app-logo-bd-rim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="25%" stopColor="#a5b4fc" stopOpacity="0.55" />
          <stop offset="70%" stopColor="#38bdf8" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.15" />
        </linearGradient>

        <linearGradient id="app-logo-bd-tt-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="32%" stopColor="#60a5fa" />
          <stop offset="68%" stopColor="#818cf8" />
          <stop offset="100%" stopColor="#c084fc" />
        </linearGradient>

        <filter id="app-logo-bd-squircle-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#030511" floodOpacity="0.55" />
        </filter>

        <filter id="app-logo-bd-glyph-shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="4.5" stdDeviation="4" floodColor="#020617" floodOpacity="0.5" />
        </filter>


        {/* ================================================================ */}
        {/* 3. GIRL LIGHT MODE (gl): Sakura Rose & Coral Blossom            */}
        {/* ================================================================ */}
        <linearGradient id="app-logo-gl-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fda4af" />
          <stop offset="32%" stopColor="#fb7185" />
          <stop offset="68%" stopColor="#f43f5e" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>

        <radialGradient id="app-logo-gl-flare-1" cx="82%" cy="18%" r="65%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="45%" stopColor="#fed7aa" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#fda4af" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="app-logo-gl-flare-2" cx="18%" cy="82%" r="58%">
          <stop offset="0%" stopColor="#f472b6" stopOpacity="0.4" />
          <stop offset="50%" stopColor="#fbcfe8" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#fda4af" stopOpacity="0" />
        </radialGradient>

        <pattern id="app-logo-gl-grid" width="12" height="12" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="12" stroke="#ffffff" strokeWidth="0.85" strokeOpacity="0.25" />
          <line x1="0" y1="0" x2="12" y2="0" stroke="#ffffff" strokeWidth="0.85" strokeOpacity="0.25" />
        </pattern>

        <linearGradient id="app-logo-gl-rim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="30%" stopColor="#ffe4e6" stopOpacity="0.75" />
          <stop offset="70%" stopColor="#fbcfe8" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.25" />
        </linearGradient>

        <linearGradient id="app-logo-gl-tt-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="35%" stopColor="#fff1f2" />
          <stop offset="70%" stopColor="#fbcfe8" />
          <stop offset="100%" stopColor="#f472b6" />
        </linearGradient>

        <filter id="app-logo-gl-squircle-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="7" stdDeviation="6" floodColor="#881337" floodOpacity="0.32" />
        </filter>

        <filter id="app-logo-gl-glyph-shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#4c0519" floodOpacity="0.35" />
        </filter>


        {/* ================================================================ */}
        {/* 4. GIRL DARK MODE (gd): Velvet Midnight Plum & Neon Fuchsia     */}
        {/* ================================================================ */}
        <linearGradient id="app-logo-gd-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1a0418" />
          <stop offset="32%" stopColor="#310829" />
          <stop offset="68%" stopColor="#4a044e" />
          <stop offset="100%" stopColor="#581c87" />
        </linearGradient>

        <radialGradient id="app-logo-gd-flare-1" cx="82%" cy="18%" r="65%">
          <stop offset="0%" stopColor="#ff2d78" stopOpacity="0.48" />
          <stop offset="45%" stopColor="#ec4899" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#1a0418" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="app-logo-gd-flare-2" cx="18%" cy="82%" r="58%">
          <stop offset="0%" stopColor="#c084fc" stopOpacity="0.4" />
          <stop offset="50%" stopColor="#a855f7" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#1a0418" stopOpacity="0" />
        </radialGradient>

        <pattern id="app-logo-gd-grid" width="12" height="12" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="12" stroke="#e879f9" strokeWidth="0.85" strokeOpacity="0.22" />
          <line x1="0" y1="0" x2="12" y2="0" stroke="#e879f9" strokeWidth="0.85" strokeOpacity="0.22" />
        </pattern>

        <linearGradient id="app-logo-gd-rim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="25%" stopColor="#f472b6" stopOpacity="0.7" />
          <stop offset="70%" stopColor="#c084fc" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.18" />
        </linearGradient>

        <linearGradient id="app-logo-gd-tt-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="30%" stopColor="#fbcfe8" />
          <stop offset="68%" stopColor="#f43f5e" />
          <stop offset="100%" stopColor="#c084fc" />
        </linearGradient>

        <filter id="app-logo-gd-squircle-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#020005" floodOpacity="0.75" />
        </filter>

        <filter id="app-logo-gd-glyph-shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="4.5" stdDeviation="4" floodColor="#1a0215" floodOpacity="0.6" />
        </filter>


        {/* Global Optical Top Lens Glass Sheen */}
        <linearGradient id="app-logo-shared-gloss" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.42" />
          <stop offset="32%" stopColor="#ffffff" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* 1. Squircle Canvas */}
      <rect 
        x="4" 
        y="4" 
        width="120" 
        height="120" 
        rx="30" 
        ry="30" 
        fill={`url(#app-logo-${modeKey}-bg)`} 
        filter={`url(#app-logo-${modeKey}-squircle-shadow)`} 
      />
      <rect 
        x="4" 
        y="4" 
        width="120" 
        height="120" 
        rx="30" 
        ry="30" 
        fill={`url(#app-logo-${modeKey}-flare-1)`} 
      />
      <rect 
        x="4" 
        y="4" 
        width="120" 
        height="120" 
        rx="30" 
        ry="30" 
        fill={`url(#app-logo-${modeKey}-flare-2)`} 
      />

      {/* 2. Architectural Diamond Grid (Reference Texture) */}
      <rect 
        x="4" 
        y="4" 
        width="120" 
        height="120" 
        rx="30" 
        ry="30" 
        fill={`url(#app-logo-${modeKey}-grid)`} 
      />

      {/* 3. Top Optical Glass Sheen */}
      <path 
        d="M 6 34 C 6 18, 18 6, 34 6 L 94 6 C 110 6, 122 18, 122 34 C 122 45, 96 62, 64 62 C 32 62, 6 48, 6 34 Z" 
        fill="url(#app-logo-shared-gloss)" 
      />

      {/* 4. Precision Inner Bevel Rim Highlight */}
      <rect 
        x="4.75" 
        y="4.75" 
        width="118.5" 
        height="118.5" 
        rx="29.25" 
        ry="29.25" 
        fill="none" 
        stroke={`url(#app-logo-${modeKey}-rim)`} 
        strokeWidth="1.5" 
      />

      {/* 5. The Exact Diagonal Dual-T Monogram from Reference Image */}
      <g transform="rotate(45 64 64)" filter={`url(#app-logo-${modeKey}-glyph-shadow)`}>
        {/* Top-Right T (Crossbar + Stem pointing UP) */}
        <rect 
          x="30" 
          y="43.5" 
          width="68" 
          height="14.5" 
          rx="3.5" 
          fill={`url(#app-logo-${modeKey}-tt-grad)`} 
        />
        <rect 
          x="56.75" 
          y="19" 
          width="14.5" 
          height="27" 
          rx="3.5" 
          fill={`url(#app-logo-${modeKey}-tt-grad)`} 
        />

        {/* Center Parallel Diagonal Gap of 13px */}

        {/* Bottom-Left T (Crossbar + Stem pointing DOWN) */}
        <rect 
          x="30" 
          y="70" 
          width="68" 
          height="14.5" 
          rx="3.5" 
          fill={`url(#app-logo-${modeKey}-tt-grad)`} 
        />
        <rect 
          x="56.75" 
          y="82" 
          width="14.5" 
          height="27" 
          rx="3.5" 
          fill={`url(#app-logo-${modeKey}-tt-grad)`} 
        />
      </g>
    </svg>
  );
};
