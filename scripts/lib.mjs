import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

export const ROOT = process.cwd();
export const THEMES_DIR = join(ROOT, 'themes');
export const INDEX_FILE = join(ROOT, 'community-themes.json');
export const RAW_BASE =
  'https://raw.githubusercontent.com/sonariumapp/sonarium-community-themes/main/themes';

export const THEME_ID = /^[a-z0-9][a-z0-9-]*$/;

export const REQUIRED = [
  'background','foreground','muted','muted-foreground','card','card-foreground',
  'popover','popover-foreground','input','input-foreground','primary',
  'primary-foreground','topbar','topbar-foreground','bottombar',
  'bottombar-foreground','sidebar-left','sidebar-left-foreground','sidebar-right',
  'sidebar-right-foreground','seekbar','seekbar-foreground','seekbar-track',
  'seekbar-track-foreground','border','border-width','ring','overlay',
  ...['red','yellow','blue','green','purple','orange','cyan'].flatMap((c) => [
    `accent-${c}`,
    `accent-${c}-foreground`,
  ]),
];

const clamp = (value) => Math.min(1, Math.max(0, value));

const hexToRgb = (value) => {
  let hex = value.slice(1);
  if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
  if (hex.length !== 6 && hex.length !== 8) return null;
  const alpha = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
  return {
    r: parseInt(hex.slice(0, 2), 16),
    g: parseInt(hex.slice(2, 4), 16),
    b: parseInt(hex.slice(4, 6), 16),
    a: alpha,
  };
};

const oklchToRgb = (value) => {
  const match = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\s*\)$/i.exec(value.trim());
  if (!match) return null;
  const L = match[2] === '%' ? Number(match[1]) / 100 : Number(match[1]);
  const C = Number(match[3]);
  const H = Number(match[4]);
  const a = match[5] === undefined ? 1 : Number(match[5]);
  const h = (H * Math.PI) / 180;
  const aa = C * Math.cos(h);
  const bb = C * Math.sin(h);
  const l_ = L + 0.3963377774 * aa + 0.2158037573 * bb;
  const m_ = L - 0.1055613458 * aa - 0.0638541728 * bb;
  const s_ = L - 0.0894841775 * aa - 1.291485548 * bb;
  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const encode = (channel) => {
    const v = clamp(channel);
    return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
  };
  return {
    r: Math.round(encode(linear[0]) * 255),
    g: Math.round(encode(linear[1]) * 255),
    b: Math.round(encode(linear[2]) * 255),
    a: clamp(a),
  };
};

const rgbToRgb = (value) => {
  const match = /^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/i.exec(value.trim());
  if (!match) return null;
  return {
    r: Number(match[1]),
    g: Number(match[2]),
    b: Number(match[3]),
    a: match[4] === undefined ? 1 : Number(match[4]),
  };
};

export const parseColor = (value) => {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed.startsWith('#')) return hexToRgb(trimmed);
  if (/^oklch\(/i.test(trimmed)) return oklchToRgb(trimmed);
  if (/^rgba?\(/i.test(trimmed)) return rgbToRgb(trimmed);
  return null;
};

const composite = (fg, bg) => ({
  r: fg.r * fg.a + bg.r * (1 - fg.a),
  g: fg.g * fg.a + bg.g * (1 - fg.a),
  b: fg.b * fg.a + bg.b * (1 - fg.a),
  a: 1,
});

const luminance = (rgb) => {
  const [r, g, b] = [rgb.r, rgb.g, rgb.b].map((v) => {
    const c = clamp(v / 255);
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a, b) => {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const checkPair = (errors, mode, vars, fgKey, bgKey, threshold) => {
  const fg = parseColor(vars[fgKey]);
  const bg = parseColor(vars[bgKey]);
  if (!fg || !bg) {
    errors.push(`${mode}: ${fgKey} / ${bgKey} is not a supported color`);
    return;
  }
  const ratio = contrast(composite(fg, bg), bg);
  if (ratio + 0.005 < threshold) {
    errors.push(
      `${mode}: ${fgKey} on ${bgKey} is ${ratio.toFixed(2)}:1, needs ${threshold}:1`,
    );
  }
};

export const validateTheme = (id, theme) => {
  const errors = [];
  const fail = (message) => errors.push(`${id}: ${message}`);
  if (!THEME_ID.test(id)) fail('filename must be lowercase letters, digits and dashes');
  if (theme.version !== 2) fail('version must be 2');
  for (const key of ['name', 'author', 'description']) {
    if (typeof theme[key] !== 'string' || !theme[key].trim()) fail(`${key} is required`);
  }
  if (!Array.isArray(theme.tags) || theme.tags.length === 0) fail('tags must be a non-empty array');
  if (!Array.isArray(theme.palette) || theme.palette.length !== 4) fail('palette must have 4 colors');
  for (const mode of ['vars', 'dark']) {
    const vars = theme[mode];
    if (!vars || typeof vars !== 'object') {
      fail(`${mode} is required`);
      continue;
    }
    const missing = REQUIRED.filter((key) => !(key in vars));
    if (missing.length) {
      fail(`${mode} is missing ${missing.slice(0, 6).join(', ')}${missing.length > 6 ? '…' : ''}`);
      continue;
    }
    for (const [key, value] of Object.entries(vars)) {
      if (typeof value !== 'string' || /[{};]/.test(value)) {
        fail(`${mode}.${key} is not a safe CSS value`);
      }
      if (/backdrop-filter|filter\s*:/i.test(value)) {
        fail(`${mode}.${key} uses blur/filter`);
      }
    }
    checkPair(errors, mode, vars, 'foreground', 'background', 4.5);
    checkPair(errors, mode, vars, 'muted-foreground', 'muted', 4.5);
    checkPair(errors, mode, vars, 'primary-foreground', 'primary', 4.5);
    checkPair(errors, mode, vars, 'seekbar', 'seekbar-track', 3);
    for (const accent of ['red','yellow','blue','green','purple','orange','cyan']) {
      checkPair(errors, mode, vars, `accent-${accent}-foreground`, `accent-${accent}`, 4.5);
    }
  }
  return errors;
};

export const listThemes = () =>
  existsSync(THEMES_DIR)
    ? readdirSync(THEMES_DIR)
        .filter((file) => file.endsWith('.json'))
        .sort()
    : [];

export const readTheme = (file) =>
  JSON.parse(readFileSync(join(THEMES_DIR, file), 'utf8'));

export const themeEntry = (file, theme) => {
  const raw = readFileSync(join(THEMES_DIR, file));
  return {
    id: file.replace(/\.json$/, ''),
    name: theme.name,
    author: theme.author,
    description: theme.description,
    tags: theme.tags,
    palette: theme.palette,
    path: `${RAW_BASE}/${file}`,
    sha256: createHash('sha256').update(raw).digest('hex'),
  };
};
