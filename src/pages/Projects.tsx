import { PageShell } from './PageShell'
import { projects } from '../data/resume'

export function Projects() {
  return (
    <PageShell
      eyebrow="02 / Personal"
      title="Projects"
      lede="Mostly things I wanted to exist in my own life — a transit board on the wall, a better way to pick a bar, a map of what a storefront could become."
    >
      <ul className="cards">
        {projects.map((project) => (
          <li key={project.name} className="card">
            <div className="card__head">
              <h2 className="card__name">{project.name}</h2>
              <span className={`tag tag--${project.status}`}>{project.status}</span>
            </div>
            <p className="card__period">{project.period}</p>
            <p className="card__body">{project.description}</p>
            <ul className="chips">
              {project.stack.map((tech) => (
                <li key={tech} className="chip">
                  {tech}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </PageShell>
  )
}
