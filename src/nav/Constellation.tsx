import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { navItems } from './navItems'
import { labelAnchors, linkNodes, linkState } from './linkBridge'

/**
 * The nav labels themselves are DOM — crisp text, real links, real focus rings —
 * and the connectors are a single SVG layer the scene writes into each frame.
 */
export function Constellation() {
  const labelRefs = useRef(new Map<string, HTMLSpanElement>())

  const measure = useCallback(() => {
    for (const item of navItems) {
      const el = labelRefs.current.get(item.id)
      if (!el) continue
      const rect = el.getBoundingClientRect()
      labelAnchors.set(item.id, {
        x: item.side === 'left' ? rect.right + 10 : rect.left - 10,
        y: rect.top + rect.height / 2,
        side: item.side,
      })
    }
  }, [])

  useLayoutEffect(() => {
    linkState.active = true
    measure()
    return () => {
      linkState.active = false
      labelAnchors.clear()
    }
  }, [measure])

  useEffect(() => {
    window.addEventListener('resize', measure)
    // web fonts land after first paint and move the labels
    document.fonts?.ready.then(measure).catch(() => {})
    const timer = window.setTimeout(measure, 400)
    return () => {
      window.removeEventListener('resize', measure)
      window.clearTimeout(timer)
    }
  }, [measure])

  return (
    <div className="constellation">
      <svg className="constellation__wires" aria-hidden="true">
        {navItems.map((item) => (
          <Wire key={item.id} id={item.id} />
        ))}
      </svg>

      <nav className="constellation__nodes" aria-label="Sections">
        {navItems.map((item) => (
          <Link
            key={item.id}
            to={item.to}
            className={`node node--${item.side}`}
            style={{ top: `${item.y * 100}%` }}
          >
            <span
              className="node__label"
              ref={(el) => {
                if (el) labelRefs.current.set(item.id, el)
                else labelRefs.current.delete(item.id)
              }}
            >
              {item.label}
            </span>
            <span className="node__hint">{item.hint}</span>
            <span className="node__place">{item.place}</span>
          </Link>
        ))}
      </nav>
    </div>
  )
}

function Wire({ id }: { id: string }) {
  const group = useRef<SVGGElement>(null)
  const path = useRef<SVGPathElement>(null)
  const dot = useRef<SVGCircleElement>(null)
  const halo = useRef<SVGCircleElement>(null)

  useLayoutEffect(() => {
    linkNodes.set(id, {
      group: group.current,
      path: path.current,
      dot: dot.current,
      halo: halo.current,
    })
    return () => {
      linkNodes.delete(id)
    }
  }, [id])

  return (
    <g ref={group} className="wire" style={{ opacity: 0 }}>
      <path ref={path} className="wire__line" d="" />
      <circle ref={halo} className="wire__halo" r="7" cx="-50" cy="-50" />
      <circle ref={dot} className="wire__dot" r="2.5" cx="-50" cy="-50" />
    </g>
  )
}
