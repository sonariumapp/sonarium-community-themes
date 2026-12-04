import { listThemes, readTheme, validateTheme } from './lib.mjs';

const errors = [];
for (const file of listThemes()) {
  const theme = readTheme(file);
  errors.push(...validateTheme(file.replace(/\.json$/, ''), theme));
}

if (errors.length) {
  console.error('Theme validation failed:\n');
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}
console.log(`Validated ${listThemes().length} theme(s).`);
