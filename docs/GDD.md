# Galaxy Garden — diseño base (v0.1)

## En una línea
Juego cozy de granja espacial: sos agricultor de la Cooperativa Galáctica y volvés a poblar planetas secos plantando, regando y cosechando. Sin enemigos: el desafío es cuidar.

## Pilares
1. **Cozy y sin castigo.** Nada se muere ni se pierde. Si te olvidás de regar, la planta se marchita y se frena, y vuelve con agua.
2. **El planeta revive a la vista.** Cada parcela pasa de tierra seca y agrietada a pasto verde. La "vida del planeta" se ve en el color del suelo, la atmósfera y la decoración.
3. **Un mundo redondo.** El planeta se ve de frente. Hay dos vistas: el planeta completo (todo el contorno) y la vista de cerca, tipo plataformas, con la curva del piso.
4. **Pixel art redondeado y amable.** Formas suaves, pocos colores, contorno oscuro de color (no negro). Un solo estilo para todo, incluidas las letras.
5. **Táctil y PC por igual.** Se juega con una mano en el celular y con teclado en la PC.

## Bucle principal
1. Comprar semillas en la nave.
2. Caminar alrededor del planeta hasta una parcela y sembrar.
3. Regar (la regadera se recarga en el tanque de la nave).
4. Esperar mientras crece (tiempo real, segundos a minutos).
5. Cosechar y volver a la nave a vender.
6. Con la plata: más semillas, mejores herramientas, robots y combustible.
7. Cuando el planeta está vivo, cargar combustible y viajar a un planeta nuevo, más grande y distinto.

## Cuidar los cultivos (sin enemigos)
- **Agua (prototipo):** cada parcela tiene humedad que baja con el tiempo. Sin agua no crece; si sigue seca un rato, se marchita (tono marrón, cabeza gacha) y se frena. Regando se recupera.
- **Clima del planeta (aprobado y en el prototipo):** cada planeta alterna tiempo despejado con lluvias y tormentas de polvo.
  - *Lluvia:* riega todas las parcelas y revive las marchitas.
  - *Tormenta de polvo:* la tierra se seca tres veces más rápido; conviene regar o tener robots.
  - *Aviso:* 15 segundos antes llega un mensaje, las nubes se acercan en la vista de planeta y el panel de arriba muestra la cuenta regresiva. En la galaxia, cada planeta muestra su clima.
  - Cada planeta tiene su carácter: Brote equilibrado, Duna más seco (más polvo), Bruma más húmedo (más lluvia).
- **Ideas para después (a decidir):**
  - *Bichitos amigos:* polinizadores que aparecen cuando hay flores y aceleran a los frutales. Recompensa por cuidar, no amenaza.
  - *Suelo cansado:* plantar siempre lo mismo baja la calidad; rotar cultivos la sube.
  - Recomendación: sumar primero el clima, porque usa la vista de planeta completo y da un motivo para mirarla.

## Mundo
- Planeta con radio variable. Las parcelas están agrupadas en canteros alrededor del contorno; entre canteros hay rocas, cráteres y decoración.
- La nave queda arriba al empezar: tanque de agua, caja de venta, tienda y combustible.
- Planetas del prototipo: **Brote** (chico), **Duna** (mediano), **Bruma** (grande). Cada uno guarda su propia granja.

## Cultivos (prototipo)
| Cultivo | Tipo | Notas |
|---|---|---|
| Rábano | verdura | rápido y barato, para arrancar |
| Zanahoria | verdura | un poco más lento, paga mejor |
| Tomate | planta | da varias cosechas |
| Girasol | flor | vende bien y da mucha vida al planeta |
| Manzano | árbol frutal | tarda en crecer, después da manzanas para siempre |

Algunos se desbloquean con la vida del planeta.

**Árboles en la capa de atrás.** Además del hoyo entre cantero y cantero, hay lugar para dos o tres árboles detrás de cada cantero (Brote pasa de 6 a 18). Los hoyos libres de atrás se ven al elegir un plantín.
- En un mismo lugar puede haber un cultivo adelante y un árbol atrás. La acción atiende primero lo que esté para cosechar, después lo que tenga sed y al final siembra. A igualdad, va lo de adelante.
- La semilla elegida decide la capa. Un árbol nunca se planta solo detrás de un cultivo.
- La vida que suman los árboles tiene tope: un bosque no reemplaza a los canteros.

## Tienda (prototipo)
- Semillas de cada cultivo.
- Regadera grande (más agua por carga).
- Robot regador: orbita el planeta y riega solo las parcelas secas.
- Combustible: permite viajar a otro planeta.

## Galaxia de cada partida
- Brote es siempre el primer planeta, igual para todos.
- Los otros cuatro se arman al azar con la semilla de la partida: nombre (tipo "Navia", "Qurilia-87" o "AR91"), tamaño, color del suelo seco, qué tan rápido se seca y su clima (más lluvia o más polvo). Los nombres no se repiten dentro de una galaxia.
- Cada partida nueva tiene su propia galaxia; al cargar una partida guardada vuelve la misma.
- El mapa de la vista galaxia también sale de la semilla: un camino que serpentea con rutas punteadas.
- Las partidas de antes de este cambio conservan Duna y Bruma.

