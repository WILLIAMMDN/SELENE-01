import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { Component, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { INITIAL_TRANSFORM, transformMatrix, type Transform } from './math'
import type { Technique } from './techniques'
import type { Language } from '../i18n/language'

type ViewerMode = 'model' | 'transform' | 'camera' | 'light' | 'animation'
type Props = {
  mode: ViewerMode
  language: Language
  technique: Technique
  reduced: boolean
  lightQuality: boolean
}

class ViewerBoundary extends Component<
  { children: ReactNode; language: Language },
  { error: boolean }
> {
  state = { error: false }
  static getDerivedStateFromError() {
    return { error: true }
  }
  render() {
    return this.state.error ? (
      <p role="alert">
        {this.props.language === 'es'
          ? 'No se pudo cargar el modelo 3D.'
          : 'The 3D model could not be loaded.'}
      </p>
    ) : (
      this.props.children
    )
  }
}

function ObjectModel({
  mode,
  representation,
  transform,
  onStats,
  clip,
  playing,
  reduced,
  showSkeleton,
}: {
  mode: ViewerMode
  representation: 'solid' | 'wire' | 'points' | 'normals'
  transform: Transform
  onStats: (stats: {
    vertices: number
    triangles: number
    normals: number
    clips: string[]
  }) => void
  clip: string
  playing: boolean
  reduced: boolean
  showSkeleton: boolean
}) {
  const url = `${import.meta.env.BASE_URL}models/${mode === 'animation' ? 'companions/tars_selene01.glb' : 'odyssey/cabina_mando.glb'}`
  const { scene, animations } = useGLTF(url)
  const { invalidate } = useThree()
  const {
    root,
    display,
    stats,
    vertexParts,
    vertexMaterial,
    normalGeometry,
    normalMaterial,
    skeletonHelper,
  } = useMemo(() => {
    const root = clone(scene)
    let vertices = 0,
      triangles = 0
    const box = new THREE.Box3().setFromObject(root)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    const display = new THREE.Group()
    display.add(root)
    const factor = 2.8 / Math.max(size.x, size.y, size.z, 0.001)
    root.scale.setScalar(factor)
    root.position.set(-center.x * factor, -center.y * factor, -center.z * factor)
    const meshes: THREE.Mesh[] = []
    root.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return
      meshes.push(child)
      const geometry = child.geometry as THREE.BufferGeometry
      vertices += geometry.getAttribute('position')?.count ?? 0
      triangles += geometry.index
        ? geometry.index.count / 3
        : (geometry.getAttribute('position')?.count ?? 0) / 3
      const material = child.material as THREE.Material | THREE.Material[]
      child.material = Array.isArray(material) ? material.map((m) => m.clone()) : material.clone()
      child.castShadow = true
      child.receiveShadow = true
    })
    const vertexMaterial = new THREE.PointsMaterial({
      color: '#ba6061',
      size: 0.055,
      sizeAttenuation: true,
    })
    root.updateMatrixWorld(true)
    const vertexParts = meshes.map((mesh) => ({
      geometry: mesh.geometry,
      matrix: mesh.matrixWorld.clone(),
    }))
    const normalSegments: number[] = []
    for (const mesh of meshes) {
      const positions = mesh.geometry.getAttribute('position')
      const normals = mesh.geometry.getAttribute('normal')
      if (!positions || !normals) continue
      const normalMatrix = new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld)
      const stride = Math.max(1, Math.floor(positions.count / 35))
      for (let i = 0; i < positions.count; i += stride) {
        const start = new THREE.Vector3()
          .fromBufferAttribute(positions, i)
          .applyMatrix4(mesh.matrixWorld)
        const end = new THREE.Vector3()
          .fromBufferAttribute(normals, i)
          .applyNormalMatrix(normalMatrix)
          .multiplyScalar(0.18)
          .add(start)
        normalSegments.push(start.x, start.y, start.z, end.x, end.y, end.z)
      }
    }
    const normalGeometry = new THREE.BufferGeometry()
    normalGeometry.setAttribute('position', new THREE.Float32BufferAttribute(normalSegments, 3))
    const normalMaterial = new THREE.LineBasicMaterial({ color: '#ba6061', depthTest: false })
    const skeletonHelper = animations.length ? new THREE.SkeletonHelper(root) : null
    if (skeletonHelper) display.add(skeletonHelper)
    return {
      root,
      display,
      vertexParts,
      vertexMaterial,
      normalGeometry,
      normalMaterial,
      skeletonHelper,
      stats: {
        vertices,
        triangles: Math.floor(triangles),
        normals: normalSegments.length / 6,
        clips: animations.map((a) => a.name),
      },
    }
  }, [scene, animations])
  const mixer = useMemo(() => new THREE.AnimationMixer(root), [root])
  useEffect(() => {
    onStats(stats)
  }, [onStats, stats])
  useEffect(() => {
    if (skeletonHelper) skeletonHelper.visible = showSkeleton
    root.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return
      const materials = Array.isArray(child.material) ? child.material : [child.material]
      materials.forEach((material) => {
        if ('wireframe' in material)
          (material as THREE.MeshStandardMaterial).wireframe = representation === 'wire'
      })
    })
    invalidate()
  }, [root, representation, skeletonHelper, showSkeleton, invalidate])
  useEffect(() => {
    mixer.stopAllAction()
    if (mode !== 'animation') return
    const selected = animations.find((a) => a.name === clip)
    if (!selected) return
    const action = mixer.clipAction(selected)
    action.reset().play()
    action.paused = !playing || reduced
    mixer.update(0)
    invalidate()
    return () => {
      action.stop()
      mixer.uncacheAction(selected, root)
    }
  }, [mixer, animations, clip, mode, root, invalidate])
  useEffect(() => {
    if (mode !== 'animation') return
    const selected = animations.find((a) => a.name === clip)
    const action = selected ? mixer.existingAction(selected, root) : null
    if (action) action.paused = !playing || reduced
    invalidate()
  }, [mixer, animations, clip, playing, reduced, mode, root, invalidate])
  useFrame((_, delta) => {
    if (playing && !reduced && mode === 'animation') mixer.update(Math.min(delta, 0.05))
  })
  useEffect(
    () => () => {
      mixer.stopAllAction()
      mixer.uncacheRoot(root)
      root.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          const materials = Array.isArray(child.material) ? child.material : [child.material]
          materials.forEach((material) => material.dispose())
        }
      })
      vertexMaterial.dispose()
      normalGeometry.dispose()
      normalMaterial.dispose()
      skeletonHelper?.geometry.dispose()
      if (skeletonHelper?.material instanceof THREE.Material) skeletonHelper.material.dispose()
    },
    [mixer, root, vertexMaterial, normalGeometry, normalMaterial, skeletonHelper],
  )
  return (
    <group
      position={[transform.x, transform.y, transform.z]}
      rotation={[0, THREE.MathUtils.degToRad(transform.rotation), 0]}
      scale={transform.scale}
    >
      <primitive object={display} visible={representation !== 'points'} dispose={null} />
      {representation === 'points' &&
        vertexParts.map((part, index) => (
          <points
            key={index}
            geometry={part.geometry}
            material={vertexMaterial}
            matrix={part.matrix}
            matrixAutoUpdate={false}
            dispose={null}
          />
        ))}
      {representation === 'normals' && (
        <lineSegments geometry={normalGeometry} material={normalMaterial} dispose={null} />
      )}
      {mode === 'transform' && <axesHelper args={[2.1]} />}
    </group>
  )
}

