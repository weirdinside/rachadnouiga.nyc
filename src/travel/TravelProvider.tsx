import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { loadCountries } from './geo'
import type { CountryIndex } from './geo'
import { TravelContext } from './travelContext'
import type { TravelStatus } from './travelContext'

type TravelProviderProps = {
  /** Set while the travel route is showing. */
  active: boolean
  children: ReactNode
}

export function TravelProvider({ active, children }: TravelProviderProps) {
  const [index, setIndex] = useState<CountryIndex | null>(null)
  const [status, setStatus] = useState<TravelStatus>('idle')
  const [selectedTripId, setSelectedTripId] = useState<string | null>(null)
  const started = useRef(false)

  // The geo asset is 173KB, so it is fetched the first time the travel route is
  // reached and never on the home page.
  useEffect(() => {
    if (!active || started.current) return
    started.current = true
    setStatus('loading')

    let cancelled = false
    loadCountries()
      .then((loaded) => {
        if (cancelled) return
        setIndex(loaded)
        setStatus('ready')
      })
      .catch((error: unknown) => {
        console.error('[travel] could not load country outlines', error)
        if (cancelled) return
        // loadCountries drops its cached promise on failure, so allow a retry
        // the next time the route is entered.
        started.current = false
        setStatus('error')
      })

    return () => {
      cancelled = true
    }
  }, [active])

  // Leaving the route clears the selection, so coming back opens neutral rather
  // than mid-story on whatever was last clicked. Adjusted during render rather
  // than from an effect — this is a reaction to a prop changing, not a sync with
  // anything external. https://react.dev/learn/you-might-not-need-an-effect
  const [wasActive, setWasActive] = useState(active)
  if (wasActive !== active) {
    setWasActive(active)
    if (!active) setSelectedTripId(null)
  }

  const select = useCallback((id: string | null) => {
    setSelectedTripId((current) => (current === id ? null : id))
  }, [])

  const value = useMemo(
    () => ({ index, status, selectedTripId, select, active }),
    [index, status, selectedTripId, select, active],
  )

  return <TravelContext.Provider value={value}>{children}</TravelContext.Provider>
}
