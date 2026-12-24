# Pack de assets 3D · «La bitácora rosa de R2-KT»

23 modelos `.glb` estilizados (bajo poligonizado, paleta pastel: blanco mate, rosa, rosa fuerte, crema, dorado, menta y lavanda) con **jerarquía de nodos con pivotes**, **materiales PBR** y **clips de animación embebidos** (33 clips, 195 canales). Pensados para cargarse directamente con `GLTFLoader` de Three.js en la escena de juego.

Incluye el pack original de 20 assets (personajes, coleccionables, props y atrezo) y tres conectores de entorno añadidos después: `isla_base.glb` (isla flotante de gran formato para la plaza y zonas satélite), `tramo_camino.glb` (módulo de camino de 2,0 de largo) y `puente_tramo.glb` (módulo de puente de 2,0 de largo para el Puente de los Ecos).

Generado con **Bob-Pipe** (geometría, materiales y jerarquía) + un postproceso en Node (`bob/build.mjs`) que aplica la escala de juego, renombra materiales y raíz, e incrusta los clips procedurales (`bob/anims.mjs`). Todos los GLB pasan `gltf-validator` (0 errores, 0 avisos) y la auditoría propia `bob/audit.mjs`.

---

## 1. Convenciones del pack

| Aspecto | Convención |
| --- | --- |
| Ejes | glTF estándar: **Y arriba**, **frente hacia +Z**, izquierda del personaje hacia +X. |
| Unidades | Unidades de juego: **R2-KT mide 1,90 de alto**. El resto de assets está a escala coherente con esa altura (puente 3,55 de largo, faro 3,35 de alto, árbol 2,82, isla base 13,48 de ancho…). |
| Nodo raíz | Un único nodo raíz con el **mismo nombre que el archivo** (`r2kt`, `faro_central`…). Todos los nodos pedidos en el manifiesto cuelgan de él. |
| Pivotes | Cada nodo agrupado tiene su origen en su punto de giro real (base de la cúpula, punto de cuelgue de la campana, eje de la aguja, centro del espejo, base de cada pétalo, etc.). Las traslaciones de los nodos están en el GLB; las mallas hijas están en el espacio local del pivote. |
| Materiales | `MeshStandardMaterial` con extensiones `KHR_materials_emissive_strength`, `KHR_materials_transmission` (+`ior`), `KHR_materials_clearcoat` y `KHR_materials_sheen`. Cada material tiene nombre legible (`<pieza>_mat`). Los materiales emisivos (luces, cristales, ranuras) ya traen `emissiveFactor` y `emissiveIntensity` > 0. |
| Animaciones | Clips glTF estándar en `animations[]`, muestreados a 30 fps con interpolación `LINEAR` (translación/escala lineales, rotación por cuaterniones con continuidad de signo). Cada clip lleva `extras: { loop: boolean, duration: segundos }` para saber si debe repetirse. Los bucles cierran exactamente (primer y último fotograma coinciden). |
| Sin luces ni cámaras | Los GLB contienen solo mallas, materiales y animaciones (nada de luces, cámaras ni suelo de render). |

### Cómo cargarlo en Three.js

```js
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
const { scene: asset, animations } = await loader.loadAsync('assets/r2kt.glb');
parent.add(asset);

// Buscar nodos por nombre
const cupula = asset.getObjectByName('cabeza_cupula');
const ojo = asset.getObjectByName('ojo_luz');

// Mezclador de animaciones
const mixer = new THREE.AnimationMixer(asset);
const clip = (name) => THREE.AnimationClip.findByName(animations, name);
const acciones = Object.fromEntries(animations.map(c => {
  const a = mixer.clipAction(c);
  a.setLoop(c.userData.loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity); // userData = extras del clip
  a.clampWhenFinished = true;
  return [c.name, a];
}));
acciones.idle.play();
acciones.saludo.reset().play();        // one-shot; al terminar, fundir con idle
// en el bucle de render: mixer.update(dt);

// Encendido/atenuado de luces emisivas (no se animan en el clip, se controlan en código)
const matOjo = ojo.material;            // material "ojo_lente_mat"
matOjo.emissiveIntensity = 1.2;         // 0 = apagado
```

- Los clips **no** animan el color emisivo (glTF no permite animar propiedades de material en clips de transformación): los clips de luz juegan con la **escala** del nodo de luz (`ojo_luz`, `nucleo_luz`, `haz_nucleo`, `luz`, `slot_*`). Para apagar/encender de verdad, guarda el `emissiveIntensity` original de cada material y multiplícalo en tu bucle.
- Los clips de un solo uso (`loop: false`) empiezan y terminan en la pose de reposo (salvo `abrir`, que deja la flor abierta, y `cerrada`, que es la pose cerrada en bucle), así que se pueden encadenar con `crossFadeTo` o reiniciar sin saltos.
- `r2kt` es el único asset con escala en el nodo raíz (`scale = 5.75`): su geometría interna está en metros de modelado y la escala la lleva a unidades de juego (1,90 de alto).

---

## 2. Catálogo

Medidas aproximadas de la caja envolvente en reposo (unidades de juego, X × Y × Z; Y = alto).

