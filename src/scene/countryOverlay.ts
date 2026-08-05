import * as THREE from 'three'
import type { Country, CountryIndex, Ring } from '../travel/geo'
import {
  categories,
  countries,
  trips,
  OUTLINE_IDLE,
  OUTLINE_SELECTED,
} from '../data/travel'

/**
 * Rasterises the visited countries into an equirectangular canvas that the
 * dither shader samples as a second map.
 *
 * A canvas rather than line geometry on purpose: blended into the albedo before
 * lighting, the fills get posterised and terminator-shaded exactly like land, so
 * they read as part of the bitmap rather than pasted over it. Core WebGL also
 * cannot draw a line wider than 1px, so vector borders were never really on offer.
 *
 * No antimeridian special-casing: Natural Earth already splits Russia, Fiji and
 * the rest at ±180, and the only ring that spans the full width is Antarctica's
 * polar closure, which fills correctly as the bottom band. Add a dataset whose
 * rings genuinely wrap and that assumption needs revisiting.
 */

export const OVERLAY_W = 2048
export const OVERLAY_H = 1024

/** Stroke weights in overlay pixels — the shader's texel snap coarsens these anyway. */
const STROKE_SELECTED = 3.5
const STROKE_IDLE = 1.75
/** How far countries outside the selected trip fade back. */
const UNSELECTED_ALPHA = 0.32

export function createOverlayCanvas() {
  const canvas = document.createElement('canvas')
  canvas.width = OVERLAY_W
  canvas.height = OVERLAY_H
  return canvas
}

export function createOverlayTexture(canvas: HTMLCanvasElement) {
  const texture = new THREE.CanvasTexture(canvas)
  // Drawn top-down in lat order already, so the loader's flip would undo it.
  texture.flipY = false
  // Nearest + no mips keeps the fills as hard-edged as the texel grid they land
  // on, and means the lon discontinuity at ±180 costs no derivative artifact.
  texture.minFilter = THREE.NearestFilter
  texture.magFilter = THREE.NearestFilter
  texture.generateMipmaps = false
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.ClampToEdgeWrapping
  // Matches the diffuse map, so both are linear by the time they are mixed.
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function pathRing(ctx: CanvasRenderingContext2D, ring: Ring) {
  for (let i = 0; i < ring.length; i += 1) {
    const x = ((ring[i][0] + 180) / 360) * OVERLAY_W
    const y = ((90 - ring[i][1]) / 180) * OVERLAY_H
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.closePath()
}

/** One path covering every ring, so evenodd punches the holes out. */
function pathCountry(ctx: CanvasRenderingContext2D, country: Country) {
  ctx.beginPath()
  for (const polygon of country.polygons) {
    for (const ring of polygon) pathRing(ctx, ring)
  }
}

let warned = false

/** Names in the data that the geo asset has no geometry for. */
function reportMissing(index: CountryIndex) {
  if (warned || !import.meta.env.DEV) return
  warned = true

  const missing = new Set<string>()
  for (const iso of Object.keys(countries)) {
    if (!index.has(iso)) missing.add(iso)
  }
  const orphaned = new Set<string>()
  for (const trip of trips) {
    for (const iso of trip.countries) {
      if (!index.has(iso)) missing.add(iso)
      else if (!countries[iso]) orphaned.add(iso)
    }
  }

  if (missing.size) {
    console.warn(
      `[travel] no geometry for: ${[...missing].join(', ')} — check the ISO A3 codes in src/data/travel.ts`,
    )
  }
  if (orphaned.size) {
    console.warn(
      `[travel] in a trip but uncategorised, so they draw an outline with no fill: ${[...orphaned].join(', ')}`,
    )
  }
}

/**
 * Repaints the overlay. Cheap enough (a few ms) to re-run on every selection
 * change, which is why the selected-trip emphasis lives here rather than costing
 * the shader another uniform and another branch per fragment.
 */
export function drawOverlay(
  canvas: HTMLCanvasElement,
  index: CountryIndex,
  selectedTripId: string | null,
) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  reportMissing(index)
  ctx.clearRect(0, 0, OVERLAY_W, OVERLAY_H)

  const fill = new Map(categories.map((category) => [category.id, category.color]))
  const selected = trips.find((trip) => trip.id === selectedTripId) ?? null
  const inSelection = new Set(selected?.countries ?? [])

  for (const [iso, categoryId] of Object.entries(countries)) {
    const country = index.get(iso)
    const color = fill.get(categoryId)
    if (!country || !color) continue

    ctx.globalAlpha = !selected || inSelection.has(iso) ? 1 : UNSELECTED_ALPHA
    pathCountry(ctx, country)
    ctx.fillStyle = color
    ctx.fill('evenodd')
  }

  ctx.globalAlpha = 1
  ctx.lineJoin = 'round'

  // Outlines last so a trip's borders sit above every neighbouring fill, and the
  // selected trip last of all so it wins where two trips share a border.
  for (const trip of trips) {
    if (trip.id === selectedTripId) continue
    strokeTrip(ctx, index, trip.countries, OUTLINE_IDLE, STROKE_IDLE)
  }
  if (selected) {
    strokeTrip(ctx, index, selected.countries, OUTLINE_SELECTED, STROKE_SELECTED)
  }
}

function strokeTrip(
  ctx: CanvasRenderingContext2D,
  index: CountryIndex,
  isoCodes: string[],
  color: string,
  width: number,
) {
  ctx.strokeStyle = color
  ctx.lineWidth = width
  for (const iso of isoCodes) {
    const country = index.get(iso)
    if (!country) continue
    pathCountry(ctx, country)
    ctx.stroke()
  }
}
