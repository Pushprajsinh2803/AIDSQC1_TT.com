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

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      width={size}
      height={size}
      fill="none"
      aria-label={`PU Timetable Logo (${isFemale ? 'Sakura Flower' : 'Thunderbolt'} - ${isDark ? 'Dark Mode' : 'Light Mode'})`}
      className={`select-none transition-all duration-300 ${className}`}
    >
      <defs>
        {/* ============================================================ */}
        {/* MODE 1: BOY LIGHT (⚡ Electric Sky) */}
        {/* ============================================================ */}
        <linearGradient id="logo-bl-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="50%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#4338ca" />
        </linearGradient>

        <linearGradient id="logo-bl-rim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="40%" stopColor="#bae6fd" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#818cf8" stopOpacity="0.4" />
        </linearGradient>

        <linearGradient id="logo-bl-bolt" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="35%" stopColor="#fef08a" />
          <stop offset="70%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>

        <linearGradient id="logo-bl-bolt-facet" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.2" />
        </linearGradient>

        <filter id="logo-bl-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#1e3a8a" floodOpacity="0.38" />
        </filter>

        <filter id="logo-bl-bolt-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="3.5" stdDeviation="3.5" floodColor="#1e1b4b" floodOpacity="0.45" />
        </filter>

        {/* ============================================================ */}
        {/* MODE 2: BOY DARK (⚡ Cyber Midnight Thunder) */}
        {/* ============================================================ */}
        <linearGradient id="logo-bd-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#030712" />
          <stop offset="45%" stopColor="#0b1329" />
          <stop offset="100%" stopColor="#1e1b4b" />
        </linearGradient>

        <radialGradient id="logo-bd-flare-cyan" cx="80%" cy="20%" r="65%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.5" />
          <stop offset="50%" stopColor="#6366f1" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#030712" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="logo-bd-flare-violet" cx="20%" cy="80%" r="60%">
          <stop offset="0%" stopColor="#a855f7" stopOpacity="0.4" />
          <stop offset="60%" stopColor="#4338ca" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#030712" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="logo-bd-rim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="35%" stopColor="#38bdf8" stopOpacity="0.8" />
          <stop offset="70%" stopColor="#818cf8" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#c084fc" stopOpacity="0.4" />
        </linearGradient>

        <linearGradient id="logo-bd-bolt" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#67e8f9" />
          <stop offset="40%" stopColor="#38bdf8" />
          <stop offset="75%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#a855f7" />
        </linearGradient>

        <filter id="logo-bd-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#020617" floodOpacity="0.75" />
        </filter>

        <filter id="logo-bd-neon-bolt" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#38bdf8" floodOpacity="0.8" />
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#1e1b4b" floodOpacity="0.9" />
        </filter>

        {/* ============================================================ */}
        {/* MODE 3: GIRL LIGHT (🌸 Sakura Blossom) */}
        {/* ============================================================ */}
        <linearGradient id="logo-gl-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fda4af" />
          <stop offset="40%" stopColor="#fb7185" />
          <stop offset="75%" stopColor="#f43f5e" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>

        <radialGradient id="logo-gl-flare" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#fb7185" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="logo-gl-rim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="40%" stopColor="#fed7aa" stopOpacity="0.6" />
          <stop offset="80%" stopColor="#fbcfe8" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.3" />
        </linearGradient>

        <linearGradient id="logo-gl-petal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="35%" stopColor="#ffe4e6" />
          <stop offset="75%" stopColor="#f472b6" />
          <stop offset="100%" stopColor="#e11d48" />
        </linearGradient>

        <linearGradient id="logo-gl-stamen" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="40%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>

        <filter id="logo-gl-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#9f1239" floodOpacity="0.3" />
        </filter>

        <filter id="logo-gl-flower-shadow" x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="3.5" stdDeviation="3.5" floodColor="#881337" floodOpacity="0.35" />
        </filter>

        {/* ============================================================ */}
        {/* MODE 4: GIRL DARK (🌸 Velvet Midnight Sakura) */}
        {/* ============================================================ */}
        <linearGradient id="logo-gd-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1a0418" />
          <stop offset="40%" stopColor="#34092b" />
          <stop offset="80%" stopColor="#4a044e" />
          <stop offset="100%" stopColor="#581c87" />
        </linearGradient>

        <radialGradient id="logo-gd-flare-pink" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#ff2d78" stopOpacity="0.5" />
          <stop offset="60%" stopColor="#ec4899" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#1a0418" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="logo-gd-flare-lavender" cx="20%" cy="20%" r="50%">
          <stop offset="0%" stopColor="#e879f9" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#1a0418" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="logo-gd-rim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="35%" stopColor="#f472b6" stopOpacity="0.85" />
          <stop offset="70%" stopColor="#ec4899" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#c084fc" stopOpacity="0.5" />
        </linearGradient>

        <linearGradient id="logo-gd-petal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="30%" stopColor="#fbcfe8" />
          <stop offset="65%" stopColor="#f43f5e" />
          <stop offset="100%" stopColor="#c026d3" />
        </linearGradient>

        <filter id="logo-gd-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#000000" floodOpacity="0.75" />
        </filter>

        <filter id="logo-gd-neon-flower" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#ff2d78" floodOpacity="0.85" />
          <feDropShadow dx="0" dy="3.5" stdDeviation="3" floodColor="#2e0821" floodOpacity="0.9" />
        </filter>

        {/* Global Optical Glass Sheen (Top Half Lens) */}
        <linearGradient id="logo-global-glass" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.38" />
          <stop offset="35%" stopColor="#ffffff" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        {/* Reusable Sakura Petal Path (centered at 64,64 pointing UP with iconic cleft) */}
        <path
          id="sakura-petal-shape"
          d="M 64 64 C 52 47, 45 31, 57 23 C 59.8 21, 62 23.5, 63.5 25.5 L 64 26 L 64.5 25.5 C 66 23.5, 68.2 21, 71 23 C 83 31, 76 47, 64 64 Z"
        />
      </defs>

      {/* ============================================================ */}
      {/* 1. SQUIRCLE CANVAS BACKGROUND & GLOW ACCORDING TO MODE */}
      {/* ============================================================ */}
      {!isFemale && !isDark && (
        <>
          {/* Boy Light Canvas */}
          <rect x="4" y="4" width="120" height="120" rx="30" ry="30" fill="url(#logo-bl-bg)" filter="url(#logo-bl-shadow)" />
          {/* Subtle Speed & Timetable Geometric Lines */}
          <line x1="24" y1="20" x2="104" y2="20" stroke="#ffffff" strokeWidth="0.75" strokeOpacity="0.18" />
          <line x1="24" y1="108" x2="104" y2="108" stroke="#ffffff" strokeWidth="0.75" strokeOpacity="0.18" />
          <line x1="20" y1="24" x2="20" y2="104" stroke="#ffffff" strokeWidth="0.75" strokeOpacity="0.18" />
          <line x1="108" y1="24" x2="108" y2="104" stroke="#ffffff" strokeWidth="0.75" strokeOpacity="0.18" />
          {/* Inner Rim Highlight */}
          <rect x="4.75" y="4.75" width="118.5" height="118.5" rx="29.25" ry="29.25" fill="none" stroke="url(#logo-bl-rim)" strokeWidth="1.5" />
        </>
      )}

      {!isFemale && isDark && (
        <>
          {/* Boy Dark Canvas */}
          <rect x="4" y="4" width="120" height="120" rx="30" ry="30" fill="url(#logo-bd-bg)" filter="url(#logo-bd-shadow)" />
          <rect x="4" y="4" width="120" height="120" rx="30" ry="30" fill="url(#logo-bd-flare-cyan)" />
          <rect x="4" y="4" width="120" height="120" rx="30" ry="30" fill="url(#logo-bd-flare-violet)" />
          {/* Cyber Micro-Grid Nodes */}
          <circle cx="24" cy="24" r="1.5" fill="#38bdf8" fillOpacity="0.4" />
          <circle cx="104" cy="24" r="1.5" fill="#38bdf8" fillOpacity="0.4" />
          <circle cx="24" cy="104" r="1.5" fill="#818cf8" fillOpacity="0.4" />
          <circle cx="104" cy="104" r="1.5" fill="#818cf8" fillOpacity="0.4" />
          {/* Neon Rim Highlight */}
          <rect x="4.75" y="4.75" width="118.5" height="118.5" rx="29.25" ry="29.25" fill="none" stroke="url(#logo-bd-rim)" strokeWidth="1.5" />
        </>
      )}

      {isFemale && !isDark && (
        <>
          {/* Girl Light Canvas */}
          <rect x="4" y="4" width="120" height="120" rx="30" ry="30" fill="url(#logo-gl-bg)" filter="url(#logo-gl-shadow)" />
          <rect x="4" y="4" width="120" height="120" rx="30" ry="30" fill="url(#logo-gl-flare)" />
          {/* Delicate Drifting Petal Accents */}
          <circle cx="28" cy="28" r="3" fill="#ffffff" fillOpacity="0.25" />
          <circle cx="102" cy="34" r="2" fill="#ffffff" fillOpacity="0.2" />
          <circle cx="32" cy="100" r="2.5" fill="#ffffff" fillOpacity="0.22" />
          {/* Pearl Rose Rim Highlight */}
          <rect x="4.75" y="4.75" width="118.5" height="118.5" rx="29.25" ry="29.25" fill="none" stroke="url(#logo-gl-rim)" strokeWidth="1.5" />
        </>
      )}

      {isFemale && isDark && (
        <>
          {/* Girl Dark Canvas */}
          <rect x="4" y="4" width="120" height="120" rx="30" ry="30" fill="url(#logo-gd-bg)" filter="url(#logo-gd-shadow)" />
          <rect x="4" y="4" width="120" height="120" rx="30" ry="30" fill="url(#logo-gd-flare-pink)" />
          <rect x="4" y="4" width="120" height="120" rx="30" ry="30" fill="url(#logo-gd-flare-lavender)" />
          {/* Floating Neon Sparkle Points */}
          <circle cx="26" cy="28" r="1.5" fill="#f472b6" fillOpacity="0.6" />
          <circle cx="102" cy="32" r="1.5" fill="#c084fc" fillOpacity="0.6" />
          <circle cx="34" cy="98" r="1.5" fill="#ff2d78" fillOpacity="0.6" />
          {/* Neon Orchid Rim Highlight */}
          <rect x="4.75" y="4.75" width="118.5" height="118.5" rx="29.25" ry="29.25" fill="none" stroke="url(#logo-gd-rim)" strokeWidth="1.5" />
        </>
      )}

      {/* Optical Curved Glass Sheen (Lens Highlight across all modes) */}
      <path 
        d="M 6 34 C 6 18, 18 6, 34 6 L 94 6 C 110 6, 122 18, 122 34 C 122 45, 96 60, 64 60 C 32 60, 6 45, 6 34 Z" 
        fill="url(#logo-global-glass)" 
      />

      {/* ============================================================ */}
      {/* 2. CENTER EMBLEM (ALTERS BY GENDER & THEME MODE) */}
      {/* ============================================================ */}

      {/* A) BOY LIGHT: Polished Solar Thunderbolt */}
      {!isFemale && !isDark && (
        <g filter="url(#logo-bl-bolt-shadow)">
          {/* Main Thunderbolt */}
          <path
            d="M 68 18 L 36 64 L 59 64 L 46 110 L 92 56 L 69 56 L 83 18 Z"
            fill="url(#logo-bl-bolt)"
          />
          {/* Polished Glass Facet Reflection */}
          <path
            d="M 68 18 L 36 64 L 59 64 L 56 78 L 73 56 L 69 56 L 83 18 Z"
            fill="url(#logo-bl-bolt-facet)"
          />
          {/* Energy Core Accent Spark */}
          <circle cx="64" cy="60" r="2.5" fill="#ffffff" fillOpacity="0.9" />
        </g>
      )}

      {/* B) BOY DARK: Neon Glowing Cyber Thunderbolt */}
      {!isFemale && isDark && (
        <g filter="url(#logo-bd-neon-bolt)">
          {/* Outer Glowing Bolt */}
          <path
            d="M 68 18 L 36 64 L 59 64 L 46 110 L 92 56 L 69 56 L 83 18 Z"
            fill="url(#logo-bd-bolt)"
          />
          {/* Core White Laser Strike */}
          <path
            d="M 69 24 L 45 61 L 62 61 L 53 98 L 84 59 L 68 59 L 79 24 Z"
            fill="#ffffff"
            fillOpacity="0.8"
          />
        </g>
      )}

      {/* C) GIRL LIGHT: Blooming 5-Petal Sakura Flower */}
      {isFemale && !isDark && (
        <g filter="url(#logo-gl-flower-shadow)">
          {/* 5 Petals evenly arranged with classic sakura cleft */}
          <use href="#sakura-petal-shape" fill="url(#logo-gl-petal)" />
          <use href="#sakura-petal-shape" fill="url(#logo-gl-petal)" transform="rotate(72 64 64)" />
          <use href="#sakura-petal-shape" fill="url(#logo-gl-petal)" transform="rotate(144 64 64)" />
          <use href="#sakura-petal-shape" fill="url(#logo-gl-petal)" transform="rotate(216 64 64)" />
          <use href="#sakura-petal-shape" fill="url(#logo-gl-petal)" transform="rotate(288 64 64)" />

          {/* Golden Pistil & Stamen Center */}
          <circle cx="64" cy="64" r="7" fill="url(#logo-gl-stamen)" />
          {/* 5 Delicate Stamen Dots into Petals */}
          <circle cx="64" cy="53" r="1.8" fill="#fef08a" />
          <circle cx="74.5" cy="60.5" r="1.8" fill="#fef08a" />
          <circle cx="70.5" cy="73" r="1.8" fill="#fef08a" />
          <circle cx="57.5" cy="73" r="1.8" fill="#fef08a" />
          <circle cx="53.5" cy="60.5" r="1.8" fill="#fef08a" />
          {/* Pure White Dew Drop Core */}
          <circle cx="64" cy="64" r="2.5" fill="#ffffff" />
        </g>
      )}

      {/* D) GIRL DARK: Luminous Neon Velvet Sakura Flower */}
      {isFemale && isDark && (
        <g filter="url(#logo-gd-neon-flower)">
          {/* 5 Luminous Petals */}
          <use href="#sakura-petal-shape" fill="url(#logo-gd-petal)" />
          <use href="#sakura-petal-shape" fill="url(#logo-gd-petal)" transform="rotate(72 64 64)" />
          <use href="#sakura-petal-shape" fill="url(#logo-gd-petal)" transform="rotate(144 64 64)" />
          <use href="#sakura-petal-shape" fill="url(#logo-gd-petal)" transform="rotate(216 64 64)" />
          <use href="#sakura-petal-shape" fill="url(#logo-gd-petal)" transform="rotate(288 64 64)" />

          {/* Center Glowing Solar Amber Core */}
          <circle cx="64" cy="64" r="7.5" fill="#f59e0b" />
          <circle cx="64" cy="64" r="5" fill="#fef08a" />
          {/* 5 Neon Stamen Beads */}
          <circle cx="64" cy="52" r="2" fill="#ffffff" />
          <circle cx="75.5" cy="60" r="2" fill="#ffffff" />
          <circle cx="71" cy="73.5" r="2" fill="#ffffff" />
          <circle cx="57" cy="73.5" r="2" fill="#ffffff" />
          <circle cx="52.5" cy="60" r="2" fill="#ffffff" />
          <circle cx="64" cy="64" r="2" fill="#ffffff" />
        </g>
      )}
    </svg>
  );
};
