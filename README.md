# Garden of Thoughts

*— Nishchala —*

A personal website for the wide, wandering range of things I think about.

## The idea

Stand in front of a garden for a minute and notice how much is going on. Jasmine climbs wherever it likes. Ixora bursts out in loud coral clusters while the ajisai beside it stays soft and blue. Some leaves sit in full sun, others in shade. Petals fall, shadows shift, and nothing is quite symmetrical. It is diverse, varied, a little chaotic, and yet the whole thing feels calm, serene and beautiful.

My thoughts are like that. One evening it is which plants grow well together. The next it is a review of *The Nightingale* by Kristin Hannah, or whether the Bene Gesserit would have worked if they weren't run by women. Some days it is just a photograph of light through a window and what that day felt like.

**Garden of Thoughts** is a place to plant all of these side by side: essays, book reviews, small wonderings, and photographs of the days that went by. I'm not trying to make it one neat thing. The variety is the point, and the garden holds it together.

## What's here so far

- **The hero.** A full-screen, hand-tuned pointillist painting rendered live with three.js: a sunlit garden wall seen from outside, star jasmine spilling over it, and a bush of ixora and ajisai at its corner. Roughly 50,000 soft dots drift in and settle into the scene, sway in a light breeze, and a few jasmine petals fall. Sunlight comes from the left, so the left wall glows warm and gold while the right sits in cool shade.
- **An introduction** below the hero.

## Planned sections

- **Thoughts:** essays and musings on anything at all
- **Book reviews**
- **Nikon Coolpix:** my photography, with the camera's own date stamps kept as captions, and the feelings behind those days

## Tech

- [React](https://react.dev) 18 + [Vite](https://vitejs.dev)
- [three.js](https://threejs.org) for the dot painting (a single `THREE.Points` object with a custom shader)
- Fonts: [Cormorant Garamond](https://fonts.google.com/specimen/Cormorant+Garamond) from Google Fonts
- Hosted on [Vercel](https://vercel.com), deployed automatically from GitHub

## Project structure

```
garden-of-thoughts/
├── index.html                  page shell, fonts, title
├── public/
│   └── favicon.svg
├── src/
│   ├── main.jsx                React entry point
│   ├── App.jsx                 page layout (hero + intro)
│   ├── styles.css              colours, typography, layout
│   └── components/
│       ├── GardenHero.jsx      the hero: sets up three.js, animation loop, title
│       └── gardenScene.js      paints the garden: every wall, vine, bush and flower
├── package.json
└── vite.config.js
```

## Running it locally

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install      # first time only
npm run dev      # opens a live-reloading local site, usually http://localhost:5173
```

To check a production build:

```bash
npm run build
npm run preview
```

## Deploying

1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repository. Vercel detects Vite automatically (build command `npm run build`, output folder `dist`).
3. From then on, every `git push` to the main branch redeploys the site.

## Tweaking the garden

Almost everything about the painting lives in `src/components/gardenScene.js`:

- **Colours:** the palette arrays at the top (`LITG`, `WALL_LIT`, `IXORA_PASTEL`, and so on).
- **Centre-bush flowers:** `CENTRE_FLOWERS` lists the ten clusters as `[x, y, type]`, where type `'I'` is ixora and `'A'` is ajisai. Move, add or swap them here.
- **Wall height:** the `top` and `base` functions inside `buildGarden`.
- **Creepers:** the `vine(...)` loop (count and length) and the jasmine spill just above it.

The title and signature styling lives in `src/styles.css` under `.hero-title`.

People who have "reduce motion" turned on in their system settings see the garden already settled and still.
