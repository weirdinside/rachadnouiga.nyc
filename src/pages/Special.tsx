import { Link } from 'react-router-dom'

export function Special() {
  return (
    <div className="statement statement--special">
      <p className="statement__eyebrow">The globe</p>
      <h1 className="statement__title">Something special will be here.</h1>
      <p className="statement__body">Give it time.</p>
      <Link to="/" className="statement__link">
        back to the globe
      </Link>
    </div>
  )
}
