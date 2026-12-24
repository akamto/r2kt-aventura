// Clips procedurales del pack. Cada clip: {name, duration, loop, channels:[{node, path, fn}]}
// fn(u) con u en 0..1 devuelve:
//   translation -> delta [dx,dy,dz] (espacio glTF: X derecha, Y arriba, Z al frente)
//   rotation    -> Euler delta [rx,ry,rz] en radianes (o quaternion [x,y,z,w])
//   scale       -> multiplicador [sx,sy,sz]
export const PI = Math.PI, TAU = Math.PI * 2;
export const clamp01 = x => Math.max(0, Math.min(1, x));
export const smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
export const lerp = (a, b, x) => a + (b - a) * x;
export const pw = (u, keys) => {
  if (u <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (u <= t1) return lerp(v0, v1, smooth((u - t0) / (t1 - t0)));
  }
  return keys[keys.length - 1][1];
};
export const bump = (u, a, b) => Math.sin(PI * clamp01((u - a) / (b - a)));
export const gauss = (u, c, w) => Math.exp(-(((u - c) / w) ** 2));
export const wave = (u, n = 1, phase = 0) => Math.sin(TAU * n * u + phase);
export const rot = (fn) => ({ path: 'rotation', fn });
export const qAxis = (x, y, z, a) => { const n = Math.hypot(x, y, z) || 1; const s = Math.sin(a / 2) / n; return [x * s, y * s, z * s, Math.cos(a / 2)]; };
export const pos = (fn) => ({ path: 'translation', fn });
export const scl = (fn) => ({ path: 'scale', fn });

