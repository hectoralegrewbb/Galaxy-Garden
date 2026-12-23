# Galaxy Garden

Granja espacial cozy en pixel art. Sos agricultor de la Cooperativa Galáctica: plantá, regá y cosechá para devolverle la vida a planetas secos, y viajá entre ellos.

- **Jugar:** abrir `index.html` desde un servidor estático (GitHub Pages, Vercel o `npx http-server`).
- **Stack:** Phaser 3.90 (en `vendor/`), módulos ES sin build. Fuente Press Start 2P (OFL).
- **Diseño:** [docs/GDD.md](docs/GDD.md).

## Controles
- **PC:** A/D o flechas para caminar, W para saltar, Espacio o E para la acción, 1 a 5 o Q para la semilla, Tab o V para cambiar de vista, rueda para acercar o alejar.
- **Celular:** flechas abajo a la izquierda, acción abajo a la derecha, semillas en la pestaña del costado, botones + y - para las vistas. Tocar el mundo camina hasta ahí.

## Para probar
- `?demo` arranca con una granja de muestra (no toca la partida guardada).
- `?debug` muestra los errores en pantalla.

## Código
- `src/config`: cultivos, planetas, tienda y medidas.
- `src/model`: reglas del juego sin Phaser (parcelas, partida, guardado).
- `src/audio`: motor chiptune y partituras.
- `src/art`: paleta, sprites en texto y pintor del planeta.
- `src/view`: vistas de superficie, planeta y galaxia.
- `src/ui` y `src/scenes`: interfaz y escenas.
