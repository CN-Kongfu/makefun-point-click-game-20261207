import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, relative, join } from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';

const root = resolve(import.meta.dirname, '..');
const hash = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
function tree(folder) {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const file = join(folder, entry.name);
    assert.ok(!entry.isSymbolicLink(), `不含符号链接：${file}`);
    return entry.isDirectory() ? tree(file) : [file];
  }).sort();
}
function jpegSize(buffer) {
  assert.equal(buffer.readUInt16BE(0), 0xffd8, 'JPEG 文件起始标记');
  let offset = 2;
  while (offset < buffer.length - 8) {
    if (buffer[offset] !== 255) { offset++; continue; }
    const marker = buffer[offset + 1];
    if (marker === 0xd8 || marker === 0xd9) { offset += 2; continue; }
    const length = buffer.readUInt16BE(offset + 2);
    if ([0xc0, 0xc1, 0xc2].includes(marker)) return { height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7) };
    offset += length + 2;
  }
  throw new Error('截图没有可读取的 JPEG 尺寸');
}
const shots = readdirSync(resolve(root, 'screenshots')).filter((name) => !name.startsWith('.'));
assert.ok(shots.length >= 3 && shots.length <= 4, '截图数量为 3–4');
const images = shots.map((name) => {
  assert.match(name, /^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/);
  const file = resolve(root, 'screenshots', name);
  const bytes = readFileSync(file);
  const size = jpegSize(bytes);
  assert.ok(bytes.length <= 262144, `${name} 不超过 256 KiB`);
  assert.ok(Math.max(size.width, size.height) <= 1280 && Math.min(size.width, size.height) >= 480, `${name} 尺寸符合 kit 要求`);
  assert.equal(bytes.readUInt16BE(bytes.length - 2), 0xffd9, 'JPEG 完整结束标记');
  return { name, bytes: bytes.length, ...size, sha256: hash(file) };
});
for (const name of ['art.js', 'story.js', 'sound.js', 'game.js']) {
  const result = spawnSync(process.execPath, ['--check', resolve(root, 'game', name)], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
}
const outputs = ['out-verify-a', 'out-verify-b'].map((name) => resolve(root, name));
for (const output of outputs) {
  const result = spawnSync(process.execPath, [resolve(root, 'main.ts')], { cwd: root, encoding: 'utf8', env: { ...process.env, MAKEFUN_OUTPUT_DIR: output } });
  assert.equal(result.status, 0, result.stderr);
}
const files = tree(outputs[0]);
for (const file of files) assert.equal(hash(file), hash(resolve(outputs[1], relative(outputs[0], file))), `确定性输出：${relative(outputs[0], file)}`);
assert.ok(statSync(resolve(outputs[0], 'dossier.json')).size <= 1572864, 'dossier 不超过 1.5 MiB');
const dossier = JSON.parse(readFileSync(resolve(outputs[0], 'dossier.json'), 'utf8'));
assert.equal(dossier.schema, 'makefun/dossier/v1');
assert.equal(dossier.images.length, 4);
const owner = JSON.parse(readFileSync(resolve(root, '.makefun/owner.json'), 'utf8'));
assert.equal(owner.wallet, 'J3kb6N2KUnyckXcKpam2SCexfNEy5TGmXiEcLE2Wzmxf');
if (process.env.MAKEFUN_KIT) assert.equal(hash(resolve(root, 'vendor/makefun-game.ts')), hash(resolve(process.env.MAKEFUN_KIT, 'starter/vendor/makefun-game.ts')), '官方 vendor 未修改');
console.log(JSON.stringify({ result: 'passed', node: process.version, deterministic_files: files.length, dossier_bytes: statSync(resolve(outputs[0], 'dossier.json')).size, screenshots: images, owner_wallet: owner.wallet }, null, 2));
