# Inventario verificado de técnicas gráficas

Fecha de auditoría: 2026-12-02. Base: `502a6ff` de `main`. La ampliación se desarrolla en `feat/graphics-education-experience`.

| Técnica | Evidencia del proyecto | Atlas |
|---|---|---|
| Geometría GLB, vértices y triángulos | `public/models/odyssey/cabina_mando.glb`, cargado en `src/spacecraft/OdysseyShip.tsx` | Anatomía del modelo, recuento calculado del GLB |
| Posición, rotación, escala y cuaterniones | `src/spacecraft/OdysseyShip.tsx`, `src/spacecraft/assembly.ts` | Transformaciones con matriz `T·R·S` |
| Cámara perspectiva y FOV | `src/world/ExplorerScene.tsx`, `src/spacecraft/LaunchCinematicDirector.tsx` | Cámara editable; ortográfica solo comparativa |
| Luces y sombras | `src/world/ExplorerScene.tsx` | Luz aislada; calidad ligera evita shadow map |
| Materiales y shader de terreno | `src/world/IllustratedTerrain.tsx`, `src/world/ArtKit.tsx` | Comparación didáctica 2D |
| Animación esquelética | `public/models/companions/tars_selene01.glb`, `src/robot/TarsCompanion.tsx` | Cinco clips del GLB, mixer y esqueleto |
| Cinemática e interpolación | `src/spacecraft/launchTimeline.ts`, `launchCameraShots.ts`, `LaunchCinematicDirector.tsx` | Control de los 45 segundos del storyboard |
| Terreno procedural | `src/world/IllustratedTerrain.tsx`, `worldData.ts`, `worldConfig.tsx` | Perfil obtenido de `groundHeight` |
| Colisiones | `src/world/navigation/collision.ts` | La misma cuadrícula y cajas rotadas en XZ |
| Resolución adaptativa e instanciación | `src/world/performance/AdaptiveResolution.tsx`, `src/world/CampusAtmosphere.tsx` | Comparación didáctica de píxeles |

Three.js calcula matrices, cámara, luces, sombras y reproducción de animación; React Three Fiber integra su ciclo de render. El proyecto aporta composición de escenas, reglas de navegación, funciones de terreno, shader ilustrado y cronología. Los controles de laboratorio y las comparaciones ortográfica, de materiales y de carga son experimentos añadidos. No se halló un sistema LOD general que justifique enseñarlo como técnica aplicada.

**Activos inspeccionados:** ODYSSEY, TARS, explorador, observatorio, plataforma, cápsula L01, árboles, rover y módulos lunares están en `public/models/`. `tars_selene01.glb` contiene una piel y cinco animaciones; `cabina_mando.glb` no contiene clips. No se atribuyen esos modelos a NASA.

Fuentes: [glTF 2.0 de Khronos](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html), [matrices de Three.js](https://threejs.org/manual/pages/matrix-transformations.html), [R3F rendimiento](https://r3f.docs.pmnd.rs/advanced/scaling-performance).
