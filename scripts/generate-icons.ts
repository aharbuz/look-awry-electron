/**
 * Icon generation script for LookAwry
 *
 * Generates all required icon formats from an SVG source:
 * - icon.png (1024x1024) - Master icon for distribution
 * - icon.icns - macOS app icon
 * - icon.ico - Windows app icon
 * - tray-icon.png (32x32) - Colored tray icon for Windows/Linux
 * - tray-iconTemplate.png (32x32) - Grayscale template for macOS
 *
 * Uses Lucide's "eye" icon (MIT licensed) as the base.
 *
 * Usage: npx ts-node scripts/generate-icons.ts
 */

import sharp from 'sharp';
import * as png2icons from 'png2icons';
import * as fs from 'fs';
import * as path from 'path';

const ASSETS_DIR = path.join(__dirname, '..', 'assets');

// Lucide "eye" icon SVG (MIT licensed)
// Source: https://lucide.dev/icons/eye
const EYE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/>
  <circle cx="12" cy="12" r="3"/>
</svg>`;

// App icon SVG - eye with app background
function createAppIconSvg(size: number, color: string = '#2563eb'): string {
  const padding = size * 0.15;
  const iconSize = size - padding * 2;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <!-- Background circle -->
    <circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="${color}"/>
    <!-- Eye icon (scaled and centered) -->
    <g transform="translate(${padding}, ${padding}) scale(${iconSize / 24})">
      <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="12" cy="12" r="3" fill="none" stroke="white" stroke-width="1.5"/>
    </g>
  </svg>`;
}

// Tray icon SVG - simpler for small sizes
function createTrayIconSvg(size: number, color: string = '#2563eb'): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24">
    <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="12" cy="12" r="3" fill="none" stroke="${color}" stroke-width="2"/>
  </svg>`;
}

// macOS template icon - grayscale for dark/light mode adaptation
function createTrayTemplateIconSvg(size: number): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24">
    <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="12" cy="12" r="3" fill="none" stroke="black" stroke-width="2"/>
  </svg>`;
}

async function generatePng(svg: string, outputPath: string, size: number): Promise<void> {
  await sharp(Buffer.from(svg))
    .resize(size, size)
    .png()
    .toFile(outputPath);
  console.log(`Generated: ${path.basename(outputPath)} (${size}x${size})`);
}

async function generateIcns(pngPath: string, outputPath: string): Promise<void> {
  const pngBuffer = fs.readFileSync(pngPath);
  const icnsBuffer = png2icons.createICNS(pngBuffer, png2icons.BICUBIC, 0);
  if (icnsBuffer) {
    fs.writeFileSync(outputPath, icnsBuffer);
    console.log(`Generated: ${path.basename(outputPath)}`);
  } else {
    throw new Error('Failed to generate ICNS');
  }
}

async function generateIco(pngPath: string, outputPath: string): Promise<void> {
  const pngBuffer = fs.readFileSync(pngPath);
  const icoBuffer = png2icons.createICO(pngBuffer, png2icons.BICUBIC, 0, true);
  if (icoBuffer) {
    fs.writeFileSync(outputPath, icoBuffer);
    console.log(`Generated: ${path.basename(outputPath)}`);
  } else {
    throw new Error('Failed to generate ICO');
  }
}

async function main(): Promise<void> {
  console.log('Generating LookAwry icons...\n');

  // Ensure assets directory exists
  if (!fs.existsSync(ASSETS_DIR)) {
    fs.mkdirSync(ASSETS_DIR, { recursive: true });
  }

  // 1. Generate master app icon (1024x1024)
  const appIconSvg = createAppIconSvg(1024);
  const masterIconPath = path.join(ASSETS_DIR, 'icon.png');
  await generatePng(appIconSvg, masterIconPath, 1024);

  // 2. Generate macOS .icns from master icon
  await generateIcns(masterIconPath, path.join(ASSETS_DIR, 'icon.icns'));

  // 3. Generate Windows .ico from master icon
  await generateIco(masterIconPath, path.join(ASSETS_DIR, 'icon.ico'));

  // 4. Generate tray icon for Windows/Linux (colored, 32x32)
  const trayIconSvg = createTrayIconSvg(32);
  await generatePng(trayIconSvg, path.join(ASSETS_DIR, 'tray-icon.png'), 32);

  // Also generate @2x version for high-DPI displays
  const trayIcon2xSvg = createTrayIconSvg(64);
  await generatePng(trayIcon2xSvg, path.join(ASSETS_DIR, 'tray-icon@2x.png'), 64);

  // 5. Generate macOS template tray icon (grayscale, 32x32)
  // macOS adapts template images to match dark/light mode
  const trayTemplateSvg = createTrayTemplateIconSvg(32);
  await generatePng(trayTemplateSvg, path.join(ASSETS_DIR, 'tray-iconTemplate.png'), 32);

  // Also generate @2x version for Retina displays
  const trayTemplate2xSvg = createTrayTemplateIconSvg(64);
  await generatePng(trayTemplate2xSvg, path.join(ASSETS_DIR, 'tray-iconTemplate@2x.png'), 64);

  console.log('\nAll icons generated successfully!');
  console.log(`Output directory: ${ASSETS_DIR}`);
}

main().catch((error) => {
  console.error('Error generating icons:', error);
  process.exit(1);
});
