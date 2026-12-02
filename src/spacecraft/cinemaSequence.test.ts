import { describe, expect, it } from 'vitest'
import { WORLDS } from '../world/worldConfig'
import { destinationForShot, sceneAfterComplete, startingScene } from './cinemaSequence'

describe('selección de cinemáticas', () => {
  it('encadena el despegue con la llegada lunar y continúa en la Luna', () => {
    const first = startingScene('launch-moon')
    expect(first).toBe('launch')
    const arrival = sceneAfterComplete(first, 'launch-moon')
    expect(arrival).toBe('moon')
    expect(sceneAfterComplete(arrival, 'launch-moon')).toBeNull()
    expect(destinationForShot('launch-moon')).toBe('moon')
  })
  it.each(['launch', 'moon', 'mars', 'earth'] as const)(
    'reproduce %s directamente sin enlazar otra escena',
    (shot) => {
      expect(startingScene(shot)).toBe(shot)
      expect(sceneAfterComplete(shot, shot)).toBeNull()
      expect(destinationForShot(shot)).toBe(shot === 'launch' ? 'moon' : shot)
    },
  )
  it.each(['earth', 'moon', 'mars'] as const)(
    'deja al explorador en un acceso transitable del destino %s',
    (worldId) => {
      const world = WORLDS[worldId]
      const point = world.sectors.find(({ id }) => id === 'launch')?.entry
      expect(point).toBeDefined()
      expect(world.canWalk(point![0], point![1])).toBe(true)
    },
  )
})