## Partidas guardadas
- Tres ranuras. Cada una muestra planeta, vida, plata, planetas visitados y logros.
- Una ranura vacía arranca una galaxia nueva al azar. Borrar pide confirmación.
- Desde el juego, Logros → Menú guarda y vuelve a la pantalla de partidas.

## Logros y metas
18 logros con premio en monedas, de fáciles a difíciles: primera cosecha y venta, sembrar, regar, primer árbol, primer robot, ahorros, vida del planeta (25%, 50% y 100%), lluvias, viajar, huerto de 6 árboles, flota de 4 robots, cosechas grandes y explorar toda la galaxia.
- Al lograr uno: cartel dorado, sonido, vibración y monedas que vuelan al contador; después aparece la próxima meta.
- El botón del trofeo (o la tecla L) abre la lista con el progreso de cada uno y la meta actual.

## Mundo vivo
- Mariposas de colores revolotean sobre lo que creciste; hay más cuanto más vivo está el planeta.
- Polen y pétalos suben de las plantas con vida.
- Todo lo que crece se mueve con un viento suave (los árboles apenas).
- Cuando una parcela sube un escalón de vida, suelta pétalos; el pasto y las flores nuevas brotan con un saltito y hojitas.

## Vistas (según el boceto)
Tres niveles de zoom, con los botones + y -, la rueda del mouse o Tab:
1. **Superficie:** de cerca, tipo plataformas, con la curva del piso. El mundo se dibuja a escala 1 y se agranda x2 entero, así los píxeles no se deforman aunque el planeta gire.
2. **Planeta:** el planeta entero con el granjero parado arriba. Tocar un punto del planeta hace caminar al granjero hasta ahí.
3. **Galaxia:** los planetas como un mapa, unidos por rutas punteadas. Desde acá se viaja (gasta 1 combustible).

## Menú de semillas (según el boceto)
- Celular vertical: pestañita en el borde derecho con flecha; al tocarla sale el panel vertical con las semillas.
- PC o apaisado: pestañita abajo al centro; al tocarla sube la barra horizontal.
- Cada casilla muestra la semilla y cuántas quedan; las bloqueadas muestran un candado.

## Controles
- **PC:** A/D o flechas para caminar, W o flecha arriba para saltar, Espacio o E para usar, 1-9 o Q para elegir semilla, Tab o V para cambiar de vista, rueda para acercar o alejar, F para el menú de semillas, L para logros. Si se aprietan las dos direcciones manda la última.
- **Celular:** pad de flechas abajo a la izquierda que sigue al dedo (se desliza de una flecha a la otra sin levantarlo y la apretada se ilumina), botón de acción grande abajo a la derecha, salto al lado. Tocar el suelo camina hasta ahí; mantenerlo apretado y arrastrar hace que el granjero siga al dedo.
- **Sensación:** el granjero acelera y frena en unas décimas de segundo, da la vuelta rápido y llega frenando cuando camina a un punto. La cámara lo sigue con suavidad y mira un poco hacia adelante. Salto corto o largo según cuánto se mantenga, con margen: un salto apretado justo antes de caer se guarda. Se estira al saltar y se aplasta al caer, en píxeles enteros. Si se aprieta acción parado entre parcelas, camina a la más cercana y actúa solo. Vibración corta al saltar, caer y cambiar de flecha.

## Música y sonido
Todo se genera por código (`src/audio`), sin archivos. El motivo es una semilla que sube: do re mi sol.
- **La canción brota con el planeta.** Seco se escuchan la melodía, el bajo y un arpegio. Con 25% de vida se suma una segunda voz, con 50% la percusión de semillas y con 80% los brillos.
- **Cada clima tiene su tema.** Brote y los planetas parejos: `brote`. Los de polvo: `duna`, con kalimba. Los de lluvia: `bruma`, un vals. La vista galaxia tiene el suyo, casi todo espacio, y el título también.
- **El clima toca.** Con lluvia caen gotas afinadas con la canción. El polvo la tapa como si sonara de lejos. Los dos tienen además su ruido de fondo, que sigue la intensidad.
- **Plantar y cosechar siempre afina.** Esos efectos usan las notas del acorde que está sonando.
- **Botón de sonido:** cada toque pasa de música y sonidos a solo sonidos y a silencio.
- Dónde tocar: partituras en `src/audio/songs.js`, efectos en `src/config/sounds.js`, qué suena en cada momento en `src/systems/music.js`.

## Retención y sensaciones
- Ver el planeta pasar de marrón a verde, con la atmósfera apareciendo.
- Cosecha con "pop", monedas que vuelan al contador, vibración corta en el celular.
- Al volver, lo plantado siguió creciendo (hasta 10 minutos de ausencia).
- Metas visibles: % de vida del planeta y el próximo desbloqueo.

## Fuera del prototipo (ideas)
- Robots cosechadores y plantadores, ciclo de día y noche, decoración de la granja, pedidos de otros planetas y arte final con las herramientas de pixel art.
