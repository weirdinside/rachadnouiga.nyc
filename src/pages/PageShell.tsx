import type { ReactNode } from 'react'

type PageShellProps = {
  eyebrow: string
  title: string
  lede?: string
  children: ReactNode
}

export function PageShell({ eyebrow, title, children }: PageShellProps) {
  return (
    <article className="page">
      <header className="page__head">
        <p className="page__eyebrow">{eyebrow}</p>
        <h1 className="page__title">{title}</h1>
        {/* {lede ? <p className="page__lede">{lede}</p> : null} */}
      </header>
      <div className="page__body">{children}</div>
    </article>
  )
}
