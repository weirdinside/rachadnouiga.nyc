/**
 * Loads the country outlines the travel globe draws.
 *
 * public/countries-110m.geo.json is Natural Earth 1:110m admin-0, stripped to
 * `iso` + `name` + geometry and rounded to 2dp (0.01° is ~1/17th of a pixel on
 * the 2048px-wide overlay, so nothing visible is lost — it takes the asset from
 * 838KB to 173KB). The ISO codes are pre-normalised: Natural Earth stores "-99"
 * for France, Norway, Kosovo, N. Cyprus and Somaliland, so those were resolved
 * against ADM0_A3 during preparation rather than at runtime.
 *
 * Fetched lazily and only from the travel route, so the home page never pays for it.
 */

/** [lon, lat] */
export type Point = [number, number]
export type Ring = Point[]
/** outer ring first, holes after — GeoJSON's own convention */
export type Polygon = Ring[]

export type Country = {
  iso: string
  name: string
  polygons: Polygon[]
  /** [minLon, minLat, maxLon, maxLat] per polygon, for cheap hit rejection */
  bounds: [number, number, number, number][]
}

export type CountryIndex = Map<string, Country>

type RawFeature = {
  properties: { iso: string; name: string }
  geometry:
    | { type: 'Polygon'; coordinates: Point[][] }
    | { type: 'MultiPolygon'; coordinates: Point[][][] }
}

function boundsOf(polygon: Polygon): [number, number, number, number] {
  let minLon = Infinity
  let minLat = Infinity
  let maxLon = -Infinity
  let maxLat = -Infinity
  // The outer ring encloses any holes, so it alone bounds the polygon.
  for (const [lon, lat] of polygon[0]) {
    if (lon < minLon) minLon = lon
    if (lon > maxLon) maxLon = lon
    if (lat < minLat) minLat = lat
    if (lat > maxLat) maxLat = lat
  }
  return [minLon, minLat, maxLon, maxLat]
}

/** Flatten Polygon and MultiPolygon into one shape so callers never branch. */
function toCountry(feature: RawFeature): Country {
  const { iso, name } = feature.properties
  const polygons =
    feature.geometry.type === 'Polygon'
      ? [feature.geometry.coordinates]
      : feature.geometry.coordinates

  return { iso, name, polygons, bounds: polygons.map(boundsOf) }
}

let pending: Promise<CountryIndex> | null = null

/** Cached across mounts — the asset is immutable, so one fetch per session. */
export function loadCountries(): Promise<CountryIndex> {
  pending ??= fetch('/countries-110m.geo.json')
    .then((response) => {
      if (!response.ok) {
        throw new Error(`countries-110m.geo.json: ${response.status}`)
      }
      return response.json() as Promise<{ features: RawFeature[] }>
    })
    .then((data) => {
      const index: CountryIndex = new Map()
      for (const feature of data.features) {
        const country = toCountry(feature)
        index.set(country.iso, country)
      }
      return index
    })
    .catch((error) => {
      // Let the next mount retry rather than caching a rejected promise.
      pending = null
      throw error
    })

  return pending
}
