import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline/promises';

import { ROOT, THEMES_DIR, THEME_ID } from './lib.mjs';

const args = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    const [key, ...rest] = arg.replace(/^--/, '').split('=');
    return [key, rest.join('=')];
  }),
);
const rl = createInterface({ input: process.stdin, output: process.stdout });
const ask = async (key, label, fallback = '') => {
  if (args[key]) return args[key];
  const answer = (await rl.question(`${label}${fallback ? ` [${fallback}]` : ''}: `)).trim();
  return answer || fallback;
};

const id = await ask('id', 'Theme id (lowercase-dashes)');
if (!THEME_ID.test(id)) {
  console.error('id must be lowercase letters, digits and dashes');
  process.exit(1);
}
const name = await ask('name', 'Display name', id.replace(/-/g, ' '));
const author = await ask('author', 'Author', 'your-name');
const description = await ask('description', 'Description', 'A Sonarium community theme.');

const target = join(THEMES_DIR, `${id}.json`);
if (existsSync(target)) {
  console.error(`${target} already exists`);
  process.exit(1);
}
copyFileSync(join(ROOT, 'template', 'theme.json'), target);
const theme = JSON.parse(readFileSync(target, 'utf8'));
theme.name = name;
theme.author = author;
theme.description = description;
theme.tags = ['community'];
writeFileSync(target, JSON.stringify(theme, null, 2) + '\n');
rl.close();
console.log(`Created themes/${id}.json. Edit vars and dark, then npm run validate.`);
