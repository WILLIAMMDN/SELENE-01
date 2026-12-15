import { BUILDING_ENTRANCES } from '../../world/buildingEntrances'
import { buggyExit } from '../../world/buggyControl'
import ToolsPanel from './ToolsPanel'
import { TOOL_STATION } from '../../world/tools/toolLayout'
import { LUNAR_LANDER } from '../../world/lunar/lunarNavigation'
import WardrobePanel from './WardrobePanel'
import SkyPanel from './SkyPanel'
import { OBSERVATORY_ACTIONS } from '../../world/observatoryLayout'
import { lazy, Suspense, useEffect, useRef } from 'react'
import type { TechniqueId } from '../../graphics/techniques'
import { LANDER_ACTIONS } from '../../spacecraft/OdysseyLander'
import MissionStation from '../../world/MissionStation'
import TarsAssistant from '../../robot/TarsAssistant'
import ScaleReference from '../../world/ScaleReference'
import { useCampusMission, nextMissionStep, OBJECTIVES } from '../../game/campusMission'
import { missionGuidance } from '../../game/missionGuidance'
import { useBlueprint } from '../../game/state/blueprintStore'
import { stationConversation, type Conversation } from '../../game/narrative/conversations'
import { useWorld, type WorldId } from '../../world/worldConfig'
import type { PositionReport, Travel } from '../../world/ExplorerScene'
import type { SectorId, ViewMode } from '../../world/worldData'
import CampusMap from './CampusMap'
import { OBJECTIVE_NAMES, type Panel } from './worldUiTypes'
import LunarInventory from './LunarInventory'
import LunarMissionJournal from './LunarMissionJournal'
import MarsFieldJournal from './MarsFieldJournal'

const GraphicsAtlas = lazy(() => import('../../graphics/GraphicsAtlas'))

