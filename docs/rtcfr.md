# Bitácora RTCFR · La bitácora rosa de R2-KT

Registro de decisiones, versiones, pruebas y mejoras del proyecto.

## Fase 1. Planteamiento

### Objetivo y alcance

Crear **La bitácora rosa de R2-KT**, una aventura interactiva 3D de cuatro actos y tres decisiones reales. El público infantil acompaña a R2-KT por un mapa en estrella, reúne recuerdos y decide cómo compartirlos en la Feria de las Luces. El ciclo de juego consiste en explorar, elegir, realizar una pequeña acción y ver su efecto en el mundo y en la bitácora.

**Referencia del reto.** El PDF *Cuéntame, R2-KT*, pp. 1–3, establece un prototipo comprobable con R2-KT como protagonista, una personalidad reconocible, al menos dos escenas, al menos una decisión que modifica lo que ocurre y un tono apto para la infancia. También pide documentar la evolución en cinco fases. Los cuatro actos, las tres decisiones y la compatibilidad con ratón, teclado y toque son compromisos del diseño de este proyecto.

### Tecnología y asistencia de IA

- **Three.js** para la escena, cámara, interacción 3D y lógica de la aventura en el navegador. La primera versión jugable se construirá con primitivas para comprobar escala, recorridos y consecuencias de las decisiones.
- **Blender** para modelar y, cuando corresponda, animar los recursos de producción. Los modelos llegarán a Three.js como `.glb` una vez validados los recorridos y puntos de interacción del blockout.
- **Web, móvil y PC.** El mismo prototipo web admitirá toque en móvil y ratón y teclado en PC. La interfaz se adaptará a pantallas estrechas, con opciones alcanzables, foco visible y acciones principales disponibles con cada forma de entrada.
- **Codex u OpenCode** como asistentes para planificar, generar y revisar código, historia y recursos 3D. Skills previstas: `majidmanzarpour/threejs-game-skills`, las skills de Blender de `EL4CTEO/blender-skills`, [r2kt-lore-guard](../.agents/skills/r2kt-lore-guard/SKILL.md) y [rtcfr-log](../.agents/skills/rtcfr-log/SKILL.md). El equipo revisará las propuestas y decidirá qué incorporar.

### Ficha de R2-KT

R2-KT es curiosa, cariñosa y ordenada. Habla con frases cortas y cálidas, intercaladas con pitidos escritos como «bip-brrr» o «tu-lu». Le gusta coleccionar pegatinas y ordenar cables por colores. Su cúpula gira cuando se sorprende y se inclina para saludar. Invita a explorar, comenta lo que cambia y celebra las elecciones con el mismo cariño. Una línea de referencia para su voz es «Tu-lu. Hay sitio para otra pegatina».

### Mapa en estrella

```text
                                  Mirador de las Nubes
                                          │
Invernadero de Linternas ────────── Taller/Plaza ───────────── Puente de los Ecos
                                          │
                                   Claro de la Cometa
```

El Taller/Plaza es el punto de partida, el centro de los cuatro caminos y el lugar de la Feria. El orden de llegada al Invernadero y al Puente fija la primera decisión. Se puede visitar el Claro para ayudar a la Cometa o tomar el camino del Mirador. Tras enfocar el telescopio, se vuelve a la plaza para calibrar el faro.

### Actos y consecuencias jugables

| Acto | Lugar y acción | Decisión y consecuencia |
| --- | --- | --- |
| 1. El taller del alba | R2-KT despierta la brújula en la plaza. El minimapa indica las dos rutas. | **Decisión 1.** La primera isla a la que se llega cambia la pista, el diálogo y la pegatina del cierre. Invernadero deja una flor y Puente deja una hoja. |
| 2. La travesía doble | En el Invernadero se alinean tres espejos para abrir la flor y obtener el Sol de papel. En el Puente se puede consultar el patrón en el atril y repetirlo en las campanas para obtener el Eco de cristal. | **Decisión 2.** Soltar las cintas del Claro permite que la Cometa acompañe a R2-KT y facilite el enfoque. Si se toma el camino al Mirador, la Cometa llega a la Feria por su cuenta. |
| 3. El mirador de las nubes | Se ajusta el telescopio hasta la estrella para obtener la Brisa de tinta. Con la Cometa, el visor empieza a un ajuste del objetivo. Sin ella, empieza a tres. | Las tres piezas permiten regresar al faro de la plaza y calibrar la Feria. |
| 4. La Feria de las Luces | **Decisión 3.** Junto al faro se elige Constelación, Carnaval o Susurro. Al encenderlo, aparece un mapa estelar, banderines y confeti o farolillos, respectivamente. | El cierre recoge la pegatina y la elección de la Cometa. Cambian el diálogo de R2-KT, la iluminación y la pista sonora si se ha activado el sonido. «Volver a jugar» junto al faro reinicia la aventura. |

Los tres finales están disponibles con cualquier combinación previa. El flujo y sus decisiones se pueden consultar en [src/story.js](../src/story.js) y la puesta en escena en [src/world.js](../src/world.js).

### Filtro de seguridad

Mantener un tono estrictamente amable e infantil, sin miedo, peligro angustiante, referencias explícitas a enfermedades ni promesas de curación. Aplicar el filtro a diálogos, retos, imágenes, sonidos, animaciones y finales. La aventura avanza sin castigos ni presión de tiempo. Cada elección es válida y deja una huella distinta en la celebración.

### Primer prompt (v1) · Blockout jugable

Se conserva como registro histórico de la propuesta inicial. La tabla anterior describe la versión jugable actual.

Preparado en el Paso 0 para ejecutarlo en la Fase 2.

```text
Crea la primera versión jugable de «La bitácora rosa de R2-KT» en el espacio de trabajo. Usa Three.js puro para la escena y JavaScript, HTML y CSS para el juego y la interfaz. Construye el mundo y la representación provisional de R2-KT solo con primitivas y materiales simples. Deja Blender y los archivos .glb para después de comprobar el recorrido. La prioridad es poder jugar de principio a fin y observar las consecuencias de cada elección.

Construye un mapa en estrella con Taller/Plaza en el centro y cuatro caminos señalizados hacia el Invernadero de Linternas, el Puente de los Ecos, el Claro de la Cometa y el Mirador. Haz que el personaje y los puntos interactivos sean fáciles de localizar con una cámara estable. Usa referencias de forma y etiquetas visibles para distinguir destinos y acciones.

1. Taller/Plaza. R2-KT se inclina al saludar, abre la bitácora y enseña una interacción sencilla. Usa frases cortas y cálidas con pitidos escritos como «bip-brrr» o «tu-lu». Muestra su afición por las pegatinas y los cables ordenados por colores. Haz que gire la cúpula en un momento de sorpresa amable.
2. Primera decisión. Deja elegir entre el Invernadero y el Puente. En el Invernadero, el jugador enciende faroles identificados con símbolos y recibe una pegatina de linterna. En el Puente, repite una secuencia visual de ecos y recibe una pegatina de onda. Guarda la ruta y la pegatina, y guía el regreso a la plaza.
3. Segunda decisión. En el Claro, permite ayudar a ajustar las cintas de la Cometa o seguir hacia el Mirador. Guarda la elección. Al llegar a la Feria se verá la cometa con sus cintas desplegadas si el jugador ayudó, o un molinillo si siguió su camino. Haz que ambas rutas sean seguras y que la plaza guíe el paso al Mirador.
4. Tercera decisión. En la Feria de las Luces, ofrece Constelación, Carnaval y Susurro. Implementa una interacción y un cierre distintos: unir estrellas, activar la ronda de faroles y encender una luz tranquila, respectivamente. Muestra en la bitácora la pegatina de ruta, el resultado del Claro y el final elegido. Habilita los tres finales con cualquier combinación previa y ofrece reiniciar al terminar.

Implementa las mismas acciones de desplazamiento, interacción y selección en PC con ratón y teclado y en móvil con toque. Usa controles visibles, texto legible, foco visible y botones que funcionen también sin hover. Mantén las señales importantes en texto o forma además de cualquier color. Adapta el tamaño del lienzo y de la interfaz a pantallas estrechas.

Mantén un ambiente amable y apto para la infancia. No incluyas miedo, peligro angustiante, referencias explícitas a enfermedades ni promesas de curación. Evita penalizar o culpabilizar a quien decide continuar sin ayudar.

Entrega el prototipo ejecutable y los pasos para iniciarlo localmente. Comprueba que ambas rutas del acto 2 tienen actividades y pegatinas distintas, que las dos opciones del Claro cambian el elemento visible de la Feria y que los tres finales tienen su interacción y cierre propios. Comprueba el recorrido con toque, ratón y teclado, y que reiniciar vuelve al Taller/Plaza con las elecciones en blanco. Indica qué pruebas pudiste ejecutar y cuáles quedaron pendientes. Registra el prompt y el resultado en la bitácora RTCFR.
```

