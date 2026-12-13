import { useEffect, useRef, useState } from 'react'
import SIZES from '../data/nickonKoolpixSizes.json'

const BASE = '/images/nickon-koolpix'

// One photo with its story beside it. `index` decides the side: even rows
// put the photo on the left, odd rows on the right (handled in CSS).
export default function PhotoRow({ photo, index, total }) {
  const rowRef = useRef(null)
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const [shown, setShown] = useState(reduceMotion)

  // Fade the row in the first time it scrolls into view, then stop watching
  useEffect(() => {
    if (shown) return
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setShown(true); io.disconnect() }
    }, { rootMargin: '0px 0px -12% 0px' })
    io.observe(rowRef.current)
    return () => io.disconnect()
  }, [shown])

  const size = SIZES[photo.file]
  const large = size.large, preview = size.previews

  return (
    <article
      ref={rowRef}
      className={`photo-row ${index % 2 ? 'photo-right' : 'photo-left'} ${shown ? 'is-shown' : ''}`}
    >
      <div className="photo-frame">
        <img
          // srcSet lists both copies with their real widths; `sizes` tells
          // the browser how wide the photo will be drawn, and it picks the
          // smallest copy that still looks sharp on this screen.
          src={`${BASE}/large/${photo.file}`}
          srcSet={`${BASE}/previews/${photo.file} ${preview.w}w, ${BASE}/large/${photo.file} ${large.w}w`}
          sizes="(max-width: 760px) 100vw, 58vw"
          // width/height let the browser reserve the right shape up front,
          // so the page doesn't jump as photos load
          width={large.w}
          height={large.h}
          alt={photo.alt}
          loading={index < 2 ? 'eager' : 'lazy'}
          decoding="async"
        />
      </div>
      <div className="photo-text">
        <p className="photo-number">
          {String(index + 1).padStart(2, '0')} <span>/ {String(total).padStart(2, '0')}</span>
        </p>
        <p className="photo-description">{photo.description}</p>
      </div>
    </article>
  )
}
