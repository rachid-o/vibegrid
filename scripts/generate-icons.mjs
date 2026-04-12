/**
 * Generates 192x192 and 512x512 PNG icons for PWA by rendering the favicon.svg pattern.
 * Uses only Node built-ins (fs, zlib, buffer) — no extra dependencies.
 * Run: node scripts/generate-icons.mjs
 *
 * favicon.svg is a 32x32 grid with 4 squares (stroke-width=2, fill=currentColor=#111 on white):
 *   (4,4)  8x8 filled   — top-left
 *   (20,4) 8x8 outline  — top-right
 *   (4,20) 8x8 outline  — bottom-left
 *   (20,20) 8x8 filled  — bottom-right
 */
import fs from 'fs'
import zlib from 'zlib'

// CRC32 (standard PNG algorithm)
const crcTable = new Uint32Array(256)
for (let n = 0; n < 256; n++) {
  let c = n
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1)
  crcTable[n] = c
}
function crc32(buf) {
  let c = 0 ^ (-1)
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ (-1)) >>> 0
}

function writeChunk(out, type, data) {
  const chunk = Buffer.concat([Buffer.from(type), data])
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(chunk), 0)
  out.push(len, chunk, crc)
}

function createPng(size) {
  // 15% padding on each side — keeps content within the maskable safe zone
  const padding = Math.round(size * 0.15)
  const contentSize = size - 2 * padding
  const scale = contentSize / 32

  // RGB pixel buffer, initialised to white
  const pixels = Buffer.alloc(size * size * 3, 0xff)

  function setPixel(x, y, r, g, b) {
    if (x < 0 || x >= size || y < 0 || y >= size) return
    const i = (y * size + x) * 3
    pixels[i] = r; pixels[i + 1] = g; pixels[i + 2] = b
  }

  const [dr, dg, db] = [0x11, 0x11, 0x11] // #111111 — matches favicon currentColor
  const strokeW = Math.max(1, Math.round(2 * scale)) // SVG stroke-width=2

  // [svgX, svgY, svgW, svgH, filled]
  const rects = [
    [4,  4,  8, 8, true],   // top-left: filled
    [20, 4,  8, 8, false],  // top-right: outline only
    [4,  20, 8, 8, false],  // bottom-left: outline only
    [20, 20, 8, 8, true],   // bottom-right: filled
  ]

  for (const [rx, ry, rw, rh, filled] of rects) {
    const x0 = padding + Math.round(rx * scale)
    const y0 = padding + Math.round(ry * scale)
    const x1 = padding + Math.round((rx + rw) * scale)
    const y1 = padding + Math.round((ry + rh) * scale)

    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const onEdge = x < x0 + strokeW || x >= x1 - strokeW ||
                       y < y0 + strokeW || y >= y1 - strokeW
        if (filled || onEdge) setPixel(x, y, dr, dg, db)
      }
    }
  }

  // Encode as PNG
  const out = []
  out.push(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) // PNG signature

  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 2 // color type: RGB
  writeChunk(out, 'IHDR', ihdr)

  const raw = []
  for (let y = 0; y < size; y++) {
    raw.push(0) // filter: None
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 3
      raw.push(pixels[i], pixels[i + 1], pixels[i + 2])
    }
  }
  writeChunk(out, 'IDAT', zlib.deflateSync(Buffer.from(raw), { level: 9 }))
  writeChunk(out, 'IEND', Buffer.alloc(0))

  return Buffer.concat(out)
}

const publicDir = new URL('../public/', import.meta.url).pathname
fs.writeFileSync(publicDir + 'icon-192.png', createPng(192))
fs.writeFileSync(publicDir + 'icon-512.png', createPng(512))
console.log('Generated icon-192.png and icon-512.png in public/')
