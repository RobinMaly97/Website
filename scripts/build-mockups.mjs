/**
 * Converts the numbered iPhone mockups into web-optimized WebPs for the
 * project carousels. Order = ascending number in the filename
 * (lowest number = first slide, highest = last slide).
 *
 * ChickenLove (since the 2.1 design, 27.12.2026) uses Robin's new mockups: 4096 x 3072 canvases
 * with the phone in the middle, so the phone is cut out first and the order is listed explicitly.
 *
 * Output: public/images/mockups/<app>-<index>.webp + manifest printed to console.
 *
 * Run with: npm run build:mockups
 * Only ChickenLove (leaves the other apps untouched): npm run build:mockups -- --only=chickenlove
 */
import sharp from 'sharp';
import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const SRC = '../Mockups';
const OUT = 'public/images/mockups';
const WIDTH = 560;
const ONLY = process.argv.find((a) => a.startsWith('--only='))?.slice('--only='.length);

/** [app slug, source folder] */
const apps = [
  ['timetrackerprof', 'TimeTrackerProf/iPhone_17_pro'],
  ['finkenkrug', 'Finkenkrug/iPhone_17_pro'],
];

const CL_MOCKUPS = '../ChickenLove_Post/Facebook/Gruppe_Huehnerhaltung_Anfaenger_Zuechter/Mockups';
// same order as the story on /chickenlove: Heute, Tiere, Tierprofil, Gesundheit, Ticker, Wirtschaft, Hof, Brut, Zucht, Guide
const CL_FILES = [
  'iPhone 17 Pro.png', 'iPhone 17 Pro-1.png', 'iPhone 17 Pro-7.png', 'iPhone 17 Pro-2.png', 'iPhone 17 Pro-8.png',
  'iPhone 17 Pro-3.png', 'iPhone 17 Pro-4.png', 'iPhone 17 Pro-5.png', 'iPhone 17 Pro-6.png', 'iPhone 17 Pro-9.png',
];
const CL_PHONE = { left: 1520, top: 516, width: 1056, height: 2175 };
const CL_ICON = '../iOS Apps/ChickenLove/ChickenLove/Assets.xcassets/AppIcon.appiconset/V2 A Creme 1024.png';

if (!ONLY) rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const num = (f) => Number(f.match(/-(\d+)\.png$/)?.[1] ?? NaN);

for (const [slug, dir] of apps) {
  if (ONLY && ONLY !== slug) continue;
  const files = readdirSync(join(SRC, dir))
    .filter((f) => f.endsWith('.png') && !Number.isNaN(num(f)))
    .sort((a, b) => num(a) - num(b));

  for (const [i, file] of files.entries()) {
    await sharp(join(SRC, dir, file))
      .resize({ width: WIDTH, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(`${OUT}/${slug}-${i + 1}.webp`);
  }
  console.log(`✓ ${slug}: ${files.length} Mockups (${files.join(', ')})`);
}

if (!ONLY || ONLY === 'chickenlove') {
  for (const [i, file] of CL_FILES.entries()) {
    await sharp(join(CL_MOCKUPS, file))
      .extract(CL_PHONE)
      .resize({ width: WIDTH })
      .webp({ quality: 82 })
      .toFile(`${OUT}/chickenlove-${i + 1}.webp`);
  }
  console.log(`✓ chickenlove: ${CL_FILES.length} Mockups (${CL_FILES.join(', ')})`);

  // ChickenLove app icon (two white chickens in an orange heart, since 22.12.2026)
  await sharp(CL_ICON).resize({ width: 180 }).webp({ quality: 85 }).toFile('public/images/chickenlove-icon.webp');
  await sharp(CL_ICON).resize({ width: 180 }).png({ compressionLevel: 9 }).toFile('public/images/chickenlove-icon.png');
  console.log('✓ chickenlove-icon');
}
