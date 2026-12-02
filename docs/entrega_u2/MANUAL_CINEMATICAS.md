# Cinemáticas a pantalla completa

## Acceso

Abre **Menú → Cinemáticas: despegue y destinos**. La galería también está disponible en `?preview=launch`, sin pasar por la selección de personaje ni modificar la partida. Elige una de estas escenas:

| Opción | Contenido real | Duración aproximada |
|---|---|---:|
| Despegue y llegada lunar | Lanzamiento existente, seguido de la llegada lunar existente | 59 s |
| Despegue | Cámara y movimiento de la plataforma LC-01 | 45 s |
| Llegada a la Luna | Cámaras, módulo L01 y efectos originales del aterrizaje | 14 s |
| Sobrevuelo de Marte | Recorrido de cámara nuevo por el escenario Ares | 12 s |
| Sobrevuelo de la Tierra | Recorrido de cámara nuevo por el campus Artemisa | 12 s |

Durante la reproducción solo se ve el plano 3D. No aparecen menús, subtítulos, progreso, botones, selector de idioma ni controles de ROBER. **Escape** termina la escena y vuelve a la galería. Al completar una reproducción, vuelve automáticamente. Las rutas directas `?preview=launch&shot=moon&autoplay=1`, `shot=mars`, `shot=earth`, `shot=launch` y `shot=launch-moon` inician la escena elegida.

## Relación con la campaña

Cuando un lanzamiento verificado termina en el mundo jugable, se guardan las operaciones y se abre la llegada lunar de 14 segundos; después se ofrece **Explorar el escenario** o **Continuar operaciones**. La campaña independiente enlaza también su lanzamiento con esa llegada y retorna a operaciones. La Luna muestra el módulo L01 como reconstrucción artística de entrenamiento: ODYSSEY sigue siendo un orbitador ficticio no tripulado. Marte dispone de sobrevuelo del escenario real, no de un aterrizaje animado.

La galería reproduce las escenas en aislamiento y no escribe objetivos, inventario, configuración ni resultados. `WorldFilm` reutiliza `ExplorerScene` con el personaje oculto. `FlyoverDirector` mueve la cámara sobre el terreno real mediante interpolación suave; `LunarLanding` reutiliza el plan y los GLB originales. Las escenas se cargan de forma diferida. El Canvas permanece negro mientras cargan los recursos para evitar un encuadre incompleto.
