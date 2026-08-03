import { PageShell } from './PageShell'
import { education } from '../data/resume'

export function Education() {
  return (
    <PageShell eyebrow="04 / School" title="Education">
      <section className="panel panel--wide">
        <div className="panel__head">
          <div>
            <h2 className="panel__title panel__title--lg">{education.school}</h2>
            <p className="panel__sub">{education.degree}</p>
          </div>
          <div className="panel__aside">
            <p>{education.period}</p>
            <p>{education.location}</p>
          </div>
        </div>
        <ul className="bullets">
          {education.notes.map((note) => (
            <li key={note}>
              <p>{note}</p>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  )
}
