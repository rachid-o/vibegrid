import type { Puzzle } from '../types/puzzle'
import {
  rowCluesFromSolution,
  colCluesFromSolution,
} from '../lib/clues'

/**
 * Build a Puzzle from a solution grid (filled = 1, empty = 0 for readability).
 */
function puzzleFromGrid(
  id: string,
  name: string,
  grid: number[][],
): Puzzle {
  const solution = grid.map((row) => row.map((n) => n === 1))
  return {
    id,
    name,
    rows: solution.length,
    cols: solution[0]?.length ?? 0,
    rowClues: rowCluesFromSolution(solution),
    colClues: colCluesFromSolution(solution),
    solution,
  }
}

/** Built-in puzzles (3–5 small grids). Includes a minimal 2-cell puzzle for testing. */
export const BUILT_IN_PUZZLES: Puzzle[] = [
  puzzleFromGrid('test-1x2', 'Test (1×2)', [
    [1, 0],
  ]),
  puzzleFromGrid('heart-5', 'Heart (5×5)', [
    [0, 1, 0, 1, 0],
    [1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1],
    [0, 1, 1, 1, 0],
    [0, 0, 1, 0, 0],
  ]),
  puzzleFromGrid('smile-5', 'Smile (5×5)', [
    [0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 0, 0, 0],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
  ]),
  puzzleFromGrid('house-5', 'House (5×5)', [
    [0, 0, 1, 0, 0],
    [0, 1, 1, 1, 0],
    [1, 1, 1, 1, 1],
    [1, 0, 1, 0, 1],
    [1, 1, 1, 1, 1],
  ]),
  puzzleFromGrid('star-7', 'Star (7×7)', [
    [0, 0, 0, 1, 0, 0, 0],
    [0, 0, 1, 1, 1, 0, 0],
    [0, 1, 1, 1, 1, 1, 0],
    [1, 1, 1, 1, 1, 1, 1],
    [0, 0, 1, 1, 1, 0, 0],
    [0, 1, 1, 0, 1, 1, 0],
    [1, 1, 0, 0, 0, 1, 1],
  ]),
  puzzleFromGrid('boat-10', 'Boat (10×10)', [
    [0, 0, 0, 0, 0, 1, 0, 0, 0, 0],
    [0, 0, 0, 0, 1, 1, 1, 0, 0, 0],
    [0, 0, 0, 1, 1, 1, 1, 1, 0, 0],
    [0, 0, 1, 1, 1, 1, 1, 1, 1, 0],
    [0, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
    [0, 0, 1, 1, 1, 1, 1, 1, 0, 0],
  ]),
]