export const anims = {
  // ---------------- R2-KT ----------------
  r2kt: [
    { name: 'idle', duration: 4, loop: true, channels: [
      { node: 'cuerpo', ...rot(u => [0.012 * wave(u), 0, 0.006 * wave(u, 0.5)]) },
      { node: 'cuerpo', ...pos(u => [0, 0.0014 * wave(u), 0]) },
      { node: 'cuerpo', ...scl(u => [1, 1 + 0.006 * wave(u), 1]) },
      { node: 'cabeza_cupula', ...rot(u => [0.012 * wave(u, 1, 0.6), 0.06 * wave(u, 1, 1.7), 0]) },
      { node: 'ojo_luz', ...scl(u => {
        const b = gauss(u, 0.58, 0.035) + gauss(u, 0.0, 0.035) + gauss(u, 1.0, 0.035);
        const glow = 1 + 0.05 * wave(u, 2);
        return [glow * (1 + 0.22 * b), glow * (1 - 0.86 * Math.min(1, b)), glow * (1 + 0.22 * b)];
      }) },
    ] },
    { name: 'saludo', duration: 2.0, loop: false, channels: [
      { node: 'cuerpo', ...rot(u => [pw(u, [[0, 0], [0.20, 0.11], [0.42, 0.11], [0.64, -0.03], [0.84, 0], [1, 0]]), 0, 0]) },
      { node: 'cabeza_cupula', ...rot(u => [pw(u, [[0, 0], [0.08, 0], [0.26, 0.30], [0.44, 0.30], [0.62, -0.06], [0.80, 0], [1, 0]]), pw(u, [[0, 0], [0.06, 0], [0.28, 0.95], [0.50, 0.95], [0.70, -0.22], [0.88, 0], [1, 0]]), 0]) },
      { node: 'ojo_luz', ...scl(u => { const p = bump(u, 0.04, 0.78); const s = 1 + 0.22 * p; return [s, s, s]; }) },
    ] },
    { name: 'sorpresa', duration: 1.6, loop: false, channels: [
      { node: 'cabeza_cupula', ...rot(u => [0, TAU * smooth((u - 0.05) / 0.55) + 0.2 * Math.sin(TAU * 2 * clamp01((u - 0.62) / 0.38)) * (1 - clamp01((u - 0.62) / 0.38)), 0]) },
      { node: 'cuerpo', ...rot(u => [-0.10 * bump(u, 0.04, 0.72), 0, 0.02 * Math.sin(PI * clamp01((u - 0.3) / 0.6))]) },
      { node: 'cuerpo', ...pos(u => [0, 0.012 * bump(u, 0.04, 0.5), 0]) },
      { node: 'ojo_luz', ...scl(u => { const s = 1 + 0.6 * bump(u, 0.06, 0.86); return [s, s, s]; }) },
    ] },
    { name: 'desplazamiento', duration: 1.0, loop: true, channels: [
      { node: 'cuerpo', ...rot(u => [0.03 * wave(u, 2), 0, 0.06 * wave(u)]) },
      { node: 'cuerpo', ...pos(u => [0, 0.0028 * Math.abs(wave(u)), 0]) },
      { node: 'cabeza_cupula', ...rot(u => [0.02 * wave(u, 2, 0.5), 0.05 * wave(u, 1, 0.4), 0]) },
      { node: 'pata_izq', ...rot(u => [0.075 * wave(u), 0, 0]) },
      { node: 'pata_der', ...rot(u => [-0.075 * wave(u), 0, 0]) },
      { node: 'pata_central', ...rot(u => [0.035 * wave(u, 2), 0, 0]) },
      { node: 'rueda_izq', ...rot(u => [TAU * u, 0, 0]) },
      { node: 'rueda_der', ...rot(u => [TAU * u, 0, 0]) },
      { node: 'rueda_central', ...rot(u => [TAU * u, 0, 0]) },
      { node: 'ojo_luz', ...scl(u => { const s = 1 + 0.06 * wave(u, 2); return [s, s, s]; }) },
    ] },
  ],

  // ---------------- Cometa compañera ----------------
  cometa_companero: (() => {
    const bobY = (u, a = 0.07, ph = 0) => [0, a * wave(u, 1, ph), 0];
    return [
      { name: 'flotar', duration: 4, loop: true, channels: [
        { node: 'cuerpo_cometa', ...pos(u => bobY(u)) },
        { node: 'cuerpo_cometa', ...rot(u => [0.065 * wave(u, 1, 0.7), 0.04 * wave(u, 1, 0.2), 0.03 * wave(u, 1, 1.1)]) },
        { node: 'ojos', ...pos(u => bobY(u)) },
        { node: 'ojos', ...rot(u => [0.065 * wave(u, 1, 0.7), 0.04 * wave(u, 1, 0.2), 0.03 * wave(u, 1, 1.1)]) },
        { node: 'nucleo_luz', ...pos(u => bobY(u)) },
        { node: 'nucleo_luz', ...rot(u => [0.03 * wave(u, 2), 0.15 * wave(u), 0]) },
        { node: 'nucleo_luz', ...scl(u => { const s = 1 + 0.1 * wave(u, 2); return [s, s, s]; }) },
        { node: 'cinta_1', ...pos(u => bobY(u)) },
        { node: 'cinta_1', ...rot(u => [0.24 * wave(u, 2), 0, 0.16 * wave(u, 1, 0.4)]) },
        { node: 'cinta_2', ...pos(u => bobY(u, 0.07, 0.5)) },
        { node: 'cinta_2', ...rot(u => [0.22 * wave(u, 2, 1.0), 0, -0.15 * wave(u, 1, 0.9)]) },
      ] },
      { name: 'seguir', duration: 2.5, loop: true, channels: [
        { node: 'cuerpo_cometa', ...pos(u => bobY(u, 0.04, 0.4)) },
        { node: 'cuerpo_cometa', ...rot(u => [0.28 + 0.04 * wave(u), 0.03 * wave(u, 1, 0.5), 0.02 * wave(u, 2)]) },
        { node: 'ojos', ...pos(u => bobY(u, 0.04, 0.4)) },
        { node: 'ojos', ...rot(u => [0.28 + 0.04 * wave(u), 0.03 * wave(u, 1, 0.5), 0.02 * wave(u, 2)]) },
        { node: 'nucleo_luz', ...pos(u => bobY(u, 0.04, 0.4)) },
        { node: 'nucleo_luz', ...rot(u => [0.2 + 0.03 * wave(u), 0.1 * wave(u), 0]) },
        { node: 'nucleo_luz', ...scl(u => { const s = 1 + 0.08 * wave(u, 2); return [s, s, s]; }) },
        { node: 'cinta_1', ...pos(u => bobY(u, 0.04, 0.9)) },
        { node: 'cinta_1', ...rot(u => [0.48 + 0.12 * wave(u, 2), 0, 0.1 * wave(u)]) },
        { node: 'cinta_2', ...pos(u => bobY(u, 0.04, 1.3)) },
        { node: 'cinta_2', ...rot(u => [0.42 + 0.12 * wave(u, 2, 0.8), 0, -0.1 * wave(u, 1, 0.6)]) },
      ] },
      { name: 'destello', duration: 1.2, loop: false, channels: [
        { node: 'cuerpo_cometa', ...rot(u => [0, 0, 0.05 * bump(u, 0.08, 0.82)]) },
        { node: 'cuerpo_cometa', ...scl(u => { const s = 1 + 0.05 * bump(u, 0.05, 0.75); return [s, s, s]; }) },
        { node: 'cuerpo_cometa', ...pos(u => [0, 0.035 * bump(u, 0.05, 0.7), 0]) },
        { node: 'ojos', ...pos(u => [0, 0.035 * bump(u, 0.05, 0.7), 0]) },
        { node: 'ojos', ...scl(u => { const s = 1 + 0.16 * bump(u, 0.06, 0.7); return [s, s, s]; }) },
        { node: 'nucleo_luz', ...pos(u => [0, 0.035 * bump(u, 0.05, 0.7), 0]) },
        { node: 'nucleo_luz', ...scl(u => { const s = 1 + 0.95 * bump(u, 0.04, 0.86); return [s, s, s]; }) },
        { node: 'cinta_1', ...pos(u => [0, 0.035 * bump(u, 0.05, 0.7), 0]) },
        { node: 'cinta_1', ...rot(u => [0.3 * bump(u, 0.05, 0.8), 0, 0.26 * bump(u, 0.05, 0.8)]) },
        { node: 'cinta_2', ...pos(u => [0, 0.035 * bump(u, 0.05, 0.7), 0]) },
        { node: 'cinta_2', ...rot(u => [0.3 * bump(u, 0.05, 0.8), 0, -0.26 * bump(u, 0.05, 0.8)]) },
      ] },
    ];
  })(),

  // ---------------- Brújula de cristal ----------------
  brujula_cristal: [
    { name: 'aguja_girar', duration: 1.4, loop: false, channels: [
      { node: 'aguja', ...rot(u => {
        const main = (TAU / 3) * smooth((u - 0.08) / 0.55);
        const s = u < 0.63 ? 0 : 0.07 * Math.sin(TAU * 1.8 * (u - 0.63)) * Math.exp(-6 * (u - 0.63));
        return [0, main + s, 0];
      }) },
      { node: 'cristal', ...rot(u => [0, 0.22 * smooth((u - 0.15) / 0.6), 0]) },
      { node: 'cristal', ...scl(u => { const s = 1 + 0.015 * bump(u, 0.1, 0.9); return [s, s, s]; }) },
    ] },
    { name: 'encajar_pieza', duration: 1.0, loop: false, channels: [
      ...['slot_sol', 'slot_eco', 'slot_brisa'].flatMap(node => [
        { node, ...pos(u => [0, -0.05 * bump(u, 0.05, 0.55), 0]) },
        { node, ...scl(u => { const s = 1 + 0.16 * bump(u, 0.25, 0.95); return [s, s, s]; }) },
      ]),
      { node: 'cristal', ...scl(u => { const s = 1 + 0.025 * bump(u, 0.08, 0.9); return [s, s, s]; }) },
      { node: 'aguja', ...scl(u => { const s = 1 + 0.08 * bump(u, 0.2, 0.8); return [s, s, s]; }) },
    ] },
  ],

  // ---------------- Fragmentos (Sol, Eco, Brisa) ----------------
  fragmento_sol: fragmentClips(),
  fragmento_eco: fragmentClips(),
  fragmento_brisa: fragmentClips(),

  // ---------------- Reflector espejo ----------------
  reflector_espejo: [
    { name: 'enfocar', duration: 3.2, loop: true, channels: [
      { node: 'base', ...rot(u => [0, 0.10 * wave(u), 0.015 * wave(u, 2)]) },
      { node: 'brazo', ...rot(u => [0.075 * wave(u) + 0.06 * wave(u, 2, 0.6), 0, 0.04 * wave(u, 1, 0.7)]) },
      { node: 'espejo_pivot', ...rot(u => [-(0.075 * wave(u) + 0.06 * wave(u, 2, 0.6)) + 0.045 * wave(u, 2, 1.1), 0.22 * wave(u, 1, 0.4), -0.04 * wave(u, 1, 0.7) + 0.05 * wave(u, 2, 1.6)]) },
      { node: 'espejo_pivot', ...scl(u => { const s = 1 + 0.015 * wave(u, 2, 0.3); return [s, s, s]; }) },
    ] },
  ],

  // ---------------- Flor metálica ----------------
  flor_metalica: (() => {
    const petalos = [0, 1, 2, 3, 4, 5];
    const q = (k, a) => { const th = k * Math.PI / 3; return qAxis(-Math.sin(th), 0, -Math.cos(th), a); };
    return [
      { name: 'cerrada', duration: 4, loop: true, channels: [
        { node: 'tallo_base', ...rot(u => [0.015 * wave(u), 0, 0.012 * wave(u, 1, 0.7)]) },
        ...petalos.map(k => ({ node: 'petalo_0' + (k + 1), ...rot(u => q(k, -0.14 + 0.025 * wave(u, 1, k * 0.9))) })),
        { node: 'nucleo_luz', ...scl(u => { const s = 0.7 + 0.05 * wave(u, 2); return [s, s, s]; }) },
      ] },
      { name: 'abrir', duration: 1.6, loop: false, channels: [
        { node: 'tallo_base', ...rot(u => [0.06 * bump(u, 0.0, 0.55), 0, 0.03 * bump(u, 0.05, 0.7)]) },
        { node: 'tallo_base', ...scl(u => [1, 1 + 0.04 * bump(u, 0.05, 0.45), 1]) },
        ...petalos.map(k => ({ node: 'petalo_0' + (k + 1), ...rot(u => {
          const t = clamp01((u - 0.06 - k * 0.035) / 0.62);
          const a = lerp(-0.14, 0.78 + k * 0.02, smooth(t)) + 0.10 * bump(u, 0.62, 0.92) * (k % 2 ? 1 : -1) * 0.4;
          return q(k, a - 0.02 * (1 - smooth(u)));
        }) })),
        { node: 'nucleo_luz', ...scl(u => { const s = lerp(0.7, 1.45, smooth((u - 0.3) / 0.45)) + 0.15 * bump(u, 0.55, 0.95); return [s, s, s]; }) },
        { node: 'nucleo_luz', ...pos(u => [0, 0.05 * bump(u, 0.4, 0.9), 0]) },
      ] },
    ];
  })(),

  // ---------------- Campana de eco ----------------
  campana_eco: [
    { name: 'repicar', duration: 1.4, loop: false, channels: [
      { node: 'soporte', ...rot(u => [0.012 * Math.sin(TAU * 2.2 * u) * Math.exp(-2.2 * u), 0, 0]) },
      { node: 'campana', ...rot(u => [0.42 * Math.sin(TAU * 2.2 * u) * Math.exp(-1.6 * u), 0.05 * Math.sin(TAU * 1.1 * u) * Math.exp(-1.8 * u), 0.10 * Math.sin(TAU * 2.2 * u + 0.6) * Math.exp(-1.7 * u)]) },
      { node: 'campana', ...scl(u => { const s = 1 + 0.035 * Math.sin(TAU * 2.2 * u + 1.2) * Math.exp(-1.8 * u); return [s, s, s]; }) },
      { node: 'badajo', ...rot(u => [0.62 * Math.sin(TAU * 2.2 * u + 0.5) * Math.exp(-1.3 * u), 0, 0.16 * Math.sin(TAU * 2.2 * u + 1.0) * Math.exp(-1.6 * u)]) },
    ] },
  ],

  // ---------------- Telescopio ----------------
  telescopio: [
    { name: 'escanear', duration: 4.4, loop: true, channels: [
      { node: 'tripode', ...rot(u => [0.004 * wave(u, 2), 0, 0.004 * wave(u, 2, 0.5)]) },
      { node: 'horquilla_yaw', ...rot(u => [0, 0.85 * wave(u), 0]) },
      { node: 'tubo_pitch', ...rot(u => [-0.10 + 0.15 * wave(u, 2, 0.6), 0, 0]) },
      { node: 'lente', ...scl(u => { const s = 1 + 0.07 * (0.5 + 0.5 * wave(u, 2, 0.9)); return [s, s, s]; }) },
    ] },
    { name: 'enfocado', duration: 2.0, loop: false, channels: [
      { node: 'horquilla_yaw', ...rot(u => [0, 0.42 * bump(u, 0.0, 0.92) + 0.03 * Math.sin(TAU * 2 * u) * (1 - u), 0]) },
      { node: 'tubo_pitch', ...rot(u => [-0.44 * bump(u, 0.0, 0.94) + 0.05 * Math.sin(TAU * 2.5 * u) * (1 - u), 0, 0]) },
      { node: 'lente', ...scl(u => { const s = 1 + 0.26 * bump(u, 0.2, 0.95) + 0.10 * bump(u, 0.45, 0.98); return [s, s, s]; }) },
      { node: 'tripode', ...scl(u => { const s = 1 + 0.018 * bump(u, 0.08, 0.7); return [s, 1, s]; }) },
    ] },
  ],

  // ---------------- Faro central ----------------
  faro_central: [
    { name: 'reposo', duration: 6, loop: true, channels: [
      { node: 'anillos_rotatorios', ...rot(u => [0.03 * wave(u, 1, 0.4), TAU * u, 0.025 * wave(u, 2)]) },
      { node: 'haz_nucleo', ...scl(u => { const s = 1 + 0.06 * wave(u, 2); return [s, s, s]; }) },
      { node: 'linterna_cristal', ...scl(u => { const s = 1 + 0.015 * wave(u, 2, 0.5); return [s, s, s]; }) },
    ] },
    { name: 'modo_constelacion', duration: 5, loop: true, channels: [
      { node: 'anillos_rotatorios', ...rot(u => [0.16 * wave(u, 1, 0.3), -TAU * u, 0.10 * wave(u, 1, 1.2)]) },
      { node: 'anillos_rotatorios', ...scl(u => { const s = 1 + 0.05 * wave(u, 3); return [s, s, s]; }) },
      { node: 'haz_nucleo', ...rot(u => [0, TAU * u, 0]) },
      { node: 'haz_nucleo', ...scl(u => { const s = 0.82 + 0.30 * Math.pow(0.5 + 0.5 * wave(u, 3, 0.7), 2); return [s, s, s]; }) },
      { node: 'linterna_cristal', ...scl(u => { const s = 1 + 0.02 * wave(u, 3, 0.4); return [s, s, s]; }) },
    ] },
    { name: 'modo_carnaval', duration: 2.4, loop: true, channels: [
      { node: 'torre', ...rot(u => [0.006 * wave(u, 3), 0.012 * wave(u, 1, 0.8), 0.014 * wave(u, 3, 0.4)]) },
      { node: 'anillos_rotatorios', ...rot(u => [0.14 * wave(u, 3, 0.2), 2 * TAU * u, 0.12 * wave(u, 3, 0.9)]) },
      { node: 'anillos_rotatorios', ...scl(u => { const s = 1.03 + 0.035 * wave(u, 6); return [s, s, s]; }) },
      { node: 'haz_nucleo', ...scl(u => { const s = 1.12 + 0.26 * wave(u, 6); return [s, s, s]; }) },
      { node: 'haz_nucleo', ...pos(u => [0, 0.03 * wave(u, 6, 0.5), 0]) },
      { node: 'linterna_cristal', ...rot(u => [0, 0.22 * wave(u, 3), 0]) },
      { node: 'linterna_cristal', ...scl(u => { const s = 1 + 0.02 * wave(u, 6, 0.3); return [s, s, s]; }) },
    ] },
    { name: 'modo_susurro', duration: 6, loop: true, channels: [
      { node: 'anillos_rotatorios', ...rot(u => [0.06 * wave(u, 1, 0.2), TAU * u, 0.04 * wave(u, 2, 0.7)]) },
      { node: 'haz_nucleo', ...scl(u => { const s = 0.74 + 0.06 * wave(u, 2, 0.4); return [s, s, s]; }) },
      { node: 'linterna_cristal', ...scl(u => { const s = 0.992 + 0.008 * wave(u, 2, 0.8); return [s, s, s]; }) },
    ] },
  ],

  // ---------------- Entorno ----------------
  suelo_isla: [
    { name: 'respirar_tierra', duration: 5, loop: true, channels: [
      { node: 'roca_base', ...scl(u => { const s = 1 + 0.022 * wave(u); return [s, 1 + 1.6 * (s - 1), s]; }) },
      { node: 'roca_base', ...rot(u => [0.012 * wave(u, 1, 0.6), 0, 0.012 * wave(u, 1, 0.2)]) },
      { node: 'loseta', ...pos(u => [0, 0.006 * wave(u) + 0.003 * wave(u, 2, 0.5), 0]) },
      { node: 'borde_tierra', ...pos(u => [0, 0.003 * wave(u, 1, 0.2), 0]) },
      { node: 'detalles', ...pos(u => [0, 0.006 * wave(u), 0]) },
      { node: 'detalles', ...scl(u => { const s = 1 + 0.03 * wave(u, 2, 0.4); return [s, s, s]; }) },
    ] },
  ],
  isla_base: [
    { name: 'respirar_tierra', duration: 6, loop: true, channels: [
      { node: 'roca_base', ...scl(u => { const s = 1 + 0.016 * wave(u); return [s, s, 1 + 0.03 * wave(u)]; }) },
      { node: 'roca_base', ...rot(u => [0.008 * wave(u, 1, 0.6), 0, 0.008 * wave(u, 1, 0.2)]) },
      { node: 'loseta', ...pos(u => [0, 0.005 * wave(u) + 0.002 * wave(u, 2, 0.5), 0]) },
      { node: 'borde_tierra', ...pos(u => [0, 0.0025 * wave(u, 1, 0.2), 0]) },
      { node: 'detalles', ...pos(u => [0, 0.005 * wave(u), 0]) },
      { node: 'detalles', ...scl(u => { const s = 1 + 0.006 * wave(u, 2, 0.4); return [s, s, s]; }) },
    ] },
  ],
  puente_madera: [
    { name: 'balanceo_suave', duration: 3.2, loop: true, channels: [
      { node: 'tablero', ...pos(u => [0, 0.006 * wave(u), 0]) },
      { node: 'tablero', ...rot(u => [0, 0, 0.004 * wave(u, 1, 0.3)]) },
      { node: 'baranda_izq', ...pos(u => [0, 0.010 * wave(u, 1, 0.5), 0]) },
      { node: 'baranda_izq', ...rot(u => [0.004 * wave(u, 1, 0.8), 0, 0.006 * wave(u, 1, 0.2)]) },
      { node: 'baranda_der', ...pos(u => [0, 0.010 * wave(u, 1, 1.0), 0]) },
      { node: 'baranda_der', ...rot(u => [-0.004 * wave(u, 1, 0.8), 0, -0.006 * wave(u, 1, 0.2)]) },
    ] },
  ],
  puente_tramo: [
    { name: 'balanceo_suave', duration: 3.2, loop: true, channels: [
      { node: 'tablero', ...pos(u => [0, 0.005 * wave(u), 0]) },
      { node: 'tablero', ...rot(u => [0, 0, 0.003 * wave(u, 1, 0.3)]) },
      { node: 'baranda_izq', ...pos(u => [0, 0.008 * wave(u, 1, 0.5), 0]) },
      { node: 'baranda_izq', ...rot(u => [0.003 * wave(u, 1, 0.8), 0, 0.005 * wave(u, 1, 0.2)]) },
      { node: 'baranda_der', ...pos(u => [0, 0.008 * wave(u, 1, 1.0), 0]) },
      { node: 'baranda_der', ...rot(u => [-0.003 * wave(u, 1, 0.8), 0, -0.005 * wave(u, 1, 0.2)]) },
    ] },
  ],
  arbol_estilizado: [
    { name: 'brisa', duration: 4.5, loop: true, channels: [
      { node: 'tronco', ...rot(u => [0.010 * wave(u, 1, 0.2), 0, 0.008 * wave(u, 1, 0.8)]) },
      { node: 'copa_01', ...rot(u => [0.030 * wave(u, 1, 0.5), 0.020 * wave(u, 1, 1.2), 0.026 * wave(u, 1, 0.9)]) },
      { node: 'copa_01', ...pos(u => [0, 0.012 * wave(u, 1, 1.1), 0]) },
      { node: 'copa_02', ...rot(u => [0.050 * wave(u, 1, 1.3), 0.030 * wave(u, 1, 2.0), 0.045 * wave(u, 1, 1.7)]) },
      { node: 'copa_02', ...pos(u => [0, 0.022 * wave(u, 1, 1.9), 0]) },
      { node: 'copa_03', ...rot(u => [0.045 * wave(u, 1, 2.2), 0.028 * wave(u, 1, 2.8), 0.050 * wave(u, 1, 2.5)]) },
      { node: 'copa_03', ...pos(u => [0, 0.018 * wave(u, 1, 2.6), 0]) },
    ] },
  ],
  arbusto: [
    { name: 'temblor_toque', duration: 1.0, loop: false, channels: (() => {
      const d = u => Math.pow(1 - u, 1.6);
      return [
        { node: 'mata', ...rot(u => [0.16 * Math.sin(TAU * 3 * u) * d(u), 0.05 * Math.sin(TAU * 2 * u) * d(u), 0.13 * Math.sin(TAU * 3 * u + 0.9) * d(u)]) },
        { node: 'mata', ...scl(u => { const s = 1 + 0.07 * bump(u, 0.0, 0.45) - 0.03 * bump(u, 0.35, 0.85); return [s, s * (1 - 0.5 * (s - 1)), s]; }) },
        { node: 'flores', ...rot(u => [0.22 * Math.sin(TAU * 3 * u + 0.4) * d(u), 0, 0.18 * Math.sin(TAU * 3 * u + 1.2) * d(u)]) },
        { node: 'flores', ...pos(u => [0, 0.03 * Math.abs(Math.sin(TAU * 2 * u)) * d(u), 0]) },
      ];
    })() },
  ],
  farolillo: [
    { name: 'encender', duration: 2.8, loop: true, channels: [
      { node: 'luz', ...scl(u => { const s = 1 + 0.07 * wave(u, 1) + 0.035 * wave(u, 3, 0.6); return [s, s, s]; }) },
      { node: 'luz', ...rot(u => [0.05 * wave(u, 1, 0.4), 0.08 * wave(u, 1, 1.0), 0]) },
    ] },
  ],
  banderines: [
    { name: 'ondear', duration: 3, loop: true, channels: [
      ...Array.from({ length: 9 }, (_, k) => ({ node: 'banderin_0' + (k + 1), ...rot(u => [
        0.20 * wave(u, 2, k * 0.55) + 0.09 * wave(u, 1, k * 0.35 + 0.5),
        0.11 * wave(u, 1, k * 0.42),
        0.07 * wave(u, 2, k * 0.55 + 0.9),
      ]) })),
      { node: 'cuerda', ...pos(u => [0, 0.008 * wave(u), 0]) },
    ] },
  ],
};