| Archivo | Descripción | Tamaño (X×Y×Z) | Nodos | Clips |
| --- | --- | --- | --- | --- |
| `r2kt.glb` | R2-KT estilizado (blanco mate y rosa pastel) | 1,16 × 1,90 × 0,83 | 142 | `idle`, `saludo`, `sorpresa`, `desplazamiento` |
| `cometa_companero.glb` | Cometa compañera farolillo con cintas | 0,61 × 1,30 × 0,40 | 16 | `flotar`, `seguir`, `destello` |
| `brujula_cristal.glb` | Brújula de cristal con aguja y 3 ranuras | 1,00 × 0,42 × 1,00 | 27 | `aguja_girar`, `encajar_pieza` |
| `fragmento_sol.glb` | Fragmento Sol: disco de papel calado ámbar | 0,97 × 0,97 × 0,09 | 7 | `levitar`, `celebrar` |
| `fragmento_eco.glb` | Fragmento Eco: prisma de cristal cian/lavanda | 0,82 × 0,64 × 0,82 | 9 | `levitar`, `celebrar` |
| `fragmento_brisa.glb` | Fragmento Brisa: espiral de tinta azul/rosa | 0,92 × 0,87 × 0,42 | 8 | `levitar`, `celebrar` |
| `reflector_espejo.glb` | Reflector espejo sobre trípode con brazo | 0,86 × 1,38 × 0,75 | 13 | `enfocar` |
| `flor_metalica.glb` | Flor metálica pastel de 6 pétalos | 0,29 × 0,94 × 0,29 | 20 | `cerrada`, `abrir` |
| `campana_eco.glb` | Campana de eco con soporte y badajo | 0,58 × 0,91 × 0,61 | 15 | `repicar` |
| `telescopio.glb` | Telescopio sobre trípode y horquilla | 0,83 × 1,30 × 0,86 | 19 | `escanear`, `enfocado` |
| `faro_central.glb` | Faro central con linterna, haz y anillos | 3,46 × 3,35 × 1,76 | 30 | `reposo`, `modo_constelacion`, `modo_carnaval`, `modo_susurro` |
| `suelo_isla.glb` | Loseta hexagonal de isla flotante | 3,52 × 1,35 × 3,35 | 12 | `respirar_tierra` |
| `isla_base.glb` | Isla base flotante (superficie de césped de 13,0 + tierra y roca) | 13,48 × 3,72 × 13,48 | 18 | `respirar_tierra` |
| `sendero_piedra.glb` | Sendero de losas de piedra con hierba | 0,82 × 0,14 × 2,86 | 6 | — |
| `tramo_camino.glb` | Tramo modular de camino de losas con hierba (2,0 de largo) | 1,70 × 0,49 × 2,00 | 12 | — |
| `puente_madera.glb` | Puente de madera arqueado con barandas | 1,12 × 0,95 × 3,55 | 13 | `balanceo_suave` |
| `puente_tramo.glb` | Tramo modular de puente con barandas y ecos (2,0 de largo) | 1,84 × 1,23 × 2,00 | 20 | `balanceo_suave` |
| `arbol_estilizado.glb` | Árbol estilizado de copas icosaédricas | 2,16 × 2,82 × 1,63 | 15 | `brisa` |
| `arbusto.glb` | Arbusto redondeado con florecillas | 1,26 × 0,87 × 1,06 | 5 | `temblor_toque` |
| `farolillo.glb` | Farolillo de jardín con bombilla `luz` | 0,30 × 1,48 × 0,57 | 16 | `encender` *(extra)* |
| `banco_madera.glb` | Banco de plaza (estático) | 1,50 × 1,06 × 0,64 | 9 | — |
| `mesa_taller.glb` | Mesa de taller con cajas, cajones y herramientas (estático) | 1,80 × 1,78 × 0,93 | 40 | — |
| `banderines.glb` | Guirnalda de 9 banderines entre dos postes | 3,94 × 1,66 × 0,26 | 27 | `ondear` |

Previsualizaciones de todos los assets en [`../bob/previews/`](../bob/previews) (una por asset + `contacto_general.png`).

---

## 3. Fichas por asset

Abreviaturas de canales: **t** = `translation`, **r** = `rotation`, **s** = `scale`. Los nodos hoja de malla se resumen como `[n mallas]`.

### Personajes

