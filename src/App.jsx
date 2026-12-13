import { Routes, Route } from 'react-router-dom'
import BackgroundMusic from './components/BackgroundMusic.jsx'
import Home from './pages/Home.jsx'
import NickonKoolpix from './pages/NickonKoolpix.jsx'

// Client-side routing: the browser never reloads between pages, React just
// swaps which page component is shown for the current URL.
export default function App() {
  return (
    <>
      {/* Lives outside <Routes>, so the music carries on uninterrupted
          from the garden to the menu to the blogs, and the mute button
          stays in the top-right corner on every page. */}
      <BackgroundMusic src="/audio/nostalgic-piano.mp3" />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/nickon-koolpix" element={<NickonKoolpix />} />
        {/* Unknown URLs fall back to the garden */}
        <Route path="*" element={<Home />} />
      </Routes>
    </>
  )
}
