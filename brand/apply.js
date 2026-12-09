// RAUFZEN branding layer
// Runs locally at deploy time and during code syncs. Nothing here depends on
// upstream files staying untouched, so new code can be pulled in at any time.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const brand = JSON.parse(fs.readFileSync(path.join(here, 'brand.json'), 'utf8'));

const repo = 'raufzen/RAUFZEN-MD-PRO';
const branch = 'main';
const project = 'RAUFZEN-MD-PRO';

const textExt = new Set(['.js', '.mjs', '.cjs', '.json', '.sh', '.yml', '.yaml', '.toml', '.env', '.example']);
const skipDirs = new Set(['.git', 'node_modules', 'session', 'data', 'temp', 'tmp', 'brand']);
const skipFiles = new Set(['README.md', 'LICENSE', 'package-lock.json']);

const read = (p) => fs.readFileSync(p, 'utf8');
const write = (p, s) => fs.writeFileSync(p, s);

// 1) Branding through .env (read by config.js at startup).
const envMap = {
  BOT_NAME: brand.botName,
  BOT_OWNER: brand.ownerName,
  OWNER_NUMBER: brand.ownerNumber,
  AUTHOR: brand.ownerName,
  PACKNAME: brand.botName,
  DESCRIPTION: `${brand.botName} — Powerful • Multi Device • Fast | WhatsApp Bot`,
  CHANNEL_LINK: brand.channelLink,
  YT_CHANNEL: brand.website,
  UPDATE_URL: `https://github.com/${repo}/archive/refs/heads/${branch}.zip`,
};

const envPath = path.join(root, '.env');
let lines = fs.existsSync(envPath) ? read(envPath).split(/\r?\n/) : [];
const envKeys = new Set(Object.keys(envMap));
lines = lines.filter((line) => {
  const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=/);
  return !(m && envKeys.has(m[1]));
});
while (lines.length && lines[lines.length - 1].trim() === '') lines.pop();
for (const [k, v] of Object.entries(envMap)) {
  lines.push(`${k}=${String(v).replace(/\r?\n/g, ' ')}`);
}
write(envPath, lines.join('\n') + '\n');

// 2) config.js defaults — keep the code itself branded.
const cfgPath = path.join(root, 'config.js');
let cfg = read(cfgPath);
const defaults = {
  BOT_NAME: brand.botName,
  BOT_OWNER: brand.ownerName,
  OWNER_NUMBER: brand.ownerNumber,
  AUTHOR: brand.ownerName,
  PACKNAME: brand.botName,
  DESCRIPTION: `${brand.botName} — Powerful • Multi Device • Fast | WhatsApp Bot`,
  CHANNEL_LINK: brand.channelLink,
  UPDATE_URL: `https://github.com/${repo}/archive/refs/heads/${branch}.zip`,
  YT_CHANNEL: brand.website,
};
for (const [key, value] of Object.entries(defaults)) {
  const re = new RegExp(`(process\\.env\\.${key}\\s*\\|\\|\\s*)(['"])[^'"]*\\2`);
  const next = cfg.replace(re, (_m, pre, q) => `${pre}${q}${value}${q}`);
  if (next !== cfg) cfg = next;
}
write(cfgPath, cfg);

// 3) Internal identifiers that carried the previous author's name.
const idxPath = path.join(root, 'index.js');
if (fs.existsSync(idxPath)) {
  let idx = read(idxPath);
  idx = idx.replace(/global\.botname\s*=\s*config\.botName\s*\|\|\s*["'][^"']*["']/, `global.botname = config.botName || "${brand.botName}"`);
  idx = idx.replace(/QasimDev/g, 'RaufzenDev');
  write(idxPath, idx);
}

// 3b) A self-contained Dockerfile (no external bot image / clone at build time).
const dockerfile = `FROM node:22-slim

WORKDIR /root/${project}

COPY . .
RUN npm install --no-audit --no-fund

EXPOSE 5000
CMD ["npm", "start"]
`;
write(path.join(root, 'Dockerfile'), dockerfile);

// 4) Scrub old project identity from every text/config file.
const reps = [
  [/https:\/\/raw\.githubusercontent\.com\/GlobalTechInfo\/MEGA-MD\//g, `https://raw.githubusercontent.com/${repo}/`],
  [/https:\/\/github\.com\/GlobalTechInfo\/MEGA-MD/g, `https://github.com/${repo}`],
  [/https:\/\/youtube\.com\/@GlobalTechInfo/g, brand.youtubeLink],
  [/GlobalTechInfo\/MEGA-MD_/g, 'RAUFZEN/RAUFZEN-MD-PRO_'],
  [/GlobalTechInfo/g, 'RAUFZEN'],
  [/GlobalTech/g, 'RAUFZEN'],
  [/MEGA-MD/g, project],
  [/mega-md/g, 'raufzen-md-pro'],
  [/QasimDev/g, 'RaufzenDev'],
  [/QasimAny/g, 'RaufzenAny'],
  [/Qasim Ali/g, brand.ownerName],
  [/\bQasim\b/g, brand.ownerName],
];

function scrub(file) {
  const src = read(file);
  let out = src;
  for (const [re, to] of reps) out = out.replace(re, to);
  if (out !== src) write(file, out);
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!skipDirs.has(entry.name)) walk(p);
      continue;
    }
    if (skipFiles.has(entry.name)) continue;
    if (!textExt.has(path.extname(entry.name))) continue;
    scrub(p);
  }
}

walk(root);

// 5) package.json metadata (cosmetic, safe to rewrite locally).
const pkgPath = path.join(root, 'package.json');
const pkg = JSON.parse(read(pkgPath));
pkg.name = 'raufzen-md-pro';
pkg.description = `${brand.botName} — Powerful • Multi Device • Fast | WhatsApp bot`;
pkg.author = brand.ownerName;
pkg.homepage = brand.website;
pkg.repository = { type: 'git', url: `https://github.com/${repo}.git` };
pkg.bugs = { url: `https://github.com/${repo}/issues` };
write(pkgPath, JSON.stringify(pkg, null, 2) + '\n');

console.log(`[brand] ${brand.botName} ready`);
