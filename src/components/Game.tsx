import { useCallback, useMemo, useState } from 'react'
import type { Puzzle } from '../types/puzzle'
import type { CellState } from '../types/puzzle'
import { isSolved } from '../lib/solveCheck'
import Grid from './Grid'

export interface GameProps {
  puzzle: Puzzle
}

/**
 * Initial grid state: all cells empty.
 */
function emptyGrid(rows: number, cols: number): CellState[][] {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => 'empty'),
  )
}

/**
 * Game container: holds cell state, handles fill/mark, checks win.
 */
function Game({ puzzle }: GameProps) {
  const [gridState, setGridState] = useState<CellState[][]>(() =>
    emptyGrid(puzzle.rows, puzzle.cols),
  )

  const solved = useMemo(
    () => isSolved(gridState, puzzle.solution),
    [gridState, puzzle.solution],
  )

  const handleCellChange = useCallback(
    (row: number, col: number, left: boolean) => {
      if (solved) return
      setGridState((prev) => {
        const next = prev.map((r) => [...r])
        const current = next[row]?.[col] ?? 'empty'
        if (left) {
          next[row]![col] =
            current === 'filled' ? 'empty' : 'filled'
        } else {
          next[row]![col] =
            current === 'marked' ? 'empty' : 'marked'
        }
        return next
      })
    },
    [solved],
  )

  return (
    <div className="game">
      <Grid
        puzzle={puzzle}
        gridState={gridState}
        onCellChange={handleCellChange}
        disabled={solved}
      />
      {solved && (
        <p className="game-complete" role="status">
          Puzzle complete!
        </p>
      )}
    </div>
  )
}

export default Game