### Registro del Paso 0

- **Fase** — Planteamiento.
- **Prompt principal empleado** — Encargo de preparar el Paso 0 con las dos skills locales, la bitácora de cinco fases y un primer prompt para generar el blockout jugable.
- **Resultado obtenido** — Quedan definidos el alcance, la personalidad, el mapa, el flujo de los cuatro actos, las consecuencias y los criterios de prueba. Se crean las skills de revisión y registro y se deja preparado el prompt v1.
- **Aceptado y por qué** — Hub en estrella para orientar el recorrido, tres decisiones con consecuencias visibles para comprobar la agencia y un blockout de primitivas para validar la jugabilidad antes de modelar.
- **Descartado y por qué** — Las bifurcaciones que solo cambian una línea de diálogo quedan fuera del diseño porque la elección debe afectar lo que ocurre. El modelado de producción se reserva para después del blockout para poder cambiar recorridos a bajo coste.
- **Errores detectados** — Sin incidencias de ejecución registradas en esta fase. La jugabilidad y la compatibilidad siguen pendientes de prueba.
- **Mejoras aplicadas** — El plan concreta qué cambia en cada rama, cómo se conserva hasta el final y cómo comprobarlo con toque, ratón y teclado.

## Fase 2. Primera versión

Guarda el prompt empleado y vincula la primera versión generada. Describe qué partes se pueden jugar o revisar.

### Paso 1 · Blockout jugable v1

- **Fase** — Primera versión.
- **Prompt principal empleado** — «Ejecuta el Paso 1 (Fase 2 de RTCFR: Primera versión / blockout 3D jugable en Three.js puro) para "La bitácora rosa de R2-KT"». La especificación del Paso 1 actualiza el prompt v1 de la fase anterior con esta distribución y recorrido: Taller en el centro, Invernadero al oeste, Puente al este, Claro al sur y Mirador al norte. Despertar la brújula, elegir primero Invernadero o Puente, completar ambos puzles, elegir si ayudar a la Cometa, enfocar el telescopio, calibrar el faro y cerrar la Feria en la plaza. Hacer jugables las tres piezas y los tres finales mediante teclado, ratón y toque, con primitivas y diálogos amables. Al cerrar el trabajo, aplicar `r2kt-lore-guard` y registrar el resultado con `rtcfr-log`.
- **Resultado obtenido** — Se crearon [index.html](../index.html), [src/main.js](../src/main.js), [src/world.js](../src/world.js), [src/r2kt.js](../src/r2kt.js) y [src/story.js](../src/story.js), además de los MP3 locales en [assets/audio](../assets/audio). Las dos rutas aportan el Sol de papel y el Eco de cristal en el orden elegido. El telescopio entrega la Brisa de tinta. La brújula, la bitácora y la Feria reflejan el progreso y el desenlace.
- **Aceptado y por qué** — Se recorren ambas rutas. La primera elección cambia el destino, el diálogo y la pista inicial. Liberar dos cintas desbloquea una compañera 3D, ilumina marcas del Mirador y reduce de tres a uno los ajustes iniciales del telescopio. Seguir directo mantiene disponible el enfoque completo y la Cometa se reúne con R2-KT en la Feria. Calibrar el faro elige entre un mapa estelar, confeti con banderines o farolillos flotantes, con luz, pista de audio y reacción propias.
- **Descartado y por qué** — La presión por llegar a tiempo se descartó para conservar un ritmo tranquilo y elecciones sin culpa. El modelado de producción se reserva para una fase posterior. La v1 usa superficies transitables simples y un ascenso continuo para comprobar el recorrido.
- **Errores detectados** — La primera toma de efectos contenía dos golpes de campana claramente utilizables. El tercer golpe se generó aparte y se verificó la decodificación de los archivos exportados.
- **Mejoras aplicadas** — Se añadió un patrón de campanas visible y rotulado, botones equivalentes a los objetos del mapa, foco visible, piezas identificadas por nombre y símbolo, y reinicio completo de las elecciones. Los sonidos son opcionales mediante un control de la interfaz.

### Pack de assets 3D estilizado v2

- **Fase** — Primera versión.
- **Prompt principal empleado** — Encargo del pack completo de 20 `.glb` para «La bitácora rosa de R2-KT»: personajes (`r2kt`, `cometa_companero`), coleccionables (`fragmento_sol`, `fragmento_eco`, `fragmento_brisa`), props interactivos (`brujula_cristal`, `reflector_espejo`, `flor_metalica`, `campana_eco`, `telescopio`, `faro_central`) y entorno (`suelo_isla`, `sendero_piedra`, `puente_madera`, `arbol_estilizado`, `arbusto`, `farolillo`, `banco_madera`, `mesa_taller`, `banderines`), cada uno con jerarquía de nodos nombrada, materiales y proporciones coherentes, y los clips de animación embebidos indicados. R2-KT pasa a «blanco mate y rosa pastel» con las cuatro animaciones `idle`, `saludo`, `sorpresa` y `desplazamiento`; el resto del pack se genera nuevo desde cero.
- **Resultado obtenido** — 20 GLB en `assets/` y sus fuentes Bob-Pipe en `bob/*.pipe` (más `bob/lib.pipe` con paleta y funciones de material). `bob/build.mjs` concatena los pipes, ejecuta `bob eval --strict`, aplica la escala de juego, renombra la raíz y los materiales e incrusta los clips procedurales de `bob/anims.mjs`; `bob/audit.mjs` audita el manifiesto. `r2kt.glb` reutiliza la geometría en metros del modelo anterior con `scale = 5,75` en la raíz (1,90 de alto); el resto va a escala 1. Total: 20 assets, 31 clips y 183 canales, con `gltf-validator` a 0 errores, 0 avisos y 0 infos en los 20. `farolillo` recibe además el clip extra `encender`, documentado como tal. Las previsualizaciones de los 20 assets están en `bob/previews/` y la documentación (nodos, clips, materiales emisivos, uso con `AnimationMixer`) en `assets/README.md`.
- **Aceptado y por qué** — Los 20 assets existen con los nodos y clips nombrados del manifiesto; `bob/audit.mjs` cierra sin problemas; la paleta pastel, los pivotes reales de cada pieza y la escala de juego se ven en las previsualizaciones. La campana es tintable por instancia y los tres fragmentos comparten `levitar`/`celebrar`.
- **Descartado y por qué** — El modelado fotorrealista anterior (`R2-KT/`) queda solo como referencia de origen de la geometría de R2-KT. No se animan propiedades de material (color emisivo) dentro de los clips porque glTF no lo permite: los clips escalan los nodos de luz y el encendido real se deja a `emissiveIntensity` en Three.js. Se descarta duplicar `cerrada` como clip inverso de `abrir`: la flor abierta es la pose de reposo y `cerrada` cubre el bucle cerrado.
- **Errores detectados** — En la primera compilación los aros y haces del `faro_central` aparecían a ras de suelo (las piezas no estaban modeladas en la cota de su pivote), las asas de la `campana_eco` quedaban fuera de su pivote (±0,084) y los materiales salían sin nombre legible. En la primera auditoría la raíz seguía llamándose `root` en los 20 GLB. Al editar varios `.pipe` y `.mjs` desde PowerShell quedaron caracteres corruptos en comentarios con tilde.
- **Mejoras aplicadas** — Se modelaron las piezas del faro en su cota (2,58) antes de agruparlas y se centraron las asas de la campana; el postproceso renombra cada material como `<malla>_mat` y la raíz como el nombre del asset; se añadieron `bob/audit.mjs` (nodos, clips, bucles, raíz, materiales, caja envolvente) y `bob/sheet.ps1` para hojas de contacto. Los pivotes de los banderines, el nodo `mata`, el retorno de `enfocado`, la raíz y la codificación se completan en las Fases 3 y 4.

#### Pendientes para el Paso 2

- Probar en móviles físicos, especialmente Safari en iOS y equipos Android modestos. Revisar rendimiento, alcance de los controles y política de reproducción después de rotar o volver de otra aplicación.
- Probar con público infantil si se entiende el orden de los reflectores, si se distinguen los símbolos de los dos puzles y si la subida al Mirador se reconoce sin usar navegación asistida.
- Revisar encuadres con la cámara en posiciones poco habituales. La navegación del blockout delimita las plataformas y los senderos. Conviene comprobar el espacio alrededor del atrezo antes de definir colisiones para los modelos de producción.

## Fase 3. Revisión y pruebas

Identifica la versión y el entorno de prueba. Recoge qué acciones hiciste, qué esperabas, qué observaste y cómo reproducir cada hallazgo.

### Comprobación inicial del blockout v1

