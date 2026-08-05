import { Link } from 'react-router-dom'
import { categories, countries, trips } from '../data/travel'
import { useTravel } from '../travel/travelContext'
import { useMediaQuery } from '../hooks/useMediaQuery'

/**
 * The globe itself is rendered by GlobeStage up in App — this page is only the
 * furniture around it: the trip rail, the legend, and the blurb for whatever is
 * selected. Selection is shared through the travel context because the two live
 * in different branches of the tree.
 */
export function Travel() {
  const compact = useMediaQuery('(max-width: 900px)')
  const { selectedTripId, select, status } = useTravel()
  const selected = trips.find((trip) => trip.id === selectedTripId) ?? null

  if (compact) return <TravelList />

  return (
    <div className="travel">
      <header className="travel__id">
        <p className="travel__eyebrow">Hobbies / Travel</p>
        <h1 className="travel__title">Where I&rsquo;ve been</h1>
        {status === 'error' ? (
          <p className="travel__note">
            The country outlines didn&rsquo;t load. The globe still spins.
          </p>
        ) : (
          <p className="travel__note">
            Pick a trip, or click a country on the globe.
          </p>
        )}
      </header>

      <nav className="triplist" aria-label="Trips">
        {trips.map((trip) => (
          <button
            key={trip.id}
            type="button"
            className={`trip${trip.id === selectedTripId ? ' is-active' : ''}`}
            onClick={() => select(trip.id)}
            aria-pressed={trip.id === selectedTripId}
          >
            <span className="trip__title">{trip.title}</span>
            <span className="trip__period">{trip.period}</span>
          </button>
        ))}
      </nav>

      {selected ? (
        <aside className="blurb" aria-live="polite">
          <p className="blurb__period">{selected.period}</p>
          <h2 className="blurb__title">{selected.title}</h2>
          <p className="blurb__body">{selected.blurb}</p>
          <ul className="chips">
            {selected.countries.map((iso) => (
              <li key={iso} className="chip">
                {iso}
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="blurb__close"
            onClick={() => select(null)}
          >
            close
          </button>
        </aside>
      ) : null}

      <Legend />

      <footer className="travel__foot">
        <Link to="/hobbies" className="travel__back">
          back to hobbies
        </Link>
      </footer>
    </div>
  )
}

function Legend() {
  return (
    <div className="legend">
      <p className="legend__title">What the colours mean</p>
      <ul className="legend__items">
        {categories.map((category) => (
          <li key={category.id} className="legend__item">
            <span
              className="legend__swatch"
              style={{ background: category.color }}
              aria-hidden="true"
            />
            <span className="legend__label">{category.label}</span>
            <span className="legend__note">{category.note}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * Below 900px the globe is scenery behind the content and far too small to aim
 * at, so the trips become cards instead — the same swap Home makes from the
 * constellation to the stacklist.
 */
function TravelList() {
  const byCategory = new Map(categories.map((c) => [c.id, c]))

  return (
    <article className="page">
      <header className="page__head">
        <p className="page__eyebrow">Hobbies / Travel</p>
        <h1 className="page__title">Where I&rsquo;ve been</h1>
      </header>
      <div className="page__body">
        <ul className="cards">
          {trips.map((trip) => (
            <li key={trip.id} className="card">
              <div className="card__head">
                <h2 className="card__name">{trip.title}</h2>
              </div>
              <p className="card__period">{trip.period}</p>
              <p className="card__body">{trip.blurb}</p>
              <ul className="chips">
                {trip.countries.map((iso) => {
                  const category = byCategory.get(countries[iso])
                  return (
                    <li key={iso} className="chip">
                      {category ? (
                        <span
                          className="chip__dot"
                          style={{ background: category.color }}
                          aria-hidden="true"
                        />
                      ) : null}
                      {iso}
                    </li>
                  )
                })}
              </ul>
            </li>
          ))}
        </ul>
        <Legend />
      </div>
    </article>
  )
}
