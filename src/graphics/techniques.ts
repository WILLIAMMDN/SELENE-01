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

export type TechniqueSnippet = {
  file: string
  lines: string
  language: 'ts' | 'tsx' | 'glsl'
  code: string
}

export type GameMathSnippet = {
  id: string
  title: Bilingual
  file: string
  lines: string
  summary: Bilingual
  code: string
}

export type Technique = {
  id: TechniqueId
  category: Bilingual
  title: Bilingual
  explore: Bilingual
  application: Bilingual
  deep: Bilingual
  formula?: string
  snippet: TechniqueSnippet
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
    snippet: {
      file: 'src/spacecraft/OdysseyShip.tsx',
      lines: 'L50-L68',
      language: 'ts',
      code: `copy.updateMatrixWorld(true)
const edgeParts: T.BufferGeometry[] = []
copy.traverse((child) => {
  if (child instanceof T.Mesh && !(child instanceof T.SkinnedMesh)) {
    const edges = new T.EdgesGeometry(child.geometry, 38)
    edges.applyMatrix4(child.matrixWorld)
    edgeParts.push(edges)
  }
})
const merged = mergeGeometries(edgeParts)`,
    },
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
    snippet: {
      file: 'src/graphics/math.ts',
      lines: 'L8-L17',
      language: 'ts',
      code: `export function transformMatrix(transform: Transform) {
  return new THREE.Matrix4().compose(
    new THREE.Vector3(transform.x, transform.y, transform.z),
    new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(0, 1, 0),
      THREE.MathUtils.degToRad(transform.rotation),
    ),
    new THREE.Vector3(transform.scale, transform.scale, transform.scale),
  )
}`,
    },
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
    snippet: {
      file: 'src/graphics/math.ts',
      lines: 'L19-L21',
      language: 'ts',
      code: `export function projectedHeight(height: number, distance: number, fovDegrees: number) {
  return height / (2 * distance * Math.tan(THREE.MathUtils.degToRad(fovDegrees) / 2))
}`,
    },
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
    snippet: {
      file: 'src/world/ExplorerScene.tsx',
      lines: 'L93-L106',
      language: 'tsx',
      code: `<ambientLight intensity={moon ? 0.16 : 1.25} color="#e1ebdf" />
<directionalLight
  position={moon ? [-116, 51, 88] : [-80, 150, 65]}
  intensity={moon ? 3.35 : 2.1}
  color={moon ? '#f1f4ff' : '#fff0d2'}
  castShadow={props.quality === 'standard'}
  shadow-mapSize={moon ? [3072, 3072] : [2048, 2048]}
  shadow-normalBias={moon ? 0.065 : 0.025}
/>`,
    },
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
    snippet: {
      file: 'src/world/IllustratedTerrain.tsx',
      lines: 'L105-L113',
      language: 'glsl',
      code: `vec2 p=terrainPosition.xz;
float mask=patches(p*.16)+terrainSlope*.9;
float shore=length((p-vec2(-97.,10.))/vec2(18.,40.));
float bare=max(smoothstep(.62-fwidth(mask),.62+fwidth(mask),mask),1.-smoothstep(1.04,1.18,shore));
vec3 grassTone=grass*mix(.91,1.,step(.42,n(p*.055)));
diffuseColor.rgb=mix(grassTone,soil,bare);
float edge=(1.-smoothstep(.006,.006+fwidth(mask),abs(mask-.62)))*.58;
diffuseColor.rgb=mix(diffuseColor.rgb,ink,edge);
diffuseColor.rgb=drawRoad(p,diffuseColor.rgb,vec3(.21,.35,.34),vec3(.48,.47,.32));`,
    },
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
    snippet: {
      file: 'src/robot/TarsCompanion.tsx',
      lines: 'L113-L140',
      language: 'ts',
      code: `const mixer = new T.AnimationMixer(model)
for (const motionName of ['idle', 'walk', 'run', 'jump', 'action'] as const) {
  const clipName = tarsClipName(animations.map((clip) => clip.name), motionName)
  const original = animations.find((clip) => clip.name === clipName)
  if (!original) continue
  const clip = original.clone()
  const action = mixer.clipAction(clip)
  if (motionName === 'jump' || motionName === 'action') {
    action.setLoop(T.LoopOnce, 1)
    action.clampWhenFinished = true
  }
  actions[motionName] = action
}`,
    },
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
    snippet: {
      file: 'src/spacecraft/launchTimeline.ts',
      lines: 'L45-L51',
      language: 'ts',
      code: `const time = Math.max(0, Math.min(LAUNCH_DURATION, Number.isFinite(seconds) ? seconds : 0))
const ascentSeconds = Math.max(0, time - LIFTOFF_AT)
const acceleration = launcher === 'atlas' ? 1.12 : 1
const altitudeMeters = 9 * Math.pow(ascentSeconds, 1.65) * acceleration
const spaceBlend = Math.max(0, Math.min(1, (time - 29) / 13))
const exhaust =
  time < 12 || time > 38 ? 0 : Math.min(1, (time - 12) / 1.8) * (time > 35 ? 0.5 : 1)`,
    },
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
    snippet: {
      file: 'src/world/worldConfig.tsx',
      lines: 'L89-L95',
      language: 'ts',
      code: `export function marsHeight(x: number, z: number) {
  const terrace = 9 / (1 + Math.exp((z + 18) / 10))
  const ridge = 8 * Math.exp(-((x + 55) ** 2 / 1300 + (z - 43) ** 2 / 800))
  const crater = -6 * Math.exp(-((x - 82) ** 2 + (z - 31) ** 2) / 400)
  const waves = (Math.sin(x * 0.045) * Math.cos(z * 0.036) + Math.sin(x * 0.015 + z * 0.03)) * 0.8
  return terrace + ridge + crater + waves
}`,
    },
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
    snippet: {
      file: 'src/world/navigation/collision.ts',
      lines: 'L34-L59',
      language: 'ts',
      code: `const dx = x - box.x, dz = z - box.z
if (Math.abs(c * dx - s * dz) < box.hx + radius && Math.abs(s * dx + c * dz) < box.hz + radius)
  return false
const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.08))
const sx = dx / steps, sz = dz / steps
for (let i = 0; i < steps; i++) {
  if (clear(p.x + sx, p.z)) p.x += sx
  if (clear(p.x, p.z + sz)) p.z += sz
}`,
    },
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
    snippet: {
      file: 'src/world/performance/frameBudget.ts',
      lines: 'L20-L33',
      language: 'ts',
      code: `if (this.seconds < 3) return null
const fps = this.frames / this.seconds
this.seconds = 0
this.frames = 0
if (fps < 40) {
  this.fastWindows = 0
  return dpr > 1 ? Math.max(1, Math.round((dpr - 0.15) * 100) / 100) : null
}
this.fastWindows = fps > 58 ? this.fastWindows + 1 : 0
if (this.fastWindows >= 3 && dpr < maximum) {
  this.fastWindows = 0
  return Math.min(maximum, Math.round((dpr + 0.1) * 100) / 100)
}`,
    },
    reference: {
      label: 'React Three Fiber · Scaling performance',
      url: 'https://r3f.docs.pmnd.rs/advanced/scaling-performance',
    },
    demo: 'performance',
  },
]

