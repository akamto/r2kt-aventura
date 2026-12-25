const audioRoot = new URL('../assets/audio/', import.meta.url);
const bellFiles = ['bell-hoja.mp3', 'bell-gota.mp3', 'bell-estrella.mp3'];
const musicFiles = { constelacion: 'constelacion.mp3', carnaval: 'carnaval.mp3', susurro: 'susurro.mp3' };
const effects = {
  objetivo: ['objetivo.mp3', 0.26],
  espejo: ['espejo.mp3', 0.30],
  cinta: ['cinta.mp3', 0.30],
  pieza: ['pieza.mp3', 0.38],
};

export function createGameAudio() {
  let context, master, backing, inventory;
  let started = false;
  let muted = false;
  let paused = false;
  const tracks = new Map();
  const buffers = new Map();

  function getInventory() {
    inventory ??= fetch(new URL('optional.json', audioRoot))
      .then(response => response.ok ? response.json() : [])
      .then(files => new Set(Array.isArray(files) ? files : []))
      .catch(() => new Set());
    return inventory;
  }

  async function load(file, optional) {
    if (optional && !(await getInventory()).has(file)) return null;
    if (!buffers.has(file)) {
      buffers.set(file, fetch(new URL(file, audioRoot))
        .then(response => response.ok ? response.arrayBuffer() : null)
        .then(bytes => bytes ? context.decodeAudioData(bytes) : null)
        .catch(() => null));
    }
    return buffers.get(file);
  }

  function setDucking(active) {
    if (!context) return;
    const now = context.currentTime;
    backing.gain.cancelScheduledValues(now);
    backing.gain.setTargetAtTime(active ? 0.34 : 1, now, active ? 0.035 : 0.16);
  }

  function stop(channel) {
    const track = tracks.get(channel);
    if (!track) return;
    tracks.delete(channel);
    for (const { source, level } of track.sources) {
      source.onended = null;
      source.stop();
      source.disconnect();
      level.disconnect();
    }
    if (channel === 'dialogue') setDucking(false);
  }

  async function play(channel, clips, { loop = false, mix = false } = {}) {
    if (!context || !started || muted || paused) return;
    stop(channel);
    const track = { sources: [] };
    tracks.set(channel, track);
    const ready = (await Promise.all(clips.map(async clip =>
      ({ ...clip, buffer: await load(clip.file, clip.optional) })))).filter(clip => clip.buffer);
    if (tracks.get(channel) !== track) return;
    if (!ready.length) {
      // Mantiene los bucles ausentes registrados hasta que termine el evento.
      if (!loop) stop(channel);
      return;
    }
    if (channel === 'dialogue' && ready.some(clip => clip.file.startsWith('voz/'))) setDucking(true);
    let when = context.currentTime;
    for (const { buffer, gain } of ready) {
      const source = context.createBufferSource();
      const level = context.createGain();
      source.buffer = buffer;
      source.loop = loop;
      level.gain.value = gain;
      source.connect(level).connect(mix ? backing : master);
      const playing = { source, level };
      source.onended = () => {
        source.disconnect();
        level.disconnect();
        if (tracks.get(channel) !== track || playing !== track.sources.at(-1)) return;
        tracks.delete(channel);
        if (channel === 'dialogue') setDucking(false);
      };
      source.start(when);
      track.sources.push(playing);
      when += buffer.duration;
    }
  }

  function loop(channel, file, gain) {
    if (!tracks.has(channel)) play(channel, [{ file, gain, optional: true }], { loop: true, mix: true });
  }

  function stopAll() {
    for (const channel of tracks.keys()) stop(channel);
  }

  function unlock() {
    const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!started || muted || !Audio) return;
    if (!context) {
      try { context = new Audio(); } catch { return; }
      master = context.createGain();
      backing = context.createGain();
      backing.connect(master).connect(context.destination);
      for (const file of bellFiles) void load(file, false);
    }
    master.gain.value = 1;
    void context.resume().catch(() => {});
  }

  return {
    get muted() { return muted; },
    start() { started = true; unlock(); },
    toggle() {
      muted = !muted;
      if (muted) {
        if (master) master.gain.value = 0;
        stopAll();
      } else unlock();
    },
    pause(hidden) {
      paused = hidden;
      if (hidden) stopAll();
    },
    stopAll,
    stopDialogue() { stop('dialogue'); },
    speak(line) {
      void play('dialogue', [
        { file: `${line.beep}.mp3`, gain: 0.38, optional: true },
        { file: `voz/${line.id}.mp3`, gain: 0.88, optional: true },
      ]);
    },
    bell(index) {
      const file = bellFiles[index];
      if (file) void play('bell', [{ file, gain: 0.48 }]);
    },
    music(ending) {
      const file = musicFiles[ending];
      if (file) void play('music', [{ file, gain: 0.32 }], { mix: true });
    },
    effect(name) {
      const [file, gain] = effects[name];
      void play(name, [{ file, gain, optional: true }]);
    },
    updateWorld(moving, kiteInFlight) {
      loop('ambience', 'ambiente.mp3', 0.14);
      if (moving) loop('rolling', 'rodar.mp3', 0.17);
      else stop('rolling');
      if (kiteInFlight) loop('kite', 'aleteo.mp3', 0.09);
      else stop('kite');
    },
  };
}