#### `r2kt.glb` — R2-KT estilizado · escala raíz 5,75
```text
- r2kt  escala(5.75, 5.75, 5.75)
  - cuerpo @(0, 0.112, 0)                     [42 mallas: torso, falda, puerta, rejillas, remaches…]
  - cabeza_cupula @(0, 0.262, 0)              [41 mallas: cúpula, aros, visor, lentes…]
    - ojo_luz @(-0.005, 0.049, 0.043)         [1 malla: lente emisiva rosa "ojo_lente_mat"]
  - patas
    - pata_izq @(0.0865, 0.204, 0)            [15 mallas]
      - rueda_izq @(0.009, -0.187, 0.004)     [2 mallas: llanta + buje]
    - pata_der @(-0.0865, 0.204, 0)           [15 mallas]
      - rueda_der @(-0.009, -0.187, 0.004)    [2 mallas]
    - pata_central @(0, 0.112, 0)             [10 mallas]
      - rueda_central @(0, -0.091, 0.006)     [3 mallas]
```
- **`idle`** (4 s, bucle) — `cuerpo`(rts) respiración sutil, `cabeza_cupula`(r) balanceo suave, `ojo_luz`(s) parpadeo (aplasta la lente en Y) + latido.
- **`saludo`** (2 s, una vez) — `cuerpo`(r) inclinación amable, `cabeza_cupula`(r) cabeceo + giro hacia un lado y vuelta, `ojo_luz`(s) destello. Es el gesto de saludo de R2-KT.
- **`sorpresa`** (1,6 s, una vez) — `cabeza_cupula`(r) **giro completo de 360°** con vibración final, `cuerpo`(rt) ligero recule y saltito, `ojo_luz`(s) se agranda. Para descubrimientos.
- **`desplazamiento`** (1 s, bucle) — `cuerpo`(rt) balanceo al rodar, `cabeza_cupula`(r) contoneo, `pata_izq`/`pata_der`/`pata_central`(r) oscilación de patas, `rueda_izq`/`rueda_der`/`rueda_central`(r) giro completo por ciclo, `ojo_luz`(s) latido.
- **Notas**: `ojo_luz` es hija de `cabeza_cupula` (no hermana) para que la lente gire con la cúpula en `saludo` y `sorpresa`; sigue siendo localizable con `getObjectByName('ojo_luz')`. La lente emisiva es el material `ojo_lente_mat` (rosa `emissiveFactor ≈ (1, 0.39, 0.64)`), más `eye_glint_mat` para el brillo. Otros materiales emisivos heredados del modelo (tiras del cuerpo, lentes del visor, etc.) son de baja intensidad.

#### `cometa_companero.glb` — Cometa compañera
```text
- cometa_companero
  - cuerpo_cometa                              [4 mallas: vela translúcida, banda rosa, puntas]
  - ojos @(0, 0.055, 0.175)                    [3 mallas: 2 ojos oscuros + brillos]
  - nucleo_luz @(0, -0.12, 0)                  [1 malla: esfera emisiva cálida "nucleo_esfera_mat"]
  - cinta_1 @(0, -0.43, 0)                     [1 malla: cinta rosa]
  - cinta_2 @(0, -0.43, 0)                     [1 malla: cinta melocotón]
```
- **`flotar`** (4 s, bucle) — todas las partes (t, r) suben y bajan suspirando; `nucleo_luz`(s) late; `cinta_1` y `cinta_2`(r) ondulan.
- **`seguir`** (2,5 s, bucle) — inclinación de avance (`cuerpo_cometa`/`ojos`/`nucleo_luz` r.x ≈ 0,28 rad) con cabeceo; cintas estiradas hacia atrás con más amplitud y desfase. Para cuando acompaña a R2-KT.
- **`destello`** (1,2 s, una vez) — `nucleo_luz`(s) crece hasta ~1,95×, el cuerpo da un tirón hacia arriba, ojos y cintas se abren; `cuerpo_cometa`(s) leve hinchazón.
- **Notas**: la vela (`kite_body_mat`) usa transmisión + `alphaMode: BLEND`; el núcleo (`nucleo_esfera_mat`) y los brillos de los ojos (`ojo_brillo_mat`) son emisivos. Origen en el centro de la cometa; las cintas cuelgan hasta Y ≈ −0,79.

#### `brujula_cristal.glb` — Brújula de cristal
```text
- brujula_cristal
  - aro_base                                   [6 mallas: pie, aros, esfera graduada]
  - aguja @(0, 0.148, 0)                       [3 mallas: aguja rosa + tope + punta dorados]
  - cristal @(0, 0.122, 0)                     [2 mallas: cúpula de cristal + pináculo]
  - slot_sol   @(0, 0.136, 0.25)               [3 mallas]  ← al frente (+Z)
  - slot_eco   @(0.217, 0.136, -0.125)         [3 mallas]  ← izquierda
  - slot_brisa @(-0.217, 0.136, -0.125)        [3 mallas]  ← derecha
```
- **`aguja_girar`** (1,4 s, una vez) — `aguja`(r) gira 120° (hacia `slot_eco`) con sobreoscilación amortiguada; `cristal`(r) acompaña con un giro leve y `cristal`(s) pulsa.
- **`encajar_pieza`** (1 s, una vez) — los tres `slot_*`(ts) bajan un instante y laten al encajar (escala hasta 1,16×); `cristal`(s) y `aguja`(s) celebran con un pulso.
- **Notas**: cada ranura tiene una ficha y una marca emisivas propias (`slot_sol_ficha_mat`, `slot_sol_marca_mat`, `slot_eco_*`, `slot_brisa_*`): súbelas de `emissiveIntensity` cuando el fragmento correspondiente esté colocado. El cristal (`cristal_domo_mat`) es transmisivo.

### Coleccionables (fragmentos)

