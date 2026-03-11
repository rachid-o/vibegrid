import { describe, it, expect } from 'vitest'
import type { CellState } from '../types/puzzle'
import { isSolved } from './solveCheck'

describe('isSolved', () => {
  it('returns true when grid state matches solution', () => {
    const solution = [
      [true, false],
      [false, true],
    ]
    const gridState: CellState[][] = [
      ['filled', 'empty'],
      ['empty', 'filled'],
    ]
    expect(isSolved(gridState, solution)).toBe(true)
  })

  it('returns false when a cell that should be filled is empty', () => {
    const solution = [[true]]
    const gridState: CellState[][] = [['empty']]
    expect(isSolved(gridState, solution)).toBe(false)
  })

  it('returns false when a cell that should be empty is filled', () => {
    const solution = [[false]]
    const gridState: CellState[][] = [['filled']]
    expect(isSolved(gridState, solution)).toBe(false)
  })

  it('treats marked as not filled', () => {
    const solution = [[true]]
    const gridState: CellState[][] = [['marked']]
    expect(isSolved(gridState, solution)).toBe(false)
  })

  it('returns false when dimensions differ', () => {
    const a: CellState[][] = [['filled']]
    const b: CellState[][] = [['filled'], ['empty']]
    expect(isSolved(a, [[true, false]])).toBe(false)
    expect(isSolved(b, [[true]])).toBe(false)
  })
})
