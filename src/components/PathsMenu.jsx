import { Link } from 'react-router-dom'

// The "paths" through the garden: one entry per blog/project.
// Add a new { title, to } here (and a route in App.jsx) for each new blog.
const PATHS = [
  { title: 'Nickon Koolpix', to: '/nickon-koolpix' },
]

export default function PathsMenu() {
  return (
    <nav className="paths" aria-label="Paths through the garden">
      <div className="paths-inner">
        <p className="intro-kicker">Welcome in</p>
        <p className="intro-text">
          A garden is never one thing. It is wild and tidy, loud with colour and
          perfectly still, all at once. This is where my thoughts grow the same
          way: essays, book reviews, small wonderings, and photographs of the
          days that went by and those to come.
        </p>

        <span className="paths-rule" aria-hidden="true" />

        <ul className="paths-list">
          {PATHS.map((path) => (
            <li key={path.title}>
              <Link className="path-link" to={path.to}>{path.title}</Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}
