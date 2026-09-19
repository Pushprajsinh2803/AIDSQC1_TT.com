const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');

// Exactly based on user reference: C:\Users\pushprajsinh\OneDrive\Pictures\logoofTT.jpeg
// Enhanced with aesthetic luxury squircle, architectural grid, and multi-stop color grading
const ultimateTTLogoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="1024" height="1024" fill="none">
  <defs>
    <!-- Deep Cosmic Twilight Canvas -->
    <linearGradient id="ultBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0e0c28" />
      <stop offset="30%" stop-color="#19194d" />
      <stop offset="68%" stop-color="#2c2a7e" />
      <stop offset="100%" stop-color="#4c1d95" />
    </linearGradient>

    <!-- Top-Right Cyan Radiance Flare -->
    <radialGradient id="ultFlareCyan" cx="82%" cy="18%" r="65%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.45" />
      <stop offset="45%" stop-color="#6366f1" stop-opacity="0.2" />
      <stop offset="100%" stop-color="#0e0c28" stop-opacity="0" />
    </radialGradient>

    <!-- Bottom-Left Violet Bloom Flare -->
    <radialGradient id="ultFlareViolet" cx="18%" cy="82%" r="58%">
      <stop offset="0%" stop-color="#c084fc" stop-opacity="0.35" />
      <stop offset="50%" stop-color="#818cf8" stop-opacity="0.14" />
      <stop offset="100%" stop-color="#0e0c28" stop-opacity="0" />
    </radialGradient>

    <!-- Architectural Diamond Grid from Reference Image -->
    <pattern id="ultGrid" width="12" height="12" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
      <line x1="0" y1="0" x2="0" y2="12" stroke="#818cf8" stroke-width="0.85" stroke-opacity="0.2" />
      <line x1="0" y1="0" x2="12" y2="0" stroke="#818cf8" stroke-width="0.85" stroke-opacity="0.2" />
    </pattern>

    <!-- Precision Glass Rim Highlight -->
    <linearGradient id="ultRim" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.9" />
      <stop offset="25%" stop-color="#a5b4fc" stop-opacity="0.55" />
      <stop offset="70%" stop-color="#38bdf8" stop-opacity="0.38" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.15" />
    </linearGradient>

    <!-- Top Optical Lens Glass Sheen -->
    <linearGradient id="ultGloss" x1="50%" y1="0%" x2="50%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.42" />
      <stop offset="32%" stop-color="#ffffff" stop-opacity="0.1" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
    </linearGradient>

    <!-- Masterpiece Color Grade: Electric Cyan -> Vivid Sky -> Electric Indigo -> Orchid -->
    <linearGradient id="ultTTGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8" />
      <stop offset="32%" stop-color="#60a5fa" />
      <stop offset="68%" stop-color="#818cf8" />
      <stop offset="100%" stop-color="#c084fc" />
    </linearGradient>

    <!-- Drop Shadows for Realistic Physical Depth -->
    <filter id="ultSquircleShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="8" stdDeviation="7" flood-color="#030511" flood-opacity="0.55" />
    </filter>

    <filter id="ultGlyphShadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="4.5" stdDeviation="4" flood-color="#020617" flood-opacity="0.5" />
    </filter>
  </defs>

  <!-- 1. Squircle Canvas -->
  <rect x="4" y="4" width="120" height="120" rx="30" ry="30" fill="url(#ultBg)" filter="url(#ultSquircleShadow)" />
  <rect x="4" y="4" width="120" height="120" rx="30" ry="30" fill="url(#ultFlareCyan)" />
  <rect x="4" y="4" width="120" height="120" rx="30" ry="30" fill="url(#ultFlareViolet)" />

  <!-- 2. Diamond Grid (Reference Image Texture) -->
  <rect x="4" y="4" width="120" height="120" rx="30" ry="30" fill="url(#ultGrid)" />

  <!-- 3. Top Optical Glass Sheen -->
  <path d="M 6 34 C 6 18, 18 6, 34 6 L 94 6 C 110 6, 122 18, 122 34 C 122 45, 96 62, 64 62 C 32 62, 6 48, 6 34 Z" fill="url(#ultGloss)" />

  <!-- 4. Precision Inner Bevel Rim Highlight -->
  <rect x="4.75" y="4.75" width="118.5" height="118.5" rx="29.25" ry="29.25" fill="none" stroke="url(#ultRim)" stroke-width="1.5" />

  <!-- 5. Exactly Matched Diagonal Dual-T Monogram from Reference Image -->
  <g transform="rotate(45 64 64)" filter="url(#ultGlyphShadow)">
    <!-- Top-Right T (Crossbar + Stem pointing UP) -->
    <rect x="30" y="43.5" width="68" height="14.5" rx="3.5" fill="url(#ultTTGrad)" />
    <rect x="56.75" y="19" width="14.5" height="27" rx="3.5" fill="url(#ultTTGrad)" />

    <!-- Center Parallel Diagonal Gap of 13px -->

    <!-- Bottom-Left T (Crossbar + Stem pointing DOWN) -->
    <rect x="30" y="70" width="68" height="14.5" rx="3.5" fill="url(#ultTTGrad)" />
    <rect x="56.75" y="82" width="14.5" height="27" rx="3.5" fill="url(#ultTTGrad)" />
  </g>
</svg>`;

async function run() {
  fs.writeFileSync(path.join(publicDir, 'logo.svg'), ultimateTTLogoSvg);
  fs.writeFileSync(path.join(publicDir, 'favicon.svg'), ultimateTTLogoSvg);

  const svgBuffer = Buffer.from(ultimateTTLogoSvg);

  // 512x512 PWA App Icon
  await sharp(svgBuffer)
    .resize(512, 512)
    .png({ quality: 100, compressionLevel: 9 })
    .toFile(path.join(publicDir, 'icon-512.png'));

  // 192x192 PWA App Icon
  await sharp(svgBuffer)
    .resize(192, 192)
    .png({ quality: 100, compressionLevel: 9 })
    .toFile(path.join(publicDir, 'icon-192.png'));

  // 180x180 Apple Touch Icon
  await sharp(svgBuffer)
    .resize(180, 180)
    .png({ quality: 100, compressionLevel: 9 })
    .toFile(path.join(publicDir, 'apple-touch-icon.png'));

  console.log('✅ Generated high-quality app icons based on reference logoofTT.jpeg!');
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
