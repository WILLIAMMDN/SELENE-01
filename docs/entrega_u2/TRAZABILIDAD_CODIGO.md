# Trazabilidad de la ampliación

| Requisito | Módulo nuevo | Código o activo original |
|---|---|---|
| Menú y bitácora | `src/ui/world/WorldNotebook.tsx`, `src/ui/world/worldUiTypes.ts` | Sistema `Panel` y modal existente |
| Descubrimiento contextual opcional | `WorldNotebook.tsx` (estaciones seleccionadas) | `worldConfig.tsx`, `worldData.ts`, puntos de interacción originales |
| Ruta académica independiente | `src/main.tsx`, `src/graphics/GraphicsAtlas.tsx` | `src/ui/demo/DemoMission.tsx` mediante enlace independiente |
| Contenido bilingüe y referencias | `src/graphics/techniques.ts`, `src/i18n/en.json` | `src/i18n/language.ts` |
| GLB, vértices, triángulos, transformaciones y cámara | `GraphicsViewer.tsx`, `math.ts` | GLB de cabina, `OdysseyShip.tsx`, `ExplorerScene.tsx` |
| Luz y sombras | `GraphicsViewer.tsx` | `ExplorerScene.tsx` |
| Clips y esqueleto de TARS | `GraphicsViewer.tsx` | GLB y `TarsCompanion.tsx` |
| Materiales, terreno, colisión, cinemática y carga | `PaperExperiments.tsx` | `IllustratedTerrain.tsx`, `worldData.ts`, `collision.ts`, `launchTimeline.ts`, `AdaptiveResolution.tsx` |
| Carga y render diferidos | `GraphicsAtlas.tsx`, `ExplorerScene.tsx` | `WorldExperience.tsx` |
| Pruebas matemáticas y de contenido | `src/graphics/graphics.test.ts` | Vitest existente |
| Galería y reproducción sin HUD | `src/spacecraft/LaunchPreview.tsx`, `WorldFilm.tsx`, `cinemaSequence.ts` | `GameWorld.tsx`, `LunarLanding.tsx` |
| Sobrevuelos del escenario real | `src/world/FlyoverDirector.tsx`, `ExplorerScene.tsx` | `Environment.tsx`, `MarsEnvironment.tsx`, `worldConfig.tsx` |
| Llegada lunar tras misión validada | `src/world/WorldExperience.tsx`, `src/App.tsx` | `missionArrival.ts`, `operationStore.ts`, `LunarLanding.tsx` |

La navegación del atlas no llama a `missionStore`, `blueprintStore`, inventario ni operaciones. Su estado se limita al componente de interfaz. El enlace a la demostración rápida abre `?demo=1` y conserva la separación ya existente respecto de la campaña.
