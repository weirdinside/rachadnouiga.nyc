import { PageShell } from './PageShell'
import { profile } from '../data/resume'

const links = [
  { label: 'Email', value: profile.email, href: `mailto:${profile.email}` },
  // {
  //   label: 'Phone',
  //   value: profile.phone,
  //   href: `tel:${profile.phone.replace(/[^\d]/g, '')}`,
  // },
  { label: 'Web', value: profile.site, href: `https://${profile.site}` },
]

export function Contact() {
  return (
    <PageShell
      eyebrow="05 / Reach"
      title="Contact"
      lede={profile.blurb}
    >
      <ul className="contacts">
        {links.map((link) => (
          <li key={link.label}>
            <a className="contact" href={link.href}>
              <span className="contact__label">{link.label}</span>
              <span className="contact__value">{link.value}</span>
              <span className="contact__arrow" aria-hidden="true">
                →
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="page__note">
        Based in {profile.base}. Happy to talk about compute platforms, embedded
        oddities, or anything that makes a city easier to live in.
      </p>
    </PageShell>
  )
}
