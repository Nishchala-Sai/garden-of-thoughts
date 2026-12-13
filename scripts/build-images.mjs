// Makes web-sized copies of the Nickon Koolpix photos.
// Runs automatically before `npm run dev` and `npm run build`.
//
// Why: the originals are 4608px and several MB each, far more than a screen
// needs. We make two copies of each photo and let the browser pick:
//   large/    2400px on the long side (sharp on big and high-DPI screens)
//   previews/ 1200px on the long side (phones and small windows)
// Quality is kept high (JPEG 90, full colour detail) so nothing looks muddy.
//
// It also writes src/data/nickonKoolpixSizes.json with each photo's width and
// height, so the page can reserve the right space before a photo loads.

import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const SRC = 'nickon koolpix'
const OUT = 'public/images/nickon-koolpix'
const SIZES_FILE = 'src/data/nickonKoolpixSizes.json'
const VARIANTS = [
  { dir: 'large', longEdge: 2400 },
  { dir: 'previews', longEdge: 1200 }, // never name a folder "thumb" (gitignored)
]

// The originals may not exist (e.g. on Vercel if they're kept out of git).
// The committed web copies are then used as they are.
if (!fs.existsSync(SRC)) {
  console.log(`[images] "${SRC}" not found, using the existing web images.`)
  process.exit(0)
}

const sizes = fs.existsSync(SIZES_FILE) ? JSON.parse(fs.readFileSync(SIZES_FILE, 'utf8')) : {}
const files = fs.readdirSync(SRC).filter((f) => /\.jpe?g$/i.test(f))
let made = 0

for (const file of files) {
  // old_apartment.JPG -> old_apartment.jpg
  const name = path.parse(file).name + '.jpg'
  const srcPath = path.join(SRC, file)
  const srcTime = fs.statSync(srcPath).mtimeMs

  for (const v of VARIANTS) {
    const outPath = path.join(OUT, v.dir, name)
    // Skip photos that are already up to date, so starting dev stays fast
    const fresh = fs.existsSync(outPath) && fs.statSync(outPath).mtimeMs >= srcTime
    if (fresh && sizes[name]?.[v.dir]) continue

    fs.mkdirSync(path.dirname(outPath), { recursive: true })
    const info = await sharp(srcPath)
      .rotate() // reads the EXIF orientation and turns the photo upright
      .resize({
        width: v.longEdge,
        height: v.longEdge,
        fit: 'inside',             // keep the whole photo, never crop
        withoutEnlargement: true,  // small photos stay at their own size
      })
      .jpeg({ quality: 90, mozjpeg: true, chromaSubsampling: '4:4:4' })
      .toFile(outPath)

    sizes[name] = { ...sizes[name], [v.dir]: { w: info.width, h: info.height } }
    made++
  }
}

fs.writeFileSync(SIZES_FILE, JSON.stringify(sizes, null, 2) + '\n')
console.log(`[images] ${made ? `made ${made} web images` : 'all web images up to date'}.`)
