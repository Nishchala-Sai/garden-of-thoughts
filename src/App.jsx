import GardenHero from './components/GardenHero.jsx'

export default function App() {
  return (
    <main>
      <GardenHero />

      <section className="intro">
        <p className="intro-kicker">Welcome in</p>
        <p className="intro-text">
          A garden is never one thing. It is wild and tidy, loud with colour and
          perfectly still, all at once. This is where my thoughts grow the same
          way: essays, book reviews, small wonderings, and photographs of the
          days that went by.
        </p>
      </section>
    </main>
  )
}
