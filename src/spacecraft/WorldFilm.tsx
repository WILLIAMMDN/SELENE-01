import { useRef, useState } from 'react'
import ExplorerScene, { type InputState } from '../world/ExplorerScene'
import { WorldContext, WORLDS, type WorldId } from '../world/worldConfig'
import { MOTION_SCALE } from '../world/physicalScale'
import './worldFilm.css'

/** A world sequence without the notebook, HUD, character gate or mission writes. */
export default function WorldFilm({
  world,
  onComplete,
}: {
  world: WorldId
  onComplete: () => void
}) {
  const input = useRef<InputState>({
    keys: new Set(),
    actions: [],
    yaw: 0,
    pitch: 0.14,
    zoom: MOTION_SCALE.zoom,
  })
  const [ready, setReady] = useState(false)
  return (
    <WorldContext.Provider value={WORLDS[world]}>
      <main
        className={`world-film ${ready ? 'is-ready' : ''}`}
        aria-label={
          world === 'moon'
            ? 'Llegada a la Luna'
            : world === 'mars'
              ? 'Sobrevuelo de Marte'
              : 'Sobrevuelo de la Tierra'
        }
      >
        <ExplorerScene
          mode="walk"
          tourIndex={0}
          travel={{ id: 'start', serial: 0 }}
          input={input}
          paused={world === 'moon'}
          reduced={false}
          landing={world === 'moon'}
          flyover={world !== 'moon'}
          onLandingComplete={onComplete}
          onFlyoverComplete={onComplete}
          onPosition={() => undefined}
          onInteract={() => undefined}
          quality="standard"
          onReady={() => setReady(true)}
        />
      </main>
    </WorldContext.Provider>
  )
}
