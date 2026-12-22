import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const srcDir = path.join(root, 'src', 'styles');
const distDir = path.join(root, 'dist');
const distStylesDir = path.join(distDir, 'styles');

fs.mkdirSync(distStylesDir, { recursive: true });

for (const file of fs.readdirSync(srcDir)) {
  if (file.endsWith('.css')) {
    fs.copyFileSync(path.join(srcDir, file), path.join(distStylesDir, file));
  }
}

const bundleCss = path.join(distDir, 'fei-ui.css');
if (!fs.existsSync(bundleCss)) {
  throw new Error(`Expected ${bundleCss} to exist after Vite build`);
}

console.log('Copied standalone CSS files to dist/styles/ and verified dist/fei-ui.css');