Los tres comparten estructura y clips: `nucleo` (la pieza) y `halo_exterior` (aros que la orbitan), ambos con pivote en el centro (0, 0, 0). Flotan a la altura del origen.

- **`levitar`** (4 s, bucle) — `nucleo`(rt) gira 360° sobre sí mismo y sube/baja ±0,09; `halo_exterior`(rts) gira en sentido contrario, oscila y late.
- **`celebrar`** (0,9 s, una vez) — `nucleo`(str) salta, gira 1,5 vueltas y se hincha hasta 1,55×; `halo_exterior`(sr) se expande hasta 2,2× y gira dos vueltas. Para el momento de recogerlo o de encajar la pieza.

| Asset | `nucleo` | `halo_exterior` | Emisivos |
| --- | --- | --- | --- |
| `fragmento_sol.glb` | estrella calada de 10 puntas + disco perforado con 6 agujeros, ámbar | 2 aros dorado/rosa | `sol_estrella_mat`, `sol_disco_mat`, `halo_aro2_mat` |
| `fragmento_eco.glb` | prisma hexagonal (bipirámide) cian transmisivo + banda lavanda | 2 aros cian/lavanda | `eco_prisma_mat`, `eco_banda_mat`, `halo_aro1_mat`, `halo_aro2_mat` |
| `fragmento_brisa.glb` | espiral/pluma de tinta azul + perla + gotas rosas | 2 aros rosa/azul inclinados | `brisa_espiral_mat`, `brisa_perla_mat`, `brisa_gotas_mat`, `halo_aro_mat`, `halo_aro2_mat` |

### Props interactivos

#### `reflector_espejo.glb` — Reflector espejo
```text
- reflector_espejo
  - base                                       [4 mallas: trípode de madera, columna, collar, aro]
    - brazo @(0, 0.30, 0)                      [2 mallas: tubo curvo + rótula]
      - espejo_pivot @(0, 0.70, 0.10)          [3 mallas: marco dorado, lente reflectante, remaches]
```
- **`enfocar`** (3,2 s, bucle) — `base`(r) orienta con vaivén leve, `brazo`(r) mece el brazo, `espejo_pivot`(r) contragira para mantener el espejo casi vertical y barre el ángulo con `espejo_pivot`(rs).
- **Notas**: `espejo_lente_mat` es claro, metálico y con un punto emisivo azulado (`emissiveFactor ≈ (0.75, 0.88, 1.0)`): puedes aumentar su `emissiveIntensity` cuando el espejo recibe la luz correcta.

#### `flor_metalica.glb` — Flor metálica
```text
- flor_metalica
  - tallo_base                                 [4 mallas: pie rosa, vastago, cáliz, aro dorado]
  - nucleo_luz @(0, 0.60, 0)                   [1 malla: esfera emisiva cálida "nucleo_esfera_mat"]
  - petalo_01 @(0.105, 0.50, 0)                [1 malla rosa]     ← 0°
  - petalo_02 @(0.053, 0.50, -0.091)           [1 malla crema]    ← 60°
  - petalo_03 @(-0.053, 0.50, -0.091)          [1 malla rosa]     ← 120°
  - petalo_04 @(-0.105, 0.50, 0)               [1 malla crema]    ← 180°
  - petalo_05 @(-0.053, 0.50, 0.091)           [1 malla rosa]     ← 240°
  - petalo_06 @(0.053, 0.50, 0.091)            [1 malla crema]    ← 300°
```
- **`cerrada`** (4 s, bucle) — pétalos recogidos hacia dentro (−0,14 rad) con respiración mínima; `tallo_base`(r) se mece; `nucleo_luz`(s) apagado (0,7×).
- **`abrir`** (1,6 s, una vez) — los `petalo_01…06`(r) se despliegan hacia fuera hasta ≈ +0,78 rad con un pequeño rebote; `tallo_base`(rs) se estira; `nucleo_luz`(st) crece hasta 1,45× y asoma. La flor **queda abierta** al terminar.
- **Notas**: cada pétalo gira sobre su base con un eje tangente, así que la pose abierta es la geometría de reposo (α=0) llevada a +0,78. Si necesitas volver a cerrarla, reproduce `cerrada` con `crossFadeTo` o usa `abrir` en dirección inversa (`timeScale = -1`).

#### `campana_eco.glb` — Campana de eco
```text
- campana_eco
  - soporte                                    [4 mallas: base, poste, brazo, gancho dorado]
    - campana @(0, 0.80, 0.11)                 [5 mallas: aro, corona, cuerpo, labio, asas]
      - badajo @(0, -0.08, 0)                  [2 mallas: varilla dorada + bola]
```
- **`repicar`** (1,4 s, una vez) — `campana`(rs) oscila como péndulo con decaimiento y campaneo lateral, `badajo`(r) golpea desfasado con más amplitud, `soporte`(r) vibra ligeramente.
- **Notas**: todos los materiales de la campana son claros y neutros (`#ece6dc`/`#f3ece2`), pensados para **tintar por instancia**: clona el GLB (`SkeletonUtils.clone` o `asset.clone(true)`), recorre las mallas bajo `campana` y aplica `material.color.set(...)` (clona antes los materiales para no teñir el resto). El soporte comparte tono crema para que el tinte sea uniforme.

