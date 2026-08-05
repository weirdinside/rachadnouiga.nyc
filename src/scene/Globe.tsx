import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { createDitherMaterial } from './ditherMaterial'
import { buildGlobeFrame } from './globeGeometry'
import {
  createOverlayCanvas,
  createOverlayTexture,
  drawOverlay,
} from './countryOverlay'
import { navItems } from '../nav/navItems'
import { labelAnchors, linkNodes, linkState } from '../nav/linkBridge'
import { countries } from '../data/travel'
import { pickCountry, pointToLatLon, tripForCountry } from '../travel/pickCountry'
import type { CountryIndex } from '../travel/geo'

const AXIS_X = new THREE.Vector3(1, 0, 0)
const AXIS_Y = new THREE.Vector3(0, 1, 0)
const IDLE_SPIN = 0.045
const MAX_TILT = 0.62
const ANCHOR_RADIUS = 1.004
/** longitude facing the camera on first paint */
const OPENING_LON = -52
/** how much bigger the globe sits on the travel route than on home */
const TRAVEL_SCALE = 1.32

export type GlobeMode = 'home' | 'parked' | 'travel'

export type DragState = {
  /** total pointer travel of the current gesture, in px */
  distance: number
  spinVelocity: number
  tiltVelocity: number
  dragging: boolean
}

type GlobeProps = {
  drag: React.RefObject<DragState>
  mode: GlobeMode
  onSelect: () => void
  /** country outlines, once the travel route has fetched them */
  index: CountryIndex | null
  selectedTripId: string | null
  onSelectTrip: (id: string | null) => void
}

