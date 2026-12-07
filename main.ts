import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = dirname(fileURLToPath(import.meta.url));
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
if (output === root || root.startsWith(output + '/') || root.startsWith(output + '\\') || output.startsWith(join(root, 'game')) || output.startsWith(join(root, 'screenshots')) || output.startsWith(join(root, 'vendor'))) {
  throw new Error('Choose an output directory outside the game source.');
}
mkdirSync(output, { recursive: true });
// Only replace our own output subtrees, so old assets never leak into a new dossier.
for (const name of ['game', 'screenshots', 'dossier.json']) {
  const path = join(output, name);
  if (existsSync(path)) rmSync(path, { recursive: true });
}
function validatePlainFiles(directory: string): void {
  for (const name of readdirSync(directory).sort()) {
    const path = join(directory, name);
    const stat = lstatSync(path);
    if (stat.isSymbolicLink() || (!stat.isFile() && !stat.isDirectory())) {
      throw new Error('Only regular files and directories are allowed: ' + path);
    }
    if (stat.isDirectory()) validatePlainFiles(path);
  }
}
validatePlainFiles(join(root, 'game'));
validatePlainFiles(join(root, 'screenshots'));
const screenshots = readdirSync(join(root, 'screenshots')).filter(name => !name.startsWith('.')).sort();
if (screenshots.length < 3 || screenshots.length > 4 || screenshots.some(name => !/^[a-zA-Z0-9][a-zA-Z0-9._ -]{0,127}\.(png|jpe?g)$/i.test(name))) {
  throw new Error('Provide 3 or 4 genuine, simply named browser screenshots.');
}
for (const name of screenshots) {
  if (readFileSync(join(root, 'screenshots', name)).byteLength > 262144) throw new Error('Screenshot exceeds 256 KiB: ' + name);
}
cpSync(join(root, 'game'), join(output, 'game'), { recursive: true });
console.log('Borrowed Dawn: static game copied to ' + output);
if (existsSync(join(root, 'screenshots', '01-quay.jpg'))) {
  cpSync(join(root, 'screenshots'), join(output, 'screenshots'), { recursive: true });
  const dossier = buildDossier(output, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(output, 'dossier.json'), dossier);
  console.log('Dossier written.');
}
