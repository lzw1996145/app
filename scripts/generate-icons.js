const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];
const iconDir = path.join(__dirname, '..', 'public', 'icons');

async function generateIcons() {
  // Create SVG buffer
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
    <rect width="512" height="512" rx="100" fill="#3b82f6"/>
    <g fill="white">
      <path d="M200 340 L100 240 L140 200 L200 260 L372 88 L412 128 Z"/>
      <circle cx="380" cy="120" r="60" opacity="0.15"/>
    </g>
    <text x="256" y="400" font-size="80" font-weight="bold" fill="white" text-anchor="middle" opacity="0.3">Todo</text>
  </svg>`;

  const svgBuffer = Buffer.from(svg);

  for (const size of sizes) {
    const filename = `icon-${size}.png`;
    const filepath = path.join(iconDir, filename);

    await sharp(svgBuffer)
      .resize(size, size)
      .png()
      .toFile(filepath);

    console.log(`Generated ${filename}`);
  }

  console.log('All icons generated successfully!');
}

generateIcons().catch(console.error);
