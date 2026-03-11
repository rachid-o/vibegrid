import { describe, it, expect } from 'vitest'
import {
  encodePuzzleForUrl,
  decodePuzzleFromUrl,
} from './urlPuzzle'
import type { Puzzle } from '../types/puzzle'

function makePuzzle(overrides: Partial<Puzzle> & { rows: number; cols: number; solution: boolean[][] }): Puzzle {
  const { rows, cols, solution, ...rest } = overrides
  return {
    id: 'test-id',
    name: 'Test',
    rows,
    cols,
    rowClues: [],
    colClues: [],
    solution,
    ...rest,
  }
}

describe('encodePuzzleForUrl', () => {
  it('returns base64 string without puzzle= prefix', () => {
    const puzzle = makePuzzle({
      rows: 2,
      cols: 2,
      solution: [[true, false], [false, true]],
    })
    const encoded = encodePuzzleForUrl(puzzle)
    expect(encoded).not.toMatch(/^puzzle=/)
    expect(() => atob(encoded)).not.toThrow()
  })
})

describe('decodePuzzleFromUrl', () => {
  it('returns null for empty hash', () => {
    expect(decodePuzzleFromUrl('')).toBeNull()
    expect(decodePuzzleFromUrl('#')).toBeNull()
  })

  it('returns null for invalid base64', () => {
    expect(decodePuzzleFromUrl('#!!!')).toBeNull()
  })

  it('returns null for invalid JSON', () => {
    expect(decodePuzzleFromUrl('#' + btoa('not json'))).toBeNull()
  })

  it('returns null when dimensions exceed max', () => {
    const payload = { r: 51, c: 5, s: Array(51).fill(null).map(() => Array(5).fill(false)) }
    const encoded = btoa(JSON.stringify(payload))
    expect(decodePuzzleFromUrl('#' + encoded)).toBeNull()
  })

  it('returns null when solution shape does not match dimensions', () => {
    const payload = { r: 2, c: 2, s: [[true]] }
    const encoded = btoa(JSON.stringify(payload))
    expect(decodePuzzleFromUrl('#' + encoded)).toBeNull()
  })
})

describe('round-trip', () => {
  it('encodes and decodes to equivalent puzzle', () => {
    const puzzle: Puzzle = {
      id: 'x',
      name: 'My Puzzle',
      rows: 2,
      cols: 3,
      rowClues: [[1], [2]],
      colClues: [[1], [1], [1]],
      solution: [[true, false, false], [false, true, true]],
    }
    const encoded = encodePuzzleForUrl(puzzle)
    const decoded = decodePuzzleFromUrl('#' + encoded)
    expect(decoded).not.toBeNull()
    expect(decoded!.rows).toBe(puzzle.rows)
    expect(decoded!.cols).toBe(puzzle.cols)
    expect(decoded!.name).toBe(puzzle.name)
    expect(decoded!.solution).toEqual(puzzle.solution)
    expect(decoded!.rowClues).toEqual(puzzle.rowClues)
    expect(decoded!.colClues).toEqual(puzzle.colClues)
  })
})
