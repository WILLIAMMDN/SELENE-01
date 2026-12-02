import { describe, expect, it } from 'vitest'
import { sceneAfterComplete, startingScene } from './cinemaSequence'

describe('selección de cinemáticas', () => {
  it('encadena el despegue con la llegada lunar y termina después de la llegada', () => {
    const first = startingScene('launch-moon')
    expect(first).toBe('launch')
    const arrival = sceneAfterComplete(first, 'launch-moon')
    expect(arrival).toBe('moon')
    expect(sceneAfterComplete(arrival, 'launch-moon')).toBeNull()
  })
  it.each(['launch', 'moon', 'mars', 'earth'] as const)(
    'reproduce %s directamente sin enlazar otra escena',
    (shot) => {
      expect(startingScene(shot)).toBe(shot)
      expect(sceneAfterComplete(shot, shot)).toBeNull()
    },
  )
})