function CameraControl({
  distance,
  fov,
  yaw,
  orthographic,
}: {
  distance: number
  fov: number
  yaw: number
  orthographic: boolean
}) {
  const { camera, invalidate } = useThree()
  useEffect(() => {
    camera.position.set(
      Math.sin(THREE.MathUtils.degToRad(yaw)) * distance,
      1.2,
      Math.cos(THREE.MathUtils.degToRad(yaw)) * distance,
    )
    camera.lookAt(0, 0, 0)
    if (!orthographic && camera instanceof THREE.PerspectiveCamera) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
    invalidate()
  }, [camera, distance, fov, yaw, orthographic, invalidate])
  return null
}

export default function GraphicsViewer({
  mode,
  language,
  technique,
  reduced,
  lightQuality,
}: Props) {
  const [representation, setRepresentation] = useState<'solid' | 'wire' | 'points' | 'normals'>(
    'solid',
  )
  const [showAxes, setShowAxes] = useState(false)
  const [showSkeleton, setShowSkeleton] = useState(false)
  const [transform, setTransform] = useState<Transform>(INITIAL_TRANSFORM)
  const [distance, setDistance] = useState(5.5)
  const [fov, setFov] = useState(50)
  const [yaw, setYaw] = useState(0)
  const [orthographic, setOrthographic] = useState(false)
  const [lightAngle, setLightAngle] = useState(35)
  const [intensity, setIntensity] = useState(2)
  const [ambient, setAmbient] = useState(0.7)
  const [shadows, setShadows] = useState(true)
  const [stats, setStats] = useState({
    vertices: 0,
    triangles: 0,
    normals: 0,
    clips: [] as string[],
  })
  const [clip, setClip] = useState('TARS_Idle')
  const [playing, setPlaying] = useState(!reduced)
  const label = (es: string, en: string) => (language === 'es' ? es : en)
  const matrix = transformMatrix(transform).elements
  const update = (key: keyof Transform, value: number) =>
    setTransform((current) => ({ ...current, [key]: value }))
  return (
    <div className="graphics-lab" data-no-translate>
      <div className="graphics-canvas" role="img" aria-label={technique.title[language]}>
        <ViewerBoundary language={language}>
          <Suspense
            fallback={
              <p role="status">{label('Cargando modelo original…', 'Loading original model…')}</p>
            }
          >
            <Canvas
              key={orthographic ? 'ortho' : 'perspective'}
              orthographic={orthographic}
              camera={{ position: [0, 1.2, 5.5], fov: 50, zoom: orthographic ? 85 : 1 }}
              dpr={lightQuality ? 1 : [1, 1.5]}
              shadows={shadows && !lightQuality}
              frameloop={playing && mode === 'animation' && !reduced ? 'always' : 'demand'}
            >
              <color attach="background" args={['#e5ebdf']} />
              <ambientLight intensity={ambient} />
              <directionalLight
                position={[
                  Math.sin(THREE.MathUtils.degToRad(lightAngle)) * 5,
                  5,
                  Math.cos(THREE.MathUtils.degToRad(lightAngle)) * 5,
                ]}
                intensity={intensity}
                castShadow={shadows}
              />
              <CameraControl distance={distance} fov={fov} yaw={yaw} orthographic={orthographic} />
              <ObjectModel
                mode={mode}
                representation={representation}
                transform={transform}
                onStats={setStats}
                clip={clip || stats.clips[0] || ''}
                playing={playing}
                reduced={reduced}
                showSkeleton={showSkeleton}
              />
              {mode === 'model' && showAxes && <axesHelper args={[2.1]} />}
              {mode === 'light' && (
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.7, 0]} receiveShadow>
                  <planeGeometry args={[20, 20]} />
                  <meshStandardMaterial color="#dce0d5" />
                </mesh>
              )}
            </Canvas>
          </Suspense>
        </ViewerBoundary>
      </div>
      {mode === 'model' && (
        <div className="graphics-controls">
          {(['solid', 'wire', 'points', 'normals'] as const).map((view) => (
            <button
              key={view}
              aria-pressed={representation === view}
              disabled={view === 'normals' && stats.normals === 0}
              onClick={() => setRepresentation(view)}
            >
              {view === 'solid'
                ? label('Sólido', 'Solid')
                : view === 'wire'
                  ? label('Aristas', 'Edges')
                  : view === 'points'
                    ? label('Vértices', 'Vertices')
                    : label('Normales', 'Normals')}
            </button>
          ))}
          <button aria-pressed={showAxes} onClick={() => setShowAxes((value) => !value)}>
            {label('Ejes XYZ', 'XYZ axes')}
          </button>
          <label>
            {label('Girar', 'Turn')}{' '}
            <input
              type="range"
              min="-180"
              max="180"
              value={transform.rotation}
              onChange={(e) => update('rotation', Number(e.target.value))}
            />
            <output>{transform.rotation}°</output>
          </label>
          <p>
            {label('Posiciones de vértice', 'Vertex positions')}: {stats.vertices.toLocaleString()}{' '}
            · {label('Triángulos', 'Triangles')}: {stats.triangles.toLocaleString()}
          </p>
        </div>
      )}
      {mode === 'transform' && (
        <div className="graphics-controls">
          {(['x', 'y', 'z', 'rotation', 'scale'] as const).map((key) => (
            <label key={key}>
              {key === 'rotation'
                ? label('Giro Y', 'Y rotation')
                : key === 'scale'
                  ? label('Escala', 'Scale')
                  : key.toUpperCase()}{' '}
              <input
                type="range"
                min={key === 'scale' ? 0.4 : key === 'rotation' ? -180 : -1.5}
                max={key === 'scale' ? 1.8 : key === 'rotation' ? 180 : 1.5}
                step={key === 'rotation' ? 1 : 0.1}
                value={transform[key]}
                onChange={(e) => update(key, Number(e.target.value))}
              />{' '}
              <output>{transform[key]}</output>
            </label>
          ))}
          <button onClick={() => setTransform(INITIAL_TRANSFORM)}>
            {label('Restablecer', 'Reset')}
          </button>
          <details>
            <summary>{label('Matriz real T · R · S', 'Actual T · R · S matrix')}</summary>
            <div className="graphics-matrix">
              {[0, 1, 2, 3].map((row) => (
                <div key={row}>
                  {[0, 1, 2, 3].map((col) => (
                    <span key={col}>{matrix[col * 4 + row].toFixed(2)}</span>
                  ))}
                </div>
              ))}
            </div>
          </details>
        </div>
      )}
      {mode === 'camera' && (
        <div className="graphics-controls">
          <label>
            {label('Distancia', 'Distance')}{' '}
            <input
              type="range"
              min="3"
              max="10"
              step="0.1"
              value={distance}
              onChange={(e) => setDistance(Number(e.target.value))}
            />{' '}
            <output>{distance}</output>
          </label>
          <label>
            FOV{' '}
            <input
              type="range"
              min="25"
              max="95"
              value={fov}
              disabled={orthographic}
              onChange={(e) => setFov(Number(e.target.value))}
            />{' '}
            <output>{fov}°</output>
          </label>
          <label>
            {label('Orientación', 'Orientation')}{' '}
            <input
              type="range"
              min="-60"
              max="60"
              value={yaw}
              onChange={(e) => setYaw(Number(e.target.value))}
            />{' '}
            <output>{yaw}°</output>
          </label>
          <label>
            <input
              type="checkbox"
              checked={orthographic}
              onChange={(e) => setOrthographic(e.target.checked)}
            />{' '}
            {label('Comparación ortográfica', 'Orthographic comparison')}
          </label>
        </div>
      )}
      {mode === 'light' && (
        <div className="graphics-controls">
          <label>
            {label('Dirección', 'Direction')}{' '}
            <input
              type="range"
              min="-150"
              max="150"
              value={lightAngle}
              onChange={(e) => setLightAngle(Number(e.target.value))}
            />{' '}
            <output>{lightAngle}°</output>
          </label>
          <label>
            {label('Intensidad', 'Intensity')}{' '}
            <input
              type="range"
              min="0"
              max="5"
              step="0.1"
              value={intensity}
              onChange={(e) => setIntensity(Number(e.target.value))}
            />{' '}
            <output>{intensity}</output>
          </label>
          <label>
            {label('Ambiente', 'Ambient')}{' '}
            <input
              type="range"
              min="0"
              max="2"
              step="0.1"
              value={ambient}
              onChange={(e) => setAmbient(Number(e.target.value))}
            />{' '}
            <output>{ambient}</output>
          </label>
          <label>
            <input
              type="checkbox"
              checked={shadows}
              onChange={(e) => setShadows(e.target.checked)}
            />{' '}
            {label('Sombras', 'Shadows')}
          </label>
        </div>
      )}
      {mode === 'animation' && (
        <div className="graphics-controls">
          <label>
            {label('Clip real', 'Real clip')}{' '}
            <select value={clip || stats.clips[0] || ''} onChange={(e) => setClip(e.target.value)}>
              {stats.clips.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <button onClick={() => setPlaying((current) => !current)} disabled={reduced}>
            {playing ? label('Pausar', 'Pause') : label('Reproducir', 'Play')}
          </button>
          <button aria-pressed={showSkeleton} onClick={() => setShowSkeleton((value) => !value)}>
            {label('Ver esqueleto', 'Show skeleton')}
          </button>
          {reduced && <p>{label('Movimiento reducido activo.', 'Reduced motion is active.')}</p>}
        </div>
      )}
    </div>
  )
}
