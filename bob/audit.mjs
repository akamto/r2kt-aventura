// Auditoría del pack: comprueba jerarquía, nombres de nodos, clips, bucles y datos de animación de cada GLB.
// Uso: node audit.mjs [--verbose]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ASSETS } from './assets.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, '..', 'assets');
const verbose = process.argv.includes('--verbose');

// Nodos y clips exigidos por el encargo (los nodos raíz no cuentan como "hijos").
export const MANIFEST = {
  r2kt: {
    nodes: ['cuerpo', 'cabeza_cupula', 'ojo_luz', 'patas', 'pata_izq', 'pata_der', 'pata_central', 'rueda_izq', 'rueda_der', 'rueda_central'],
    clips: ['idle', 'saludo', 'sorpresa', 'desplazamiento'],
  },
  cometa_companero: { nodes: ['cuerpo_cometa', 'ojos', 'cinta_1', 'cinta_2', 'nucleo_luz'], clips: ['flotar', 'seguir', 'destello'] },
  brujula_cristal: { nodes: ['aro_base', 'aguja', 'cristal', 'slot_sol', 'slot_eco', 'slot_brisa'], clips: ['aguja_girar', 'encajar_pieza'] },
  reflector_espejo: { nodes: ['base', 'brazo', 'espejo_pivot'], clips: ['enfocar'] },
  flor_metalica: { nodes: ['tallo_base', 'nucleo_luz', 'petalo_01', 'petalo_02', 'petalo_03', 'petalo_04', 'petalo_05', 'petalo_06'], clips: ['cerrada', 'abrir'] },
  campana_eco: { nodes: ['soporte', 'campana', 'badajo'], clips: ['repicar'] },
  telescopio: { nodes: ['tripode', 'horquilla_yaw', 'tubo_pitch', 'lente'], clips: ['escanear', 'enfocado'] },
  faro_central: { nodes: ['torre', 'linterna_cristal', 'haz_nucleo', 'anillos_rotatorios'], clips: ['reposo', 'modo_constelacion', 'modo_carnaval', 'modo_susurro'] },
  fragmento_sol: { nodes: ['nucleo', 'halo_exterior'], clips: ['levitar', 'celebrar'] },
  fragmento_eco: { nodes: ['nucleo', 'halo_exterior'], clips: ['levitar', 'celebrar'] },
  fragmento_brisa: { nodes: ['nucleo', 'halo_exterior'], clips: ['levitar', 'celebrar'] },
  suelo_isla: { nodes: ['loseta', 'borde_tierra', 'roca_base', 'detalles'], clips: ['respirar_tierra'] },
  isla_base: { nodes: ['loseta', 'borde_tierra', 'roca_base', 'detalles'], clips: ['respirar_tierra'] },
  sendero_piedra: { nodes: ['losas', 'hierba'], clips: [] },
  tramo_camino: { nodes: ['losas', 'borde', 'hierba'], clips: [] },
  puente_madera: { nodes: ['tablero', 'baranda_izq', 'baranda_der'], clips: ['balanceo_suave'] },
  puente_tramo: { nodes: ['tablero', 'baranda_izq', 'baranda_der'], clips: ['balanceo_suave'] },
  arbol_estilizado: { nodes: ['tronco', 'copa_01', 'copa_02', 'copa_03'], clips: ['brisa'] },
  arbusto: { nodes: ['mata', 'flores'], clips: ['temblor_toque'] },
  farolillo: { nodes: ['poste', 'luz'], clips: ['encender'] },
  banco_madera: { nodes: ['asiento', 'respaldo', 'patas'], clips: [] },
  mesa_taller: { nodes: ['tablero', 'patas', 'cajon', 'estante', 'cajas', 'herramientas'], clips: [] },
  banderines: { nodes: ['poste_izq', 'poste_der', 'cuerda'], clips: ['ondear'] },
};

