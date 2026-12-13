import type { WorldId } from '../world/worldConfig'

export type CinemaShot = 'launch-moon' | 'launch' | WorldId
export type CinemaScene = 'launch' | WorldId | null

export function startingScene(shot: CinemaShot): CinemaScene {
  return shot === 'launch-moon' ? 'launch' : shot
}

export function sceneAfterComplete(current: CinemaScene, selected: CinemaShot): CinemaScene {
  return current === 'launch' && selected === 'launch-moon' ? 'moon' : null
}

export function destinationForShot(shot: CinemaShot): WorldId {
  return shot === 'launch' || shot === 'launch-moon' ? 'moon' : shot
}
