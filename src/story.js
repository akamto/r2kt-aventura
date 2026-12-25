import { dialogueLines } from './dialogue.js';

export const pieces = [
  { id: 'sun', name: 'Sol de papel', symbol: '✳' },
  { id: 'echo', name: 'Eco de cristal', symbol: '◆' },
  { id: 'breeze', name: 'Brisa de tinta', symbol: '≋' },
];

export const places = {
  plaza: 'Taller / Plaza',
  garden: 'Invernadero de Linternas',
  bridge: 'Puente de los Ecos',
  clearing: 'Claro de la Cometa',
  lookout: 'Mirador de las Nubes',
};

export const acts = [
  'El taller del alba',
  'La travesía doble',
  'El mirador de las nubes',
  'La Feria de las Luces',
];

export const endings = {
  constelacion: {
    name: 'Constelación', symbol: '✦', detail: 'Estrellas y mapas en el cielo',
  },
  carnaval: {
    name: 'Carnaval', symbol: '⚑', detail: 'Banderines y confeti en la plaza',
  },
  susurro: {
    name: 'Susurro', symbol: '◌', detail: 'Farolillos flotantes y una luz tranquila',
  },
};

export const mirrorPositions = ['Flor', 'Hoja', 'Estrella'];
export const mirrorGoal = [0, 2, 1];
export const bells = ['Hoja', 'Gota', 'Estrella'];
export const bellPattern = [0, 2, 1];
export const focusTarget = 3;

const puzzle = (id, label) => ({ id, label });
const step = (act, zone, objective, lineId, actions, clue = '') => ({
  act, zone, objective, line: dialogueLines[lineId], actions, clue,
});

export function newStory() {
  return {
    phase: 'wake', first: null, collected: [], mirrors: [1, 0, 2],
    bellInput: [], bellHint: false, ribbons: [], companion: false, skippedKite: false,
    focus: 0, ending: null, feedback: '',
  };
}

export function storyView(state) {
  switch (state.phase) {
    case 'wake':
      return step(1, 'plaza', 'Despierta la brújula',
        'despertar',
        [puzzle('wake', 'Despertar la brújula')]);
    case 'route':
      return step(1, 'plaza', 'Elige por dónde empezar',
        'rutas',
        [puzzle('garden', places.garden), puzzle('bridge', places.bridge)],
        'Camina al Invernadero o al Puente. Tu primer camino decide qué pegatina guardarás.');
    case 'garden': {
      const first = state.first === 'garden';
      return step(2, 'garden', 'Alinea los reflectores',
        first ? 'jardin-1' : 'jardin-2',
        state.mirrors.map((v, i) => puzzle(`mirror-${i}`, `Girar espejo ${i + 1} · ${mirrorPositions[v]}`)),
        'Objetivo · 1 Flor · 2 Estrella · 3 Hoja');
    }
    case 'bridge': {
      const first = state.first === 'bridge';
      const hint = state.bellHint ? bellPattern.map(i => bells[i]).join(' → ') : 'Consulta el atril';
      return step(2, 'bridge', 'Repite el patrón de campanas',
        first ? 'puente-1' : 'puente-2',
        [puzzle('preview-bells', 'Ver patrón'), ...bells.map((name, i) => puzzle(`bell-${i}`, `Tocar campana · ${name}`))],
        `${hint} · ${state.bellInput.length} de ${bellPattern.length}`);
    }
    case 'kite-choice':
    case 'kite-help': {
      const started = state.phase === 'kite-help';
      const ribbons = ['Luna', 'Sol'].flatMap((name, i) =>
        state.ribbons.includes(i) ? [] : [puzzle(`ribbon-${i}`, `Soltar cinta ${name}`)]);
      return step(2, 'clearing', started ? 'Suelta la otra cinta o sigue al Mirador' : 'Ayuda a la Cometa o ve al Mirador',
        started ? 'cintas' : 'cometa',
        [...ribbons, puzzle('skip-kite', 'Seguir al Mirador')],
        started ? `${state.ribbons.length} de 2 cintas sueltas` : '');
    }
    case 'focus':
      return step(3, 'lookout', 'Enfoca el telescopio',
        state.companion ? 'enfoque-amiga' : 'enfoque-sola',
        [state.focus === focusTarget ? puzzle('focus-check', 'Confirmar enfoque') :
          puzzle('focus-right', 'Ajustar telescopio')],
        `Posición ${state.focus + 1} de 5 · ${state.focus === focusTarget ? '✦ Estrella en el visor' : '○ Busca la estrella'}`);
    case 'calibrate':
      return step(3, 'plaza', 'Regresa al faro de la plaza',
        'faro',
        Object.entries(endings).map(([id, ending]) => ({
          id, label: `${ending.symbol} ${ending.name}`, detail: ending.detail,
        })));
    case 'fair':
      return step(4, 'plaza', 'Enciende la Feria de las Luces',
        `plaza-${state.ending}`,
        [puzzle('open-fair', 'Encender la feria')]);
    case 'ending': {
      const sticker = state.first === 'garden' ? '✿ Pegatina de flor' : '❧ Pegatina de hoja';
      const kite = state.companion ? 'La cometa celebra contigo.' : 'La cometa llegó por su camino.';
      return step(4, 'plaza', endings[state.ending].name, `final-${state.ending}`,
        [puzzle('restart', 'Volver a jugar')], `${sticker} · ${kite}`);
    }
  }
}

