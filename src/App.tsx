import { useEffect, useState } from 'react'
import {
  Link,
  Navigate,
  NavLink,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'
import { GlobeStage } from './scene/GlobeStage'
import type { GlobeMode } from './scene/Globe'
import { TravelProvider } from './travel/TravelProvider'
import { navItems } from './nav/navItems'
import { Home } from './pages/Home'
import { Experience } from './pages/Experience'
import { Projects } from './pages/Projects'
import { Skills } from './pages/Skills'
import { Education } from './pages/Education'
import { Contact } from './pages/Contact'
import { Hobbies } from './pages/Hobbies'
import { Travel } from './pages/Travel'
import { NotFound } from './pages/NotFound'

const EXIT_MS = 260

export default function App() {
  const location = useLocation()
  const [rendered, setRendered] = useState(location)

  const isHome = location.pathname === '/'
  const isTravel = location.pathname === '/travel'
  const leaving = location.pathname !== rendered.pathname

  // The globe follows the live location, not the held-back one, so it starts
  // moving while the outgoing page is still fading.
  const mode: GlobeMode = isHome ? 'home' : isTravel ? 'travel' : 'parked'

  // Hold the outgoing route for one short beat so it can fade out before the
  // incoming one fades in — the globe is already easing toward its new spot.
  useEffect(() => {
    if (!leaving) return
    const timer = window.setTimeout(() => {
      setRendered(location)
      window.scrollTo({ top: 0 })
    }, EXIT_MS)
    return () => window.clearTimeout(timer)
  }, [leaving, location])

  useEffect(() => {
    // Travel gets its own value because, like home, it locks scrolling around a
    // full-bleed globe rather than laying out a text column.
    document.body.dataset.route = mode === 'parked' ? 'page' : mode
  }, [mode])

  return (
    <TravelProvider active={isTravel}>
      <GlobeStage mode={mode} />

      <div className={`chrome${isHome ? ' chrome--hidden' : ''}`}>
        <Link to="/" className="chrome__mark">
          {/* <span className="chrome__glyph" aria-hidden="true" /> */}
          RACHAD NOUIGA
        </Link>
        <nav className="chrome__nav" aria-label="Sections">
          {navItems.map((item) => (
            <NavLink
              key={item.id}
              to={item.to}
              className={({ isActive }) =>
                `chrome__link${isActive ? ' is-active' : ''}`
              }
            >
              {item.label.toLowerCase()}
            </NavLink>
          ))}
        </nav>
      </div>

      <main
        className={`view${leaving ? ' view--leaving' : ''}`}
        key={rendered.key}
      >
        <Routes location={rendered}>
          <Route path="/" element={<Home />} />
          <Route path="/experience" element={<Experience />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/skills" element={<Skills />} />
          <Route path="/education" element={<Education />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/hobbies" element={<Hobbies />} />
          <Route path="/travel" element={<Travel />} />
          {/* The globe used to land here, so keep old links working. */}
          <Route path="/special" element={<Navigate to="/travel" replace />} />
          <Route path="/wip" element={<Navigate to="/hobbies" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </TravelProvider>
  )
}