- **Fase** — Revisión y pruebas.
- **Prompt principal empleado** — Comprobación derivada del Paso 1: terminar la aventura con ratón, toque y teclado, verificar las ramas y reiniciar la brújula.
- **Resultado obtenido** — En Chromium se completaron tres partidas con entradas reales del navegador: ratón con Invernadero primero, Cometa y Constelación, toque emulado con Puente primero, ruta directa y Carnaval, y teclado con Invernadero primero, Cometa y Susurro. Las tres llegaron al cierre con 3 de 3 piezas y reiniciaron a 0 de 3. El estado se comprobó también con las 12 combinaciones de orden, Cometa y final. Se probó el clic sobre la brújula por raycasting, el toque sobre el suelo, el desplazamiento con tecla, el foco por Tab y la activación por Enter.
- **Aceptado y por qué** — Las ramas completan los cuatro actos. Se observó el cambio de pista inicial, el enfoque con pasos distintos y los tres cierres con su variante visual. Las partidas con audio activado registraron reproducción de las tres campanas y de la pista del final correspondiente. La revisión de pantalla comprobó los botones táctiles de al menos 44 píxeles, el contraste del foco y el ajuste horizontal a 320 píxeles y en orientación apaisada.
- **Descartado y por qué** — Se aplaza una referencia de regresión gráfica permanente porque el arte del blockout es provisional. La prueba táctil de Chromium queda como evidencia de entrada emulada.
- **Errores detectados** — La primera exportación de Gota aplicaba el fundido antes de reajustar el tiempo del recorte, lo que dejó la pista en silencio digital. A 390 píxeles, el encabezado podía partir el nombre de R2-KT por el guion.
- **Mejoras aplicadas** — Se reajustó el tiempo del fragmento antes del fundido, se equilibraron las campanas y se mantuvo el nombre unido en el encabezado. La repetición de la partida táctil llegó otra vez a Carnaval y verificó silenciar y reactivar. La verificación de audio abarcó decodificación, niveles e inicio de reproducción en el navegador.

#### Checklist de r2kt-lore-guard

1. **Sí.** R2-KT inicia y guía cada acto, usa frases cálidas con pitidos escritos, menciona las pegatinas y los cables de colores, se inclina al saludar y gira la cúpula en los descubrimientos.
2. **Sí.** Hay cinco zonas conectadas, cuatro actos y tres decisiones registradas. Las doce combinaciones completan la historia en la prueba de estado.
3. **Sí.** La primera elección cambia ruta inicial, pista y diálogo. La segunda cambia la compañía y el enfoque. La tercera cambia la luz, los elementos de la Feria, la pista y la reacción de R2-KT. Todas permiten terminar y reiniciar.
4. **Sí.** Se revisaron los diálogos y las consecuencias de ambos recorridos y de los tres finales. Los reintentos son amables y la Cometa tiene un desenlace seguro en ambas ramas, sin presión de tiempo.
5. **Sí, en los entornos comprobados.** Ratón, teclado y toque emulado completaron una partida. Las decisiones tienen texto, foco visible y botones grandes. La comprobación en dispositivos físicos queda pendiente.

**Veredicto** — Aprobado para el blockout v1 en los entornos verificados.

### Comprobación del pack de assets

- **Fase** — Revisión y pruebas.
- **Prompt principal empleado** — Prueba manual sin prompt nuevo, derivada del encargo del pack: reconstrucción completa, auditoría del manifiesto e inspección visual de las previsualizaciones.
- **Resultado obtenido** — `node bob/build.mjs --preview` reconstruye los 20 assets con código de salida 0; `gltf-validator` da `errores=0 avisos=0 infos=0` en los 20 y `node bob/audit.mjs` termina con «20 assets, 31 clips, 183 canales de animación. Todo correcto: sin problemas.». Se revisaron las previsualizaciones individuales y la hoja de contacto `bob/previews/contacto_general.png`: R2-KT blanco mate/rosa de 1,90 de alto, cometa, brújula, los tres fragmentos, reflector, flor, campana, telescopio, faro (3,35 de alto), loseta de isla, sendero, puente (3,55 de largo), árbol, arbusto, farolillo, banco, mesa de taller y banderines. Se comprobaron duraciones, cierre exacto de los bucles, valores finitos, nodos objetivo de cada canal y que los clips de un solo uso empiezan y acaban en reposo salvo `abrir`.
- **Aceptado y por qué** — Todos los nodos y clips exigidos están presentes y con su nombre; los bucles cierran; los tamaños son coherentes con R2-KT (1,90); las previsualizaciones no muestran piezas flotantes ni descolocadas, salvo el defecto de los banderines descrito abajo.
- **Descartado y por qué** — La prueba en navegador con Three.js (`GLTFLoader` + `AnimationMixer`) no se ejecutó en esta fase; se descartó darla por hecha y queda como pendiente en la Fase 5. No se descartó ningún asset.
- **Errores detectados** — En `banderines.glb` los 9 banderines salían superpuestos en el origen, a ras de suelo, porque las telas no estaban modeladas en su punto de cuelgue antes de agruparlas con pivote. En `arbusto.glb` el nodo `arbusto` repetía el nombre del archivo y de la raíz. El clip `enfocado` de `telescopio` terminaba con el tubo inclinado (−0,42 rad) en lugar de volver al reposo. La auditoría seguía marcando la raíz `root` en los 20 GLB y varios comentarios en español de los `.pipe`/`.mjs` tenían caracteres corruptos por doble codificación.
- **Mejoras aplicadas** — Se registran los arreglos en la Fase 4. Esta comprobación deja además `contacto_general.png` como referencia visual del pack completo.

### Partidas de comprobación con el pack GLB

- **Fase** — Revisión y pruebas.
- **Prompt principal empleado** — Pruebas derivadas del encargo de usar las piezas de `assets`: confirmar la carga de los modelos, completar los tres finales y revisar la interacción y los gestos en juego.
- **Resultado obtenido** — En Chromium se cargaron los 20 GLB en cada sesión. Se completaron Constelación con ratón, Carnaval con toque emulado y Susurro con teclado. Las tres partidas llegaron a 3 de 3 piezas y reiniciaron a 0 de 3. También pasaron la auditoría del pack, la prueba de las 12 combinaciones de decisiones y el clic en la posición definitiva de la brújula.
- **Aceptado y por qué** — Se comprobó el saludo en una secuencia sin pausar, el desplazamiento, la Cometa 3D, los puzles y las variantes de la Feria. Checklist de `r2kt-lore-guard`: sí a protagonismo, estructura, consecuencias, tono y controles en los entornos probados. Los símbolos, rótulos y textos mantienen las pistas disponibles con el sonido silenciado.
- **Descartado y por qué** — Las pruebas usan renderizado por software. El rendimiento y la compatibilidad en teléfonos físicos requieren una comprobación separada.
- **Errores detectados** — En la primera comprobación con teclado se alcanzó Susurro, pero la pista no confirmó el inicio dentro del tiempo del test. La repetición aislada comprobó la pista y el reinicio.
- **Mejoras aplicadas** — Se repitió el clic tras apartar la brújula del recorrido central. Se verificó el repique del pack con las señales visuales del patrón y el audio de las tres campanas. Veredicto: aprobado para el prototipo en los entornos comprobados.

### Comprobación del mapa a pantalla completa

- **Fase** — Revisión y pruebas.
- **Prompt principal empleado** — «Solo deja eso en pantalla completa» sobre el mapa 3D y «Quita esto» sobre el botón «Centrar cámara».
- **Resultado obtenido** — En Chromium se comprobó que el mapa ocupa los 848 × 909 píxeles de la ventana original y los 390 × 844 de la vista táctil, sin controles visibles al inicio. El lienzo se adapta al girar el móvil emulado. Pulsar Tab y Enter, usar E, tocar a R2-KT o hacer clic en la brújula permite abrir la bitácora.
- **Aceptado y por qué** — Se verificaron la apertura y el cierre con las tres formas de entrada, la devolución del foco con Escape y el acceso a la primera decisión por clic y toque. Checklist narrativo aprobado para este cambio de interfaz: se conservaron el protagonismo, los cuatro actos, las consecuencias y el tono, y se comprobó el acceso a las acciones.
- **Descartado y por qué** — Se descartó mantener el panel abierto al iniciar para respetar la vista despejada solicitada.
- **Errores detectados** — Sin incidencias en la comprobación específica de la interfaz.
- **Mejoras aplicadas** — La bitácora aparece a petición del jugador o al interactuar con un objeto activo del mapa.

### Comprobación de los conectores de entorno

