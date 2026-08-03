import { PageShell } from './PageShell'
import { experience } from '../data/resume'

export function Experience() {
  return (
    <PageShell
      eyebrow="01 / Work"
      title="Experience"
      lede="Five years in Azure Compute characterising and shipping general-purpose VM platforms, either side of chipset diagnostics at Qualcomm and pipeline work for a robotics startup."
    >
      <ol className="roles">
        {experience.map((role) => (
          <li key={`${role.org}-${role.period}`} className="role">
            <div className="role__meta">
              <p className="role__org">{role.org}</p>
              <p className="role__period">{role.period}</p>
            </div>
            <div className="role__detail">
              <h2 className="role__title">{role.title}</h2>
              <ul className="bullets">
                {role.bullets.map((bullet) => (
                  <li key={bullet.text}>
                    <p>{bullet.text}</p>
                    {bullet.sub ? (
                      <ul className="bullets bullets--sub">
                        {bullet.sub.map((line) => (
                          <li key={line}>
                            <p>{line}</p>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </PageShell>
  )
}
