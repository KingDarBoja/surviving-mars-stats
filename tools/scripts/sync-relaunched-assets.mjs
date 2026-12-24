import fs from 'node:fs';
import path from 'node:path';

const SOURCE_ROOT =
  process.env.SMR_EXTRACTOR_OUTPUT ||
  'D:/Surviving_Mars_Modding/SurvivingMarsRelaunchedAssetExtractor/output';
const TARGET_ROOT = path.resolve(process.cwd(), 'public/relaunched');
const TARGET_DATA = path.join(TARGET_ROOT, 'data');
const TARGET_ICONS = path.join(TARGET_ROOT, 'icons');

const JSON_FILES = [
  'achievements.json',
  'buildings.json',
  'colonists.json',
  'commanders.json',
  'factions.json',
  'landing_spots.json',
  'laws_and_policies.json',
  'maps.json',
  'milestones.json',
  'resources.json',
  'sponsors.json',
  'tech_tree.json',
];

const EXCLUDED_ICON_PREFIXES = ['UI/Encyclopedia/', 'UI/Messages/'];
const EXTRA_ICON_DIRS = ['UI/Icons/Logos', 'UI/IconsRemaster/Colonists'];

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function collectIconRefs(value, parentKey, out) {
  if (!value) {
    return;
  }
  if (typeof value === 'string') {
    if (
      parentKey !== 'encyclopedia_image' &&
      value.startsWith('UI/') &&
      /\.(png|jpg|webp|svg|tga)$/i.test(value) &&
      !EXCLUDED_ICON_PREFIXES.some((prefix) => value.startsWith(prefix))
    ) {
      out.add(value.replace(/\.tga$/i, '.png'));
    }
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      collectIconRefs(item, parentKey, out);
    }
    return;
  }
  if (typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      collectIconRefs(v, k, out);
    }
  }
}

function compactMapCoordinates() {
  const srcPath = path.join(SOURCE_ROOT, 'map_coordinates.json');
  const raw = JSON.parse(fs.readFileSync(srcPath, 'utf8'));

  const blankMaps = [];
  const blankMapIndex = new Map();
  const locales = [];
  const localeIndex = new Map();

  const getMapId = (name) => {
    let idx = blankMapIndex.get(name);
    if (idx === undefined) {
      idx = blankMaps.length;
      blankMapIndex.set(name, idx);
      blankMaps.push(name);
    }
    return idx;
  };

  const getLocaleId = (name) => {
    const key = name ?? '';
    let idx = localeIndex.get(key);
    if (idx === undefined) {
      idx = locales.length;
      localeIndex.set(key, idx);
      locales.push(key);
    }
    return idx;
  };

  const coordinates = raw.coordinates.map((c) => [
    c.id,
    c.lat,
    c.lon,
    c.altitude_m,
    c.temperature_c,
    getLocaleId(c.locale_name),
    c.terrain_type_raw,
    c.resources.metals.rating,
    c.resources.metals.raw,
    c.resources.concrete.rating,
    c.resources.concrete.raw,
    c.resources.water.rating,
    c.resources.water.raw,
    c.threats.dust_devils.rating,
    c.threats.dust_devils.raw,
    c.threats.dust_storms.rating,
    c.threats.dust_storms.raw,
    c.threats.meteors.rating,
    c.threats.meteors.raw,
    c.threats.cold_waves.rating,
    c.threats.cold_waves.raw,
    Array.isArray(c.landing_spots) ? c.landing_spots : [],
    Array.isArray(c.eligible_blank_maps)
      ? c.eligible_blank_maps.map(getMapId)
      : [],
  ]);

  const payload = {
    schema_version: raw.schema_version,
    step_degrees: raw.step_degrees,
    total_coordinates: raw.total_coordinates,
    blank_maps: blankMaps,
    locales,
    coordinates,
  };

  const destPath = path.join(TARGET_DATA, 'map_coordinates.compact.json');
  const serialized = JSON.stringify(payload);
  fs.writeFileSync(destPath, serialized, 'utf8');
  return {
    rows: coordinates.length,
    blankMaps: blankMaps.length,
    locales: locales.length,
    bytes: Buffer.byteLength(serialized, 'utf8'),
  };
}

function main() {
  if (!fs.existsSync(SOURCE_ROOT)) {
    console.error(`Extractor output directory not found: ${SOURCE_ROOT}`);
    process.exit(1);
  }

  ensureDir(TARGET_DATA);
  ensureDir(TARGET_ICONS);

  const iconRefs = new Set();
  let jsonBytes = 0;

  for (const filename of JSON_FILES) {
    const src = path.join(SOURCE_ROOT, filename);
    const dest = path.join(TARGET_DATA, filename);
    const raw = fs.readFileSync(src, 'utf8');
    fs.writeFileSync(dest, raw, 'utf8');
    jsonBytes += Buffer.byteLength(raw, 'utf8');
    collectIconRefs(JSON.parse(raw), '', iconRefs);
  }

  const compactStats = compactMapCoordinates();

  // Include extra icon directories if present (e.g., sponsor logos, colonist portraits)
  for (const relDir of EXTRA_ICON_DIRS) {
    const absDir = path.join(SOURCE_ROOT, 'icons', relDir);
    if (!fs.existsSync(absDir)) {
      continue;
    }
    for (const entry of fs.readdirSync(absDir, { withFileTypes: true })) {
      if (entry.isFile() && /\.(png|jpg|webp|svg)$/i.test(entry.name)) {
        iconRefs.add(`${relDir}/${entry.name}`);
      }
    }
  }

  let copiedIcons = 0;
  let missingIcons = 0;
  let iconBytes = 0;
  const missingList = [];

  for (const relIcon of iconRefs) {
    const srcIcon = path.join(SOURCE_ROOT, 'icons', relIcon);
    if (!fs.existsSync(srcIcon)) {
      missingIcons++;
      missingList.push(relIcon);
      continue;
    }
    const destIcon = path.join(TARGET_ICONS, relIcon);
    ensureDir(path.dirname(destIcon));
    fs.copyFileSync(srcIcon, destIcon);
    copiedIcons++;
    iconBytes += fs.statSync(destIcon).size;
  }

  console.log('Relaunched asset sync complete:');
  console.log(
    `  JSON datasets: ${JSON_FILES.length} files (${(jsonBytes / 1024 / 1024).toFixed(2)} MB)`,
  );
  console.log(
    `  Compacted map_coordinates: ${compactStats.rows} rows, ${compactStats.blankMaps} maps, ${compactStats.locales} locales (${(compactStats.bytes / 1024 / 1024).toFixed(2)} MB)`,
  );
  console.log(
    `  Icons copied: ${copiedIcons} files (${(iconBytes / 1024 / 1024).toFixed(2)} MB), missing: ${missingIcons}`,
  );
  if (missingList.length > 0) {
    console.log('  Missing icon refs (fallback badges will be used):');
    for (const m of missingList) {
      console.log(`    - ${m}`);
    }
  }
}

main();
