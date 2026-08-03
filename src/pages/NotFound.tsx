import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <div className="statement">
      <p className="statement__eyebrow">404</p>
      <h1 className="statement__title">Off the map.</h1>
      <p className="statement__body">
        No coordinates for this one. Spin back to something that exists.
      </p>
      <Link to="/" className="statement__link">
        back to the globe
      </Link>
    </div>
  )
}
