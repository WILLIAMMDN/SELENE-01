export type Bilingual = { es: string; en: string }
export type TechniqueId =
  | 'mesh'
  | 'transform'
  | 'camera'
  | 'light'
  | 'materials'
  | 'animation'
  | 'cinematic'
  | 'terrain'
  | 'collision'
  | 'performance'

export type Technique = {
  id: TechniqueId
  category: Bilingual
  title: Bilingual
  explore: Bilingual
  application: Bilingual
  deep: Bilingual
  formula?: string
  source: string[]
  reference: { label: string; url: string }
  demo:
    | 'model'
    | 'transform'
    | 'camera'
    | 'light'
    | 'animation'
    | 'material'
    | 'cinematic'
    | 'terrain'
    | 'collision'
    | 'performance'
}

export const TECHNIQUES: Technique[] = [
  {
    id: 'mesh',
    category: { es: 'Objetos', en: 'Objects' },
    title: { es: '¿De qué está hecha ODYSSEY?', en: 'What is ODYSSEY made of?' },
    explore: {
      es: 'Una superficie 3D se forma con puntos unidos en triángulos. Gira una pieza real de la nave y mira su malla.',
      en: 'A 3D surface is made of points joined into triangles. Turn a real spacecraft part and inspect its mesh.',
    },
    application: {
      es: 'La cabina de ODYSSEY se carga desde su archivo GLB original.',
      en: 'The ODYSSEY cockpit is loaded from its original GLB file.',
    },
    deep: {
      es: 'El GLB almacena atributos de vértice e índices. El visor cuenta posiciones y triángulos de la geometría cargada; vértices compartidos pueden repetirse entre primitivas.',
      en: 'The GLB stores vertex attributes and indices. The viewer counts positions and triangles in the loaded geometry; shared vertices may repeat across primitives.',
    },
    source: ['public/models/odyssey/cabina_mando.glb', 'src/spacecraft/OdysseyShip.tsx'],
    reference: {
      label: 'Khronos · glTF 2.0',
      url: 'https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html',
    },
    demo: 'model',
  },
  {
    id: 'transform',
    category: { es: 'Espacio y movimiento', en: 'Space and motion' },
    title: { es: 'Mover, girar y escalar', en: 'Move, turn, and scale' },
    explore: {
      es: 'La misma pieza cambia de lugar y orientación sin volver a modelarla. Prueba los controles y observa sus ejes.',
      en: 'The same part changes position and orientation without being remodeled. Try the controls and watch its axes.',
    },
    application: {
      es: 'El ensamblaje de ODYSSEY coloca módulos con posición, escala y cuaterniones.',
      en: 'ODYSSEY assembly places modules with position, scale, and quaternions.',
    },
    deep: {
      es: 'La matriz local se compone como T · R · S. Cambiar el orden cambia el resultado. Three.js construye la matriz desde posición, cuaternión y escala; aquí se muestra esa misma matriz.',
      en: 'The local matrix is composed as T · R · S. Changing the order changes the result. Three.js builds it from position, quaternion, and scale; this viewer displays that same matrix.',
    },
    formula: 'p′ = T · R · S · p',
    source: ['src/spacecraft/OdysseyShip.tsx', 'src/spacecraft/assembly.ts'],
    reference: {
      label: 'Three.js · Matrix transformations',
      url: 'https://threejs.org/manual/pages/matrix-transformations.html',
    },
    demo: 'transform',
  },
  {
    id: 'camera',
    category: { es: 'Espacio y movimiento', en: 'Space and motion' },
    title: {
      es: '¿Por qué lo lejano parece pequeño?',
      en: 'Why does distance make things look small?',
    },
    explore: {
      es: 'Aleja la cámara o abre su campo de visión. La pieza ocupa menos espacio en pantalla.',
      en: 'Move the camera back or widen its field of view. The part takes up less space on screen.',
    },
    application: {
      es: 'El explorador usa una cámara perspectiva; la cinemática también ajusta su campo de visión.',
      en: 'The explorer uses a perspective camera; the cinematic also adjusts its field of view.',
    },
    deep: {
      es: 'Para un objeto perpendicular a la vista, su altura proyectada es proporcional a h / (2d tan(FOV/2)). La cámara ortográfica es una comparación didáctica, no la vista principal del juego.',
      en: 'For an object perpendicular to the view, projected height is proportional to h / (2d tan(FOV/2)). The orthographic camera is a teaching comparison, not the game’s main view.',
    },
    formula: 'hₚ / H = h / (2d · tan(FOV/2))',
    source: ['src/world/ExplorerScene.tsx', 'src/spacecraft/LaunchCinematicDirector.tsx'],
    reference: {
      label: 'Three.js · PerspectiveCamera',
      url: 'https://threejs.org/docs/pages/PerspectiveCamera.html',
    },
    demo: 'camera',
  },
  {
    id: 'light',
    category: { es: 'Luz y materia', en: 'Light and matter' },
    title: { es: 'Luz, normales y sombras', en: 'Light, normals, and shadows' },
    explore: {
      es: 'Mueve la luz: la forma no cambia, pero sus caras se ven distintas.',
      en: 'Move the light: the shape stays the same, but its faces look different.',
    },
    application: {
      es: 'La Luna y Marte combinan luz ambiental y direccional; las sombras dependen de la calidad elegida.',
      en: 'The Moon and Mars combine ambient and directional light; shadows depend on the selected quality.',
    },
    deep: {
      es: 'La normal indica hacia dónde mira una superficie. El término difuso depende de max(0, n · l). Three.js calcula la iluminación y el mapa de sombras; este laboratorio usa luces aisladas.',
      en: 'A normal points away from a surface. Diffuse lighting depends on max(0, n · l). Three.js computes lighting and shadow maps; this lab uses isolated lights.',
    },
    formula: 'I ≈ Iₐ + I𝒹 · max(0, n · l)',
    source: ['src/world/ExplorerScene.tsx'],
    reference: { label: 'Three.js · Lights', url: 'https://threejs.org/manual/pages/lights.html' },
    demo: 'light',
  },
  {
    id: 'materials',
    category: { es: 'Luz y materia', en: 'Light and matter' },
    title: { es: 'El terreno ilustrado', en: 'The illustrated terrain' },
    explore: {
      es: 'Cambia entre color plano y el tratamiento ilustrado. El dibujo depende del material, no de levantar nuevos triángulos.',
      en: 'Switch between flat color and illustrated treatment. The drawing depends on the material, not on adding triangles.',
    },
    application: {
      es: 'El suelo del campus modifica un MeshToonMaterial con onBeforeCompile para mezclar césped, suelo y caminos.',
      en: 'Campus ground modifies a MeshToonMaterial with onBeforeCompile to blend grass, soil, and paths.',
    },
    deep: {
      es: 'El shader de vértices entrega posición y pendiente; el de fragmentos mezcla colores y dibuja bordes según la posición. La ilustración aquí es una comparación 2D del principio, no el shader real.',
      en: 'The vertex shader passes position and slope; the fragment shader blends colors and draws edges by position. This is a 2D comparison of the principle, not the actual shader.',
    },
    source: ['src/world/IllustratedTerrain.tsx', 'src/world/ArtKit.tsx'],
    reference: {
      label: 'Three.js · Material',
      url: 'https://threejs.org/docs/pages/Material.html',
    },
    demo: 'material',
  },
  {
    id: 'animation',
    category: { es: 'Tiempo', en: 'Time' },
    title: { es: '¿Cómo se mueve TARS?', en: 'How does TARS move?' },
    explore: {
      es: 'Reproduce clips reales de TARS. Sus piezas siguen una jerarquía de articulaciones.',
      en: 'Play real TARS clips. Its parts follow a joint hierarchy.',
    },
    application: {
      es: 'TARS carga clips del GLB y los reproduce con AnimationMixer sobre una copia del modelo.',
      en: 'TARS loads clips from the GLB and plays them with AnimationMixer on a model copy.',
    },
    deep: {
      es: 'Un clip guarda fotogramas clave para traslación, rotación o escala. El mezclador interpola entre ellos. Los huesos propagan las transformaciones a sus descendientes.',
      en: 'A clip stores keyframes for translation, rotation, or scale. The mixer interpolates between them. Bones propagate transforms to descendants.',
    },
    source: ['public/models/companions/tars_selene01.glb', 'src/robot/TarsCompanion.tsx'],
    reference: {
      label: 'Khronos · Animation',
      url: 'https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#animations',
    },
    demo: 'animation',
  },
  {
    id: 'cinematic',
    category: { es: 'Tiempo', en: 'Time' },
    title: { es: 'Un lanzamiento, muchos efectos', en: 'One launch, many effects' },
    explore: {
      es: 'Desliza el tiempo y observa cómo cambian el encuadre, el escape y el cielo.',
      en: 'Scrub time and watch the framing, exhaust, and sky change.',
    },
    application: {
      es: 'Una cronología de 45 segundos coordina hitos, cámara y señales visuales de la cinemática.',
      en: 'A 45 second timeline coordinates milestones, camera, and visual cues in the cinematic.',
    },
    deep: {
      es: 'getLaunchFrame limita el tiempo y calcula escape y transición ambiental. LaunchCinematicDirector interpola cámara y FOV. La altura es una pista visual hipotética, no una trayectoria física.',
      en: 'getLaunchFrame clamps time and computes exhaust and environmental transition. LaunchCinematicDirector interpolates camera and FOV. Altitude is a hypothetical visual cue, not a physical trajectory.',
    },
    source: [
      'src/spacecraft/launchTimeline.ts',
      'src/spacecraft/launchCameraShots.ts',
      'src/spacecraft/LaunchCinematicDirector.tsx',
    ],
    reference: {
      label: 'Three.js · MathUtils',
      url: 'https://threejs.org/docs/pages/MathUtils.html',
    },
    demo: 'cinematic',
  },
  {
    id: 'terrain',
    category: { es: 'Mundos', en: 'Worlds' },
    title: { es: 'Construir un paisaje', en: 'Build a landscape' },
    explore: {
      es: 'Cambia la altura del terreno y observa la sección del paisaje.',
      en: 'Change the terrain height and watch its profile.',
    },
    application: {
      es: 'El terreno terrestre desplaza los vértices de un plano según groundHeight; Marte combina funciones para terraza, cresta, cráter y ondas.',
      en: 'Earth ground displaces plane vertices using groundHeight; Mars combines functions for terrace, ridge, crater, and waves.',
    },
    deep: {
      es: 'Cada vértice recibe una altura y después se recalculan normales. La demostración 2D visualiza el principio con una amplitud ajustable.',
      en: 'Each vertex receives a height, then normals are recomputed. The 2D demo visualizes the principle with adjustable amplitude.',
    },
    formula: 'v′ = (x, h(x,z), z)',
    source: [
      'src/world/IllustratedTerrain.tsx',
      'src/world/worldData.ts',
      'src/world/worldConfig.tsx',
    ],
    reference: {
      label: 'Three.js · BufferGeometry',
      url: 'https://threejs.org/docs/pages/BufferGeometry.html',
    },
    demo: 'terrain',
  },
  {
    id: 'collision',
    category: { es: 'Mundos', en: 'Worlds' },
    title: { es: '¿Por qué no atraviesas paredes?', en: 'Why can’t you walk through walls?' },
    explore: {
      es: 'Mueve un punto hacia un obstáculo rotado. La zona libre se comprueba en el suelo.',
      en: 'Move a point toward a rotated obstacle. Free space is checked on the ground plane.',
    },
    application: {
      es: 'La navegación usa una cuadrícula espacial y cajas rotadas en el plano XZ; no prueba cada triángulo visible.',
      en: 'Navigation uses a spatial grid and rotated boxes in the XZ plane; it does not test every visible triangle.',
    },
    deep: {
      es: 'La fase amplia busca cajas en la celda actual. La fase estrecha lleva el punto al sistema local de la caja y compara sus distancias con los semiejes ampliados por el radio del jugador.',
      en: 'The broad phase finds boxes in the current cell. The narrow phase transforms the point into the box’s local system and compares it with half extents enlarged by player radius.',
    },
    source: ['src/world/navigation/collision.ts'],
    reference: { label: 'Three.js · Box3', url: 'https://threejs.org/docs/pages/Box3.html' },
    demo: 'collision',
  },
  {
    id: 'performance',
    category: { es: 'Mundos', en: 'Worlds' },
    title: { es: 'Dibujar solo lo necesario', en: 'Draw only what is needed' },
    explore: {
      es: 'Ajusta la carga simulada y observa cómo una resolución más baja reduce el trabajo por fotograma.',
      en: 'Adjust simulated load and see how lower resolution reduces per frame work.',
    },
    application: {
      es: 'El juego adapta la resolución y utiliza instanciación para algunos elementos repetidos.',
      en: 'The game adapts resolution and uses instancing for some repeated elements.',
    },
    deep: {
      es: 'AdaptiveResolution observa tiempos de fotograma y ajusta el factor de píxeles dentro de límites. La gráfica es un modelo didáctico; no mide FPS reales ni sustituye un perfilador.',
      en: 'AdaptiveResolution observes frame times and adjusts pixel ratio within limits. This chart is a teaching model; it does not measure actual FPS or replace a profiler.',
    },
    source: ['src/world/performance/AdaptiveResolution.tsx', 'src/world/CampusAtmosphere.tsx'],
    reference: {
      label: 'React Three Fiber · Scaling performance',
      url: 'https://r3f.docs.pmnd.rs/advanced/scaling-performance',
    },
    demo: 'performance',
  },
]

export function techniqueById(id: string | null) {
  return TECHNIQUES.find((technique) => technique.id === id)
}