function readGlb(file) {
  const b = fs.readFileSync(file);
  const jl = b.readUInt32LE(12);
  const json = JSON.parse(b.slice(20, 20 + jl).toString('utf8'));
  let off = 20 + jl, bin = Buffer.alloc(0);
  if (off < b.length) { const bl = b.readUInt32LE(off); bin = b.slice(off + 8, off + 8 + bl); }
  return { json, bin, bytes: b.length };
}
const COMP = { 5126: [Float32Array, 4], 5123: [Uint16Array, 2], 5125: [Uint32Array, 4], 5121: [Uint8Array, 1] };
function readAcc(json, bin, idx) {
  const a = json.accessors[idx], bv = json.bufferViews[a.bufferView];
  const [TA, sz] = COMP[a.componentType];
  const nc = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type];
  const stride = bv.byteStride || nc * sz;
  const base = (bv.byteOffset || 0) + (a.byteOffset || 0);
  const out = [];
  for (let i = 0; i < a.count; i++) {
    const o = base + i * stride;
    const v = [];
    for (let c = 0; c < nc; c++) v.push(bin['read' + (sz === 4 ? 'FloatLE' : sz === 2 ? 'UInt16LE' : 'UInt8')](o + c * sz));
    out.push(nc === 1 ? v[0] : v);
  }
  return out;
}

let problems = 0;
const err = (n, m) => { problems++; console.log(`  [X] ${n}: ${m}`); };
const summary = [];
const glbFiles = fs.readdirSync(OUT).filter(f => f.endsWith('.glb')).map(f => f.replace(/\.glb$/, '')).sort();
for (const a of ASSETS) if (!glbFiles.includes(a.name)) err(a.name, 'no existe assets/' + a.name + '.glb');
for (const f of glbFiles) if (!ASSETS.find(a => a.name === f)) err(f, 'GLB no listado en assets.mjs');

