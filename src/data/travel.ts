/**
 * Everything the travel globe draws, in one place.
 *
 * Two independent axes, deliberately:
 *   `countries` says what a place *means* to me — that drives its fill colour and
 *   the legend. `trips` groups places into a journey — that drives the border
 *   outline and the blurb. A country can therefore be "lived" while belonging to
 *   a trip outlined as something else, which is usually how it actually went.
 *
 * PLACEHOLDER DATA. The system is real; the history is not. Replace the entries
 * below — adding a country is one ISO A3 code, and anything listed here must
 * exist in public/countries-110m.geo.json or it is skipped with a dev warning.
 */

export type CategoryId = 'lived' | 'visited' | 'transited' | 'family'

export type Category = {
  id: CategoryId
  label: string
  /** the sub-key line under the legend swatch */
  note: string
  /** Fills survive a 5-level-per-channel posterise, so these are chosen far
   *  apart in hue and kept bright enough to read against the night side. */
  color: string
}

export const categories: Category[] = [
  {
    id: 'lived',
    label: 'Lived',
    note: 'Had an address here',
    color: '#ff6b2c',
  },
  {
    id: 'family',
    label: 'Family',
    note: 'Roots and relatives',
    color: '#f2c14e',
  },
  {
    id: 'visited',
    label: 'Visited',
    note: 'Real time on the ground',
    color: '#6fd6e8',
  },
  {
    id: 'transited',
    label: 'Transited',
    note: 'Layover, border, passed through',
    color: '#7d86a8',
  },
]

/**
 * ISO A3 -> what the place means. Codes are matched against the `iso` property
 * in the geo asset, which is pre-normalised so France and Norway resolve.
 */
export const countries: Record<string, CategoryId> = {
  USA: 'lived',
  MAR: 'family',
  VNM: 'visited',
  JPN: 'visited',
  FRA: 'transited',
}

export type Trip = {
  id: string
  title: string
  period: string
  /** the blurb window copy — what the trip actually was */
  blurb: string
  /** ISO A3 codes grouped into this journey */
  countries: string[]
}

export const trips: Trip[] = [
  {
    id: 'morocco',
    title: 'Morocco',
    period: 'PLACEHOLDER',
    blurb:
      'Placeholder. Where the family is from, and the trip that gets repeated most often. Replace this with the real thing.',
    countries: ['MAR', 'FRA'],
  },
  {
    id: 'southeast-asia',
    title: 'Southeast Asia',
    period: 'PLACEHOLDER',
    blurb:
      'Placeholder. Ho Chi Minh City and onward — the long-haul trip that the hobbies nav item points at.',
    countries: ['VNM'],
  },
  {
    id: 'japan',
    title: 'Japan',
    period: 'PLACEHOLDER',
    blurb:
      'Placeholder. Swap in a real trip, or delete this entry entirely — the page renders whatever is in this array.',
    countries: ['JPN'],
  },
]

/** Colour a trip outline takes when it is the selected one. */
export const OUTLINE_SELECTED = '#ecebe8'
/** …and when another trip is selected, or none is. */
export const OUTLINE_IDLE = 'rgba(236, 235, 232, 0.28)'
