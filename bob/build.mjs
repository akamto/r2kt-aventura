// Compila los .pipe de bob/ a assets/<nombre>.glb con jerarquía, escala de juego y clips procedurales.
// Uso: node build.mjs [nombres...] [--preview] [--nobuild]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import validator from 'gltf-validator';
import { ASSETS } from './assets.mjs';
import { anims } from './anims.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const TMP = path.join(HERE, 'tmp'), OUT = path.join(ROOT, 'assets'), PREV = path.join(HERE, 'previews');
for (const d of [TMP, OUT, PREV]) fs.mkdirSync(d, { recursive: true });
const args = process.argv.slice(2);
const flags = new Set(args.filter(a => a.startsWith('--')));
const names = args.filter(a => !a.startsWith('--'));
const FPS = 30;

// ---------- GLB utils ----------
function readGlb(file) {
  const b = fs.readFileSync(file);
  if (b.readUInt32LE(0) !== 0x46546c67) throw new Error('no GLB: ' + file);
  const jl = b.readUInt32LE(12);
  const json = JSON.parse(b.slice(20, 20 + jl).toString('utf8'));
  let off = 20 + jl, bin = Buffer.alloc(0);
  if (off < b.length) { const bl = b.readUInt32LE(off + 0); off += 8; bin = b.slice(off, off + bl); }
  return { json, bin };
}
function writeGlb(json, bin) {
  while (bin.length % 4) bin = Buffer.concat([bin, Buffer.from([0])]);
  let js = Buffer.from(JSON.stringify(json), 'utf8');
  while (js.length % 4) js = Buffer.concat([js, Buffer.from(' ')]);
  const total = 12 + 8 + js.length + 8 + bin.length;
  const out = Buffer.alloc(total);
  out.writeUInt32LE(0x46546c67, 0); out.writeUInt32LE(2, 4); out.writeUInt32LE(total, 8);
  out.writeUInt32LE(js.length, 12); out.writeUInt32LE(0x4e4f534a, 16); js.copy(out, 20);
  out.writeUInt32LE(bin.length, 20 + js.length); out.writeUInt32LE(0x004e4942, 24 + js.length); bin.copy(out, 28 + js.length);
  return out;
}
const qAxis = (x, y, z, a) => [x * Math.sin(a / 2), y * Math.sin(a / 2), z * Math.sin(a / 2), Math.cos(a / 2)];
const qmul = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const qEuler = (e) => qmul(qmul(qAxis(0, 1, 0, e[1]), qAxis(1, 0, 0, e[0])), qAxis(0, 0, 1, e[2]));

function compileClips(json, bin, clips, source) {
  if (!clips || !clips.length) return bin;
  json.animations = json.animations || [];
  const chunks = [bin];
  let len = bin.length;
  const pushFloats = (arr, type, comps, minmax) => {
    const pad = (4 - (len % 4)) % 4;
    if (pad) { chunks.push(Buffer.alloc(pad)); len += pad; }
    const buf = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength);
    chunks.push(buf);
    json.bufferViews.push({ buffer: 0, byteOffset: len, byteLength: buf.length });
    len += buf.length;
    const acc = { bufferView: json.bufferViews.length - 1, componentType: 5126, count: arr.length / comps, type };
    if (minmax) { acc.min = [arr[0]]; acc.max = [arr[arr.length - 1]]; }
    json.accessors.push(acc);
    return json.accessors.length - 1;
  };
  for (const clip of clips) {
    const n = Math.max(1, Math.round(clip.duration * FPS));
    const times = new Float32Array(n + 1);
    for (let i = 0; i <= n; i++) times[i] = (clip.duration * i) / n;
    const input = pushFloats(times, 'SCALAR', 1, true);
    const animation = { name: clip.name, samplers: [], channels: [], extras: { loop: !!clip.loop, duration: clip.duration } };
    for (const ch of clip.channels) {
      const node = json.nodes.findIndex(nd => nd.name === ch.node);
      if (node < 0) throw new Error(`${source}: clip ${clip.name} apunta a nodo inexistente "${ch.node}"`);
      const nd = json.nodes[node];
      let out, type, comps;
      if (ch.path === 'translation') {
        const base = nd.translation || [0, 0, 0];
        out = new Float32Array((n + 1) * 3);
        for (let i = 0; i <= n; i++) {
          const d = ch.fn(i / n);
          out[i * 3] = base[0] + d[0]; out[i * 3 + 1] = base[1] + d[1]; out[i * 3 + 2] = base[2] + d[2];
        }
        type = 'VEC3'; comps = 3;
      } else if (ch.path === 'rotation') {
        const rest = nd.rotation || [0, 0, 0, 1];
        out = new Float32Array((n + 1) * 4);
        let prev = null;
        for (let i = 0; i <= n; i++) {
          const v = ch.fn(i / n);
          const dq = v.length === 4 ? v : qEuler(v);
          const q = qmul(rest, dq);
          // continuidad de signo: q y -q son la misma rotación, pero las claves deben ser coherentes
          if (prev && q[0] * prev[0] + q[1] * prev[1] + q[2] * prev[2] + q[3] * prev[3] < 0) { q[0] = -q[0]; q[1] = -q[1]; q[2] = -q[2]; q[3] = -q[3]; }
          prev = q;
          out.set(q, i * 4);
        }
        type = 'VEC4'; comps = 4;
      } else if (ch.path === 'scale') {
        const base = nd.scale || [1, 1, 1];
        out = new Float32Array((n + 1) * 3);
        for (let i = 0; i <= n; i++) {
          const m = ch.fn(i / n);
          out[i * 3] = base[0] * m[0]; out[i * 3 + 1] = base[1] * m[1]; out[i * 3 + 2] = base[2] * m[2];
        }
        type = 'VEC3'; comps = 3;
      } else throw new Error('ruta de animación desconocida: ' + ch.path);
      const output = pushFloats(out, type, comps, false);
      animation.samplers.push({ input, output, interpolation: 'LINEAR' });
      animation.channels.push({ sampler: animation.samplers.length - 1, target: { node, path: ch.path } });
    }
    json.animations.push(animation);
  }
  json.buffers[0].byteLength = len;
  return Buffer.concat(chunks, len);
}

