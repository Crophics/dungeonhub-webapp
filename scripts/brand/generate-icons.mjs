// Regenerates DungeonHub's raster brand assets from the vector sources:
//   bun scripts/brand/generate-icons.mjs
import { readFileSync, writeFileSync } from "node:fs"
import sharp from "sharp"

const logo = readFileSync("public/logo.svg")
// Heavier strokes and no facet lines, for favicon sizes where the full emblem gets thin.
const small = readFileSync("scripts/brand/logo-small.svg")
const background = "#07080b"

const render = (svg, size) => sharp(svg, { density: 400 }).resize(size, size).png().toBuffer()

/** ICO with PNG-compressed entries (supported by every current browser). */
const toIco = images => {
    const header = Buffer.alloc(6 + 16 * images.length)
    header.writeUInt16LE(0, 0)
    header.writeUInt16LE(1, 2)
    header.writeUInt16LE(images.length, 4)
    let offset = header.length
    images.forEach(({ size, data }, i) => {
        const o = 6 + 16 * i
        header.writeUInt8(size >= 256 ? 0 : size, o)
        header.writeUInt8(size >= 256 ? 0 : size, o + 1)
        header.writeUInt16LE(1, o + 4)
        header.writeUInt16LE(32, o + 6)
        header.writeUInt32LE(data.length, o + 8)
        header.writeUInt32LE(offset, o + 12)
        offset += data.length
    })
    return Buffer.concat([header, ...images.map(i => i.data)])
}

const padded = async (svg, size, inner) =>
    sharp({ create: { width: size, height: size, channels: 4, background } })
        .composite([{ input: await render(svg, inner), gravity: "centre" }])
        .flatten({ background })
        .removeAlpha()
        .png()
        .toBuffer()

writeFileSync("public/logo.png", await render(logo, 256))
writeFileSync("src/app/icon.png", await render(logo, 192))
// iOS ignores transparency, so the touch icon sits on the site background.
writeFileSync("src/app/apple-icon.png", await padded(logo, 180, 140))
writeFileSync(
    "src/app/favicon.ico",
    toIco(
        await Promise.all(
            [16, 32, 48].map(async size => ({ size, data: await render(small, size) }))
        )
    )
)

const og = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0b1530"/><stop offset="0.6" stop-color="#07080b"/><stop offset="1" stop-color="#07080b"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <text x="440" y="335" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="88" font-weight="800" letter-spacing="4" fill="#ffffff">DUNGEON<tspan fill="#38bdf8">HUB</tspan></text>
  <text x="444" y="395" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="32" fill="#94a3b8">Destiny 2 dungeon leaderboards &amp; lowmans</text>
</svg>`)
writeFileSync(
    "public/og-default.png",
    await sharp(og)
        .composite([{ input: await render(logo, 300), left: 90, top: 165 }])
        .flatten({ background })
        .removeAlpha()
        .png()
        .toBuffer()
)
// Edge OG images need a raster; the in-page clan banner uses the SVG directly.
writeFileSync(
    "public/clan/mast.png",
    await sharp(readFileSync("public/clan/mast.svg"), { density: 300 })
        .resize(368, 768)
        .png()
        .toBuffer()
)
writeFileSync(
    "public/splash/placeholder.png",
    await sharp(readFileSync("public/splash/placeholder.svg")).resize(1200, 675).png().toBuffer()
)
console.log("brand assets written")
