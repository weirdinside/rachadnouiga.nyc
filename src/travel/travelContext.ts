import { createContext, useContext } from 'react'
import type { CountryIndex } from './geo'

export type TravelStatus = 'idle' | 'loading' | 'ready' | 'error'

export type TravelValue = {
  /** Country geometry, once the lazy fetch has landed. */
  index: CountryIndex | null
  status: TravelStatus
  selectedTripId: string | null
  select: (id: string | null) => void
  /** True while the travel route is showing — gates both the fetch and the overlay. */
  active: boolean
}

/**
 * The scene lives in App, above the router outlet, so the globe and the travel
 * page cannot pass this between them as props — they are siblings. Hence a
 * context rather than lifting state into either one.
 */
export const TravelContext = createContext<TravelValue>({
  index: null,
  status: 'idle',
  selectedTripId: null,
  select: () => {},
  active: false,
})

export function useTravel() {
  return useContext(TravelContext)
}
