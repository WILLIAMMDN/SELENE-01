import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useWorld } from './worldConfig'

export const FLYOVER_DURATION = 12

type Point = { x: number; z: number; height: number; lookX: number; lookZ: number }
const EARTH: Point[] = [
  { x: -32, z: 92, height: 35, lookX: 0, lookZ: 18 },
  { x: -13, z: 40, height: 23, lookX: 16, lookZ: -9 },
  { x: 49, z: 8, height: 30, lookX: 51, lookZ: -55 },
]
const MARS: Point[] = [
  { x: -35, z: 95, height: 34, lookX: 0, lookZ: 12 },
  { x: 17, z: 47, height: 24, lookX: 55, lookZ: -17 },
  { x: 71, z: -2, height: 29, lookX: 54, lookZ: -59 },
]

function interpolate(points: Point[], progress: number) {
  const segment = Math.min(points.length - 2, Math.floor(progress * (points.length - 1)))
  const local = Math.min(1, progress * (points.length - 1) - segment)
  const smooth = local * local * (3 - 2 * local)
  const a = points[segment],
    b = points[segment + 1]
  return {
    x: THREE.MathUtils.lerp(a.x, b.x, smooth),
    z: THREE.MathUtils.lerp(a.z, b.z, smooth),
    height: THREE.MathUtils.lerp(a.height, b.height, smooth),
    lookX: THREE.MathUtils.lerp(a.lookX, b.lookX, smooth),
    lookZ: THREE.MathUtils.lerp(a.lookZ, b.lookZ, smooth),
  }
}

export default function FlyoverDirector({ onComplete }: { onComplete: () => void }) {
  const world = useWorld()
  const { camera } = useThree()
  const seconds = useRef(0)
  const finished = useRef(false)
  const complete = useRef(onComplete)
  complete.current = onComplete
  useEffect(() => {
    seconds.current = 0
    finished.current = false
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = 52
      camera.updateProjectionMatrix()
    }
  }, [camera, world.id])
  useFrame((_, delta) => {
    if (finished.current) return
    seconds.current = Math.min(FLYOVER_DURATION, seconds.current + Math.min(delta, 0.1))
    const pose = interpolate(world.id === 'mars' ? MARS : EARTH, seconds.current / FLYOVER_DURATION)
    camera.position.set(pose.x, world.height(pose.x, pose.z) + pose.height, pose.z)
    camera.lookAt(pose.lookX, world.height(pose.lookX, pose.lookZ) + 2, pose.lookZ)
    if (seconds.current >= FLYOVER_DURATION) {
      finished.current = true
      queueMicrotask(() => complete.current())
    }
  })
  return null
}
