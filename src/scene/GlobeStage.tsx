import { Suspense, useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useNavigate } from 'react-router-dom'
import * as THREE from 'three'
import { Globe } from './Globe'
import type { DragState, GlobeMode } from './Globe'
import { useTravel } from '../travel/travelContext'

function ResponsiveCamera() {
  const { camera, size } = useThree()

  useFrame(() => {
    const compact = size.width < 900
    const target = compact ? 8.2 : 7.3
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, target, 0.08)
    camera.lookAt(0, 0, 0)
  })

  return null
}

type GlobeStageProps = {
  mode: GlobeMode
}

export function GlobeStage({ mode }: GlobeStageProps) {
  const navigate = useNavigate()
  const { index, selectedTripId, select } = useTravel()
  // Parked is the only mode where the globe is scenery rather than something to
  // grab — home and travel are both interactive.
  const interactive = mode !== 'parked'
  const drag = useRef<DragState>({
    distance: 0,
    spinVelocity: 0,
    tiltVelocity: 0,
    dragging: false,
  })
  const pointer = useRef({ x: 0, y: 0, id: -1 })
  const detach = useRef<(() => void) | null>(null)

  useEffect(
    () => () => {
      detach.current?.()
      document.body.style.cursor = ''
    },
    [],
  )

  // Deliberately no setPointerCapture here: capturing on the wrapper would
  // divert pointerup away from the canvas, and r3f needs it to raise the click
  // that takes you to /special.
  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || detach.current) return
    pointer.current = { x: event.clientX, y: event.clientY, id: event.pointerId }
    drag.current.distance = 0
    drag.current.dragging = true
    drag.current.spinVelocity = 0
    drag.current.tiltVelocity = 0
    document.body.style.cursor = 'grabbing'

    const onMove = (move: PointerEvent) => {
      if (move.pointerId !== pointer.current.id) return
      const dx = move.clientX - pointer.current.x
      const dy = move.clientY - pointer.current.y
      pointer.current.x = move.clientX
      pointer.current.y = move.clientY
      drag.current.distance += Math.abs(dx) + Math.abs(dy)
      drag.current.spinVelocity = dx * 0.005
      drag.current.tiltVelocity = dy * 0.004
    }

    const onEnd = (end: PointerEvent) => {
      if (end.pointerId !== pointer.current.id) return
      drag.current.dragging = false
      pointer.current.id = -1
      document.body.style.cursor = ''
      detach.current?.()
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onEnd)
    window.addEventListener('pointercancel', onEnd)
    detach.current = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onEnd)
      window.removeEventListener('pointercancel', onEnd)
      detach.current = null
    }
  }

  return (
    <div
      className={`stage${mode === 'parked' ? ' stage--parked' : ''}${
        mode === 'travel' ? ' stage--travel' : ''
      }`}
      onPointerDown={handlePointerDown}
    >
      <div className="stage__glow" aria-hidden="true" />
      <Canvas
        dpr={[1, 2]}
        gl={{ antialias: false, alpha: true }}
        camera={{ position: [0, 0, 7.3], fov: 34, near: 0.1, far: 40 }}
      >
        <ResponsiveCamera />
        <Suspense fallback={null}>
          <Globe
            drag={drag}
            mode={mode}
            onSelect={() => navigate('/travel')}
            index={index}
            selectedTripId={selectedTripId}
            onSelectTrip={select}
          />
        </Suspense>
      </Canvas>
    </div>
  )
}
