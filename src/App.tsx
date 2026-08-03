import { useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { GlobeStage } from './scene/GlobeStage'
import { navItems } from './nav/navItems'
import { Home } from './pages/Home'
import { Experience } from './pages/Experience'
import { Projects } from './pages/Projects'
import { Skills } from './pages/Skills'
import { Education } from './pages/Education'
import { Contact } from './pages/Contact'
import { Wip } from './pages/Wip'
import { Special } from './pages/Special'
import { NotFound } from './pages/NotFound'

const EXIT_MS = 260

export default function App() {
  const location = useLocation()
  const [rendered, setRendered] = useState(location)

  const isHome = location.pathname === '/'
  const leaving = location.pathname !== rendered.pathname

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
    document.body.dataset.route = isHome ? 'home' : 'page'
  }, [isHome])

  return (
    <>
      <GlobeStage focused={isHome} />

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
          <Route path="/wip" element={<Wip />} />
          <Route path="/special" element={<Special />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  )
}