export const GAME_MATH_SNIPPETS: GameMathSnippet[] = [
  {
    id: 'character-actions',
    title: {
      es: 'Acciones y salto parabólico del explorador',
      en: 'Explorer actions and parabolic jump',
    },
    file: 'src/world/characterMotion.ts',
    lines: 'L308-L329',
    summary: {
      es: 'Rota el vector WASD al ángulo de cámara (yaw), avanza con sub-pasos y resuelve caída con g = 9.81 m/s².',
      en: 'Rotates WASD input by camera yaw, moves with collision sub-steps, and integrates jump gravity (g = 9.81 m/s²).',
    },
    code: `const wx = dx * Math.cos(yaw) + dz * Math.sin(yaw),
  wz = -dx * Math.sin(yaw) + dz * Math.cos(yaw)
moveWithCollisions(p, wx * velocity * delta, wz * velocity * delta, canWalk)
if (state.phase === 'air') {
  state.airY += state.verticalSpeed * delta - 0.5 * EXPLORER_MOVEMENT.gravity * delta * delta
  state.verticalSpeed -= EXPLORER_MOVEMENT.gravity * delta
}`,
  },
  {
    id: 'lunar-physics',
    title: {
      es: 'Gravedad lunar (1.62 m/s²) y soporte vital EVA',
      en: 'Lunar gravity (1.62 m/s²) and EVA life support',
    },
    file: 'src/world/lunar/lunarPhysics.ts',
    lines: 'L27-L38',
    summary: {
      es: 'Modelo exponencial de demanda térmica/CO₂ y recarga/consumo de oxígeno y batería según sellado.',
      en: 'Exponential cooling/CO₂ demand filter with oxygen and battery drain/recharge.',
    },
    code: `suit.workload += (effort - suit.workload) * (1 - Math.exp(-dt * 1.2))
if (sealed) {
  suit.oxygen = Math.min(1, suit.oxygen + dt / 13)
  suit.battery = Math.min(1, suit.battery + dt / 18)
} else {
  suit.oxygen = Math.max(0, suit.oxygen - (dt * (1 + suit.workload * 0.65)) / LUNAR_EVA_TIME)
}`,
  },
  {
    id: 'astar-route',
    title: {
      es: 'Búsqueda de rutas A* en la grilla del campus',
      en: 'A* pathfinding across the campus grid',
    },
    file: 'src/world/navigation/missionRoute.ts',
    lines: 'L94-L98',
    summary: {
      es: 'Planifica rutas evitables con min-heap y heurística euclidiana ponderada (1.6 × distancia).',
      en: 'Plans obstacle-free paths with a min-heap and weighted Euclidean heuristic (1.6 × distance).',
    },
    code: `const heuristic = (p: RoutePoint) => Math.hypot(p.x - to.x, p.z - to.z)
open.push(start, 1.6 * heuristic(point(start)))
let searched = 0
while (open.size && searched++ < 20000) {
  const id = open.pop()`,
  },
  {
    id: 'camera-orbit',
    title: {
      es: 'Cámara cinemática orbital (11 planos)',
      en: 'Orbital cinematic camera tracking (11 shots)',
    },
    file: 'src/spacecraft/launchCameraShots.ts',
    lines: 'L183-L197',
    summary: {
      es: 'Calcula posición orbital en coordenadas polares (cos/sin del azimut) siguiendo el ascenso del lanzador.',
      en: 'Computes polar camera coordinates (cos/sin azimuth) tracking vehicle altitude.',
    },
    code: `const azimuth = shot.azimuth + (progress - 0.5) * (shot.id === 'odyssey' ? 0.32 : 0.16)
const dist = shot.distance * (1 + (shot.id === 'liftoff' ? progress * 0.12 : -progress * 0.045))
const y = origin[1] + frame.altitudeMeters + relativeFocus
position: [origin[0] + Math.cos(azimuth) * dist, y + shot.altitudeOffset, origin[2] + Math.sin(azimuth) * dist]`,
  },
  {
    id: 'engineering-model',
    title: {
      es: 'Validación numérica de ingeniería (ODYSSEY)',
      en: 'Engineering numeric constraints model',
    },
    file: 'src/game/missionDesign.ts',
    lines: 'L136-L147',
    summary: {
      es: 'Pondera retorno científico según cobertura orbital y valida masa, watts, datos Gb y presupuesto (105 M).',
      en: 'Weights scientific return by orbit reach and validates mass, watts, data Gb, and budget (105 M).',
    },
    code: `science: Math.round(
  selected.reduce((s, x) => s + x.science, 0) *
    orbit.reach *
    (duration.days === 30 ? 0.65 : duration.days === 180 ? 1.25 : 1),
),
const capacity = { mass: launch.maxMass, power: 310 + (config.solarUpgrade ? 170 : 0), data: orbit.rate + (config.commUpgrade ? 14 : 0), budget: 105 }`,
  },
]

export function techniqueById(id: string | null) {
  return TECHNIQUES.find((technique) => technique.id === id)
}
