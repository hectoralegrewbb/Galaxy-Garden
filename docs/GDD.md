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
- **Propuesta para después (a decidir):**
  - *Clima del planeta:* tormentas de polvo que secan más rápido, o lluvias que riegan solas. Se ven venir en la vista de planeta completo.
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

## Tienda (prototipo)
- Semillas de cada cultivo.
- Regadera grande (más agua por carga).
- Robot regador: orbita el planeta y riega solo las parcelas secas.
- Combustible: permite viajar a otro planeta.

## Vistas y controles
- **Vista de cerca:** el mundo se dibuja a escala 1 y se agranda x2 o x3 entero, así los píxeles nunca se deforman aunque el planeta gire.
- **Vista de planeta completo:** el mismo planeta, redibujado chico, con íconos simplificados. Tocar un punto del planeta hace caminar al granjero hasta ahí.
- **PC:** A/D o flechas para caminar, W o flecha arriba para saltar, Espacio o E para usar, 1-5 o Q para elegir semilla, Tab o V para cambiar de vista, rueda para acercar o alejar.
- **Celular:** flechas abajo a la izquierda, botón de acción grande abajo a la derecha, barra de semillas abajo, botón de vista arriba. Tocar el mundo también camina hasta ahí.

## Retención y sensaciones
- Ver el planeta pasar de marrón a verde, con la atmósfera apareciendo.
- Cosecha con "pop", monedas que vuelan al contador, vibración corta en el celular.
- Al volver, lo plantado siguió creciendo (hasta 10 minutos de ausencia).
- Metas visibles: % de vida del planeta y el próximo desbloqueo.

## Fuera del prototipo (ideas)
- Robots cosechadores y plantadores, ciclo de día y noche, decoración de la granja, pedidos de otros planetas, música compuesta (SunoBoard) y arte final con las herramientas de pixel art.
