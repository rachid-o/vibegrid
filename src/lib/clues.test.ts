import { describe, it, expect } from 'vitest'
import {
  clueFromLine,
  rowCluesFromSolution,
  colCluesFromSolution,
} from './clues'

describe('clueFromLine', () => {
  it('returns run lengths for a line of booleans', () => {
    expect(clueFromLine([true, true, false, true])).toEqual([2, 1])
    expect(clueFromLine([false, true, true, false])).toEqual([2])
    expect(clueFromLine([true])).toEqual([1])
    expect(clueFromLine([false])).toEqual([])
  })
})

describe('rowCluesFromSolution', () => {
  it('returns one clue array per row', () => {
    const solution = [
      [true, false, true],
      [false, false, false],
    ]
    expect(rowCluesFromSolution(solution)).toEqual([[1, 1], []])
  })
})

describe('colCluesFromSolution', () => {
  it('returns one clue array per column', () => {
    const solution = [
      [true, false],
      [false, true],
    ]
    expect(colCluesFromSolution(solution)).toEqual([[1], [1]])
  })
})
