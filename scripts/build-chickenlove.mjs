/**
 * Builds the web assets for the ChickenLove landing page (/chickenlove), version 2.1 design.
 * Sources (all outside the repo, so run this locally and commit the output):
 *  - Robin's 2.0 iPhone 17 Pro mockups (Facebook post, 27.12.2026), 4096 x 3072, phone in the middle
 *  - the double mockup from the Christmas spot (Heute + Tiere, tilted) for the hero
 *  - the new app icon (since 22.12.2026) and the website preview image (from titelbild.py --og)
 *
 * Output: public/images/chickenlove/*.webp / *.png / og.jpg
 * Existing files with the same name are overwritten, nothing else is deleted.
 *
 * Run with: npm run build:chickenlove
 */
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const MOCKUPS = '../ChickenLove_Post/Facebook/Gruppe_Huehnerhaltung_Anfaenger_Zuechter/Mockups';
const DOUBLE = '../WerbeSpot/Spot3_2.0_Weihnachten/Mockups/07_Doppel_Endkarte.png';
const ICON = '../iOS Apps/ChickenLove/ChickenLove/Assets.xcassets/AppIcon.appiconset/V2 A Creme 1024.png';
const PREVIEW = '../ChickenLove_Post/Facebook/Seite_Neues_Design_2.0/ChickenLove_Website_Vorschaubild_1640x856.png';
const OUT = 'public/images/chickenlove';

mkdirSync(OUT, { recursive: true });

// The phone sits at the same spot in every mockup (opaque area 1520,516 to 2576,2691, i.e. 1056 x 2175).
const PHONE = { left: 1520, top: 516, width: 1056, height: 2175 };

/** [output name, mockup file] in the order of the story on the page */
const screens = [
  ['screen-heute', 'iPhone 17 Pro.png'],
  ['screen-tiere', 'iPhone 17 Pro-1.png'],
  ['screen-profil', 'iPhone 17 Pro-7.png'],
  ['screen-gesundheit', 'iPhone 17 Pro-2.png'],
  ['screen-ticker', 'iPhone 17 Pro-8.png'],
  ['screen-wirtschaft', 'iPhone 17 Pro-3.png'],
  ['screen-hof', 'iPhone 17 Pro-4.png'],
  ['screen-brut', 'iPhone 17 Pro-5.png'],
  ['screen-zucht', 'iPhone 17 Pro-6.png'],
  ['screen-guide', 'iPhone 17 Pro-9.png'],
];

for (const [name, file] of screens) {
  await sharp(join(MOCKUPS, file)).extract(PHONE).resize({ width: 640 }).webp({ quality: 84 }).toFile(`${OUT}/${name}.webp`);
  console.log(`✓ ${name}`);
}

// Hero: the two tilted phones of the double mockup, cut apart so they can move separately.
// Together they span 1100,450 to 3054,2598 (1954 x 2148); the CSS places them with the same proportions.
const heroParts = [
  ['hero-heute', { left: 1100, top: 450, width: 852, height: 1934 }],
  ['hero-tiere', { left: 2202, top: 652, width: 852, height: 1946 }],
];
for (const [name, region] of heroParts) {
  await sharp(DOUBLE).extract(region).resize({ width: 600 }).webp({ quality: 86 }).toFile(`${OUT}/${name}.webp`);
  console.log(`✓ ${name}`);
}

// App icon (two white chickens in an orange heart) + favicons
await sharp(ICON).resize({ width: 256 }).webp({ quality: 90 }).toFile(`${OUT}/icon.webp`);
await sharp(ICON).resize({ width: 512 }).png().toFile(`${OUT}/icon-512.png`);
await sharp(ICON).resize({ width: 180 }).png().toFile(`${OUT}/icon-180.png`);
await sharp(ICON).resize({ width: 32 }).png().toFile(`${OUT}/icon-32.png`);
console.log('✓ icon');

// Robin's portrait for the "Herzensprojekt" section (square, face in the upper part of the photo)
await sharp('public/images/profile.jpg')
  .extract({ left: 0, top: 60, width: 880, height: 880 })
  .resize({ width: 320 })
  .webp({ quality: 84 })
  .toFile(`${OUT}/robin.webp`);
console.log('✓ robin');

// Social preview (Open Graph), same design as the new Facebook cover
await sharp(PREVIEW).resize({ width: 1200, height: 630, fit: 'cover' }).jpeg({ quality: 86 }).toFile(`${OUT}/og.jpg`);
console.log('✓ og');
