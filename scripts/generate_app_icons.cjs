const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');

// Clean, aesthetic, simple TT squircle logo
const simpleAppLogoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="512" height="512" fill="none">
  <defs>
    <!-- Rich Indigo-Violet Gradient -->
    <linearGradient id="bgIndigo" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3730a3" />
      <stop offset="45%" stop-color="#4f46e5" />
      <stop offset="100%" stop-color="#6366f1" />
    </linearGradient>

    <!-- Subtle Inner Bevel Highlight -->
    <linearGradient id="rimLight" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.6" />
      <stop offset="40%" stop-color="#a5b4fc" stop-opacity="0.3" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.1" />
    </linearGradient>

    <!-- Subtle Top Sheen -->
    <linearGradient id="sheenGrad" x1="50%" y1="0%" x2="50%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.25" />
      <stop offset="40%" stop-color="#ffffff" stop-opacity="0.05" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
    </linearGradient>

    <!-- Drop Shadow on Squircle -->
    <filter id="appShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="7" stdDeviation="6" flood-color="#090d16" flood-opacity="0.35" />
    </filter>

    <!-- Drop Shadow on TT Monogram -->
    <filter id="ttShadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="2.5" stdDeviation="2.5" flood-color="#020617" flood-opacity="0.3" />
    </filter>
  </defs>

  <!-- Squircle Base -->
  <rect x="4" y="4" width="120" height="120" rx="30" ry="30" fill="url(#bgIndigo)" filter="url(#appShadow)" />

  <!-- Subtle Top Glass Reflection -->
  <path d="M 6 36 C 6 18, 18 6, 36 6 L 92 6 C 110 6, 122 18, 122 36 C 122 46, 96 60, 64 60 C 32 60, 6 48, 6 36 Z" fill="url(#sheenGrad)" />

  <!-- Inner Bevel Border -->
  <rect x="4.75" y="4.75" width="118.5" height="118.5" rx="29.25" ry="29.25" fill="none" stroke="url(#rimLight)" stroke-width="1.5" />

  <!-- TT Monogram Group -->
  <g filter="url(#ttShadow)" fill="#ffffff">
    <!-- Left T -->
    <rect x="22" y="38" width="38" height="12" rx="6" />
    <rect x="35" y="44" width="12" height="46" rx="6" />

    <!-- Right T -->
    <rect x="68" y="38" width="38" height="12" rx="6" />
    <rect x="81" y="44" width="12" height="46" rx="6" />
  </g>
</svg>`;

async function run() {
  fs.writeFileSync(path.join(publicDir, 'logo.svg'), simpleAppLogoSvg);
  fs.writeFileSync(path.join(publicDir, 'favicon.svg'), simpleAppLogoSvg);

  const svgBuffer = Buffer.from(simpleAppLogoSvg);

  await sharp(svgBuffer)
    .resize(512, 512)
    .png()
    .toFile(path.join(publicDir, 'icon-512.png'));

  await sharp(svgBuffer)
    .resize(192, 192)
    .png()
    .toFile(path.join(publicDir, 'icon-192.png'));

  await sharp(svgBuffer)
    .resize(180, 180)
    .png()
    .toFile(path.join(publicDir, 'apple-touch-icon.png'));

  console.log('✅ Generated clean simple TT app icons for public/ (logo.svg, favicon.svg, icon-512.png, icon-192.png, apple-touch-icon.png)');
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
