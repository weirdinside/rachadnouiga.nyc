/**
 * Shared, non-reactive channel between the WebGL scene and the SVG connector
 * overlay. The scene projects each globe anchor to screen space every frame and
 * writes straight into the SVG DOM nodes registered here — going through React
 * state at 60fps would be far more expensive than the drawing itself.
 */

export type LinkNodes = {
  group: SVGGElement | null
  path: SVGPathElement | null
  dot: SVGCircleElement | null
  halo: SVGCircleElement | null
}

export type LabelAnchor = {
  x: number
  y: number
  side: 'left' | 'right'
}

export const linkNodes = new Map<string, LinkNodes>()
export const labelAnchors = new Map<string, LabelAnchor>()

/** Set while the overlay is mounted (home route only) so the scene can skip work. */
export const linkState = { active: false }

export function registerLink(id: string, nodes: LinkNodes) {
  linkNodes.set(id, nodes)
  return () => {
    linkNodes.delete(id)
  }
}
