import { lazy, Suspense, useState, useSyncExternalStore } from 'react'
import { getLanguage, subscribeLanguage } from '../i18n/language'
import { GAME_MATH_SNIPPETS, TECHNIQUES, techniqueById, type TechniqueId } from './techniques'
import type { WorldId } from '../world/worldConfig'
import './graphics.css'

function CodeSnippetBox({
  file,
  lines,
  language,
  badge,
  code,
}: {
  file: string
  lines: string
  language: 'es' | 'en'
  badge?: string
  code: string
}) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard?.writeText(code).catch(() => {})
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }
  return (
    <div className="graphics-code-card">
      <div className="graphics-code-head">
        <code>
          {file} · {lines}
        </code>
        <div className="graphics-code-actions">
          {badge && <span className="graphics-code-lang">{badge}</span>}
          <button type="button" onClick={copy}>
            {copied
              ? language === 'es'
                ? 'Copiado'
                : 'Copied'
              : language === 'es'
                ? 'Copiar'
                : 'Copy'}
          </button>
        </div>
      </div>
      <pre className="graphics-code">
        <code>{code}</code>
      </pre>
    </div>
  )
}

const GraphicsViewer = lazy(() => import('./GraphicsViewer'))
const PaperExperiments = lazy(() => import('./PaperExperiments'))

type Props = {
  initialId?: TechniqueId | null
  reduced?: boolean
  lightQuality?: boolean
  onWorld?: (id: WorldId) => void
  onVisit?: (id: 'hangar' | 'observatory' | 'launch') => void
  currentWorld?: WorldId
}

const route: Partial<
  Record<TechniqueId, { world: WorldId; station?: 'hangar' | 'observatory' | 'launch' }>
> = {
  mesh: { world: 'earth', station: 'hangar' },
  transform: { world: 'earth', station: 'hangar' },
  camera: { world: 'earth', station: 'observatory' },
  cinematic: { world: 'earth', station: 'launch' },
  light: { world: 'moon' },
  materials: { world: 'earth' },
  animation: { world: 'earth' },
  terrain: { world: 'mars' },
  collision: { world: 'moon' },
  performance: { world: 'earth' },
}

