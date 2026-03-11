import type { Puzzle } from '../types/puzzle'
import {
  rowCluesFromSolution,
  colCluesFromSolution,
} from './clues'

/** Max rows/cols allowed in URL to avoid huge grids. */
const MAX_DIM = 50

/**
 * Minimal payload for URL encoding. Clues are derived on decode.
 */
interface UrlPayload {
  r: number
  c: number
  s: boolean[][]
  n?: string
}

/**
 * Encodes a puzzle into a base64 string for use in the URL hash.
 * Uses minimal keys (r, c, s, n) to keep the payload small.
 *
 * @param puzzle - Full puzzle (solution and dimensions; name optional)
 * @returns Base64 string (no "puzzle=" prefix)
 */
export function encodePuzzleForUrl(puzzle: Puzzle): string {
  const payload: UrlPayload = {
    r: puzzle.rows,
    c: puzzle.cols,
    s: puzzle.solution,
    n: puzzle.name || undefined,
  }
  const json = JSON.stringify(payload)
  return btoa(unescape(encodeURIComponent(json)))
}

/**
 * Validates and maps a URL payload to dimensions and solution shape.
 */
function validatePayload(p: unknown): UrlPayload | null {
  if (!p || typeof p !== 'object') return null
  const o = p as Record<string, unknown>
  const r = Number(o.r)
  const c = Number(o.c)
  const s = o.s
  if (
    !Number.isInteger(r) ||
    r < 1 ||
    r > MAX_DIM ||
    !Number.isInteger(c) ||
    c < 1 ||
    c > MAX_DIM
  ) {
    return null
  }
  if (!Array.isArray(s) || s.length !== r) return null
  for (let i = 0; i < r; i++) {
    const row = s[i]
    if (!Array.isArray(row) || row.length !== c) return null
    for (let j = 0; j < c; j++) {
      if (typeof row[j] !== 'boolean') return null
    }
  }
  const n = typeof o.n === 'string' ? o.n : undefined
  return { r, c, s: s as boolean[][], n }
}

/**
 * Decodes a puzzle from the URL hash fragment.
 * Expects hash of the form "puzzle=<base64>" or just "<base64>".
 *
 * @param hash - window.location.hash (including leading #)
 * @returns Puzzle with derived clues and id "shared-<timestamp>", or null if invalid
 */
export function decodePuzzleFromUrl(hash: string): Puzzle | null {
  const raw = hash.replace(/^#/, '').replace(/^puzzle=/, '')
  if (!raw) return null
  let json: string
  try {
    json = decodeURIComponent(escape(atob(raw)))
  } catch {
    return null
  }
  let parsed: unknown
  try {
    parsed = JSON.parse(json)
  } catch {
    return null
  }
  const payload = validatePayload(parsed)
  if (!payload) return null

  const { r, c, s, n } = payload
  return {
    id: `shared-${Date.now()}`,
    name: n ?? 'Shared puzzle',
    rows: r,
    cols: c,
    rowClues: rowCluesFromSolution(s),
    colClues: colCluesFromSolution(s),
    solution: s,
  }
}
