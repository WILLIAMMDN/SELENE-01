import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import GameWorld from '../scene/GameWorld'
import { useBlueprint } from '../game/state/blueprintStore'
import { worldLocation } from '../world/worldLocation'
import type { WorldId } from '../world/worldConfig'
import { COMPLETE_ASSEMBLY, assemblyReady } from './assembly'
import {
  destinationForShot,
  sceneAfterComplete,
  startingScene,
  type CinemaScene,
  type CinemaShot,
} from './cinemaSequence'
import './launchCinematic.css'
import './launchPreview.css'

const WorldFilm = lazy(() => import('./WorldFilm'))
const PlayableWorld = lazy(() => import('../world/WorldExperience'))
const shots: { id: CinemaShot; title: string; detail: string; duration: string }[] = [
  {
    id: 'launch-moon',
    title: 'Despegue y llegada lunar',
    detail: 'La secuencia completa: lanzamiento de ODYSSEY y llegada al escenario lunar.',
    duration: '≈ 59 s',
  },
  {
    id: 'launch',
    title: 'Despegue',
    detail: 'Ascenso cinematográfico desde el campus Artemisa.',
    duration: '≈ 45 s',
  },
  {
    id: 'moon',
    title: 'Llegada a la Luna',
    detail: 'Descenso del módulo L01 sobre el paisaje lunar.',
    duration: '≈ 14 s',
  },
  {
    id: 'mars',
    title: 'Sobrevuelo de Marte',
    detail: 'Travelling aéreo del escenario Ares.',
    duration: '≈ 12 s',
  },
  {
    id: 'earth',
    title: 'Sobrevuelo de la Tierra',
    detail: 'Travelling aéreo del campus Artemisa.',
    duration: '≈ 12 s',
  },
]

export default function LaunchPreview() {
  const blueprint = useBlueprint()
  const initial = new URLSearchParams(window.location.search)
  const [origin] = useState<WorldId>(() => {
    const world = initial.get('world')
    return world === 'moon' || world === 'mars' ? world : 'earth'
  })
  const requested = shots.find((shot) => shot.id === initial.get('shot'))?.id
  const [choice, setChoice] = useState<CinemaShot>(requested ?? 'launch-moon')
  const [destination, setDestination] = useState<WorldId | null>(null)
  const [arrivedByFilm, setArrivedByFilm] = useState(false)
  const [playing, setPlaying] = useState<CinemaScene>(
    initial.get('autoplay') === '1' && requested ? startingScene(requested) : null,
  )
  const [elapsed, setElapsed] = useState(0)
  const parts = assemblyReady(blueprint.parts) ? blueprint.parts : COMPLETE_ASSEMBLY
  const config = useMemo(
    () => ({
      ...blueprint.config,
      habitat: parts.includes('habitat'),
      supports: parts.includes('supports'),
      solarUpgrade: parts.includes('solar'),
      commUpgrade: parts.includes('antenna'),
    }),
    [blueprint.config, parts],
  )
  const enterWorld = useCallback((world: WorldId, fromFilm: boolean) => {
    const url = worldLocation(window.location.href, world)
    for (const parameter of ['preview', 'shot', 'autoplay', 'graphics', 'graphicsVisit', 'demo']) {
      url.searchParams.delete(parameter)
    }
    window.history.replaceState(null, '', url)
    setPlaying(null)
    setArrivedByFilm(fromFilm)
    setDestination(world)
  }, [])
  const finish = useCallback(() => {
    const next = sceneAfterComplete(playing, choice)
    if (next) {
      setElapsed(0)
      setPlaying(next)
    } else {
      enterWorld(destinationForShot(choice), true)
    }
  }, [choice, enterWorld, playing])
  const stop = useCallback(() => enterWorld(destinationForShot(choice), true), [choice, enterWorld])
  useEffect(() => {
    document.body.classList.toggle('selene-film-active', playing !== null)
    return () => document.body.classList.remove('selene-film-active')
  }, [playing])
  useEffect(() => {
    if (!playing) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        stop()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [playing, stop])
  const start = (shot: CinemaShot) => {
    setChoice(shot)
    setElapsed(0)
    setPlaying(startingScene(shot))
  }
  const returnToGame = () => enterWorld(origin, false)
  if (destination)
    return (
      <Suspense fallback={<main className="world-film" aria-label="Cargando mundo" />}>
        <PlayableWorld initialSector={arrivedByFilm ? 'launch' : undefined} />
      </Suspense>
    )
  if (playing)
    return playing === 'launch' ? (
      <main className="launch-preview-film" aria-label="Cinemática de despegue">
        <GameWorld
          mode="launch"
          onInteract={() => undefined}
          parts={parts}
          config={config}
          cinematic
          cinematicElapsed={elapsed}
          onCinematicProgress={setElapsed}
          onCinematicComplete={finish}
        />
      </main>
    ) : (
      <Suspense
        fallback={<main className="launch-preview-film" aria-label="Cargando cinemática" />}
      >
        <WorldFilm key={playing} world={playing} onComplete={finish} />
      </Suspense>
    )
  return (
    <main className="cinema-gallery">
      <div className="cinema-gallery-inner">
        <p className="cinema-eyebrow">SELENE—01 · CINEMÁTICAS</p>
        <h1>Elige un plano.</h1>
        <p className="cinema-intro">
          Cada escena se reproduce a pantalla completa, sin interfaz. Al terminar, continúas
          explorando el destino. Tu progreso se conserva.
        </p>
        <div className="cinema-grid">
          {shots.map((shot, index) => (
            <button key={shot.id} type="button" onClick={() => start(shot.id)}>
              <span className="cinema-number">
                {String(index + 1).padStart(2, '0')} / {shot.duration}
              </span>
              <strong>{shot.title}</strong>
              <span>{shot.detail}</span>
              <b aria-hidden="true">▶</b>
            </button>
          ))}
        </div>
        <p className="cinema-note">
          La llegada lunar muestra el módulo L01 en una reconstrucción artística. ODYSSEY sigue
          siendo un orbitador ficticio; el sobrevuelo marciano no representa un aterrizaje.
        </p>
        <button className="cinema-return" type="button" onClick={returnToGame}>
          ← Volver al mundo
        </button>
      </div>
    </main>
  )
}