function finishRoute(state, piece) {
  state.collected.push(piece);
  state.phase = state.collected.length === 2 ? 'kite-choice' : state.first === 'garden' ? 'bridge' : 'garden';
  return { gesture: 'surprise' };
}

export function playAction(state, id) {
  if (!storyView(state).actions.some(action => action.id === id)) return null;
  state.feedback = '';

  if (id.startsWith('mirror-')) {
    const index = Number(id.at(-1));
    state.mirrors[index] = (state.mirrors[index] + 1) % mirrorPositions.length;
    if (state.mirrors.every((value, i) => value === mirrorGoal[i])) {
      state.feedback = 'La flor abrió sus pétalos. ¡Encontraste el Sol de papel!';
      return finishRoute(state, 'sun');
    }
    state.feedback = `Espejo ${index + 1} · ${mirrorPositions[state.mirrors[index]]}`;
    return {};
  }
  if (id.startsWith('bell-')) {
    const index = Number(id.at(-1));
    if (index !== bellPattern[state.bellInput.length]) {
      state.bellInput = [];
      state.bellHint = true;
      state.feedback = 'Casi. Te dejo el orden a la vista';
    } else {
      state.bellInput.push(index);
      state.feedback = `${bells[index]} · ${state.bellInput.length} de 3`;
    }
    const completed = state.bellInput.length === bellPattern.length;
    if (completed) state.feedback = 'Las mariposas cruzan. ¡Encontraste el Eco de cristal!';
    return { ...(completed ? finishRoute(state, 'echo') : {}), bell: index };
  }
  if (id.startsWith('ribbon-')) {
    state.ribbons.push(Number(id.at(-1)));
    if (state.ribbons.length === 2) {
      state.companion = true;
      state.focus = 2;
      state.phase = 'focus';
      state.feedback = 'La cometa se une al paseo. Te ayudará a buscar la estrella.';
      return { gesture: 'surprise' };
    }
    state.phase = 'kite-help';
    state.feedback = '¡Una cinta suelta!';
    return {};
  }

  switch (id) {
    case 'wake':
      state.phase = 'route';
      return { gesture: 'greet' };
    case 'garden':
    case 'bridge':
      state.first = id;
      state.phase = id;
      state.feedback = id === 'garden' ? 'Primera pista · La flor de papel' : 'Primera pista · El eco del puente';
      break;
    case 'preview-bells':
      state.feedback = 'Mira bien las campanas.';
      return { preview: true };
    case 'skip-kite':
      state.skippedKite = true;
      state.phase = 'focus';
      state.feedback = 'La cometa se queda a la sombra. Nos veremos en la feria.';
      break;
    case 'focus-right':
      state.focus++;
      break;
    case 'focus-check':
      if (state.focus !== focusTarget) {
        state.feedback = 'Ajusta una posición más y vuelve a mirar.';
        break;
      }
      state.collected.push('breeze');
      state.phase = 'calibrate';
      state.feedback = '¡Brisa de tinta! La brújula está completa.';
      return { gesture: 'surprise' };
    case 'constelacion':
    case 'carnaval':
    case 'susurro':
      state.ending = id;
      state.phase = 'fair';
      break;
    case 'open-fair':
      state.phase = 'ending';
      return { gesture: state.ending, music: state.ending };
    case 'restart':
      return { restart: true };
  }
  return {};
}
