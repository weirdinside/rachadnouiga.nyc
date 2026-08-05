import * as THREE from 'three'

export type GlobeFrame = {
  geometry: THREE.BufferGeometry
  /** unit-radius direction for a real latitude/longitude, in globe-local space */
  latLonToVector: (latDeg: number, lonDeg: number) => THREE.Vector3
  /**
   * +1 or -1, whichever way this asset's longitude runs. Anything that inverts
   * latLonToVector needs it — the country overlay shader and the click picker
   * both do, so it travels with the frame rather than staying a local.
   */
  lonSign: number
}

function nearestVertexForUv(
  positions: THREE.BufferAttribute | THREE.InterleavedBufferAttribute,
  uvs: THREE.BufferAttribute | THREE.InterleavedBufferAttribute,
  targetU: number,
  targetV: number,
) {
  let best = Infinity
  let index = 0
  for (let i = 0; i < uvs.count; i += 1) {
    const du = uvs.getX(i) - targetU
    const dv = uvs.getY(i) - targetV
    const d = du * du + dv * dv
    if (d < best) {
      best = d
      index = i
    }
  }
  return new THREE.Vector3(
    positions.getX(index),
    positions.getY(index),
    positions.getZ(index),
  )
}

/**
 * The GLB arrives wrapped in a Sketchfab node chain with axis flips and a 100x
 * scale, so rather than assume an orientation we bake the world matrix down,
 * normalise to unit radius, and then *measure* the sphere's own frame from the
 * UVs: the equator at u=0.5 gives the prime meridian, u=0.75 gives the sign of
 * increasing longitude, and v=0.75 gives which way is north. Anchors placed by
 * real lat/lon then land where they should regardless of how the asset was
 * authored.
 */
export function buildGlobeFrame(scene: THREE.Object3D): GlobeFrame {
  scene.updateMatrixWorld(true)

  let source: THREE.Mesh | null = null
  scene.traverse((child) => {
    if (!source && (child as THREE.Mesh).isMesh) source = child as THREE.Mesh
  })
  if (!source) throw new Error('earth.glb contains no mesh')

  const mesh = source as THREE.Mesh
  const geometry = mesh.geometry.clone()
  geometry.applyMatrix4(mesh.matrixWorld)
  geometry.computeBoundingSphere()

  const sphere = geometry.boundingSphere!
  geometry.translate(-sphere.center.x, -sphere.center.y, -sphere.center.z)
  geometry.scale(1 / sphere.radius, 1 / sphere.radius, 1 / sphere.radius)
  geometry.computeBoundingSphere()
  geometry.computeVertexNormals()

  const positions = geometry.getAttribute('position')
  const uvs = geometry.getAttribute('uv')

  const prime = nearestVertexForUv(positions, uvs, 0.5, 0.5).normalize()
  // the shader mirrors u, so the meridian shown 90° east of prime sits at 0.25
  const quarter = nearestVertexForUv(positions, uvs, 0.25, 0.5).normalize()
  // paired with the texture's flipY, v=0.25 lands in the northern hemisphere
  const upper = nearestVertexForUv(positions, uvs, 0.5, 0.25).normalize()

  // north = the part of a mid-latitude, prime-meridian point that is not prime
  const north = upper
    .clone()
    .addScaledVector(prime, -upper.dot(prime))
    .normalize()

  const east = new THREE.Vector3().crossVectors(north, prime).normalize()
  const lonSign = east.dot(quarter) >= 0 ? 1 : -1

  // Rotate the measured frame onto the world axes — north to +Y, the prime
  // meridian to +Z — so the sphere stands upright however the asset was
  // authored, and the idle spin runs about the real polar axis.
  const align = new THREE.Matrix4().makeBasis(east, north, prime).transpose()
  geometry.applyMatrix4(align)
  geometry.computeVertexNormals()

  const latLonToVector = (latDeg: number, lonDeg: number) => {
    const lat = THREE.MathUtils.degToRad(latDeg)
    const lon = THREE.MathUtils.degToRad(lonDeg) * lonSign
    return new THREE.Vector3(
      Math.cos(lat) * Math.sin(lon),
      Math.sin(lat),
      Math.cos(lat) * Math.cos(lon),
    )
  }

  return { geometry, latLonToVector, lonSign }
}