function fragmentClips() {
  return [
    { name: 'levitar', duration: 4, loop: true, channels: [
      { node: 'nucleo', ...rot(u => [0.05 * wave(u), TAU * u, 0.04 * wave(u, 1, 1)]) },
      { node: 'nucleo', ...pos(u => [0, 0.09 * wave(u), 0]) },
      { node: 'halo_exterior', ...rot(u => [0.04 * wave(u, 1, 0.5), -TAU * u, 0]) },
      { node: 'halo_exterior', ...pos(u => [0, 0.09 * wave(u, 1, 0.7), 0]) },
      { node: 'halo_exterior', ...scl(u => { const s = 1 + 0.06 * wave(u, 2); return [s, s, s]; }) },
    ] },
    { name: 'celebrar', duration: 0.9, loop: false, channels: [
      { node: 'nucleo', ...scl(u => { const s = 1 + 0.55 * bump(u, 0.02, 0.55) + 0.05 * Math.sin(PI * clamp01((u - 0.55) / 0.45)); return [s, s, s]; }) },
      { node: 'nucleo', ...pos(u => [0, 0.22 * bump(u, 0.0, 0.6), 0]) },
      { node: 'nucleo', ...rot(u => [0, 1.5 * TAU * u, 0]) },
      { node: 'halo_exterior', ...scl(u => { const s = 1 + 1.2 * bump(u, 0.05, 0.8); return [s, s, s]; }) },
      { node: 'halo_exterior', ...rot(u => [0, -2 * TAU * u, 0]) },
    ] },
  ];
}