export default function GraphicsAtlas({
  initialId = null,
  reduced = false,
  lightQuality = false,
  onWorld,
  onVisit,
  currentWorld,
}: Props) {
  const currentLanguage = useSyncExternalStore(subscribeLanguage, getLanguage)
  const [selected, setSelected] = useState<TechniqueId | null>(
    () =>
      initialId ??
      techniqueById(new URLSearchParams(window.location.search).get('technique'))?.id ??
      null,
  )
  const [category, setCategory] = useState('all')
  const [presentation, setPresentation] = useState(
    () => new URLSearchParams(window.location.search).get('graphics') === '1',
  )
  const t = (es: string, en: string) => (currentLanguage === 'es' ? es : en)
  const categories = [...new Set(TECHNIQUES.map((item) => item.category.es))]
  const technique = techniqueById(selected)
  const index = technique ? TECHNIQUES.indexOf(technique) : -1
  const destination = selected ? route[selected] : undefined
  return (
    <div className="graphics-atlas" data-no-translate>
      <span className="paper-kicker">
        SELENE—01 / {t('ATLAS DE GRÁFICOS 3D', '3D GRAPHICS ATLAS')}
      </span>
      <h2 id="dialog-title">
        {technique
          ? technique.title[currentLanguage]
          : t('Cómo se dibuja este mundo', 'How this world is drawn')}
      </h2>
      {technique ? (
        <>
          <button className="graphics-back" onClick={() => setSelected(null)}>
            ← {t('Todas las fichas', 'All entries')}
          </button>
          <p className="graphics-lead">{technique.explore[currentLanguage]}</p>
          <div className="graphics-demo">
            <Suspense
              fallback={
                <p role="status">{t('Preparando experimento…', 'Preparing experiment…')}</p>
              }
            >
              {['model', 'transform', 'camera', 'light', 'animation'].includes(technique.demo) ? (
                <GraphicsViewer
                  key={technique.id}
                  mode={technique.demo as 'model' | 'transform' | 'camera' | 'light' | 'animation'}
                  language={currentLanguage}
                  technique={technique}
                  reduced={reduced}
                  lightQuality={lightQuality}
                />
              ) : (
                <PaperExperiments
                  key={technique.id}
                  mode={
                    technique.demo as
                      | 'material'
                      | 'cinematic'
                      | 'terrain'
                      | 'collision'
                      | 'performance'
                  }
                  language={currentLanguage}
                />
              )}
            </Suspense>
          </div>
          <p>
            <strong>{t('En el juego:', 'In the game:')}</strong>{' '}
            {technique.application[currentLanguage]}
          </p>
          <details className="graphics-code-drawer" open={presentation}>
            <summary>
              {t('Código aplicado en este proceso', 'Source code applied here')} ·{' '}
              <code>{technique.snippet.file}</code>
            </summary>
            {technique.formula && <code className="graphics-formula">{technique.formula}</code>}
            <CodeSnippetBox
              file={technique.snippet.file}
              lines={technique.snippet.lines}
              language={currentLanguage}
              badge={technique.snippet.language.toUpperCase()}
              code={technique.snippet.code}
            />
          </details>
          <details>
            <summary>
              {t('Profundiza · matemáticas y código', 'Go deeper · mathematics and code')}
            </summary>
            <p>{technique.deep[currentLanguage]}</p>
            {technique.formula && <code className="graphics-formula">{technique.formula}</code>}
            <strong>{t('Evidencia en el repositorio', 'Evidence in the repository')}</strong>
            <ul>
              {technique.source.map((source) => (
                <li key={source}>
                  <code>{source}</code>
                </li>
              ))}
            </ul>
            <a href={technique.reference.url} target="_blank" rel="noreferrer">
              {technique.reference.label} ↗
            </a>
          </details>
          {destination && (
            <div className="graphics-destination">
              <span>{t('Visita relacionada', 'Related visit')}</span>
              {onWorld && (!destination.station || currentWorld === destination.world) ? (
                <button
                  onClick={() =>
                    destination.station && onVisit
                      ? onVisit(destination.station)
                      : onWorld(destination.world)
                  }
                >
                  {destination.station
                    ? t(`Ir a ${destination.station}`, `Visit ${destination.station}`)
                    : t(`Ir a ${destination.world}`, `Visit ${destination.world}`)}{' '}
                  →
                </button>
              ) : (
                <a
                  href={`?world=${destination.world}${destination.station ? `&graphicsVisit=${destination.station}` : ''}`}
                >
                  {destination.station
                    ? t(`Ir a ${destination.station}`, `Visit ${destination.station}`)
                    : t(`Ir a ${destination.world}`, `Visit ${destination.world}`)}{' '}
                  →
                </a>
              )}
            </div>
          )}
          <div className="graphics-nav">
            <button disabled={index <= 0} onClick={() => setSelected(TECHNIQUES[index - 1].id)}>
              ← {t('Anterior', 'Previous')}
            </button>
            <span>
              {index + 1} / {TECHNIQUES.length}
            </span>
            <button
              disabled={index >= TECHNIQUES.length - 1}
              onClick={() => setSelected(TECHNIQUES[index + 1].id)}
            >
              {t('Siguiente', 'Next')} →
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="graphics-lead">
            {t(
              'Abre una ficha, experimenta y descubre la técnica real detrás del juego. Puedes volver a jugar en cualquier momento.',
              'Open an entry, experiment, and discover the real technique behind the game. Return to play at any time.',
            )}
          </p>
          <div className="graphics-filter" aria-label={t('Categorías', 'Categories')}>
            <button aria-pressed={category === 'all'} onClick={() => setCategory('all')}>
              {t('Todas', 'All')}
            </button>
            {categories.map((name) => (
              <button key={name} aria-pressed={category === name} onClick={() => setCategory(name)}>
                {TECHNIQUES.find((item) => item.category.es === name)!.category[currentLanguage]}
              </button>
            ))}
          </div>
          <button
            className="graphics-presentation"
            aria-pressed={presentation}
            onClick={() => setPresentation(!presentation)}
          >
            {presentation
              ? t('Cerrar recorrido académico', 'Close academic tour')
              : t('Recorrido académico', 'Academic tour')}{' '}
            →
          </button>
          {presentation && (
            <div className="graphics-tour">
              <p>
                {t(
                  'Diez paradas en orden: abre cada experimento y usa «Siguiente». No cambia la partida.',
                  'Ten stops in order: open each experiment and use “Next”. This does not change your save.',
                )}
              </p>
              <button onClick={() => setSelected(TECHNIQUES[0].id)}>
                {t('Empezar por la nave', 'Start with the spacecraft')} →
              </button>
              <a href="?demo=1" target="_blank" rel="noreferrer">
                {t('Ver demostración rápida de la misión', 'View quick mission demo')} ↗
              </a>
            </div>
          )}
          <div className="graphics-grid">
            {TECHNIQUES.filter((item) => category === 'all' || item.category.es === category).map(
              (item) => (
                <button key={item.id} onClick={() => setSelected(item.id)}>
                  <span>
                    {String(TECHNIQUES.indexOf(item) + 1).padStart(2, '0')} ·{' '}
                    {item.category[currentLanguage]}
                  </span>
                  <strong>{item.title[currentLanguage]}</strong>
                  <small>{item.explore[currentLanguage]}</small>
                  <b aria-hidden="true">↗</b>
                </button>
              ),
            )}
          </div>
          <details className="graphics-code-drawer graphics-code-overview" open={presentation}>
            <summary>
              {t(
                'Código matemático de acciones, física lunar, rutas A* e ingeniería',
                'Math code for actions, lunar physics, A* routing, and engineering',
              )}
            </summary>
            <div className="graphics-code-list">
              {GAME_MATH_SNIPPETS.map((item) => (
                <div key={item.id} className="graphics-code-group">
                  <strong>{item.title[currentLanguage]}</strong>
                  <p>{item.summary[currentLanguage]}</p>
                  <CodeSnippetBox
                    file={item.file}
                    lines={item.lines}
                    language={currentLanguage}
                    badge="TS"
                    code={item.code}
                  />
                </div>
              ))}
            </div>
          </details>
        </>
      )}
    </div>
  )
}