#### `telescopio.glb` — Telescopio
```text
- telescopio
  - tripode                                     [3 mallas: 3 patas de madera con pies dorados, cubo]
    - horquilla_yaw @(0, 0.88, 0)               [2 mallas: horquilla + pines dorados]
      - tubo_pitch @(0, 0.17, 0)                [7 mallas: tubo, campana rosa, ocular, abrazaderas, buscador]
        - lente @(0, 0, 0.36)                   [2 mallas: cristal emisivo + aro dorado]
```
- **`escanear`** (4,4 s, bucle) — `horquilla_yaw`(r) barre ±0,85 rad en guiñada, `tubo_pitch`(r) cabecea ±0,15 rad alrededor de −0,10, `lente`(s) pulsa (hasta 1,07×), `tripode`(r) vibra mínimamente.
- **`enfocado`** (2 s, una vez) — cabeceo y guiñada de enfoque que vuelven al reposo con micro-oscilaciones; `lente`(s) destella hasta 1,36×; `tripode`(s) se afirma.
- **Notas**: `lente_cristal_mat` es emisivo azulado (`emissiveFactor ≈ (0.55, 0.82, 1.0)`); súbelo mientras se usa `enfocado`.

#### `faro_central.glb` — Faro central
```text
- faro_central
  - torre                                       [14 mallas: zócalo, cuerpo, fajas rosas, ventanas emisivas, puerta, galería, techo rosa, pináculo]
  - linterna_cristal @(0, 2.27, 0)              [4 mallas: cilindro transmisivo, montantes y aros dorados]
  - haz_nucleo @(0, 2.58, 0)                    [3 mallas: corazón emisivo + 2 conos de haz translúcidos (±X)]
  - anillos_rotatorios @(0, 2.58, 0)            [4 mallas: anillo dorado con 8 estrellas, anillo rosa inclinado 35°, anillo cian inclinado 55°]
```
- **`reposo`** (6 s, bucle) — `anillos_rotatorios`(r) una vuelta lenta + vaivén; `haz_nucleo`(s) y `linterna_cristal`(s) laten suavemente.
- **`modo_constelacion`** (5 s, bucle) — anillos en giro inverso con inclinación oscilante y latido (1,05×); `haz_nucleo`(rs) gira sobre sí mismo y parpadea como estrella (entre 0,82× y 1,12×); `linterna_cristal`(s) pulsa.
- **`modo_carnaval`** (2,4 s, bucle) — `torre`(r) baila con vaivén; `anillos_rotatorios`(rs) giran el doble de rápido con bamboleo y pulso; `haz_nucleo`(st) salta y pulsa fuerte (1,12 ± 0,26×); `linterna_cristal`(rs) gira y late.
- **`modo_susurro`** (6 s, bucle) — `anillos_rotatorios`(r) vuelta muy lenta y mínima; `haz_nucleo`(s) queda atenuado (≈ 0,74×) respirando; `linterna_cristal`(s) casi inmóvil. Íntimo y tranquilo.
- **Notas**: 8 materiales emisivos (`haz_corazon_mat`, `anillo_a_mat`, `anillo_b_mat`, `anillo_c_mat`, `anillo_estrellas_mat`, `torre_ventanas_mat`, `linterna_cil_mat`, `haz_cono_a_mat`) permiten cambiar la paleta de color del faro por modo en Three.js (p. ej. `emissive`/`emissiveIntensity` de `haz_corazon_mat` y `haz_cono_a_mat`). El haz se extiende ±1,98 en X (de ahí el ancho de 3,46 en la caja).

### Entorno · terreno y caminos

#### `suelo_isla.glb` — Loseta de isla
```text
- suelo_isla
  - loseta                                     [2 mallas: hexágono de hierba #bfe3b0 + veladura clara]
  - borde_tierra                               [1 malla: hexágono de tierra #d9b48f]
  - roca_base                                  [2 mallas: roca facetada de 9 caras + nervio inferior]
  - detalles                                   [2 mallas: 7 flores y 4 piedritas]
```
- **`respirar_tierra`** (5 s, bucle) — `roca_base`(sr) se ensancha/estrecha un ±2,2 % y bascula; `loseta`(t) y `detalles`(t) flotan ±0,6 cm; `borde_tierra`(t) acompaña; `detalles`(s) laten un 3 %.
- **Notas**: la cara superior de la hierba está en Y = 0,10; el origen está en la cara superior del borde (Y = 0). Radio de hexágono: 1,64 (hierba) / 1,76 (tierra). Encaja en rejilla hexagonal de 3,5 unidades de ancho.

