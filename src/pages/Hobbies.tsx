import { Link } from 'react-router-dom'
import { PageShell } from './PageShell'
import { hobbies } from '../data/resume'
import type { Hobby } from '../data/resume'

export function Hobbies() {
  return (
    <PageShell
      eyebrow="06 / Off the clock"
      title="Hobbies"
      lede="The things that fill the evenings — one of which has a globe attached to it."
    >
      <ul className="cards">
        {hobbies.map((hobby) => (
          <li key={hobby.name} className="card">
            <HobbyCard hobby={hobby} />
          </li>
        ))}
      </ul>
    </PageShell>
  )
}

/**
 * Only the hobbies with somewhere to go become links, so the arrow affordance
 * stays honest — a card without a `to` is just a card.
 */
function HobbyCard({ hobby }: { hobby: Hobby }) {
  const body = (
    <>
      <div className="card__head">
        <h2 className="card__name">{hobby.name}</h2>
        {hobby.to ? (
          <span className="card__arrow" aria-hidden="true">
            →
          </span>
        ) : null}
      </div>
      <p className="card__period">{hobby.period}</p>
      <p className="card__body">{hobby.description}</p>
      <ul className="chips">
        {hobby.tags.map((tag) => (
          <li key={tag} className="chip">
            {tag}
          </li>
        ))}
      </ul>
    </>
  )

  if (!hobby.to) return body

  return (
    <Link to={hobby.to} className="card__link">
      {body}
    </Link>
  )
}
