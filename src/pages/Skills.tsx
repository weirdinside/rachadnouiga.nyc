import { PageShell } from './PageShell'
import { skillGroups } from '../data/resume'

export function Skills() {
  return (
    <PageShell
      eyebrow="03 / Toolkit"
      title="Software Skills"
      lede="Low-level enough to read a kernel trace, high-level enough to ship the app on top of it."
    >
      <div className="grid">
        {skillGroups.map((group) => (
          <section key={group.label} className="panel">
            <h2 className="panel__title">{group.label}</h2>
            <ul className="chips">
              {group.items.map((item) => (
                <li key={item} className="chip">
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </PageShell>
  )
}