#### `isla_base.glb` — Isla base flotante
```text
- isla_base
  - loseta                                      [2 mallas: césped #bfe3b0 con bisel + veladura interior #cdebbf]
  - borde_tierra                                [3 mallas: estratos de tierra #d9b48f, #c9986f y #a88470]
  - roca_base                                   [3 mallas: cuerpo facetado #a99cb8 + 2 grupos de lóbulos #9c8fad / #b7acc5]
  - detalles                                    [5 mallas: flores rosa, crema y cian, 9 piedritas y matas de hierba]
```
- **`respirar_tierra`** (6 s, bucle) — `roca_base`(sr) se ensancha un ±1,6 % y se estira un ±3 % con una basculación de ±0,008 rad; `loseta`(t) flota ±0,5 cm; `borde_tierra`(t) acompaña ±0,25 cm; `detalles`(t) flota ±0,5 cm y `detalles`(s) late un ±0,6 %.
- **Notas**: planta de cuadrado redondeado de 13,0 × 13,0 (radio de esquina 2,6; el borde de tierra llega a 13,48). La cara superior del césped está en Y = 0 y el centro queda libre de flores, piedritas y matas para colocar el taller, el faro o el atrezo. Estratos de tierra hasta Y ≈ −0,86; roca facetada con lóbulos hasta Y ≈ −3,51; las flores llegan a Y ≈ 0,20. Para las zonas de juego de 11,4 de lado, escálala a ≈ 0,85 (11,46 de ancho); a 1,0 cubre la plaza central. La loseta pequeña `suelo_isla.glb` sigue disponible para módulos y pruebas.

#### `sendero_piedra.glb` — Sendero de piedra
```text
- sendero_piedra
  - losas                                      [2 mallas: 6 losas heptagonales en dos tonos de piedra]
  - hierba                                     [1 malla: 8 matas de hierba baja]
```
- Sin clips (estático). Recorre el eje Z de −1,35 a +1,35 (módulo de 2,86 de largo, 0,82 de ancho); colócalo repetido o encadenado entre la plaza y cada destino.

#### `tramo_camino.glb` — Tramo de camino
```text
- tramo_camino
  - borde                                       [2 mallas: lecho de tierra en dos estratos #d9b48f y #b98f72]
  - losas                                       [2 mallas: 8 losas heptagonales en dos tonos #ece4e6 y #e0d3ce]
  - hierba                                      [4 mallas: 6 matas de hierba, flores rosa, crema y cian]
```
- Sin clips (estático). Cruza a lo largo de Z de −1,0 a +1,0 (módulo de 2,00 de largo; 1,70 de ancho en el lecho de tierra). La cara superior de las losas está en Y = 0 (base hundida 2,5 cm en el lecho, cuyo tope está en Y = −0,045) y los extremos quedan a paño en Z = ±1 para encadenar tramos cada 2,0. Colócalo repetido entre islas o, girando el nodo raíz en X, inclínalo como rampa corta (los extremos son planos y el lecho baja hasta Y ≈ −0,36).

#### `puente_madera.glb` — Puente de madera
```text
- puente_madera
  - tablero                                    [3 mallas: 14 tablones en 2 tonos + vigas curvas y topes]
  - baranda_izq                                [3 mallas: 4 postes con bola, pasamanos y barrote]
  - baranda_der                                [3 mallas: espejo de baranda_izq]
```
- **`balanceo_suave`** (3,2 s, bucle) — `tablero`(tr) flexa ±0,6 cm con micro-balanceo; `baranda_izq` y `baranda_der`(tr) suben y bajan desfasadas ±1 cm con vaivén lateral opuesto.
- **Notas**: cruza a lo largo de Z de −1,7 a +1,7; el arco eleva el centro hasta Y = 0,30 (tablero) y los pasamanos hasta ≈ 0,99. Los apoyos tocan Y ≈ 0,04 en los extremos. Ambas barandas (izquierda en +X, derecha en −X) están modeladas directamente.

#### `puente_tramo.glb` — Tramo de puente
```text
- puente_tramo
  - tablero                                     [6 mallas: 9 tablones en dos tonos #e8b98a y #d9a374, 2 vigas + 2 travesaños #b9855c, 3 rombos de eco]
  - baranda_izq (+X)                            [5 mallas: 2 postes #d39c6c, 2 bolas rosa #f3b7cd con aro dorado, pasamanos y barrote]
  - baranda_der (−X)                            [5 mallas: mismo despiece, modelado directamente en −X]
```
- **`balanceo_suave`** (3,2 s, bucle) — `tablero`(tr) flexa ±0,5 cm con micro-balanceo (±0,003 rad en Z); `baranda_izq` y `baranda_der`(tr) suben y bajan desfasadas ±0,8 cm con vaivén lateral opuesto (±0,005 rad).
- **Notas**: cruza a lo largo de Z de −1,0 a +1,0 (módulo de 2,00 de largo; tablero de 1,84 de ancho) con la cara superior de los tablones en Y = 0. Pasamanos a Y ≈ 0,78, bolas de los postes hasta Y ≈ 1,02 y vigas hasta Y ≈ −0,22. Tablones, vigas y pasamanos quedan a paño en Z = ±1, de modo que se encadenan cada 2,0 o se inclinan en X para formar un arco. Los tres rombos de eco (rosa, cielo y miel) van enrasados en los tablones centrales, como guiño al Puente de los Ecos. Ambas barandas se ven en la previsualización (la izquierda +X y la derecha −X); los radios de las bolas y el dorado de los aros repiten el lenguaje de `puente_madera`.

