/**
 * Puzzle and game types for the nonogram game.
 * All types are JSON-serializable for future shareable links.
 */

/** State of a single cell as seen by the player. */
export type CellState = 'empty' | 'filled' | 'marked'

/**
 * Clues for one row or column: array of run lengths.
 * E.g. [2, 1] means "2 filled, gap, 1 filled".
 */
export type Clue = number[]

/**
 * A complete nonogram puzzle.
 * - rows / cols: grid dimensions
 * - rowClues / colClues: clues derived from solution
 * - solution: 2D grid of booleans (true = filled in solution)
 */
export interface Puzzle {
  id: string
  name: string
  difficulty?: 'easy' | 'medium' | 'hard'
  rows: number
  cols: number
  rowClues: Clue[]
  colClues: Clue[]
  /** solution[row][col] === true means cell is filled */
  solution: boolean[][]
}
