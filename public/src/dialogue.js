function line(id, beep, text) {
  const prefix = beep === 'tu-lu' ? 'Tu-lu.' : 'Bip-brrr.';
  return { id, beep, text, subtitle: `${prefix} ${text}` };
}

export const dialogueLines = {
  despertar: line('despertar', 'tu-lu', '¡Ordené mis cables por colores! ¿Abrimos la bitácora?'),
  rutas: line('rutas', 'bip-brrr', 'Faltan tres piezas. Guardaré una pegatina del primer camino.'),
  'jardin-1': line('jardin-1', 'tu-lu', 'La primera pista tiene forma de flor. Probemos con los espejos.'),
  'jardin-2': line('jardin-2', 'bip-brrr', 'Traigo el eco del puente. Ahora, un poquito de luz.'),
  'puente-1': line('puente-1', 'tu-lu', 'Nuestra primera pista viene del puente. Mira cómo llaman las campanas.'),
  'puente-2': line('puente-2', 'bip-brrr', 'Con el sol en la brújula, sigamos las mariposas de luz.'),
  cometa: line('cometa', 'bip-brrr', 'Una cometa se enredó en una rama baja. Podemos ayudarla o seguir.'),
  cintas: line('cintas', 'tu-lu', 'Vamos despacio. Una cinta cada vez.'),
  'enfoque-amiga': line('enfoque-amiga', 'tu-lu', 'Nuestra amiga ilumina las marcas hasta la estrella.'),
  'enfoque-sola': line('enfoque-sola', 'bip-brrr', 'La estrella dibujada señala dónde enfocar.'),
  faro: line('faro', 'tu-lu', 'Las tres piezas encajan. ¿Cómo encendemos la feria?'),
  'plaza-constelacion': line('plaza-constelacion', 'bip-brrr', 'El faro está listo para Constelación.'),
  'plaza-carnaval': line('plaza-carnaval', 'bip-brrr', 'El faro está listo para Carnaval.'),
  'plaza-susurro': line('plaza-susurro', 'bip-brrr', 'El faro está listo para Susurro.'),
  'final-constelacion': line('final-constelacion', 'bip-brrr', '¡Dibujamos un mapa en el cielo!'),
  'final-carnaval': line('final-carnaval', 'tu-lu', '¡Hasta mis patas quieren bailar!'),
  'final-susurro': line('final-susurro', 'tu-lu', 'Gracias por mirar las luces conmigo.'),
};