type Props = {
  panel: Exclude<Panel, null>
  position: PositionReport
  visited: SectorId[]
  mode: ViewMode
  quality: 'standard' | 'light'
  setQuality: (q: 'standard' | 'light') => void
  reduced: boolean
  setReduced: (v: boolean) => void
  miniMap: boolean
  setMiniMap: (v: boolean) => void
  guideEnabled: boolean
  setGuideEnabled: (value: boolean) => void
  onClose: () => void
  onPanel: (p: Panel) => void
  onMode: (m: ViewMode) => void
  onWorld: (id: WorldId) => void
  onLanding?: () => void
  onVisit: (id: Travel['id']) => void
  onCampaign: (id: SectorId) => void
  onConversation: (conversation: Conversation) => void
  onTravelPoint: (point: [number, number]) => void
  graphicsTechnique: TechniqueId | null
  onGraphics: (id?: TechniqueId) => void
}
export default function WorldNotebook({
  panel,
  position,
  visited,
  mode,
  quality,
  setQuality,
  reduced,
  setReduced,
  miniMap,
  setMiniMap,
  guideEnabled,
  setGuideEnabled,
  onClose,
  onPanel,
  onMode,
  onWorld,
  onLanding,
  onVisit,
  onCampaign,
  onConversation,
  onTravelPoint,
  graphicsTechnique,
  onGraphics,
}: Props) {
  const blueprint = useBlueprint()
  const mission = useCampusMission(),
    next = nextMissionStep(),
    guidance = missionGuidance(mission, blueprint.config, blueprint.parts),
    chosenObjective = OBJECTIVES.find(({ id }) => id === mission.objective),
    world = useWorld(),
    mars = world.id === 'mars',
    moon = world.id === 'moon',
    offworld = world.id !== 'earth',
    SECTORS = world.sectors
  const active = SECTORS.find((s) => s.id === panel),
    objectiveNames = OBJECTIVE_NAMES
  const contextualTechnique: TechniqueId | null = !active
    ? null
    : world.id === 'earth'
      ? active.id === 'hangar'
        ? 'transform'
        : active.id === 'observatory'
          ? 'camera'
          : active.id === 'launch'
            ? 'cinematic'
            : null
      : world.id === 'moon'
        ? active.id === 'control'
          ? 'light'
          : active.id === 'hangar'
            ? 'collision'
            : null
        : active.id === 'observatory'
          ? 'terrain'
          : null
  const dialog = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const previous = document.activeElement as HTMLElement
    dialog.current?.focus()
    return () => previous?.focus()
  }, [panel])
  return (
    <div className={`notebook-layer ${active ? 'station-layer' : ''}`} onClick={() => onClose()}>
      <section
        className={`world-dialog paper-panel ${panel === 'map' ? 'map-dialog' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        tabIndex={-1}
        ref={dialog}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key !== 'Tab') return
          const nodes = dialog.current?.querySelectorAll<HTMLElement>(
            'button:not(:disabled),select,input,a[href],summary',
          )
          if (!nodes?.length) return
          const first = nodes[0],
            last = nodes[nodes.length - 1]
          if (
            e.shiftKey &&
            (document.activeElement === first || document.activeElement === dialog.current)
          ) {
            e.preventDefault()
            last.focus()
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault()
            first.focus()
          }
        }}
      >
        <button className="dialog-close" aria-label="Cerrar" onClick={() => onClose()}>
          ×
        </button>
        {panel === 'graphics' && (
          <Suspense fallback={<p role="status">Preparando atlas…</p>}>
            <GraphicsAtlas
              initialId={graphicsTechnique}
              reduced={reduced}
              lightQuality={quality === 'light'}
              onWorld={onWorld}
              onVisit={onVisit}
              currentWorld={world.id}
            />
          </Suspense>
        )}
        {panel === 'tools' && !offworld && <ToolsPanel onClose={onClose} />}
        {panel === 'wardrobe' && (
          <WardrobePanel
            world={world.id}
            onClose={onClose}
            airlock={world.id === 'earth' && position.room === 'airlock'}
          />
        )}
        {panel === 'sky' && !offworld && <SkyPanel reduced={reduced} />}
        {panel === 'observatory-demo' && !offworld && (
          <>
            <span className="paper-kicker">MIRADOR / OBSERVATORIO</span>
            <h2 id="dialog-title">Una ventana al cielo.</h2>
            <p>Abre la cúpula y explora los mecanismos del telescopio.</p>
            <div className="menu-grid">
              {OBSERVATORY_ACTIONS.map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => {
                    window.dispatchEvent(
                      new CustomEvent('selene-observatory-action', { detail: id }),
                    )
                    onClose()
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <small>
              Demostración de mecanismos. El seguimiento es una animación artística, sin cálculo
              astronómico.
            </small>
          </>
        )}
        {panel === 'lander' && (
          <>
            <span className="paper-kicker">ODYSSEY / L01</span>
            <h2 id="dialog-title">Llegar. Explorar. Regresar.</h2>
            <p>
              Selecciona una secuencia para verla en la escena. Puedes alejar la cámara con la
              rueda.
            </p>
            <div className="menu-grid">
              {LANDER_ACTIONS.map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => {
                    window.dispatchEvent(new CustomEvent('odyssey-lander-action', { detail: id }))
                    onClose()
                  }}
                >
                  {label}
                </button>
              ))}
              <button
                onClick={() => {
                  window.dispatchEvent(
                    new CustomEvent('odyssey-lander-action', { detail: 'reset' }),
                  )
                  onClose()
                }}
              >
                Restablecer cápsula
              </button>
            </div>
            <small>
              Modelo ficticio del usuario · altura 5 m · animaciones originales. La campaña orbital
              mantiene su propia progresión.
            </small>
          </>
        )}
        {panel === 'menu' && (
          <>
            <span className="paper-kicker">SELENE—01</span>
            <h2 id="dialog-title">Tu aventura.</h2>
            <div className="menu-grid">
              <button onClick={() => onClose()}>Continuar explorando</button>
              <button
                className="secondary-world"
                onClick={() => {
                  onClose()
                  window.dispatchEvent(new CustomEvent('selene-launch-cinematic'))
                }}
              >
                Cinemáticas: despegue y destinos
              </button>
              <button onClick={() => onPanel('journal')}>Bitácora de misión</button>
              <button onClick={() => onGraphics()}>Atlas de gráficos 3D</button>
              <button
                onClick={() => {
                  window.location.href = '?graphics=1'
                }}
              >
                Recorrido académico directo
              </button>
              <button onClick={() => onPanel('map')}>Mapa de {world.place}</button>
              <button onClick={() => onMode('map')}>Vista aérea</button>
              <button onClick={() => onMode('tour')}>Recorrido del campus</button>
              <button onClick={() => onPanel('controls')}>Controles</button>
              <button onClick={() => onPanel('wardrobe')}>Vestuario y gestos</button>
              {moon && onLanding && (
                <button
                  onClick={() => {
                    onClose()
                    onLanding()
                  }}
                >
                  Ver aterrizaje lunar
                </button>
              )}
              {!offworld && <button onClick={() => onPanel('sky')}>Cielo y clima</button>}
              <button onClick={() => onPanel('settings')}>Opciones</button>
              <button onClick={() => onPanel('scale')}>El mundo y sus fuentes</button>
              <button
                style={{ background: '#457d80', color: '#f6f6ec' }}
                onClick={() => onPanel('authors')}
              >
                👥 Equipo creador y autores
              </button>
            </div>
            <div className="menu-worlds">
              <button aria-pressed={moon} onClick={() => onWorld('moon')}>
                Luna
              </button>
              <button aria-pressed={!offworld} onClick={() => onWorld('earth')}>
                Tierra
              </button>
              <button aria-pressed={mars} onClick={() => onWorld('mars')}>
                Marte
              </button>
            </div>
            <small>Una aventura de diseño de misiones. Partida local.</small>
          </>
        )}
        {moon && panel === 'lunar-inventory' && <LunarInventory />}
        {panel === 'journal' &&
          (moon ? (
            <LunarMissionJournal
              position={position}
              onClose={onClose}
              onPanel={onPanel}
              onConversation={onConversation}
              onTravelPoint={onTravelPoint}
            />
          ) : mars ? (
            <MarsFieldJournal />
          ) : (
            <>
              <span className="paper-kicker">BITÁCORA DE MISIÓN</span>
              <h2 id="dialog-title">Una pregunta. Una misión.</h2>
              <p>
                {chosenObjective
                  ? `Tu pregunta: ${chosenObjective.question}`
                  : 'Tu primer paso es aceptar una pregunta científica con la Dra. Vega.'}
              </p>
              <div className="mission-next-card" role="status">
                <span>AHORA · PASO {next.number} DE 05</span>
                <strong>{next.title}</strong>
                <p>{guidance.explanation}</p>
                <p>Destino: {SECTORS.find(({ id }) => id === next.sector)?.name}.</p>
                <button
                  className="secondary-world"
                  onClick={() => onTravelPoint(SECTORS.find(({ id }) => id === next.sector)!.entry)}
                >
                  Ir a la entrada del destino →
                </button>
              </div>
              <ol className="quest-list">
                {(['research', 'hangar', 'control', 'launch', 'observatory'] as SectorId[]).map(
                  (id, i) => (
                    <li key={id} className={next.sector === id ? 'current' : ''}>
                      <button onClick={() => onPanel(id)}>
                        <span>{i + 1}</span>
                        <strong>{objectiveNames[id]}</strong>
                        {next.sector === id && <small>Ahora</small>}
                      </button>
                    </li>
                  ),
                )}
              </ol>
              {mission.result && (
                <p>
                  Último vuelo: {mission.result.score} puntos · {mission.result.delivered} GB
                  recuperados.
                </p>
              )}
              <button
                className="primary-world"
                onClick={() => {
                  onClose()
                  onConversation(stationConversation(next.sector))
                }}
              >
                TARS, explícame el siguiente paso
              </button>
              <details>
                <summary>Por qué importan tus decisiones</summary>
                <p>
                  Instrumentos, masa, energía, presupuesto, comunicaciones, órbita y duración
                  compiten por recursos. Un diseño compatible debe responder a su objetivo y
                  devolver datos. Puedes rediseñar después de cada vuelo.
                </p>
                <p>
                  Los parámetros son educativos. Juegas individualmente; los cuatro cuadernos de
                  TARS no son multijugador en línea.
                </p>
              </details>
            </>
          ))}
        {panel === 'journal' && (
          <button className="secondary-world" onClick={() => onGraphics()}>
            Abrir atlas de gráficos 3D →
          </button>
        )}
        {panel === 'tars' && <TarsAssistant position={position} onVisit={onVisit} />}
        {panel === 'map' && (
          <>
            <span className="paper-kicker">{world.place.toUpperCase()}</span>
            <h2 id="dialog-title">Elige tu camino.</h2>
            <div className="map-layout">
              <CampusMap
                large
                position={position}
                visited={visited}
                active={!offworld && guideEnabled ? next.sector : undefined}
                onSelect={(id) => onPanel(id)}
              />
              <div className="map-sector-list">
                {SECTORS.map((s) => (
                  <button key={s.id} onClick={() => onPanel(s.id)}>
                    <span style={{ background: s.color }}>{s.number}</span>
                    <div>
                      <strong>{s.name}</strong>
                      <small>
                        {Math.round(Math.hypot(position.x - s.entry[0], position.z - s.entry[1]))} m
                      </small>
                    </div>
                  </button>
                ))}
              </div>
            </div>
            {!offworld && (
              <>
                <details className="building-directory">
                  <summary>Explorar los edificios</summary>
                  <p>
                    Acércate a la puerta: se abre automáticamente. Dentro caminarás en primera
                    persona; arrastra para mirar.
                  </p>
                  <div className="building-links">
                    {BUILDING_ENTRANCES.map((entry) => (
                      <button
                        key={entry.id}
                        className="secondary-world"
                        onClick={() => onTravelPoint(entry.point)}
                      >
                        {entry.label} →
                      </button>
                    ))}
                  </div>
                </details>
                <button
                  className="secondary-world"
                  onClick={() => {
                    const exit = buggyExit(world.canWalk)
                    if (exit) onTravelPoint([exit.x, exit.z])
                  }}
                >
                  Ir al buggy del campus →
                </button>
              </>
            )}
            {!offworld && (
              <button className="secondary-world" onClick={() => onTravelPoint(TOOL_STATION.entry)}>
                Visitar el banco de herramientas →
              </button>
            )}
            {!offworld && (
              <button
                className="secondary-world"
                onClick={() => {
                  onTravelPoint([-72, 18])
                }}
              >
                Visitar el sendero de la costa →
              </button>
            )}
            {!offworld && (
              <button
                className="secondary-world"
                style={{ borderLeft: '3px solid #ba6061', fontWeight: 600 }}
                onClick={() => {
                  onClose()
                  window.dispatchEvent(new CustomEvent('selene-launch-cinematic'))
                }}
              >
                🚀 Ver despegue en Plataforma LC-01 →
              </button>
            )}
            <button
              className="secondary-world"
              onClick={() => {
                onTravelPoint(
                  moon ? [LUNAR_LANDER.x, LUNAR_LANDER.z + 8] : mars ? [61, -49] : [87, -5],
                )
              }}
            >
              Visitar la cápsula L01 →
            </button>
            <small>
              Las actividades se realizan dentro de las estaciones.{' '}
              {moon
                ? 'El mapa lunar muestra los módulos y destinos del terreno.'
                : 'La costa de fauna está al oeste del campus terrestre.'}
            </small>
          </>
        )}
        {panel === 'controls' && (
          <>
            <h2 id="dialog-title">Muévete a tu ritmo.</h2>
            <p>
              WASD o flechas: caminar · Shift: correr · Espacio: saltar · Arrastra: mirar · Rueda:
              acercar · E: interactuar · M: mapa · J: bitácora · G: gráficos 3D · Esc: menú.
            </p>
            <dl className="control-list">
              <dt>Shift</dt>
              <dd>Mantener para correr</dd>
              <dt>Espacio</dt>
              <dd>Saltar en exteriores</dd>
              {moon ? (
                <>
                  <dt>E</dt>
                  <dd>Abrir o cerrar escotillas, muestrear y subir o bajar del rover</dd>
                  <dt>Rover</dt>
                  <dd>W/↑ acelerar · S/↓ retroceder · A/D girar · Espacio frenar</dd>
                  <dt>Soporte vital</dt>
                  <dd>
                    Regresa a un módulo y cierra las escotillas exteriores para recargar oxígeno y
                    batería.
                  </dd>
                </>
              ) : (
                <>
                  <dt>Ctrl</dt>
                  <dd>Sentarse junto a un banco</dd>
                  <dt>E</dt>
                  <dd>Conversar, usar una estación o subir y bajar del buggy</dd>
                  <dt>Buggy</dt>
                  <dd>
                    W/↑: acelerar · S/↓: frenar y retroceder · A/D o ←/→: girar · Espacio: frenar
                  </dd>
                </>
              )}
              <dt>Interiores</dt>
              <dd>
                Primera persona automática; arrastra para mirar. Al salir vuelve la cámara exterior.
              </dd>
            </dl>
            <button className="secondary-world" onClick={() => onVisit('start')}>
              {moon ? 'Volver a la explanada de ODYSSEY' : 'Volver a la entrada del campus'}
            </button>
          </>
        )}
        {panel === 'settings' && (
          <>
            <h2 id="dialog-title">A tu gusto.</h2>
            <label className="world-setting">
              Calidad
              <select
                value={quality}
                onChange={(e) => setQuality(e.target.value as typeof quality)}
              >
                <option value="standard">Estándar · sombras y detalle</option>
                <option value="light">Ligera</option>
              </select>
            </label>
            <label className="world-setting check-setting">
              <input
                type="checkbox"
                checked={reduced}
                onChange={(e) => setReduced(e.target.checked)}
              />
              Reducir movimiento ambiental
            </label>
            <label className="world-setting check-setting">
              <input
                type="checkbox"
                checked={miniMap}
                onChange={(e) => setMiniMap(e.target.checked)}
              />
              Mostrar minimapa mientras camino
            </label>
            {!offworld && (
              <>
                <button
                  className="secondary-world"
                  style={{ borderLeft: '3px solid #ba6061', fontWeight: 600 }}
                  onClick={() => {
                    onClose()
                    window.dispatchEvent(new CustomEvent('selene-launch-cinematic'))
                  }}
                >
                  🚀 Ver despegue en Plataforma LC-01 →
                </button>
                <label className="world-setting check-setting">
                  <input
                    type="checkbox"
                    checked={guideEnabled}
                    onChange={(e) => setGuideEnabled(e.target.checked)}
                  />
                  Guía discreta de misión
                </label>
              </>
            )}
            <button
              className="secondary-world"
              onClick={() => {
                if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
                else void document.documentElement.requestFullscreen().catch(() => {})
              }}
            >
              Pantalla completa
            </button>
          </>
        )}
        {panel === 'scale' && (
          <>
            <h2 id="dialog-title">Un mundo para aprender.</h2>
            <p>
              Artemisa: 240 × 240 m. Ares: 320 × 320 m. Base lunar: 300 × 300 m. Escenarios
              ficticios con una escala común de un metro por unidad.
            </p>
            <details>
              <summary>Medidas y referencias NASA</summary>
              <ScaleReference />
            </details>
            <details>
              <summary>Alcance de esta aventura</summary>
              <p>
                La campaña lunar enlaza objetivo, diseño, revisión, operaciones e informe. Marte es
                explorable; sus misiones específicas siguen pendientes. La fauna y la costa son
                ambientales, no una recreación geográfica de una base NASA.
              </p>
              <a
                href="https://www.nasa.gov/reference/4-0-system-design-processes/"
                target="_blank"
                rel="noreferrer"
              >
                Diseño de sistemas · NASA ↗
              </a>
            </details>
          </>
        )}
        {active && (
          <>
            <span className="paper-kicker">ESTACIÓN {active.number}</span>
            <h2 id="dialog-title">{active.short}</h2>
            {contextualTechnique && (
              <button className="secondary-world" onClick={() => onGraphics(contextualTechnique)}>
                Descubre cómo se dibuja este lugar →
              </button>
            )}
            {position.nearby !== active.id && (
              <button className="secondary-world" onClick={() => onVisit(active.id)}>
                Ir a la entrada →
              </button>
            )}
            {!offworld && active.id === 'observatory' && (
              <button
                className="secondary-world"
                disabled={position.nearby !== 'observatory'}
                onClick={() => onPanel('observatory-demo')}
              >
                Explorar el observatorio →
              </button>
            )}
            {moon ? (
              <>
                <p>{active.description}</p>
                <p>{active.detail}</p>
                {active.id === 'control' && (
                  <div className="menu-grid">
                    {[
                      [true, 'Desplegar paneles'],
                      [false, 'Recoger paneles'],
                    ].map(([open, label]) => (
                      <button
                        key={String(open)}
                        disabled={position.nearby !== active.id}
                        onClick={() => {
                          window.dispatchEvent(
                            new CustomEvent('selene-lunar-power', { detail: open }),
                          )
                          onClose()
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}
                {active.id === 'launch' && (
                  <button
                    className="secondary-world"
                    disabled={position.nearby !== active.id}
                    onClick={() => onPanel('lander')}
                  >
                    Controlar cápsula L01 →
                  </button>
                )}
                <button className="secondary-world" onClick={() => onWorld('earth')}>
                  Volver a Artemisa
                </button>
              </>
            ) : (
              <MissionStation
                key={active.id}
                sector={active.id}
                present={mode === 'walk' && position.nearby === active.id}
                mars={mars}
                onCampaign={onCampaign}
                onJournal={() => onPanel('journal')}
              />
            )}
          </>
        )}
      </section>
    </div>
  )
}
