import { existsSync, readFileSync, writeFileSync } from 'node:fs';

import { INDEX_FILE, listThemes, readTheme, themeEntry } from './lib.mjs';

const check = process.argv.includes('--check');
const themes = listThemes().map((file) => themeEntry(file, readTheme(file)));
const index = { version: 1, themes };
const body = JSON.stringify(index, null, 2) + '\n';

if (check) {
  const current = existsSync(INDEX_FILE) ? readFileSync(INDEX_FILE, 'utf8') : '';
  if (current !== body) {
    console.error('community-themes.json is out of date; run npm run build.');
    process.exit(1);
  }
  console.log(`Index is up to date (${themes.length} themes).`);
  process.exit(0);
}
writeFileSync(INDEX_FILE, body);
console.log(`Wrote community-themes.json with ${themes.length} themes.`);