### Entorno · vegetación y atrezo

#### `arbol_estilizado.glb` — Árbol estilizado
```text
- arbol_estilizado
  - tronco                                     [3 mallas: tronco cálido #c79a76, 3 ramas, nudo]
  - copa_01 @(0, 1.55, 0)                      [2 mallas: icosaedro verde #9fd6a4 (subdiv 2) + flores rosas]
  - copa_02 @(0, 1.55, 0)                      [2 mallas: icosaedro verde #86c996 + flores]
  - copa_03 @(0, 1.55, 0)                      [3 mallas: icosaedro claro #b0e0b0, icosaedro #a2d8a0 + flores crema]
```
- **`brisa`** (4,5 s, bucle) — `tronco`(r) se mece ±0,01 rad; las tres copas (rt) oscilan con amplitudes crecientes (0,03–0,05 rad) y fases distintas, pivotando en la horquilla del tronco (Y = 1,55).

#### `arbusto.glb` — Arbusto
```text
- arbusto
  - mata                                       [1 malla: 5 icosaedros verdes #8fcf9a]
  - flores @(0, 0.45, 0)                       [1 malla: 7 florecillas rosas]
```
- **`temblor_toque`** (1 s, una vez) — `mata`(rs) tiembla con sacudida amortiguada y se achata/ensancha; `flores`(rt) saltan y oscilan más. Ideal al tocar el arbusto.

#### `farolillo.glb` — Farolillo de jardín
```text
- farolillo
  - poste                                      [12 mallas: base, poste, aros dorados, brazo curvo, tejadillo rosa, jaula]
  - luz @(0, 1.14, 0.27)                       [1 malla: bombilla emisiva "farol_bombilla_mat"]
```
- **`encender`** (2,8 s, bucle, *extra no exigido por el manifiesto*) — `luz`(sr) late y se bambolea levemente.
- **Notas**: para el encadenado de luces del Invernadero, anima en código `luz.material.emissiveIntensity` (0 → 2,6) y quizá `luz.scale`; el nodo `luz` está aislado para eso. Altura total ≈ 1,48 (la bombilla queda a Y ≈ 1,14).

#### `banco_madera.glb` — Banco de madera (estático)
```text
- banco_madera
  - asiento                                    [1 malla: 3 listones]
  - respaldo                                   [1 malla: 3 listones inclinados]
  - patas                                      [3 mallas: 2 costados con reposabrazos, travesaños, 4 tachuelas doradas]
```
- Sin clips. Mira al frente (+Z), respaldo al fondo (−Z). Asiento a Y = 0,46; ancho 1,50.

#### `mesa_taller.glb` — Mesa de taller (estático)
```text
- mesa_taller
  - tablero                                    [4 mallas: superficie de madera, respaldo menta, marco, estante]
  - patas                                      [2 mallas: 4 patas y travesaños]
  - cajon @(0, 0.71, 0)                        [4 mallas: 2 cajones rosa/crema, tiradores dorados, etiqueta]
  - estante @(0, 0.32, 0)                      [4 mallas: caja de madera, caja azul, bote rosa, rollo de cable]
  - cajas @(0, 0.93, 0)                        [5 mallas: caja rosa con cinta, caja cielo, caja lila, cinta]
  - herramientas @(0, 0.93, 0)                 [14 mallas: martillo, destornillador, cintas, regla, pegatinas, bote, cables colgados, notas]
```
- Sin clips. Tablero a Y = 0,93 (1,70 × 0,85); respaldo menta con notas y cables; los `cajon`/`estante`/`cajas`/`herramientas` tienen pivote en su base por si quieres deslizarlos o hacerlos aparecer.

#### `banderines.glb` — Banderines
```text
- banderines
  - poste_izq @(1.84, 0, 0)                    [2 mallas: palo plomizo con bola dorada]
  - poste_der @(-1.84, 0, 0)                   [2 mallas]
  - cuerda                                     [1 malla: cuerda curva con caída de 0,34]
  - banderin_01 … banderin_09                  [1 malla cada uno; pivote en lo alto de la cuerda]
```
Colores de los 9 banderines: rosa, crema, rosa fuerte, ámbar, cian, lavanda, melocotón, menta, rosa.
- **`ondear`** (3 s, bucle) — cada `banderin_0k`(r) flamea con fase propia (rotación X de ±0,29 rad a doble frecuencia + balanceo Y/Z); `cuerda`(t) vibra ±0,8 cm.
- **Notas**: los banderines cuelgan en Y ≈ 0,93–1,29 (borde inferior de los triángulos) y la cuerda se ancla en los postes a 1,42. Para colgarlo entre dos puntos del mundo, coloca el asset con su origen en el punto medio del suelo entre ambos.

---

## 4. Resumen de materiales emisivos y de vidrio

