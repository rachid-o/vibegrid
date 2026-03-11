import { describe, it, expect } from 'vitest'
import { isSolved } from './solveCheck'

describe('isSolved', () => {
  it('returns true when grid state matches solution', () => {
    const solution = [
      [true, false],
      [false, true],
    ]
    const gridState = [
      ['filled', 'empty'],
      ['empty', 'filled'],
    ]
    expect(isSolved(gridState, solution)).toBe(true)
  })

  it('returns false when a cell that should be filled is empty', () => {
    const solution = [[true]]
    const gridState = [['empty']]
    expect(isSolved(gridState, solution)).toBe(false)
  })

  it('returns false when a cell that should be empty is filled', () => {
    const solution = [[false]]
    const gridState = [['filled']]
    expect(isSolved(gridState, solution)).toBe(false)
  })

  it('treats marked as not filled', () => {
    const solution = [[true]]
    const gridState = [['marked']]
    expect(isSolved(gridState, solution)).toBe(false)
  })

  it('returns false when dimensions differ', () => {
    expect(isSolved([['filled']], [[true, false]])).toBe(false)
    expect(isSolved([['filled'], ['empty']], [[true]])).toBe(false)
  })
})
