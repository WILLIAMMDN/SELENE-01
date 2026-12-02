import { useMemo, useState } from 'react'
import { getLaunchFrame, LAUNCH_DURATION } from '../spacecraft/launchTimeline'
import { createCollisionGrid, type BoxCollider } from '../world/navigation/collision'
import { groundHeight } from '../world/worldData'
import type { Language } from '../i18n/language'

type Props = {
  mode: 'material' | 'cinematic' | 'terrain' | 'collision' | 'performance'
  language: Language
}

const obstacle: BoxCollider = { x: 150, z: 85, hx: 46, hz: 25, angle: Math.PI / 5 }
const canMove = createCollisionGrid([obstacle], 5, 35)

export default function PaperExperiments({ mode, language }: Props) {
  const [flat, setFlat] = useState(false)
  const [seconds, setSeconds] = useState(18)
  const [amplitude, setAmplitude] = useState(1)
  const [point, setPoint] = useState({ x: 60, z: 145 })
  const [load, setLoad] = useState(18)
  const t = (es: string, en: string) => (language === 'es' ? es : en)
  const frame = getLaunchFrame(seconds, 'aurora')
  const profile = useMemo(
    () =>
      Array.from({ length: 61 }, (_, index) => {
        const x = -70 + index * 2.3
        return `${index * 5},${105 - groundHeight(x, 28) * amplitude * 3}`
      }).join(' '),
    [amplitude],
  )
  const move = (x: number, z: number) =>
    setPoint((previous) => (canMove(x, z) ? { x, z } : previous))
  return (
    <div className="graphics-lab graphics-paper-demo" data-no-translate>
      {mode === 'material' && (
        <>
          <svg
            viewBox="0 0 320 170"
            role="img"
            aria-label={t('Comparación de materiales', 'Material comparison')}
          >
            <rect width="320" height="170" fill={flat ? '#55a475' : '#d8d6b5'} />
            {!flat && (
              <>
                <path
                  d="M0 105 Q55 70 100 105 T205 75 T320 100 V170 H0"
                  fill="#55a475"
                  stroke="#68785e"
                  strokeWidth="3"
                />
                <path
                  d="M0 140 Q100 85 220 130 T320 90"
                  fill="none"
                  stroke="#739896"
                  strokeWidth="16"
                />
                <path
                  d="M0 140 Q100 85 220 130 T320 90"
                  fill="none"
                  stroke="#405960"
                  strokeWidth="2"
                />
              </>
            )}
            <circle cx="242" cy="42" r="22" fill="#f2e4af" />
          </svg>
          <button onClick={() => setFlat(!flat)}>
            {flat
              ? t('Mostrar tratamiento ilustrado', 'Show illustrated treatment')
              : t('Mostrar color plano', 'Show flat color')}
          </button>
          <small>
            {t(
              'Comparación 2D del principio usado por el shader real.',
              '2D comparison of the principle used by the real shader.',
            )}
          </small>
        </>
      )}
      {mode === 'cinematic' && (
        <>
          <div
            className="graphics-cinematic"
            style={{
              backgroundColor: `rgb(${Math.round(129 - frame.spaceBlend * 105)}, ${Math.round(182 - frame.spaceBlend * 154)}, ${Math.round(188 - frame.spaceBlend * 152)})`,
            }}
          >
            <span
              className="graphics-rocket"
              style={{ transform: `translateY(${-Math.max(0, seconds - 18) * 2}px)` }}
            >
              △<i style={{ opacity: frame.exhaust }}>♨</i>
            </span>
            <strong>{frame.title}</strong>
          </div>
          <label>
            {t('Segundo', 'Second')}{' '}
            <input
              type="range"
              min="0"
              max={LAUNCH_DURATION}
              value={seconds}
              onChange={(e) => setSeconds(Number(e.target.value))}
            />{' '}
            <output>
              {seconds} / {LAUNCH_DURATION}
            </output>
          </label>
          <p>
            {frame.milestone} · {t('Escape', 'Exhaust')}: {Math.round(frame.exhaust * 100)}% ·{' '}
            {t('Transición del cielo', 'Sky transition')}: {Math.round(frame.spaceBlend * 100)}%
          </p>
          <small>
            {t(
              'Los valores son señales visuales de la cinemática, no telemetría de vuelo.',
              'These values are cinematic visual cues, not flight telemetry.',
            )}
          </small>
        </>
      )}
      {mode === 'terrain' && (
        <>
          <svg
            viewBox="0 0 300 150"
            role="img"
            aria-label={t('Perfil del terreno generado', 'Generated terrain profile')}
          >
            <rect width="300" height="150" fill="#dce6dc" />
            <polyline
              points={`0,150 ${profile} 300,150`}
              fill="#55a475"
              stroke="#405960"
              strokeWidth="2"
            />
            {Array.from({ length: 11 }, (_, i) => (
              <circle
                key={i}
                cx={i * 30}
                cy={105 - groundHeight(-70 + i * 13.8, 28) * amplitude * 3}
                r="3"
                fill="#ba6061"
              />
            ))}
          </svg>
          <label>
            {t('Exageración vertical', 'Vertical exaggeration')}{' '}
            <input
              type="range"
              min="0"
              max="2"
              step="0.1"
              value={amplitude}
              onChange={(e) => setAmplitude(Number(e.target.value))}
            />{' '}
            <output>{amplitude}×</output>
          </label>
          <small>
            {t(
              'La sección usa groundHeight del campus; la exageración solo afecta a este dibujo.',
              'This profile uses campus groundHeight; exaggeration only affects this drawing.',
            )}
          </small>
        </>
      )}
      {mode === 'collision' && (
        <>
          <svg
            viewBox="0 0 300 170"
            role="img"
            aria-label={t(
              'Obstáculo rotado en el plano horizontal',
              'Rotated obstacle on the ground plane',
            )}
          >
            <rect width="300" height="170" fill="#dce6dc" />
            <rect
              x="104"
              y="60"
              width="92"
              height="50"
              fill="#ba6061"
              opacity=".72"
              transform="rotate(36 150 85)"
            />
            <circle cx={point.x} cy={point.z} r="6" fill="#26343a" />
          </svg>
          <div className="graphics-controls graphics-arrows">
            <button
              onClick={() => move(point.x, Math.max(6, point.z - 8))}
              aria-label={t('Arriba', 'Up')}
            >
              ↑
            </button>
            <button
              onClick={() => move(Math.max(6, point.x - 8), point.z)}
              aria-label={t('Izquierda', 'Left')}
            >
              ←
            </button>
            <button
              onClick={() => move(point.x, Math.min(164, point.z + 8))}
              aria-label={t('Abajo', 'Down')}
            >
              ↓
            </button>
            <button
              onClick={() => move(Math.min(294, point.x + 8), point.z)}
              aria-label={t('Derecha', 'Right')}
            >
              →
            </button>
            <button onClick={() => setPoint({ x: 60, z: 145 })}>{t('Restablecer', 'Reset')}</button>
          </div>
          <small>
            {t(
              'Se usa la misma función de cuadrícula y caja rotada, ampliada por un radio didáctico.',
              'This uses the same spatial grid and rotated box function, enlarged by a teaching radius.',
            )}
          </small>
        </>
      )}
      {mode === 'performance' && (
        <>
          <div
            className="graphics-bars"
            role="img"
            aria-label={t(
              'Comparación didáctica de píxeles',
              'Teaching comparison of pixel counts',
            )}
          >
            <span style={{ width: '100%' }}>1× · 100%</span>
            <span style={{ width: `${Math.max(25, 100 - (load - 16) * 3)}%` }}>
              {Math.sqrt(Math.max(0.25, 1 - (load - 16) * 0.03)).toFixed(2)}×
            </span>
          </div>
          <label>
            {t('Carga simulada por fotograma', 'Simulated frame load')}{' '}
            <input
              type="range"
              min="16"
              max="40"
              value={load}
              onChange={(e) => setLoad(Number(e.target.value))}
            />{' '}
            <output>{load} ms</output>
          </label>
          <small>
            {t(
              'Modelo explicativo. El juego mide fotogramas reales y ajusta su resolución con otros umbrales.',
              'Explanatory model. The game measures real frames and adjusts resolution using its own thresholds.',
            )}
          </small>
        </>
      )}
    </div>
  )
}