- **Emisivos** (todos con `KHR_materials_emissive_strength`; `emissiveIntensity` exportado en `extensions.KHR_materials_emissive_strength.emissiveStrength`):
  - `r2kt`: `ojo_lente_mat` (lente de `ojo_luz`, rosa), `eye_glint_mat`, `holo_lens_mat`, `psi_lens_mat`, `fldb12_mat`, `rd_bar1_mat`, `rd_bar2_mat`, `rd_bar3_mat`, `shoulder_button_i_mat`.
  - `cometa_companero`: `nucleo_esfera_mat`, `ojo_brillo_mat`.
  - `brujula_cristal`: `slot_sol_ficha_mat`, `slot_sol_marca_mat`, `slot_eco_ficha_mat`, `slot_eco_marca_mat`, `slot_brisa_ficha_mat`, `slot_brisa_marca_mat`.
  - `reflector_espejo`: `espejo_lente_mat` (leve).
  - `flor_metalica`: `nucleo_esfera_mat`.
  - `telescopio`: `lente_cristal_mat`.
  - `faro_central`: `haz_corazon_mat`, `haz_cono_a_mat`, `haz_cono_b_mat`*, `anillo_a_mat`, `anillo_b_mat`, `anillo_c_mat`, `anillo_estrellas_mat`, `torre_ventanas_mat`, `linterna_cil_mat`. (*`haz_cono_b_mat` comparte la emisión del cono A.)
  - `fragmento_sol`: `sol_estrella_mat`, `sol_disco_mat`, `halo_aro2_mat`; `fragmento_eco`: `eco_prisma_mat`, `eco_banda_mat`, `halo_aro1_mat`, `halo_aro2_mat`; `fragmento_brisa`: `brisa_espiral_mat`, `brisa_perla_mat`, `brisa_gotas_mat`, `halo_aro_mat`, `halo_aro2_mat`.
  - `farolillo`: `farol_bombilla_mat`.
- **Vidrio / transmisión** (`KHR_materials_transmission`, con `ior`, a veces `alphaMode: BLEND`): `kite_body_mat`, `cristal_domo_mat`, `eco_prisma_mat`, `fragmento_eco` halo no; `linterna_cil_mat`, `haz_cono_a_mat`/`haz_cono_b_mat`, `herramientas_bote_mat`.
- **Tintables**: `campana_eco` (todos sus materiales son neutros claros), y en general cualquier material `*_mat` se puede clonar y recolorear por instancia.

---

## 5. Estructura del proyecto y reconstrucción

```text
assets/                  ← 23 GLB finales + este README
bob/
  lib.pipe               ← paleta y funciones de material compartidas (Bob-Pipe)
  <asset>.pipe           ← geometría, materiales y jerarquía de cada asset (23 archivos)
  anims.mjs              ← definición procedural de los 33 clips (funciones de u ∈ [0,1])
  assets.mjs             ← catálogo de assets y escala raíz K
  build.mjs              ← compila .pipe → .glb, añade escala/raíz/materiales y hornea los clips; valida con gltf-validator
  audit.mjs              ← auditoría del manifiesto (nodos, clips, bucles, raíz, materiales, bbox)
  sheet.ps1              ← hoja de contactos de previsualizaciones (System.Drawing)
  previews/              ← 23 PNG (render de Bob) + contacto_general.png
  package.json           ← dependencia gltf-validator
  tmp/                   ← .pipe concatenados y logs de compilación (desechables)
```

Requisitos: [`bob`](https://github.com/) 1.2.1+ (Bob-Pipe) en el PATH y Node 18+.

```powershell
cd bob
npm install                 # instala gltf-validator

# Reconstruir todo (geometría + clips + validación) y renderizar previsualizaciones
node build.mjs --preview

# Reconstruir solo algunos assets
node build.mjs r2kt faro_central --preview

# Auditar el manifiesto completo (código de salida 0 = todo correcto)
node audit.mjs --verbose
```

`build.mjs` hace, por cada asset: concatena `lib.pipe` + `<asset>.pipe` → `bob eval -q --strict --out assets/<asset>.glb --scene` → postproceso del GLB (renombra la raíz `root` al nombre del asset, aplica `scale = K` en la raíz —solo `r2kt`, K = 5,75—, pone nombres legibles a los materiales y añade `animations[]` con sus `accessors`/`bufferViews` al chunk BIN) → validación con `gltf-validator`. Las previsualizaciones se renderizan aparte añadiendo `render(size=(480,480), spp=24)` a una copia temporal del pipe (los pipes de asset no contienen luces, cámaras ni render).

Para añadir un asset nuevo: crea `bob/<nombre>.pipe` (geometría + `group(...)` + `mat(...)`), añádelo a `ASSETS` en `bob/assets.mjs` (con `K: 1`), define sus clips en `bob/anims.mjs` y su entrada en `MANIFEST` de `bob/audit.mjs`.

---

## 6. Trazabilidad RTCFR

El detalle del proceso (decisiones, hallazgos y refinamientos) está en [`../docs/rtcfr.md`](../docs/rtcfr.md), Fases 2 a 5: entradas «Pack de assets 3D estilizado v2», «Comprobación del pack de assets», «Pivotes de banderines, nodo `mata` y retorno de `enfocado`», «Raíz con nombre de asset, cuaterniones continuos y codificación», «Versión final del pack de assets 3D», «Isla base, tramo de camino y tramo de puente» y «Comprobación de los conectores de entorno».
