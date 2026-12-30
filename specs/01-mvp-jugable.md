# SPEC 01 — MVP jugable de Arkanoid

> **Status:** Aprobado
> **Depends on:** —
> **Date:** 2026-12-29
> **Objective:** Crear un nivel de Arkanoid jugable en el navegador, con paleta, pelota, bloques, vidas, puntuación y pantallas de victoria y derrota.

## Scope

**In:**

- `index.html`, `styles.css` y `game.js` en la raíz del proyecto, sin dependencias.
- Canvas fijo de 800x600, centrado en la página.
- Paleta controlada con flechas, `A`/`D` y ratón.
- Lanzamiento de la pelota con `Espacio` o clic.
- Rebote en paredes, techo, paleta y bloques.
- Ángulo de rebote en la paleta según el punto de impacto, con velocidad constante.
- Un nivel fijo de bloques que se rompen de un golpe.
- 3 vidas y puntuación de 10 puntos por bloque.
- Pausa y reanudación con `Esc` o `P`.
- Sonidos de rebote y de rotura.
- Animación de rotura de bloques.
- Pantallas de victoria y derrota con la puntuación y reinicio con `Espacio` o clic.
- Crédito visible a Petraheim por el sprite sheet.
- Textos en español.

**Out of scope (for future specs):**

- Varios niveles.
- Bloques que aguantan más de un golpe.
- Aceleración de la pelota.
- Power-ups y sprites aún no mapeados en `SPRITES`.
- Récords o cualquier dato guardado.
- Controles táctiles y escalado del canvas.
- Pantalla de inicio.
- Control de volumen o silencio.

## Data model

Todo vive en memoria en `game.js`. No se guarda nada entre sesiones.

```js
const state = {
  status: 'ready', // 'ready' | 'playing' | 'paused' | 'won' | 'lost'
  previousStatus: null, // estado al que se vuelve tras la pausa
  score: 0,
  lives: 3,
  paddle: { x: 319, y: 560, w: 162, h: 14 },
  ball: { x: 392, y: 544, w: 16, h: 16, vx: 0, vy: 0 },
  blocks: [ /* { x, y, w: 64, h: 32, color, alive } */ ],
  explosions: [ /* { x, y, w, h, color, elapsed } */ ],
};
```

Convenciones:

- Origen de coordenadas arriba a la izquierda; `x`, `y` son la esquina superior izquierda.
- Velocidades en píxeles por segundo, actualizadas con el delta de tiempo en segundos.
- El delta se limita a 1/30 s por frame.
- Velocidad de la pelota: 420 px/s. Velocidad de la paleta con teclado: 600 px/s.
- Ángulo máximo de salida desde la paleta: 60° respecto a la vertical.
- Nivel: 11 columnas por 7 filas, una fila por color, en este orden: `gray`, `red`, `yellow`, `cyan`, `magenta`, `hotpink`, `green`.
- La parrilla empieza en `x = 48`, `y = 80`, sin separación entre bloques.
- `EXPLOSION_DURATION` (150 ms) es la duración total de la animación, repartida entre sus 4 frames.

## Implementation plan

