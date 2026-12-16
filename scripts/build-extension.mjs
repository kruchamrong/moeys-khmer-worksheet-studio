import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const root = process.cwd();
const extSrc = path.join(root, 'extension');
const extDist = path.join(root, 'dist-extension');

console.log('1. Building React UI bundle for Microsoft Edge Extension...');
execSync('npx vite build --config vite.extension.config.ts', { stdio: 'inherit' });

console.log('2. Copying Manifest V3 files and icons into dist-extension/...');
const filesToCopy = ['manifest.json', 'background.js', 'popup.html', 'popup.css', 'popup.js'];
for (const f of filesToCopy) {
  fs.copyFileSync(path.join(extSrc, f), path.join(extDist, f));
}

const iconsDist = path.join(extDist, 'icons');
fs.mkdirSync(iconsDist, { recursive: true });
for (const iconFile of fs.readdirSync(path.join(extSrc, 'icons'))) {
  fs.copyFileSync(path.join(extSrc, 'icons', iconFile), path.join(iconsDist, iconFile));
}

console.log('Done! Ready-to-load Edge Extension is in dist-extension/');
