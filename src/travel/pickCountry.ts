import type { CountryIndex, Polygon, Ring } from './geo'
import { trips } from '../data/travel'

/**
 * Turning a click on the globe back into a country.
 *
 * The lat/lon derivation here is the inverse of `latLonToVector` in
 * scene/globeGeometry.ts and must stay in step with the copy inside the fragment
 * shader — all three depend on the geometry having been rotated so north is +Y
 * and the prime meridian +Z.
 */
export function pointToLatLon(
  x: number,
  y: number,
  z: number,
  lonSign: number,
) {
  const length = Math.hypot(x, y, z) || 1
  const lat = (Math.asin(Math.min(1, Math.max(-1, y / length))) * 180) / Math.PI
  const lon = ((Math.atan2(x / length, z / length) * 180) / Math.PI) * lonSign
  return { lat, lon }
}

/** Standard ray casting, counting crossings of the horizontal line at `lat`. */
function crossesRing(lon: number, lat: number, ring: Ring) {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const [xi, yi] = ring[i]
    const [xj, yj] = ring[j]
    if (yi > lat !== yj > lat) {
      if (lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside
    }
  }
  return inside
}

/** XOR across every ring — the same even-odd rule the overlay fills with, so a
 *  hole that is drawn empty also tests as a miss. */
function inPolygon(lon: number, lat: number, polygon: Polygon) {
  let inside = false
  for (const ring of polygon) {
    if (crossesRing(lon, lat, ring)) inside = !inside
  }
  return inside
}

/**
 * Only the visited countries are tested — a few dozen rings rather than all 177 —
 * and each polygon's bounds reject before any ring walk, so this is cheap enough
 * to run on pointer move.
 */
export function pickCountry(
  lon: number,
  lat: number,
  index: CountryIndex,
  isoCodes: string[],
): string | null {
  for (const iso of isoCodes) {
    const country = index.get(iso)
    if (!country) continue

    for (let i = 0; i < country.polygons.length; i += 1) {
      const [minLon, minLat, maxLon, maxLat] = country.bounds[i]
      if (lon < minLon || lon > maxLon || lat < minLat || lat > maxLat) continue
      if (inPolygon(lon, lat, country.polygons[i])) return iso
    }
  }
  return null
}

/** First trip listing this country, or null if it is coloured but untravelled. */
export function tripForCountry(iso: string) {
  return trips.find((trip) => trip.countries.includes(iso)) ?? null
}