- **Fase** — Revisión y pruebas.
- **Prompt principal empleado** — Prueba manual sin prompt nuevo, derivada del encargo de los tres conectores: `node bob/build.mjs isla_base tramo_camino puente_tramo --preview`, `node bob/audit.mjs --verbose` e inspección de las previsualizaciones.
- **Resultado obtenido** — Los tres GLB compilan con código de salida 0 y `gltf-validator` da `errores=0 avisos=0 infos=0`: `isla_base.glb` (349,2 KB, 18 nodos, 13 mallas, `respirar_tierra` de 6 s en bucle), `tramo_camino.glb` (99,6 KB, 12 nodos, 8 mallas, sin clips) y `puente_tramo.glb` (94,7 KB, 20 nodos, 16 mallas, `balanceo_suave` de 3,2 s en bucle). `node bob/audit.mjs` termina con «23 assets, 33 clips, 195 canales de animación. Todo correcto: sin problemas.». Las previsualizaciones confirman la paleta pastel, la isla base de 13,48 de ancho con roca facetada, el tramo de camino de 2,00 de largo con losas a ras (Y = 0) y el tramo de puente de 2,00 con ambos extremos a paño.
- **Aceptado y por qué** — Los tres conectores conservan la jerarquía con raíz del nombre del asset, pivotes en el origen, materiales `*_mat` y proporciones coherentes con R2-KT (1,90). La hoja de contacto actualizada a 23 miniaturas muestra el conjunto sin piezas flotantes ni descolocadas.
- **Descartado y por qué** — No se ejecutó la carga en navegador con Three.js de los tres conectores nuevos; tampoco se modificaron `src/assets.js` ni `src/world.js` para integrarlos, porque el encargo se limita al pack de assets. Se descartó derivar la baranda derecha con `flip(...)`: en la primera previsualización de `puente_tramo` solo se renderizaba una baranda, y la prueba con definiciones directas en −X confirmó el origen del fallo.
- **Errores detectados** — En las primeras previsualizaciones de `puente_tramo` y `puente_madera` solo aparecía una baranda: el lado derecho se construía con `flip(...)` sobre las piezas del izquierdo y el render de Bob ocultaba el lado original (+X). Al probar el encaje del lecho de `tramo_camino`, las losas quedaban 3,5 cm hundidas respecto a la cota de paso prevista.
- **Mejoras aplicadas** — Se registran en la Fase 4 («Isla base, tramo de camino y tramo de puente»). El código de salida de la auditoría y del validador es 0.

### Comprobación del mapa y las animaciones de Blender

- **Fase** — Revisión y pruebas.
- **Prompt principal empleado** — «Hazme una mapa y mejora los modelos 3D y animaciones con blander usando skills `blender-skills`».
- **Resultado obtenido** — Se validaron cinco GLB con cero errores y avisos. Al reimportar el mapa en Blender se comprobó cobertura en 729 puntos de las islas y senderos tras corregir las juntas. Los 15 clips tienen movimiento y empiezan en el segundo cero. Los nueve clips en bucle tienen poses de inicio y fin coincidentes.
- **Aceptado y por qué** — Chromium completó los cuatro actos con ratón y teclado. La Cometa acompañó a R2-KT al Mirador y se verificó el cierre Carnaval y el reinicio. Con toque emulado se accedió a la bitácora, se recorrió el Invernadero y se accionó un reflector. El filtro infantil, las decisiones y las pistas visuales siguen disponibles.
- **Descartado y por qué** — La comprobación de rendimiento en un móvil físico sigue pendiente. La compatibilidad táctil se probó en Chromium emulado.
- **Errores detectados** — La primera exportación incluía varias escenas. El primer muestreo del terreno encontró seis puntos sin malla junto a juntas de camino. Los clips conservaban un fotograma vacío antes del primer movimiento.
- **Mejoras aplicadas** — Se limitó cada GLB a su escena, se añadieron bases continuas bajo las juntas y se desplazaron las tomas al segundo cero. Se repitieron la validación y el muestreo sobre los archivos definitivos.

### Comprobación del plan de mejoras

- **Fase** — Revisión y pruebas.
- **Prompt principal empleado** — «Impleméntalo», con los cinco apartados y la prueba final de `plan-mejoras-r2kt.md`.
- **Resultado obtenido** — En Node se ejecutaron las 12 combinaciones de orden, Cometa y final. Se comprobó el conteo de piezas, las dos pegatinas y el reinicio del estado. Se verificaron también la secuencia oculta y la ayuda después de pulsar una campana incorrecta.
- **Aceptado y por qué** — Chromium registró los tres rótulos del patrón por separado y en el orden esperado. Con toque emulado a 390 × 750, sonido silenciado y `prefers-reduced-motion: reduce`, se resolvió el Puente mirando los rótulos, sin activar la ayuda. Con ratón se probó el fallo, la ayuda escrita y la resolución posterior. Con toque emulado horizontal a 750 × 390 se comprobó la apertura inicial y la llegada al Puente.
- **Descartado y por qué** — Ninguna prueba se descartó. La ronda en móvil físico y la sesión observada con una persona ajena al grupo quedan pendientes.
- **Errores detectados** — El primer encuadre lateral dejaba una campana tras la bitácora. En el cierre móvil, la posición de desplazamiento heredada podía cortar el título.
- **Mejoras aplicadas** — Se amplió el encuadre de llegada al Puente, se añadió la disposición lateral para pantallas apaisadas estrechas y se vuelve al inicio del panel al mostrar el cierre.

#### Checklist de r2kt-lore-guard

1. **Sí.** R2-KT abre la primera conversación, conserva sus pitidos, su saludo y el giro de cúpula. Las pegatinas hacen visible uno de sus gustos.
2. **Sí.** Los cuatro actos y las tres decisiones se recorrieron en las pruebas de estado.
3. **Sí.** El orden cambia la primera pista y la pegatina, la ayuda cambia el viaje de la Cometa y el enfoque, y la calibración cambia la Feria. Las 12 combinaciones llegan al cierre.
4. **Sí.** Se revisaron las intervenciones y los desenlaces de la Cometa. El reintento de campanas ofrece ayuda sin límite de tiempo.
5. **Pendiente en móvil físico.** La comprobación de toque fue emulada. El patrón tiene rótulos visuales además del audio opcional y las decisiones usan botones con foco visible.

**Veredicto** — Pendiente de verificación en móvil físico.

### Verificación de la aventura en tercera persona

- **Fase** — Revisión y pruebas.
- **Prompt principal empleado** — Prueba final de `plan-mejoras-r2kt-v2.md`.
- **Resultado obtenido** — En Node pasaron las 12 combinaciones de ruta, Cometa y final. En Chromium se completó el recorrido con Invernadero primero, Cometa, Carnaval y reinicio. Con toque emulado se completó el recorrido con Puente primero, ruta directa, Susurro y reinicio. También se verificó el giro por arrastre y que la cámara se acorta sobre la rampa al ampliar la distancia.
- **Aceptado y por qué** — Se comprobó el progreso sin panel de acciones, con los avisos locales, el teclado y el joystick emulado. El patrón del atril se pudo seguir con sonido silenciado y movimiento reducido.
- **Descartado y por qué** — En el ajuste de proximidad se conservaron las colisiones de la brújula y del faro. Los espejos y las campanas siguen dejando paso libre para recorrer los puzles.
- **Errores detectados** — En la primera partida de escritorio, R2-KT se ocultó dentro de la base del faro. En el recorrido táctil, la automatización continuó empujando el joystick después de alcanzar algunos destinos.
- **Mejoras aplicadas** — La brújula y el faro detienen el movimiento a una distancia menor que el alcance de interacción. El guion táctil comprueba la posición después de soltar el joystick.

#### Checklist de r2kt-lore-guard · Tercera persona

1. **Sí.** R2-KT guía el juego, mantiene los pitidos y habla de sus cables y pegatinas. El saludo y la sorpresa siguen ligados a hitos.
2. **Sí.** Las 12 combinaciones mantienen los cuatro actos y las tres decisiones.
3. **Sí.** Llegar primero cambia el orden y la pegatina, ayudar a la Cometa facilita el telescopio y calibrar el faro cambia el cierre.
4. **Sí.** Los diálogos se mantienen amables. El reintento ofrece una pista y ambas rutas de la Cometa tienen un cierre tranquilo.
5. **Pendiente en móvil físico.** Se comprobó la interacción por teclado y con toque emulado. El puente usa rótulos y el final admite teclas, clic o toque.

**Veredicto** — Pendiente de verificación en móvil físico.

### Verificación del plan de sonido