1. Crear `index.html` y `styles.css` con el canvas 800x600 centrado y el crédito a Petraheim. Cargar `assets/spritesheet.js` y luego `game.js`. Prueba: la página abre sin errores en consola.
2. En `game.js`, crear `state`, el bucle con `requestAnimationFrame` y el dibujo de la paleta tras `loadSpritesheet`. Prueba: se ve la paleta.
3. Mover la paleta con flechas, `A`/`D` y ratón, sin salir del canvas. Prueba: ambos controles funcionan.
4. Añadir la pelota pegada a la paleta en estado `ready`. Lanzarla con `Espacio` o clic y rebotar en paredes y techo.
5. Rebotar la pelota en la paleta con el ángulo según el punto de impacto. Prueba: el centro sale casi vertical y los extremos a 60°.
6. Generar y dibujar la parrilla de bloques.
7. Detectar colisiones con los bloques, romperlos, rebotar y sumar 10 puntos. Como máximo un bloque por frame. Dibujar puntuación y vidas.
8. Restar una vida cuando la pelota sale por abajo y volver a `ready`. Pasar a `lost` al quedar en 0.
9. Pasar a `won` al romper el último bloque. Dibujar las pantallas finales y reiniciar con `Espacio` o clic.
10. Añadir la pausa con `Esc` o `P` desde `ready` y `playing`.
11. Añadir la animación de rotura con `EXPLOSION_FRAMES` y `drawFrame`.
12. Añadir los sonidos: `ball-bounce.mp3` en paredes, techo y paleta, y `break-sound.mp3` al romper un bloque.

## Acceptance criteria

- [ ] El juego carga sin errores en la consola, abriendo `index.html` y con `python -m http.server 8000`.
- [ ] La paleta se mueve con flechas, con `A`/`D` y con el ratón.
- [ ] La paleta nunca sale del canvas.
- [ ] `Espacio` y clic lanzan la pelota.
- [ ] La pelota rebota en las dos paredes, en el techo y en la paleta.
- [ ] Golpear cerca de un extremo de la paleta da un ángulo más abierto que golpear en el centro.
- [ ] El nivel muestra 77 bloques en 7 filas de colores.
- [ ] Romper un bloque lo elimina, suma exactamente 10 puntos y muestra la animación.
- [ ] Perder la pelota resta 1 vida y la deja pegada a la paleta.
- [ ] Al perder la tercera vida aparece la pantalla de derrota con la puntuación.
- [ ] Al romper los 77 bloques aparece la pantalla de victoria con 770 puntos.
- [ ] `Espacio` o clic en una pantalla final reinicia con 0 puntos, 3 vidas y 77 bloques.
- [ ] `Esc` o `P` congelan el juego y al pulsar otra vez se reanuda donde estaba.
- [ ] Suena el rebote en paredes, techo y paleta, y la rotura al romper un bloque.
- [ ] El crédito a Petraheim es visible.
- [ ] No se añade ninguna dependencia.

## Decisions

- **Yes:** teclado y ratón. Cubren el juego de escritorio.
- **No:** táctil. Obliga a escalar el canvas.
- **Yes:** un solo nivel con bloques de un golpe. Es lo mínimo para una partida completa.
- **Yes:** 3 vidas y puntuación sin guardar.
- **No:** récord en `localStorage`. Queda para otra spec.
- **Yes:** tres archivos en la raíz. Las rutas de `spritesheet.js` se resuelven desde el HTML.
- **No:** módulos ES. `spritesheet.js` es un script clásico y los módulos no cargan desde `file://`.
- **Yes:** canvas fijo de 800x600.
- **Yes:** ángulo según impacto. Da control al jugador.
- **No:** aceleración ni rebote espejo.
- **Yes:** pantallas finales sin portada.
- **Yes:** los valores numéricos del modelo de datos son puntos de partida propuestos al redactar, ajustables al revisar esta spec.

## Risks

| Riesgo | Mitigación |
| --- | --- |
| La pelota atraviesa bloques o la paleta tras un frame lento | Delta limitado a 1/30 s: avance máximo de 14 px, menor que la pelota. |
| La pelota queda atrapada en la paleta | Rebotar solo si `vy > 0` y recolocarla encima de la paleta. |
| El navegador bloquea el audio | Los sonidos solo suenan tras lanzar la pelota; ignorar el rechazo de `play()`. |
| Sonidos seguidos se cortan | Reproducir un clon del audio en cada golpe. |

## What is **not** in this spec

- Varios niveles ni bloques duros.
- Power-ups.
- Récords.
- Versión móvil.
- Pantalla de inicio.

Cada uno, si llega, va en su propia spec.
