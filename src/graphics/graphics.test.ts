import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { Matrix4, Vector3 } from 'three'
import { INITIAL_TRANSFORM, projectedHeight, transformMatrix } from './math'
import { GAME_MATH_SNIPPETS, TECHNIQUES } from './techniques'

describe('graphics education data', () => {
  it('keeps every explanation traceable to existing project files', () => {
    expect(new Set(TECHNIQUES.map(({ id }) => id)).size).toBe(TECHNIQUES.length)
    for (const item of TECHNIQUES) {
      expect(item.explore.es.length).toBeGreaterThan(20)
      expect(item.explore.en.length).toBeGreaterThan(20)
      expect(item.source.length).toBeGreaterThan(0)
      item.source.forEach((path) => expect(existsSync(resolve(path)), path).toBe(true))
      expect(existsSync(resolve(item.snippet.file)), item.snippet.file).toBe(true)
      expect(item.snippet.code.trim().length).toBeGreaterThan(20)
      expect(item.reference.url).toMatch(/^https:\/\//)
    }
    expect(GAME_MATH_SNIPPETS.length).toBeGreaterThan(0)
    for (const snippet of GAME_MATH_SNIPPETS) {
      expect(existsSync(resolve(snippet.file)), snippet.file).toBe(true)
      expect(snippet.code.trim().length).toBeGreaterThan(20)
    }
  })

  it('uses animation clips actually contained in the TARS GLB', () => {
    const bytes = readFileSync(resolve('public/models/companions/tars_selene01.glb'))
    const jsonLength = bytes.readUInt32LE(12)
    const gltf = JSON.parse(bytes.subarray(20, 20 + jsonLength).toString('utf8')) as {
      animations?: { name: string }[]
    }
    expect(gltf.animations?.map(({ name }) => name)).toContain('TARS_Idle')
    expect(gltf.animations?.map(({ name }) => name)).toContain('TARS_Walk')
  })
})

describe('observable mathematics', () => {
  it('composes translation, Y rotation and uniform scale in displayed order', () => {
    const matrix = transformMatrix({ x: 2, y: 3, z: 4, rotation: 90, scale: 2 })
    const point = new Vector3(1, 0, 0).applyMatrix4(matrix)
    expect(point.x).toBeCloseTo(2)
    expect(point.y).toBeCloseTo(3)
    expect(point.z).toBeCloseTo(2)
    expect(transformMatrix(INITIAL_TRANSFORM).equals(new Matrix4())).toBe(true)
  })

  it('shrinks apparent size with distance and field of view', () => {
    expect(projectedHeight(2, 8, 50)).toBeCloseTo(projectedHeight(2, 4, 50) / 2)
    expect(projectedHeight(2, 4, 80)).toBeLessThan(projectedHeight(2, 4, 50))
  })
})
