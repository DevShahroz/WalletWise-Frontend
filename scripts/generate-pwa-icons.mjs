import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];
const outDir = path.join('public', 'icons');
const source = path.join('public', 'walletwise-pwa-icon-512.png');

fs.mkdirSync(outDir, { recursive: true });

await Promise.all(
  sizes.map((size) =>
    sharp(source)
      .resize(size, size)
      .png()
      .toFile(path.join(outDir, `icon-${size}x${size}.png`))
  )
);

console.log('Generated PWA icons in public/icons');
