import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import PhotoRow from '../components/PhotoRow.jsx'
import { NICKON_KOOLPIX } from '../data/nickonKoolpix.js'

// The "Nickon Koolpix" photo blog: one photo per row, sides alternating.
export default function NickonKoolpix() {
  // A new page should start at the top, not where the garden was scrolled to
  useEffect(() => { window.scrollTo(0, 0) }, [])

  return (
    <main className="gallery">
      <header className="gallery-header">
        {/* state tells the home page to open straight onto the menu */}
        <Link className="back-link" to="/" state={{ toPaths: true }}>
          ← Back to the garden
        </Link>
        <h1 className="gallery-title">Nickon Koolpix</h1>
        <span className="gallery-rule" aria-hidden="true" />
      </header>

      <div className="photo-list">
        {NICKON_KOOLPIX.map((photo, i) => (
          <PhotoRow key={photo.file} photo={photo} index={i} total={NICKON_KOOLPIX.length} />
        ))}
      </div>
    </main>
  )
}
