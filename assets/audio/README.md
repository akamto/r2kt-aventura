# Audio de La bitácora rosa de R2-KT

Las tres campanas y las tres músicas de cierre son las grabaciones originales del proyecto creadas con Sound para el blockout. Sound también generó el doblaje, los pitidos y los efectos de este inventario. Los MP3 son las copias de juego. Los WAV originales y sus archivos de continuación se conservaron localmente. [Escuchar y descargar](escuchar.html).

## Doblaje y efectos

Los textos y nombres de las 17 pistas están en el [guion de doblaje](../../src/dialogue.js). Cada MP3 contiene solo la frase en castellano. El juego antepone el pitido por separado. El aviso de regreso al faro se mantiene por escrito y `faro.mp3` corresponde a la pregunta ante las tres opciones.

| Ruta desde esta carpeta | Uso |
| --- | --- |
| `voz/<id>.mp3`, 9 de 17 pistas activas | Doblaje de R2-KT |
| `bip-brrr.mp3`, `tu-lu.mp3` | Pitidos previos al diálogo |
| `ambiente.mp3` | Brisa y pájaros de fondo en bucle |
| `rodar.mp3` | Motor de rodaje en bucle mientras R2-KT se desplaza |
| `objetivo.mp3` | Campanilla al entrar en el alcance de una acción |
| `espejo.mp3` | Clic de cristal |
| `cinta.mp3` | Roce de tela |
| `pieza.mp3` | Señal musical breve de pieza conseguida |
| `aleteo.mp3` | Aleteo de la Cometa mientras acompaña a R2-KT |

El rodaje de 4,35 segundos se montó con el fragmento aprovechable de la toma original de motor y una textura filtrada de la grabación de aleteo. Ambas fuentes se generaron con Sound. El MP3 se reproduce en bucle mientras R2-KT se mueve.

Sound bloqueó el bloque con `plaza-carnaval`, `plaza-susurro`, `final-constelacion`, `final-carnaval` y `final-susurro`. El juego sigue mostrando sus subtítulos y reproduce la música elegida al cerrar la partida.

Las tomas de `rutas`, `puente-1` y `cintas` se conservan en el repositorio para revisión. La transcripción local volvió a detectar diferencias en «pegatina», «campanas» y «despacio» en las tomas publicadas y en la regrabación anterior. Se retiraron del inventario activo. El juego sigue mostrando el texto exacto de las tres frases.

Al incorporar una grabación propia o con licencia compatible, añade su ruta relativa a [optional.json](optional.json) y anota aquí su origen y licencia. Una pista ausente o ilegible se omite y el texto siempre aparece.