- **Fase** — Revisión y pruebas.
- **Prompt principal empleado** — Prueba final de `plan-sonido-r2kt.md`.
- **Resultado obtenido** — Se verificaron los 17 identificadores y sus subtítulos en 12 combinaciones de historia. Chromium reprodujo los tres MP3 de cierre tras «Jugar» y verificó parar con M y reactivar desde el icono. Se completó una partida silenciada desde el inicio hasta Carnaval y el reinicio, sin solicitudes de MP3 ni fuentes de sonido iniciadas. En toque emulado se usaron grabaciones de prueba interceptadas solo por el navegador para comprobar que «Continuar» corta una secuencia y que reactivar el sonido no la repite.
- **Aceptado y por qué** — Las pruebas simuladas comprobaron pitido antes de voz, bajada de la mezcla de fondo, cancelación de tomas que aún se están cargando, funcionamiento de bucles y silencio ante archivos ausentes.
- **Descartado y por qué** — Las grabaciones de prueba solo midieron el control de reproducción. La claridad del doblaje requiere las tomas reales.
- **Errores detectados** — El primer recorrido automatizado se detuvo frente al faro porque esperaba una distancia menor que la del aviso. Al ajustar la prueba al alcance de interacción, la partida pasó. Quedan pendientes las grabaciones, la comprobación en un móvil físico y la escucha por una persona ajena al grupo.
- **Mejoras aplicadas** — Se conservó la misma fuente para los subtítulos y sus identificadores. El silencio cancela tanto las pistas activas como las programadas.

#### Checklist de r2kt-lore-guard · Sonido

1. **Sí.** El texto conserva los pitidos, los cables de colores y la pegatina, y los gestos siguen en sus escenas.
2. **Sí.** Las 12 combinaciones conservaron los cuatro actos y las tres decisiones.
3. **Sí.** La primera ruta cambia la pegatina, la Cometa facilita el enfoque y cada modo tiene su propio cierre.
4. **Sí en el guion.** Las frases son amables y las pistas escritas permiten repetir los puzles. La revisión de la voz queda pendiente con la grabación real.
5. **Pendiente en móvil físico.** Los controles de audio y los diálogos se verificaron con teclado, ratón y toque emulado.

**Veredicto** — Pendiente de verificación del doblaje y el móvil físico.

## Fase 4. Refinamiento

Enlaza el hallazgo que motiva el cambio, conserva el prompt revisado y explica qué se modificó y por qué.

### Ajustes de audio y encabezado durante la comprobación de la v1

