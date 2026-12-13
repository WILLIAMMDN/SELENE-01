# Arquitectura gráfica auditada y ampliada

```mermaid
flowchart LR
  main[main.tsx] --> world[WorldExperience]
  main --> demo[DemoMission]
  main --> standalone[Atlas académico directo]
  main --> gallery[Galería de cinemáticas]
  world --> scene[ExplorerScene / Canvas R3F]
  world --> notebook[WorldNotebook]
  notebook --> atlas[GraphicsAtlas diferido]
  atlas --> glb[GraphicsViewer / un Canvas al solicitarlo]
  atlas --> paper[PaperExperiments / SVG y CSS]
  scene --> terrain[Terreno y mundos]
  scene --> ship[ODYSSEY y lanzamiento]
  scene --> robot[TARS y personajes]
  gallery --> launch[GameWorld / despegue]
  gallery --> film[WorldFilm / destinos]
  film --> scene
```

`WorldExperience` administra mundo, panel, modo de vista, entrada y cambios de ubicación. `ExplorerScene` monta el Canvas principal de Tierra, Luna o Marte. `WorldNotebook` conserva el patrón modal de papel, foco y teclado. La ampliación incorpora `graphics` como panel opcional, sin escribir en almacenes de campaña. La ruta `?graphics=1` evita cargar el mundo y la puerta de selección de personaje durante la sustentación. `?graphics=1&technique=mesh` abre directamente una ficha.

Solo la ficha seleccionada monta un experimento. `GraphicsAtlas`, `GraphicsViewer` y `PaperExperiments` se importan en diferido. El Canvas del mundo cambia a `frameloop="demand"` mientras está abierto el atlas; el visor didáctico usa `demand` salvo durante la reproducción de TARS. El visor clona la escena GLB y sus materiales, reutiliza geometrías del caché, y libera únicamente materiales y auxiliares que creó.

**Pipeline conceptual:** Blender/GLB del repositorio → GLTFLoader de Three.js → escena y transformaciones de Three.js → reconciliación de React Three Fiber → shaders/WebGL → píxeles. El shader de terreno del proyecto altera las etapas de vértices y fragmentos de `MeshToonMaterial` mediante `onBeforeCompile`. No hay un motor de render propio implementado desde cero.

**Identidad visual:** `src/world/notebook.css`, `src/world/world.css` y `src/graphics/graphics.css` comparten papel crema, tinta azul grisácea, acentos coral y verde azulado, tipografía Patrick Hand y controles de la bitácora. `src/i18n/language.ts` observa el DOM; el atlas usa suscripción explícita al idioma y contenido bilingüe.

**CI:** `.github/workflows/ci.yml` ejecuta las comprobaciones del repositorio. Dependencias principales: React 19, Three.js 0.187, React Three Fiber 9, Drei 10, Zustand 5, Vite 8, TypeScript 5 y Vitest 5, fijadas por `package-lock.json`.

**Cinemáticas:** la galería `LaunchPreview` monta un solo Canvas durante la reproducción. El lanzamiento reutiliza `GameWorld` y enlaza de forma opcional con `WorldFilm` para la Luna. `WorldFilm` monta `ExplorerScene` sin personaje jugable; la Luna usa `LunarLanding`, mientras Tierra y Marte usan `FlyoverDirector`. Al concluir o saltar una escena, el reproductor retira los parámetros de cine de la URL y monta `WorldExperience` en el mundo de destino, sin recargar la página: la elección de personaje y los almacenes de campaña se conservan. El flujo jugable validado guarda la sesión de operaciones antes de cambiar al mundo lunar con la llegada activada. El HUD se oculta por estado y se restaura al finalizar.
