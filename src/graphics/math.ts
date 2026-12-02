import * as THREE from 'three'

export type Transform = { x: number; y: number; z: number; rotation: number; scale: number }

export const INITIAL_TRANSFORM: Transform = { x: 0, y: 0, z: 0, rotation: 0, scale: 1 }

/** The same T · R · S composition used by Object3D.updateMatrix(). */
export function transformMatrix(transform: Transform) {
  return new THREE.Matrix4().compose(
    new THREE.Vector3(transform.x, transform.y, transform.z),
    new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(0, 1, 0),
      THREE.MathUtils.degToRad(transform.rotation),
    ),
    new THREE.Vector3(transform.scale, transform.scale, transform.scale),
  )
}

export function projectedHeight(height: number, distance: number, fovDegrees: number) {
  return height / (2 * distance * Math.tan(THREE.MathUtils.degToRad(fovDegrees) / 2))
}