- **Fase** — Refinamiento.
- **Prompt principal empleado** — Requisitos del Paso 1 sobre señales de campanas y UI adaptable. [Hallazgos de la prueba inicial](#comprobación-inicial-del-blockout-v1).
- **Resultado obtenido** — Se corrigió el recorte de Gota, se ajustaron los niveles de las tres campanas y se evitó que el encabezado separe «R2-KT» en pantallas estrechas.
- **Aceptado y por qué** — Los tres efectos conservan ataques distintos en clips breves y el nombre mantiene su lectura junto al control de sonido.
- **Descartado y por qué** — Se descartó la exportación silenciosa de Gota porque no daba respuesta audible al tocar esa campana.
- **Errores detectados** — El recorte empezaba después del fundido en el archivo exportado. El guion del nombre era un punto de salto en el título.
- **Mejoras aplicadas** — Se reinició la marca de tiempo antes del fundido y se volvió a verificar la pista. El fragmento del título con el nombre se mantiene unido y el resto puede saltar de línea.

### Pivotes de banderines, nodo `mata` y retorno de `enfocado`

- **Fase** — Refinamiento.
- **Prompt principal empleado** — Arreglos derivados de la [comprobación del pack de assets](#comprobación-del-pack-de-assets). Sin prompt nuevo.
- **Resultado obtenido** — En `bob/banderines.pipe` cada `banderin_0k_tela` se modela en su punto de cuelgue (`move(bx(k), 0, sag(bx(k)) − 0,008)`) antes del `group`; los 9 nodos quedan en `@(−1,44, 1,29, 0)`…`@(1,44, 1,29, 0)` repartidos a lo largo de la cuerda. En `bob/arbusto.pipe` la malla pasa a llamarse `mata` para no repetir el nombre del asset. El clip `enfocado` de `telescopio` se reescribe con `bump` (2,0 s) para volver a la pose de reposo. Se actualizan `bob/anims.mjs` y `bob/audit.mjs`.
- **Aceptado y por qué** — `banderines.glb` se renderiza como guirnalda colgada entre los dos postes (visto en `bob/previews/contacto_general.png` y `banderines.png`); `audit.mjs` y `gltf-validator` dan 0 problemas; `enfocado` empieza y termina en reposo.
- **Descartado y por qué** — No se cambiaron los pivotes de los demás assets: la auditoría y las hojas de contacto confirmaron que estaban en su sitio. No se eligió otro nombre para la mata: «arbusto» ya es el nombre del archivo y de la raíz.
- **Errores detectados** — Los banderines estaban superpuestos en el origen y a ras de suelo; el nodo `arbusto` homónimo del asset dificultaba la selección; `enfocado` dejaba el tubo inclinado al acabar.
- **Mejoras aplicadas** — Regla aplicada en lo sucesivo: en Bob, toda pieza que vaya dentro de un `group` con `pivot` se modela EN la posición del pivote. `contacto_general.png` confirma la guirnalda.

### Raíz con nombre de asset, cuaterniones continuos y codificación

- **Fase** — Refinamiento.
- **Prompt principal empleado** — Cierre de la auditoría: nombres de raíz, giros de 360° y limpieza de codificación. Sin prompt nuevo.
- **Resultado obtenido** — `bob/build.mjs` renombra el nodo raíz `root` de Bob al nombre del asset en los 20 GLB; la escritura de canales de rotación mantiene el signo continuo del cuaternión (`q` y `−q` son la misma rotación) para los giros completos (`sorpresa` de `r2kt`, `anillos_rotatorios`, `haz_nucleo` y los fragmentos). Se reparó la doble codificación UTF-8 de los comentarios en los `.pipe` y `.mjs` afectados. `bob/audit.mjs` comprueba que no quede ningún nodo `root`.
- **Aceptado y por qué** — Reconstrucción completa con `node bob/build.mjs --preview`: 20/20 con `errores=0 avisos=0 infos=0`; `node bob/audit.mjs`: «Todo correcto: sin problemas».
- **Descartado y por qué** — Se descartó dejar la raíz como `root` y buscar los nodos con rutas tipo `root/…`: el nombre del asset como raíz simplifica `getObjectByName` y la escena.
- **Errores detectados** — La auditoría marcaba `root` como nodo raíz sin nombre lógico en los 20 GLB; sin continuidad de signo, algunos giros de 360° podían interpolar por el camino largo; los comentarios en español de varios archivos mostraban caracteres corruptos.
- **Mejoras aplicadas** — El renombrado se hace en el postproceso (sin tocar la geometría); la continuidad de signo se aplica en `compileClips`; la codificación se reparó con un script puntual y se guardó en UTF-8; `audit.mjs` incorpora la comprobación de raíz.

### Integración del pack GLB en la aventura

- **Fase** — Refinamiento.
- **Prompt principal empleado** — «Ahora hazlo con las pizas que hay en C:\Users\Akram\OneDrive\Documents\dev\r2kt-aventura\assets».
- **Resultado obtenido** — Se incorporaron los 20 modelos de [assets](../assets/README.md) al juego con [GLTFLoader](../src/assets.js). R2-KT, la Cometa, la brújula, los tres fragmentos, los objetos interactivos y el atrezo usan sus mallas del pack. El Sol, el Eco y la Brisa aparecen en sus escenarios y se encajan en la brújula al completar cada reto.
- **Aceptado y por qué** — Se conservan el mapa navegable, los cuatro actos y la información en texto de los puzles. Los clips del pack aportan los gestos de R2-KT, el movimiento de la Cometa, el repique de las campanas, la apertura de la flor, el enfoque y los tres modos del faro. Las superficies transitables simples permiten hacer clic o tocar el suelo con precisión.
- **Descartado y por qué** — Se sustituyeron las representaciones provisionales de los objetos que ya disponían de un GLB. Los rayos de los reflectores, las señales, partículas y demás efectos del juego siguen siendo elementos de Three.js.
- **Errores detectados** — El primer encuadre quedaba demasiado claro y el clic en la brújula podía fallar justo al recentrar la cámara. Los rótulos cortos de los reflectores apenas se distinguían.
- **Mejoras aplicadas** — Se ajustaron la cámara y la iluminación, se desplazó la brújula fuera de los caminos principales de la plaza y se amplió su área de clic. Los rótulos cortos ganaron altura. Los repiques usan el mismo disparo para el movimiento y el sonido. Se agruparon mallas estáticas de R2-KT por material dentro de sus pivotes y se usó transparencia de una sola pasada para el vidrio durante el juego. Los 20 archivos de origen conservan sus materiales y su geometría.

### Vista de mapa a pantalla completa

- **Fase** — Refinamiento.
- **Prompt principal empleado** — Comentarios del usuario sobre el lienzo 3D y el botón «Centrar cámara».
- **Resultado obtenido** — El mapa ocupa toda la ventana. Se retiraron el botón y la interfaz permanente. La bitácora queda como panel desplegable para las decisiones, el inventario y los ajustes de sonido.
- **Aceptado y por qué** — El mapa queda despejado y se puede seguir jugando. E y las interacciones con la escena dan acceso al panel.
- **Descartado y por qué** — Se descartó eliminar las decisiones y las pistas porque forman parte del recorrido jugable.
- **Errores detectados** — El diseño anterior reservaba espacio para una cabecera y una barra lateral.
- **Mejoras aplicadas** — Se eliminó el diseño en columnas y se hizo el panel adaptable y desplazable en pantallas bajas.

### Isla base, tramo de camino y tramo de puente

- **Fase** — Refinamiento.
- **Prompt principal empleado** — Petición del usuario para ampliar el pack con tres GLB de entorno: isla base para la plaza/taller y las zonas satélite, un tramo de camino recto o rampa corta para conectar islas y un tramo de puente para el Puente de los Ecos.
- **Resultado obtenido** — Se añadieron `bob/isla_base.pipe`, `bob/tramo_camino.pipe` y `bob/puente_tramo.pipe`; sus entradas en `bob/assets.mjs` (K = 1) y en el `MANIFEST` de `bob/audit.mjs`; y dos clips en `bob/anims.mjs`: `respirar_tierra` (6 s, bucle) para `isla_base` y `balanceo_suave` (3,2 s, bucle) para `puente_tramo`. Se corrigió el lado derecho de las barandas de `puente_tramo` y `puente_madera` definiéndolo directamente en −X en lugar de derivarlo con `flip(...)`. Se actualizaron `assets/README.md` (23 assets, 33 clips, 195 canales, catálogo y fichas nuevas) y las previsualizaciones, con `contacto_general.png` regenerada a 23 miniaturas en 5 columnas.
- **Aceptado y por qué** — `node bob/build.mjs isla_base tramo_camino puente_tramo --preview` y la reconstrucción de `puente_madera` terminan con código 0 y `errores=0 avisos=0 infos=0` en el validador; `node bob/audit.mjs` da «Todo correcto: sin problemas». Las nuevas previsualizaciones muestran las dos barandas en ambos puentes y la hoja de contacto confirma la coherencia de los tres conectores con el resto del pack.
- **Descartado y por qué** — Se descartó usar `flip()` para el lado derecho de las barandas tras comprobar que el render de Bob ocultaba el lado izquierdo; se descartó integrar los conectores en `src/assets.js`/`src/world.js` en este turno porque el encargo pedía los assets, no su montaje en la escena. `suelo_isla.glb` y `sendero_piedra.glb` se conservan sin cambios.
- **Errores detectados** — El lado derecho con `flip(...)` dejaba una sola baranda visible en las previsualizaciones de `puente_tramo` y `puente_madera`. En `tramo_camino`, desplazar las losas a `move(..., -0,070)` las hundía 3,5 cm por debajo de la cota de paso.
- **Mejoras aplicadas** — Barandas derechas modeladas directamente en −X (`puente_tramo.pipe` y `puente_madera.pipe`); losas de `tramo_camino` con la cara superior en Y = 0; escala recomendada de `isla_base` ≈ 0,85 para zonas de 11,4 y 1,0 para la plaza; README y hoja de contacto actualizados.

### Mapa de las islas y modelos animados en Blender

- **Fase** — Refinamiento.
- **Prompt principal empleado** — Crear un mapa y mejorar los modelos 3D y animaciones con `blender-skills`.
- **Resultado obtenido** — El [proyecto editable](<../blender/La bitácora rosa.blend>) reúne el mapa y cuatro escenas de modelos. La [vista general](<../blender/Mapa de las islas.png>) muestra las cinco zonas. Las exportaciones de Blender se guardan en `assets/blender/` y el juego carga las cinco por GLTFLoader.
- **Aceptado y por qué** — El montaje reutiliza los módulos de isla, camino y puente del pack. El mosaico de la plaza, los arcos del Invernadero, las ondas del Puente, las flores del Claro y el arco del Mirador distinguen las zonas. Se refinó el acabado de R2-KT, la Cometa, el faro y el telescopio, con saludo, giro, rodaje, celebración, reverencia, vuelo, enfoque y luz animados.
- **Descartado y por qué** — Se descartó cargar los módulos de terreno por separado en JS. Se agruparon por zona al exportar para mantener la fuente de Blender editable y simplificar la carga del mapa en el navegador.
- **Errores detectados** — [Comprobación de las exportaciones y las juntas](#comprobación-del-mapa-y-las-animaciones-de-blender).
- **Mejoras aplicadas** — Las mallas del terreno ocuparon nueve lotes. La reducción de flores, piedras y remates pequeños bajó de 133.268 a 72.718 triángulos. [blender/build.py](../blender/build.py) conserva el flujo reproducible. Los GLB del pack de origen siguen disponibles.

### Plan de mejoras · 1. Bitácora visible al empezar

- **Fase** — Refinamiento.
- **Prompt principal empleado** — «La bitácora visible al empezar», apartado 1 de `plan-mejoras-r2kt.md`. Abrirla en `reset()` y limitar su altura al 45 % en pantallas estrechas.
- **Resultado obtenido** — Se abre al iniciar y reiniciar. El objetivo, la voz de R2-KT y las acciones quedan antes del inventario.
- **Aceptado y por qué** — En Chromium a 848 × 909 y con toque emulado a 390 × 750, se comprobó que el objetivo, el diálogo y «Despertar la brújula» quedan visibles al abrir.
- **Descartado y por qué** — Se sustituyó la apertura manual como primer paso. El acceso manual sigue disponible durante la partida.
- **Errores detectados** — El panel original ocultaba la guía hasta que el jugador descubría cómo abrirla. En la primera comprobación del cambio, el panel móvil llegaba a cubrir los pies de R2-KT.
- **Mejoras aplicadas** — Se movió el inventario debajo de la acción principal y se reinicia el desplazamiento del panel. El ajuste de encuadre se recoge en el apartado siguiente.

### Plan de mejoras · 2. R2-KT más cerca

- **Fase** — Refinamiento.
- **Prompt principal empleado** — «R2-KT más cerca», apartado 2 de `plan-mejoras-r2kt.md`. Acercar la cámara y ajustar los valores si los objetos quedan fuera.
- **Resultado obtenido** — Distancia base de 12 en vertical y 13 en horizontal. La cámara encuadra la parte disponible del lienzo y abre el plano si lo requieren el panel o la llegada lateral al Puente.
- **Aceptado y por qué** — Las capturas del inicio permiten comparar el tamaño de R2-KT. En el Invernadero se ven los tres espejos con la bitácora abierta.
- **Descartado y por qué** — Se descartó mantener fijas las distancias base en pantallas estrechas porque recortaban objetos.
- **Errores detectados** — Durante el primer ajuste, quedaban recortes en los bordes de los puzles y parte de la campana Estrella quedaba detrás del panel al entrar desde un lado.
- **Mejoras aplicadas** — Se centró cada zona al llegar y se amplió la vista durante la entrada al Puente.

### Plan de mejoras · 3. Una pegatina por el primer camino

- **Fase** — Refinamiento.
- **Prompt principal empleado** — «Que la primera decisión deje huella», apartado 3 de `plan-mejoras-r2kt.md`. Mostrar una pegatina en el cierre según `state.first`.
- **Resultado obtenido** — La bitácora muestra «✿ Pegatina de flor» por empezar en el Invernadero y «❧ Pegatina de hoja» por empezar en el Puente, junto al desenlace de la Cometa.
- **Aceptado y por qué** — La prueba de lógica confirma las dos pegatinas con los tres finales y las dos ramas de la Cometa.
- **Descartado y por qué** — No hubo propuestas descartadas.
- **Errores detectados** — Antes, la ruta inicial influía en el orden y las pistas, pero no dejaba un recuerdo visible en el cierre.
- **Mejoras aplicadas** — La decisión anticipa la pegatina, que se deriva de la ruta elegida.

### Plan de mejoras · 4. Campanas con ayuda tras un fallo

- **Fase** — Refinamiento.
- **Prompt principal empleado** — «Que las campanas sean un reto amable», apartado 4 de `plan-mejoras-r2kt.md`. Pedir que se mire el patrón y mostrar el orden escrito tras fallar.
- **Resultado obtenido** — «Ver patrón» destaca cada campana con su rótulo y nombre sucesivo. Si el jugador se equivoca, aparece «Casi. Te dejo el orden a la vista», el orden queda disponible y el contador vuelve a cero.
- **Aceptado y por qué** — Las 12 combinaciones de estado comprobaron que el patrón escrito permanece oculto hasta un error, que se puede terminar con la ayuda y que el reinicio vuelve a ocultarla.
- **Descartado y por qué** — El texto inicial del Puente dejó de mencionar la primera campana porque adelantaba un paso del patrón.
- **Errores detectados** — La secuencia completa se mostraba antes de pulsar «Ver patrón». El repique animado tampoco era suficiente con movimiento reducido.
- **Mejoras aplicadas** — Se añadieron el estado `bellHint`, el rótulo visual de cada pulso y el cambio de tamaño en la etiqueta de la campana activa.

### Plan de mejoras · 5. Documentación verificable

- **Fase** — Refinamiento.
- **Prompt principal empleado** — «Documentación que resista preguntas», apartado 5 de `plan-mejoras-r2kt.md`. Corregir la descripción jugable, quitar plantillas vacías y registrar cada mejora y su prueba.
- **Resultado obtenido** — La tabla describe los espejos, las cintas, el enfoque y las tres puestas en escena del juego. El diagrama coincide con las posiciones del mapa y las actas de las cinco fases solo contienen entradas de trabajo.
- **Aceptado y por qué** — La tabla se contrastó con [las transiciones](../src/story.js) y [las escenas del juego](../src/world.js).
- **Descartado y por qué** — Se retiraron de la descripción vigente el molinillo y las interacciones finales que no se implementaron.
- **Errores detectados** — El diseño inicial identificaba el Mirador como sede de la Feria y describía mecánicas que la versión jugable no ejecuta.
- **Mejoras aplicadas** — El prompt v1 se conserva como histórico y las pruebas actuales están separadas de las pendientes.

### Plan v2 · Aventura en tercera persona

- **Fase** — Refinamiento.
- **Prompt principal empleado** — «Impleméntalo», con los seis apartados de `plan-mejoras-r2kt-v2.md`. El commit local `c5fa7d5` marca el punto de partida.
- **Resultado obtenido** — Se recorre el mapa en tercera persona. Las acciones se activan junto a los objetos y las tres respuestas se muestran al calibrar el faro.
- **Aceptado y por qué** — La brújula, los espejos, el atril, las campanas, las cintas, el telescopio y el faro tienen un aviso propio. Los hitos permanecen visibles en el minimapa durante el juego.
- **Descartado y por qué** — Se retiraron el encuadre automático por zona y los botones de traslado. La primera llegada es una elección que se hace caminando.
- **Errores detectados** — Los rótulos de tamaño anterior podían tapar a R2-KT desde la cámara cercana. Se redujeron y se condicionó su visibilidad a la distancia.
- **Mejoras aplicadas** — La tabla registra la petición, el cambio y su comprobación por apartado.

| Apartado | Cambios y comprobación |
| --- | --- |
| 1. Cámara con el ratón | Distancia inicial 7, inclinación limitada y zoom con rueda. En Chromium se comprobó la captura al pulsar el lienzo, el giro sin arrastre y el movimiento con WASD. En pantallas táctiles hay captura independiente para el joystick y la cámara. |
| 2. Minimapa y misión | El mapa circular muestra la flecha de R2-KT y los rombos del objetivo. Debajo figuran la misión, la distancia por los caminos y las piezas recogidas. Se comprobó el arranque en escritorio y toque emulado. |
| 3. Interactuar con el mundo | El aviso de proximidad usa F o toque. El primer destino se registra al llegar y el camino al Mirador admite continuar sin ayudar. El Puente usa un atril físico para la vista previa. Se comprobó la brújula, la llegada y la resolución de ambos puzles con teclado. |
| 4. Diálogo abajo | El diálogo de R2-KT ocupa el borde inferior y se puede avanzar con F, clic o toque. Las tres respuestas aparecen a la derecha junto al faro. Se comprobó el avance con F y se revisó el encuadre en las capturas. |
| 5. Un mapa grande de verdad | La separación entre centros pasó de 17 a 34 m y las bases de las islas se ampliaron 1,6 veces en planta. [El plano compartido](../assets/islands-layout.json) fija las islas y la rampa para Blender y el juego. La reimportación en Blender encontró superficie en las 10.085 muestras transitables. |
| 6. Llenar el vacío | Cielo degradado, nubes, siluetas de islas, hierba, flores, piedras, árboles y guías de camino. La vegetación y el cielo usan geometría sencilla y lotes de instancias. El movimiento de nubes, hojas y mariposas se congela con movimiento reducido. Se revisó la vista de la plaza en escritorio y móvil emulado. |

### Plan de sonido y doblaje

- **Fase** — Refinamiento.
- **Prompt principal empleado** — «Impleméntalo», con `plan-sonido-r2kt.md`. El plan pide iniciar el audio con «Jugar», mantener el texto, cortar la voz al avanzar y omitir cualquier grabación ausente.
- **Resultado obtenido** — Se añadió una pantalla inicial y un control de silencio siempre visible con atajo M. El juego conserva las campanas y las músicas del blockout. La mezcla baja la música y el ambiente durante una toma de voz.
- **Aceptado y por qué** — El [guion definitivo](../src/dialogue.js) liga los 17 nombres de MP3, el pitido y el subtítulo en una única fuente. Las pistas y decisiones siguen visibles con el sonido silenciado.
- **Descartado y por qué** — La pegatina de cada recorrido y el regreso a la plaza de las tomas de cierre se ajustaron al flujo actual. La primera isla concede una sola pegatina y las tres respuestas se eligen al llegar al faro. El aviso de regreso al faro se mantiene por escrito.
- **Errores detectados** — Faltan 17 grabaciones de voz, 2 pitidos y 7 efectos o ambientes. Esas pistas quedan en silencio. El [inventario de audio](../assets/audio/README.md) describe sus rutas y el origen de los seis MP3 existentes.
- **Mejoras aplicadas** — La [mezcla de audio](../src/game-audio.js) cancela las tomas pendientes al avanzar, silenciar o esconder la pestaña. Las grabaciones opcionales entran por un inventario explícito cuando estén disponibles.

### Colisiones del mobiliario y el recorrido

- **Fase** — Refinamiento.
- **Prompt principal empleado** — Añadir físicas a los objetos 3D para evitar que R2-KT atraviese la mesa del taller de la captura.
- **Resultado obtenido** — Se registraron 118 colisiones en el mobiliario, los troncos, las vallas y los soportes del recorrido. La mesa y los bancos usan cajas con el tamaño y el giro de sus modelos. La cámara acorta su recorrido al encontrar un sólido.
- **Aceptado y por qué** — En Chromium, R2-KT se detuvo frente a la mesa con teclado y con toque emulado. También se activó la brújula con ambas entradas. El muestreo de 10.911 posiciones conectadas encontró una posición de interacción accesible para cada uno de los 12 objetivos del mundo. En una prueba de cámara, la mesa acortó el recorrido de 7 a 2,25 unidades.
- **Descartado y por qué** — Se mantuvieron como decorativos los efectos flotantes y la vegetación baja para dejar libres los caminos.
- **Errores detectados** — El movimiento anterior trataba al personaje como un punto y solo comprobaba colisiones con la brújula y el faro. La mesa permitía el paso completo.
- **Mejoras aplicadas** — El personaje comprueba su ancho en pasos cortos para evitar saltarse postes finos y puede deslizarse junto a los sólidos. La distancia de interacción también se mide desde el borde de los objetos grandes.

## Fase 5. Versión final

Identifica la entrega, enlaza las comprobaciones realizadas y sintetiza las mejoras que se mostrarán en la demostración.

### Versión final del pack de assets 3D

- **Fase** — Versión final.
- **Prompt principal empleado** — Cierre del encargo del pack de 20 GLB: entrega documentada y validada. Sin prompt nuevo.
- **Resultado obtenido** — Entrega final: `assets/` con los 20 `.glb` y `assets/README.md` (convenciones, ejemplo de carga con `GLTFLoader`/`AnimationMixer`, catálogo con medidas, fichas por asset con jerarquía, clips y canal por nodo, notas de emisivos/vidrio/tinte y estructura del proyecto). Fuentes y herramientas en `bob/` (`lib.pipe`, 20 `.pipe`, `anims.mjs`, `assets.mjs`, `build.mjs`, `audit.mjs`, `sheet.ps1`); 20 renders en `bob/previews/` más `contacto_general.png`. Total: 20 assets, 31 clips (el extra `encender` de `farolillo`, documentado) y 183 canales.
- **Aceptado y por qué** — Reconstrucción final completa: `build.mjs` termina con código 0 y `gltf-validator` a 0 errores, 0 avisos y 0 infos en los 20; `audit.mjs` termina con «Todo correcto: sin problemas»; la hoja de contacto general muestra los 20 assets con la paleta blanco mate/rosa pastel y la guirnalda ya bien colgada. Los fallos observados en la primera versión (pivotes del faro y de los banderines, asas de la campana, nodo `mata`, `enfocado`, raíz `root`, cuaterniones, codificación) están corregidos y verificados en las [comprobaciones](#comprobación-del-pack-de-assets) y los [refinamientos](#pivotes-de-banderines-nodo-mata-y-retorno-de-enfocado).
- **Descartado y por qué** — Se descarta, por ahora, un script de captura de fotogramas de cada clip: la verificación de clips es numérica y estructural (duraciones, canales, cierre de bucles, valores finitos) y las previsualizaciones son estáticas.
- **Errores detectados** — Sin errores abiertos en la entrega. Queda pendiente comprobar la carga real de los 20 GLB en la escena Three.js del juego (no se ejecutó el navegador en este encargo) y la reproducción visual de los clips con `AnimationMixer`.
- **Mejoras aplicadas** — Evolución demostrable: R2-KT fotorrealista anterior → pack estilizado v2 con 20 assets, 31 clips y auditoría automática → primera compilación con pivotes del faro, asas de la campana y nombres de materiales corregidos → revisión del manifiesto y de las previsualizaciones → arreglo de banderines, nodo `mata`, retorno de `enfocado`, raíz con nombre de asset, cuaterniones continuos y codificación → entrega final validada.

### Entrega del plan de mejoras

- **Fase** — Versión final.
- **Prompt principal empleado** — «Impleméntalo», con `plan-mejoras-r2kt.md`. El detalle de lo pedido y aceptado para cada tarea está en la Fase 4.
- **Resultado obtenido** — La aventura abre con la bitácora visible, acerca a R2-KT, guarda el recuerdo del primer camino y ofrece ayuda de campanas después de un error.
- **Aceptado y por qué** — En Chromium se completaron tres partidas. Ratón a 848 × 909, Invernadero primero, con Cometa y Carnaval. Toque emulado a 390 × 750, Puente primero, ruta directa y Susurro. Teclado a 1000 × 700, Puente primero, con Cometa y Constelación. Las tres alcanzaron 3 de 3 piezas y «Volver a jugar» abrió el inicio a 0 de 3. Con teclado se comprobó también el foco para abrir y cerrar el panel.
- **Descartado y por qué** — No hubo cambios adicionales de mapa, modelos o dependencias.
- **Errores detectados** — Quedan pendientes una partida en móvil físico y una sesión sin explicaciones previas con una persona ajena al grupo. Todavía no hay observaciones de esas dos pruebas.
- **Mejoras aplicadas** — Las capturas permiten presentar el problema, la petición, el cambio aceptado y su comprobación.

#### Antes y después para la presentación

Las capturas de partida anteriores al plan corresponden al commit `da4bce8`.

| Cambio | Antes | Después y comprobación |
| --- | --- | --- |
| La bitácora guía desde el inicio | El objetivo y la primera acción quedaban ocultos. [Inicio anterior](evidencias/antes-inicio.png) | Se ven el diálogo y «Despertar la brújula» al abrir. R2-KT queda encuadrada con el panel abierto. [Inicio actualizado](evidencias/despues-inicio.png) |
| El Puente propone un reto amable | La solución completa estaba escrita desde el principio. [Puente anterior](evidencias/antes-puente.png) | «Ver patrón» muestra las campanas una a una. Tras un fallo se ve la secuencia escrita. [Puente actualizado](evidencias/despues-puente.png) · [Ayuda tras el fallo](evidencias/despues-ayuda-puente.png) |
| El primer camino deja un recuerdo | Carnaval se cerraba con el diálogo y el resultado de la Cometa. [Carnaval anterior](evidencias/antes-final-carnaval.png) | Después de empezar por el Invernadero se ve la pegatina de flor. La partida que empezó por el Puente mostró la pegatina de hoja. [Carnaval actualizado](evidencias/despues-final-carnaval.png) · [Susurro en móvil emulado](evidencias/despues-final-susurro-movil.png) |

### Entrega del plan v2

- **Fase** — Versión final.
- **Prompt principal empleado** — «Impleméntalo», con `plan-mejoras-r2kt-v2.md`.
- **Resultado obtenido** — Aventura en tercera persona con minimapa, interacción junto a objetos, diálogo inferior y mapa ampliado. El [proyecto editable de Blender](<../blender/La bitácora rosa.blend>) y el [render del mapa](<../blender/Mapa de las islas.png>) reflejan la ampliación.
- **Aceptado y por qué** — En Chromium se comprobaron las tres celebraciones desde el faro con teclado y toque emulado. Las respuestas liberan el ratón, permiten encender la Feria y ofrecen reiniciar. El GLB final pasó el validador sin errores ni avisos.
- **Descartado y por qué** — Las pruebas de emulación se registran como tales. Se deja abierta la comprobación de fluidez en un móvil físico.
- **Errores detectados** — Quedan pendientes la partida y la medición de fluidez en un móvil físico, así como una sesión observada con alguien ajeno al grupo.
- **Mejoras aplicadas** — La comparación del inicio muestra el cambio de cámara e interfaz. Las capturas del faro documentan los cierres de escritorio y táctil emulado.

[Inicio antes del plan](evidencias/v2-antes-inicio.png) · [Inicio en tercera persona](evidencias/v2-despues-inicio.png) · [Inicio en móvil emulado](evidencias/v2-full-touch-inicio.png)

[Constelación en escritorio](evidencias/v2-finale-constelacion.png) · [Prueba del faro con toque emulado](evidencias/v2-finale-touch-susurro.png) · [Susurro tras completar la partida táctil emulada](evidencias/v2-full-touch-final.png)

### Grabaciones de R2-KT para el juego

- **Fase** — Versión final.
- **Prompt principal empleado** — «Hazme las 17 grabaciones de voz, los 2 pitidos y los 7 efectos y ambientes. Haz un push a github», con el guion de `src/dialogue.js` y los efectos descritos en el plan de sonido.
- **Resultado obtenido** — Se integraron 20 MP3 generados con Sound, incluidos 12 diálogos con una voz privada en castellano autorizada, dos pitidos y seis efectos o ambientes. Se recortaron las pausas de las tomas de voz, se ajustaron los niveles y se cruzaron los bordes de los bucles de ambiente y Cometa.
- **Aceptado y por qué** — FFmpeg decodificó los 20 archivos del inventario. En Chromium se comprobó que la voz empieza tras el pitido, que se reduce la mezcla de fondo, que M corta la pista y que el cierre sin voz conserva subtítulo y música. El [catálogo de escucha y descarga](../assets/audio/escuchar.html) carga los archivos del mismo inventario.
- **Descartado y por qué** — Las dos tomas de rodaje quedaron casi mudas en el tramo que debía sonar continuamente. Se descartó la primera toma de la campanilla de objetivo por su nivel casi nulo y se integró la revisión.
- **Errores detectados** — Sound bloqueó un bloque de cinco frases. Se conserva el subtítulo en las cinco. La [lista de audio](../assets/audio/README.md) identifica todo lo que falta. La voz se cotejó por transcripción local con Whisper y medición de niveles y silencios. Se conservaron como provisionales tres tomas cuya pronunciación quedó dudosa también en la revisión. Queda pendiente una escucha por una persona y la prueba en móvil físico.
- **Mejoras aplicadas** — La publicación activa solo los archivos que superaron la comprobación técnica. Los WAV originales y las continuaciones quedaron en el espacio de trabajo local.

### Seguimiento del rodaje y las tomas provisionales

- **Fase** — Revisión y pruebas.
- **Prompt principal empleado** — «Completa las cinco frases que faltan y el sonido de rodaje, revisa las tres tomas provisionales y sube los cambios a main».
- **Resultado obtenido** — Se recuperó el fragmento audible de la primera toma de rodaje y se mezcló con textura filtrada de la grabación de aleteo. El bucle dura 4,35 segundos. Decodificado desde el MP3, su nivel medio es de −26 dBFS y su pico de −10,5 dBFS.
- **Aceptado y por qué** — Se comprobó el empalme por medición y se verificó en Chromium que el rodaje entra en bucle al desplazarse, se corta al parar y respeta el silencio global.
- **Descartado y por qué** — La segunda toma de rodaje se conserva como original. En la primera se usó solo el tramo que tenía señal aprovechable. Los tres MP3 provisionales se conservan como archivos de revisión.
- **Errores detectados** — Las cinco frases siguen pendientes por el bloqueo de Sound. La nueva [transcripción local](https://huggingface.co/ggerganov/whisper.cpp/blob/main/ggml-large-v3-turbo-q5_0.bin) de las tomas publicadas y de la revisión volvió a detectar diferencias en «pegatina», «campanas» y «despacio». La comprobación de audio se hizo por decodificación, medición y transcripción.
- **Mejoras aplicadas** — Se activó el rodaje y se retiraron del inventario activo `rutas`, `puente-1` y `cintas`. Los subtítulos conservan el guion completo y el catálogo carga las 18 pistas activas.
