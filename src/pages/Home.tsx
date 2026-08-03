import { Link } from 'react-router-dom'
import { Constellation } from '../nav/Constellation'
import { navItems } from '../nav/navItems'
import { profile } from '../data/resume'
import { useMediaQuery } from '../hooks/useMediaQuery'

export function Home() {
  const compact = useMediaQuery('(max-width: 900px)')

  return (
    <div className="home">
      <header className="home__id">
        <h1 className="home__name">
          RACHAD NOUIGA
        </h1>
        <p className="home__role">
          <span>{profile.role}</span>
          <span className="home__dot">/</span>
          <span>{profile.base}</span>
        </p>
      </header>

      {compact ? (
        <nav className="stacklist" aria-label="Sections">
          {navItems.map((item) => (
            <Link key={item.id} to={item.to} className="stacklist__item">
              <span className="stacklist__label">{item.label}</span>
              <span className="stacklist__hint">{item.hint}</span>
            </Link>
          ))}
          <Link to="/special" className="stacklist__item stacklist__item--globe">
            <span className="stacklist__label">THE GLOBE</span>
            <span className="stacklist__hint">Tap for something special</span>
          </Link>
        </nav>
      ) : (
        <Constellation />
      )}

      {/* Pointer hint only: on touch the globe sits behind the stacklist and
          the tap target lives in the list instead. */}
      {compact ? null : (
        <footer className="home__foot">
          <span>drag to rotate</span>
          <span className="home__dot">/</span>
          <span>click the globe</span>
        </footer>
      )}
    </div>
  )
}