function postprocess(srcFile, cfg) {
  const { json, bin: rawBin } = readGlb(srcFile);
  // 1) escala de juego y nombre del nodo raíz (Bob lo exporta como "root")
  const K = cfg.K ?? 1;
  for (const r of json.scenes[0].nodes) {
    const nd = json.nodes[r];
    if (nd.name === 'root') nd.name = cfg.name;
    if (K !== 1) { const s = nd.scale || [1, 1, 1]; nd.scale = [s[0] * K, s[1] * K, s[2] * K]; }
  }
  // 2) nombres de materiales legibles (uno por pieza)
  (json.meshes || []).forEach((m, mi) => {
    (m.primitives || []).forEach((p, pi) => {
      if (p.material !== undefined) {
        const mat = json.materials[p.material];
        if (!mat.name || mat.name === 'default') mat.name = `${m.name || 'pieza'}_mat` + (pi ? `_${pi}` : '');
      }
    });
  });
  // 3) clips
  const bin = compileClips(json, rawBin, anims[cfg.name], cfg.name);
  return writeGlb(json, bin);
}

function treeText(json) {
  const kids = new Map(); json.nodes.forEach((n, i) => kids.set(i, n.children || []));
  const lines = [];
  const walk = (i, depth) => {
    const n = json.nodes[i];
    const bits = [];
    if (n.translation) bits.push(`t=[${n.translation.map(v => +v.toFixed(3)).join(',')}]`);
    if (n.scale) bits.push(`s=[${n.scale.map(v => +v.toFixed(3)).join(',')}]`);
    if (n.mesh !== undefined) bits.push('mesh');
    lines.push(`${'  '.repeat(depth)}- ${n.name}${bits.length ? ' ' + bits.join(' ') : ''}`);
    for (const c of kids.get(i)) walk(c, depth + 1);
  };
  for (const r of json.scenes[0].nodes) walk(r, 0);
  return lines.join('\n');
}

// ---------- main ----------
const strip = s => s.replace(/^\uFEFF/, '');
const lib = strip(fs.readFileSync(path.join(HERE, 'lib.pipe'), 'utf8'));
const todo = ASSETS.filter(a => !names.length || names.includes(a.name));
let failed = 0;
for (const cfg of todo) {
  const src = strip(fs.readFileSync(path.join(HERE, cfg.name + '.pipe'), 'utf8'));
  const pipe = path.join(TMP, cfg.name + '.pipe');
  fs.writeFileSync(pipe, lib + '\n' + src + '\n');
  const out = path.join(OUT, cfg.name + '.glb');
  if (!flags.has('--nobuild')) {
    try {
      const rep = execFileSync('bob', ['eval', '-q', '--strict', '--out', out, '--scene', pipe], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
      if (rep.trim()) console.log(rep.trim());
    } catch (e) {
      failed++; console.error(`FALLO ${cfg.name}:\n${(e.stdout || '') + (e.stderr || '')}`); continue;
    }
    fs.writeFileSync(out, postprocess(out, cfg));
  }
  const glb = fs.readFileSync(out);
  const { json } = readGlb(out);
  const report = await validator.validateBytes(new Uint8Array(glb), { uri: cfg.name + '.glb', maxIssues: 100 });
  const iss = report.issues;
  const clipTxt = (json.animations || []).map(a => `${a.name}(${a.extras?.duration}s${a.extras?.loop ? ',bucle' : ''})`).join(' ');
  console.log(`\n=== ${cfg.name}.glb  ${(glb.length / 1024).toFixed(1)} KB  nodos=${json.nodes.length} mallas=${(json.meshes || []).length} clips: ${clipTxt || '—'}`);
  console.log(`validador: errores=${iss.numErrors} avisos=${iss.numWarnings} infos=${iss.numInfos}${iss.messages.filter(m => m.severity <= 1).slice(0, 6).map(m => `\n   [${m.severity ? 'warn' : 'ERROR'}] ${m.code} ${m.pointer || ''} ${m.message}`).join('')}`);
  console.log(treeText(json));
  if (flags.has('--preview')) {
    const pv = path.join(TMP, cfg.name + '_pv.pipe');
    fs.writeFileSync(pv, lib + '\n' + src + '\nrender(size=(480, 480), spp=24)\n');
    try { execFileSync('bob', ['eval', '-q', '--render', path.join(PREV, cfg.name + '.png'), pv], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] }); console.log('preview: bob/previews/' + cfg.name + '.png'); }
    catch (e) { console.error('preview FALLO ' + cfg.name + ': ' + (e.stdout || '') + (e.stderr || '')); }
  }
  if (iss.numErrors) failed++;
}
if (failed) { console.error(`\n${failed} asset(s) con problemas`); process.exit(1); }