export function Globe({
  drag,
  mode,
  onSelect,
  index,
  selectedTripId,
  onSelectTrip,
}: GlobeProps) {
  const groupRef = useRef<THREE.Group>(null)

  const { scene } = useGLTF('/earth.glb')
  const map = useTexture('/earth-color.jpg')
  const { size, camera } = useThree()

  const frame = useMemo(() => buildGlobeFrame(scene), [scene])

  // Open on the Atlantic: five of the six anchors are on the near face, and
  // the sixth swings into view within a few seconds of idle drift.
  const initialSpin = useMemo(() => {
    const v = frame.latLonToVector(0, OPENING_LON)
    return Math.atan2(-v.x, v.z)
  }, [frame])

  const spin = useRef(initialSpin)
  const tilt = useRef(0.16)
  const settled = useRef(false)

  const { material, uniforms } = useMemo(() => {
    map.colorSpace = THREE.SRGBColorSpace
    map.wrapS = THREE.RepeatWrapping
    // This map is stored with the north pole along the bottom edge, so the
    // loader's default flip is the one that lands it the right way up.
    map.flipY = true
    map.anisotropy = 4
    map.needsUpdate = true
    return createDitherMaterial(map)
  }, [map])

  useEffect(() => () => material.dispose(), [material])

  useEffect(() => {
    uniforms.uLonSign.value = frame.lonSign
  }, [uniforms, frame])

  // One canvas and one texture for the life of the scene; selection changes
  // repaint it in place rather than allocating a new GPU texture each time.
  const overlay = useMemo(() => {
    const canvas = createOverlayCanvas()
    return { canvas, texture: createOverlayTexture(canvas) }
  }, [])

  useEffect(() => () => overlay.texture.dispose(), [overlay])

  // Bound up front, while the canvas is still blank. An unbound sampler2D reads
  // as (0,0,0,1) — opaque black — so leaving this until the geo fetch lands would
  // black the globe out for the whole of that first trip to /travel.
  useEffect(() => {
    uniforms.uOverlay.value = overlay.texture
  }, [overlay, uniforms])

  useEffect(() => {
    if (!index) return
    drawOverlay(overlay.canvas, index, selectedTripId)
    overlay.texture.needsUpdate = true
  }, [index, selectedTripId, overlay])

  /** ISO codes worth hit-testing — the coloured ones, not all 177. */
  const visited = useMemo(() => Object.keys(countries), [])

  const inverse = useMemo(() => new THREE.Matrix4(), [])

  const anchors = useMemo(
    () =>
      navItems.map((item) => ({
        id: item.id,
        local: frame
          .latLonToVector(item.lat, item.lon)
          .multiplyScalar(ANCHOR_RADIUS),
      })),
    [frame],
  )

  const scratch = useMemo(
    () => ({
      world: new THREE.Vector3(),
      normal: new THREE.Vector3(),
      toCamera: new THREE.Vector3(),
      center: new THREE.Vector3(),
      quat: new THREE.Quaternion(),
      spinQuat: new THREE.Quaternion(),
    }),
    [],
  )

  // Keep the dither cells the same physical size on retina displays.
  useEffect(() => {
    uniforms.uPixel.value = window.devicePixelRatio > 1.5 ? 5 : 3
  }, [uniforms])

  useFrame((_, delta) => {
    const group = groupRef.current
    if (!group) return
    const step = Math.min(delta, 0.05)

    spin.current += drag.current.spinVelocity + IDLE_SPIN * step
    tilt.current = THREE.MathUtils.clamp(
      tilt.current + drag.current.tiltVelocity,
      -MAX_TILT,
      MAX_TILT,
    )

    if (!drag.current.dragging) {
      drag.current.spinVelocity *= 0.93
      drag.current.tiltVelocity *= 0.9
      if (Math.abs(drag.current.spinVelocity) < 1e-5) drag.current.spinVelocity = 0
      if (Math.abs(drag.current.tiltVelocity) < 1e-5) drag.current.tiltVelocity = 0
    }

    scratch.quat.setFromAxisAngle(AXIS_X, tilt.current)
    scratch.spinQuat.setFromAxisAngle(AXIS_Y, spin.current)
    group.quaternion.copy(scratch.quat).multiply(scratch.spinQuat)

    // Home keeps the globe centred; travel centres it and pushes it larger still;
    // on wide windows every other route parks it off in the margin, clear of the
    // text column.
    const compact = size.width < 900
    const halfHeight =
      camera.position.z *
      Math.tan(THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov / 2))
    const halfWidth = halfHeight * (size.width / size.height)

    const parked = mode === 'parked'
    const travel = mode === 'travel'

    // On compact widths there is no margin to park in, so the globe stays
    // centred and drops back into the background instead of moving aside.
    const targetScale = travel
      ? compact
        ? 1
        : TRAVEL_SCALE
      : parked
        ? compact
          ? 0.5
          : 0.62
        : 1
    const targetX = parked && !compact ? halfWidth * 0.78 : 0
    const targetY = parked && !compact ? halfHeight * 0.06 : 0
    // Compact never gets full brightness: there the globe is always behind
    // content rather than beside it, travel route included.
    const targetDim = parked ? (compact ? 0.26 : 0.42) : compact ? 0.5 : 1
    // The countries only come up once the globe is actually enlarged and centred —
    // this shares the same easing, so the fade tracks the move rather than racing it.
    const targetOverlay = travel ? 1 : 0

    // A deep link straight to a subpage should open with the globe already
    // parked rather than sliding in from the middle of the page.
    if (!settled.current) {
      settled.current = true
      group.scale.setScalar(targetScale)
      group.position.set(targetX, targetY, 0)
      uniforms.uDim.value = targetDim
      // uOverlayMix is deliberately left to ease from 0 even on a deep link, so
      // the countries always arrive as a reveal rather than being there already.
    }

    const ease = 1 - Math.pow(0.0035, step)
    group.scale.setScalar(
      THREE.MathUtils.lerp(group.scale.x, targetScale, ease),
    )
    group.position.x = THREE.MathUtils.lerp(group.position.x, targetX, ease)
    group.position.y = THREE.MathUtils.lerp(group.position.y, targetY, ease)
    uniforms.uDim.value = THREE.MathUtils.lerp(
      uniforms.uDim.value,
      targetDim,
      ease,
    )
    uniforms.uOverlayMix.value = THREE.MathUtils.lerp(
      uniforms.uOverlayMix.value,
      targetOverlay,
      ease,
    )

    if (!linkState.active) return

    group.updateMatrixWorld()
    scratch.center.setFromMatrixPosition(group.matrixWorld)

    for (const anchor of anchors) {
      const nodes = linkNodes.get(anchor.id)
      const label = labelAnchors.get(anchor.id)
      if (!nodes?.group || !nodes.path || !label) continue

      scratch.world.copy(anchor.local).applyMatrix4(group.matrixWorld)
      scratch.normal.subVectors(scratch.world, scratch.center).normalize()
      scratch.toCamera.subVectors(camera.position, scratch.world).normalize()
      const facing = scratch.normal.dot(scratch.toCamera)

      scratch.world.project(camera)
      const x = (scratch.world.x * 0.5 + 0.5) * size.width
      const y = (1 - (scratch.world.y * 0.5 + 0.5)) * size.height

      const stub = label.side === 'left' ? 26 : -26
      const elbowX = label.x + stub
      nodes.path.setAttribute(
        'd',
        `M ${label.x.toFixed(1)} ${label.y.toFixed(1)} L ${elbowX.toFixed(1)} ${label.y.toFixed(1)} L ${x.toFixed(1)} ${y.toFixed(1)}`,
      )
      nodes.dot?.setAttribute('cx', x.toFixed(1))
      nodes.dot?.setAttribute('cy', y.toFixed(1))
      nodes.halo?.setAttribute('cx', x.toFixed(1))
      nodes.halo?.setAttribute('cy', y.toFixed(1))

      const opacity = THREE.MathUtils.smoothstep(facing, 0.02, 0.3)
      nodes.group.style.opacity = opacity.toFixed(3)
    }
  })

  return (
    <group ref={groupRef}>
      <mesh
        geometry={frame.geometry}
        material={material}
        onClick={(event) => {
          event.stopPropagation()
          // A drag that happens to end on the globe is not a click.
          if (drag.current.distance >= 6) return

          if (mode !== 'travel') {
            onSelect()
            return
          }

          const group = groupRef.current
          if (!group || !index) return

          // World hit -> globe-local -> real lat/lon, the same inverse the shader
          // does per fragment.
          inverse.copy(group.matrixWorld).invert()
          const local = event.point.clone().applyMatrix4(inverse)
          const { lat, lon } = pointToLatLon(
            local.x,
            local.y,
            local.z,
            frame.lonSign,
          )

          const iso = pickCountry(lon, lat, index, visited)
          const trip = iso ? tripForCountry(iso) : null
          // Clicking empty ocean clears; clicking a country with no trip leaves
          // the current selection alone rather than blanking it confusingly.
          if (trip) onSelectTrip(trip.id)
          else if (!iso) onSelectTrip(null)
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'grab'
        }}
        onPointerOut={() => {
          document.body.style.cursor = ''
        }}
      />
    </group>
  )
}

useGLTF.preload('/earth.glb')
