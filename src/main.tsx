import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import WorldExperience from './world/WorldExperience'
import CharacterGate from './ui/world/CharacterSelection'
import LanguageSwitcher from './i18n/LanguageSwitcher'
import { startLanguageObserver } from './i18n/language'
import './styles.css'

const App = lazy(() => import('./App'))
const LaunchPreview = lazy(() => import('./spacecraft/LaunchPreview'))
const DemoMission = lazy(() => import('./ui/demo/DemoMission'))
const GraphicsAtlas = lazy(() => import('./graphics/GraphicsAtlas'))

const params = new URLSearchParams(window.location.search)
const preview = params.get('preview') === 'launch'
const demo = params.get('demo') === '1'
const graphics = params.get('graphics') === '1'
const stageParam = params.get('stage')
const isCampaign =
  params.get('campaign') === 'true' || params.get('mode') === 'campaign' || Boolean(stageParam)
const stage: 'briefing' | 'design' | 'launch' =
  stageParam === 'briefing' || stageParam === 'design' || stageParam === 'launch'
    ? stageParam
    : 'briefing'

function GameEntry() {
  return isCampaign ? (
    <Suspense fallback={<p role="status">Preparando la misión…</p>}>
      <App initialStage={stage} />
    </Suspense>
  ) : (
    <WorldExperience />
  )
}

startLanguageObserver()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageSwitcher />
    {graphics ? (
      <div className="graphics-standalone">
        <header>
          <a href="/">← SELENE—01</a>
          <span>ATLAS DE GRÁFICOS 3D</span>
        </header>
        <main className="paper-panel">
          <Suspense fallback={<p role="status">Preparando atlas…</p>}>
            <GraphicsAtlas />
          </Suspense>
        </main>
      </div>
    ) : demo ? (
      <Suspense fallback={<p role="status">Preparando la demostración…</p>}>
        <DemoMission />
      </Suspense>
    ) : preview ? (
      <Suspense fallback={<p role="status">Preparando la vista previa de ODYSSEY…</p>}>
        <LaunchPreview />
      </Suspense>
    ) : (
      <CharacterGate>
        <GameEntry />
      </CharacterGate>
    )}
  </StrictMode>,
)
