# Resultados verificables

Base `main` (`502a6ff`), antes de editar:

| Comando | Resultado |
|---|---|
| `npm ci` | correcto; npm informó 1 vulnerabilidad crítica en dependencias, sin aplicar actualizaciones fuera de alcance |
| `npm run format:check` | correcto |
| `npm test` | 35 archivos, 149 pruebas correctas |
| `npm run build` | correcto; aviso de chunk mayor a 500 kB |

Rama `feat/graphics-education-experience`, tras implementar:

| Comando | Resultado |
|---|---|
| `npm run format:check` | correcto |
| `npm test` | 37 archivos, 161 pruebas correctas |
| `npm run build` | correcto; mismo tipo de aviso de chunks grandes |

`src/graphics/graphics.test.ts` verifica unicidad y trazabilidad de las fichas, existencia de clips TARS en el GLB, composición de la matriz y tendencia de la proyección con distancia/FOV. En navegador se abrió `?graphics=1`: se vieron las diez fichas, el GLB real de la cabina (9 268 posiciones de vértice y 5 185 triángulos calculados por el visor) y los cinco nombres de clips de TARS. El recorrido automatizado del navegador abrió Tierra, Luna y Marte, el atlas desde el menú, una ficha, los modos de aristas y vértices y el cierre; no registró errores de página. La consola del navegador interactivo mostró avisos de obsolescencia de `THREE.Clock` y `PCFSoftShadowMap` procedentes del runtime de Three/R3F, sin errores.

La prueba de navegador de cinemáticas abrió la galería y los accesos directos de Luna, Marte, Tierra y despegue: las escenas mostraron un Canvas, sin controles visibles ni errores de página. Luna y Marte se reprodujeron hasta terminar y abrieron automáticamente sus mundos jugables. Tierra se omitió con Escape y abrió Artemisa jugable. La secuencia completa despegue → llegada lunar se reprodujo sin omisiones y abrió la Luna jugable. En los cuatro destinos, la URL se actualizó, no apareció de nuevo la selección de personaje y el menú del mundo funcionó; los errores de página fueron cero. Otra comprobación visual mostró al personaje junto a la cápsula L01 tras omitir la llegada lunar. El botón **Volver al mundo** de la galería regresó a Marte sin reiniciar la selección de personaje.

En otra prueba se preparó una misión validada en almacenamiento local, se inició el lanzamiento jugable, se omitió con Escape, se comprobó la llegada lunar y se continuó a operaciones. También se abrió la campaña independiente con un diseño válido: Escape durante el lanzamiento llevó a la llegada lunar y, tras otro Escape, al panel de operaciones. El lanzamiento y la llegada ocultaron el selector de idioma y los controles de ROBER.

`src/spacecraft/cinemaSequence.test.ts` comprueba la transición despegue → llegada lunar, el destino jugable de las cinco opciones y que los accesos de llegada en los tres mundos son transitables.

Las capturas de `capturas/` son imágenes reales del navegador local. Los recorridos manuales exhaustivos de todas las estaciones de Tierra, Luna y Marte, y el perfilado de memoria GPU, siguen pendientes; las pruebas automáticas preexistentes cubren parte de la lógica de esos mundos, pero no sustituyen una exploración completa.
