import { clueFromLine } from './clues'
import type { CellState, Clue } from '../types/puzzle'

/**
 * Returns true if the filled cells in the given line match the clue exactly.
 */
function lineMatchesClue(line: CellState[], clue: Clue): boolean {
  const derived = clueFromLine(line.map((c) => c === 'filled'))
  if (derived.length !== clue.length) return false
  return derived.every((n, i) => n === clue[i])
}

/**
 * Returns a boolean[] indicating which rows are fully complete (clue satisfied).
 */
export function completedRows(gridState: CellState[][], rowClues: Clue[]): boolean[] {
  return rowClues.map((clue, r) => lineMatchesClue(gridState[r] ?? [], clue))
}

/**
 * Returns a boolean[] indicating which columns are fully complete (clue satisfied).
 */
export function completedCols(gridState: CellState[][], colClues: Clue[]): boolean[] {
  const rows = gridState.length
  return colClues.map((clue, c) => {
    const line: CellState[] = Array.from({ length: rows }, (_, r) => gridState[r]?.[c] ?? 'empty')
    return lineMatchesClue(line, clue)
  })
}