for (const cfg of ASSETS) {
  const file = path.join(OUT, cfg.name + '.glb');
  if (!fs.existsSync(file)) continue;
  const { json: j, bin, bytes } = readGlb(file);
  const man = MANIFEST[cfg.name] || { nodes: [], clips: [] };
  const byName = new Map(j.nodes.map((n, i) => [n.name, i]));
  // hijos
  const parent = new Map();
  j.nodes.forEach((n, i) => (n.children || []).forEach(c => parent.set(c, i)));
  const roots = j.scenes[0].nodes.map(i => j.nodes[i]);
  for (const r of roots) if (r.name !== cfg.name) err(cfg.name, `el nodo raíz debería llamarse "${cfg.name}" y se llama "${r.name}"`);
  for (const n of j.nodes) if (n.name === 'root') err(cfg.name, 'queda un nodo llamado "root"');
  // nodos exigidos
  for (const nm of man.nodes) if (!byName.has(nm)) err(cfg.name, `falta nodo "${nm}"`);
  // nombres duplicados
  const seen = new Set();
  for (const n of j.nodes) { if (seen.has(n.name)) err(cfg.name, `nombre de nodo duplicado "${n.name}"`); seen.add(n.name); }
  // materiales
  const mats = j.materials || [];
  let emissiveMats = 0, transMats = 0;
  for (const m of mats) {
    if (m.emissiveFactor && m.emissiveFactor.some(v => v > 0.001)) emissiveMats++;
    const ex = m.extensions || {};
    if (ex.KHR_materials_transmission || m.alphaMode === 'BLEND') transMats++;
    if (!m.name || m.name === 'default') err(cfg.name, 'material sin nombre legible');
  }
  // clips
  const clips = j.animations || [];
  for (const nm of man.clips) if (!clips.find(c => c.name === nm)) err(cfg.name, `falta clip "${nm}"`);
  const clipInfo = [];
  for (const c of clips) {
    const dur = c.extras?.duration;
    const loop = !!c.extras?.loop;
    let bad = false;
    const targets = new Set();
    for (const ch of c.channels) {
      const nd = j.nodes[ch.target.node];
      if (!nd) { err(cfg.name, `clip ${c.name}: canal sin nodo`); bad = true; continue; }
      if (!man.nodes.includes(nd.name) && !['rueda_izq', 'rueda_der', 'rueda_central'].includes(nd.name)) targets.add(nd.name);
      const s = c.samplers[ch.sampler];
      const inp = readAcc(j, bin, s.input), out = readAcc(j, bin, s.output);
      if (inp.length !== out.length) { err(cfg.name, `clip ${c.name}/${nd.name}: input ${inp.length} != output ${out.length}`); bad = true; }
      for (const v of out) for (const x of (Array.isArray(v) ? v : [v])) if (!Number.isFinite(x)) { err(cfg.name, `clip ${c.name}/${nd.name}: valor no finito`); bad = true; }
      if (inp[0] !== 0 || Math.abs(inp[inp.length - 1] - dur) > 1e-4) { err(cfg.name, `clip ${c.name}/${nd.name}: tiempos [${inp[0]}..${inp[inp.length - 1]}] != [0..${dur}]`); bad = true; }
      if (loop) {
        const a0 = out[0], a1 = out[out.length - 1];
        let diff;
        if (ch.target.path === 'rotation') diff = 1 - Math.abs(a0[0] * a1[0] + a0[1] * a1[1] + a0[2] * a1[2] + a0[3] * a1[3]);
        else diff = Math.max(...a0.map((x, i) => Math.abs(x - a1[i])));
        if (diff > 1e-4) { err(cfg.name, `clip ${c.name}/${nd.name}.${ch.target.path}: bucle no cierra (dif ${diff.toExponential(2)})`); bad = true; }
      }
      const acc = j.accessors[s.output];
      let mn = Infinity, mx = -Infinity;
      for (const v of out) { const t = ch.target.path === 'rotation' ? v : Math.max(...v.map(Math.abs)); if (t < mn) mn = t; if (t > mx) mx = t; }
    }
    clipInfo.push(`${c.name}:${dur}s${loop ? ' (bucle)' : ''} x${c.channels.length}`);
    if (!Number.isFinite(dur) || dur <= 0) err(cfg.name, `clip ${c.name}: duración inválida`);
  }
  // extensión de bin a 4 bytes y longitudes
  if (j.buffers[0].byteLength > bin.length) err(cfg.name, 'buffer mayor que el chunk BIN');
  // bbox aproximado en reposo (solo traslaciones + escala raíz)
  let lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  const world = (i, off, sc) => {
    const n = j.nodes[i];
    const t = n.translation || [0, 0, 0];
    const o = [off[0] + t[0] * sc, off[1] + t[1] * sc, off[2] + t[2] * sc];
    if (n.mesh !== undefined) for (const p of j.meshes[n.mesh].primitives) {
      const a = j.accessors[p.attributes.POSITION];
      for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], o[k] + a.min[k] * sc); hi[k] = Math.max(hi[k], o[k] + a.max[k] * sc); }
    }
    for (const c of n.children || []) world(c, o, sc);
  };
  for (const r of j.scenes[0].nodes) world(r, [0, 0, 0], 1);
  const rs = roots[0].scale;
  if (rs) { for (let k = 0; k < 3; k++) { lo[k] *= rs[k]; hi[k] *= rs[k]; } }
  const sz = hi.map((h, k) => h - lo[k]);
  summary.push({ name: cfg.name, label: cfg.label, kb: +(bytes / 1024).toFixed(1), nodes: j.nodes.length, meshes: j.meshes.length, mats: mats.length, emissiveMats, transMats, clips: clipInfo, size: sz, y: [lo[1], hi[1]], rootScale: roots[0].scale || null, clipCount: clips.length, chCount: clips.reduce((s, c) => s + c.channels.length, 0) });
  if (verbose) {
    console.log(`\n${cfg.name}.glb  ${(bytes / 1024).toFixed(1)} KB  raíz escala=${JSON.stringify(roots[0].scale || null)}  bbox X ${sz[0].toFixed(2)}  Y ${sz[1].toFixed(2)} (${lo[1].toFixed(2)}..${hi[1].toFixed(2)})  Z ${sz[2].toFixed(2)}  mats ${mats.length} (emisivos ${emissiveMats}, vidrio ${transMats})`);
    console.log('  clips: ' + (clipInfo.join('  ') || 'â€”'));
  }
}
console.log('\nResumen:');
console.log('asset'.padEnd(20), 'KB'.padStart(6), 'nodos'.padStart(5), 'mallas'.padStart(6), 'mats'.padStart(4), ' clips');
for (const s of summary) console.log(s.name.padEnd(20), String(s.kb).padStart(6), String(s.nodes).padStart(5), String(s.meshes).padStart(6), String(s.mats).padStart(4), ' ' + s.clips.join(' '));
console.log(`\n${summary.length} assets, ${summary.reduce((a, s) => a + s.clipCount, 0)} clips, ${summary.reduce((a, s) => a + s.chCount, 0)} canales de animación.`);
console.log(problems ? `\n${problems} PROBLEMA(S) detectado(s).` : '\nTodo correcto: sin problemas.');
process.exit(problems ? 1 : 0);

