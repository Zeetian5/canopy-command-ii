// Canopy Command II entrypoint (Node 22, stdlib only): enforces the
// screenshot gate itself, copies game/ + screenshots/ to /output and
// writes dossier.json with the vendored make.fun library.
import { cpSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function jpegSize(buf: Buffer): [number, number] | null {
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) return null;
    const marker = buf[i + 1];
    const len = buf.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)];
    }
    i += 2 + len;
  }
  return null;
}
function pngSize(buf: Buffer): [number, number] | null {
  if (buf.length < 24 || buf.readUInt32BE(0) !== 0x89504e47) return null;
  return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
}

// Gate: 3-4 screenshots, each <=256 KiB, long side <=1280, short >=480.
const shotsDir = join(here, 'screenshots');
const shots = readdirSync(shotsDir).filter((f) => !f.startsWith('.')).sort();
if (shots.length < 3 || shots.length > 4) throw new Error(`gate: ${shots.length} screenshots, need 3-4`);
for (const name of shots) {
  const path = join(shotsDir, name);
  const bytes = statSync(path).size;
  if (bytes > 262144) throw new Error(`gate: ${name} is ${bytes} bytes > 262144`);
  const buf = readFileSync(path);
  const size = jpegSize(buf) ?? pngSize(buf);
  if (!size) throw new Error(`gate: ${name} is not a readable JPEG/PNG`);
  const [w, h] = size;
  if (Math.max(w, h) > 1280) throw new Error(`gate: ${name} long side ${Math.max(w, h)} > 1280`);
  if (Math.min(w, h) < 480) throw new Error(`gate: ${name} short side ${Math.min(w, h)} < 480`);
  console.log(`gate ok: ${name} ${w}x${h} ${bytes}B`);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`dossier.json ${Buffer.byteLength(dossier)} bytes`);
