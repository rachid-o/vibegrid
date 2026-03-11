/**
 * Generates 192x192 and 512x512 PNG icons for PWA using only Node built-ins (fs, zlib, buffer).
 * Run: node scripts/generate-icons.mjs
 */
import fs from 'fs'
import zlib from 'zlib'

// CRC32 table and function (standard PNG/zip algorithm)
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
  const out = []
  out.push(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))

  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 2 // color type RGB
  ihdr[10] = 0
  ihdr[11] = 0
  ihdr[12] = 0
  writeChunk(out, 'IHDR', ihdr)

  const raw = []
  for (let y = 0; y < size; y++) {
    raw.push(0) // filter byte
    for (let x = 0; x < size; x++) {
      const edge = x < 2 || x >= size - 2 || y < 2 || y >= size - 2
      const v = edge ? 0x1a : 0x2a
      raw.push(v, v, v)
    }
  }
  const idat = zlib.deflateSync(Buffer.from(raw), { level: 9 })
  writeChunk(out, 'IDAT', idat)
  writeChunk(out, 'IEND', Buffer.alloc(0))

  return Buffer.concat(out)
}

const publicDir = new URL('../public/', import.meta.url).pathname
fs.writeFileSync(publicDir + 'icon-192.png', createPng(192))
fs.writeFileSync(publicDir + 'icon-512.png', createPng(512))
console.log('Generated icon-192.png and icon-512.png in public/')
