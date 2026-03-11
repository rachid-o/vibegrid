import type { Puzzle } from '../types/puzzle'
import {
  rowCluesFromSolution,
  colCluesFromSolution,
} from './clues'

/**
 * Builds a full Puzzle from a solution grid and name.
 * Clues are derived; id is set to custom-<timestamp>.
 *
 * @param solution - 2D grid of booleans (filled cells)
 * @param name - Display name for the puzzle
 * @returns Complete Puzzle ready for play or encoding
 */
export function puzzleFromSolution(
  solution: boolean[][],
  name: string = 'My puzzle',
): Puzzle {
  const rows = solution.length
  const cols = solution[0]?.length ?? 0
  return {
    id: `custom-${Date.now()}`,
    name,
    rows,
    cols,
    rowClues: rowCluesFromSolution(solution),
    colClues: colCluesFromSolution(solution),
    solution,
  }
}
