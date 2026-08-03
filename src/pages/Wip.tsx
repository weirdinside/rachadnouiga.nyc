import { Link } from 'react-router-dom'

export function Wip() {
  return (
    <div className="statement">
      <p className="statement__eyebrow">Status</p>
      <h1 className="statement__title">Work in progress.</h1>
      <p className="statement__body">
        This one is still being built. Come back and it will be here.
      </p>
      <Link to="/" className="statement__link">
        back to the globe
      </Link>
    </div>
  )
}
