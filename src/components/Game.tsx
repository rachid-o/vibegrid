import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Puzzle } from '../types/puzzle'
import type { CellState } from '../types/puzzle'
import { isSolved } from '../lib/solveCheck'
import Grid from './Grid'

export interface GameProps {
  puzzle: Puzzle
  onNextPuzzle?: () => void
}

type DragAction = 'fill' | 'empty' | 'mark' | 'unmark'

function applyDragAction(action: DragAction): CellState {
  switch (action) {
    case 'fill': return 'filled'
    case 'empty': return 'empty'
    case 'mark': return 'marked'
    case 'unmark': return 'empty'
  }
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
 * Game container: holds cell state, handles fill/mark via click and drag, checks win.
 * markMode toggles whether interactions fill or mark cells (used for touch devices).
 */
function Game({ puzzle, onNextPuzzle }: GameProps) {
  const [gridState, setGridState] = useState<CellState[][]>(() =>
    emptyGrid(puzzle.rows, puzzle.cols),
  )
  const [markMode, setMarkMode] = useState(false)

  const solved = useMemo(
    () => isSolved(gridState, puzzle.solution),
    [gridState, puzzle.solution],
  )

  const dragRef = useRef<{ action: DragAction; painted: Set<string> } | null>(null)

  const applyCell = useCallback(
    (row: number, col: number, action: DragAction) => {
      if (solved) return
      setGridState((prev) => {
        const next = prev.map((r) => [...r])
        next[row]![col] = applyDragAction(action)
        return next
      })
    },
    [solved],
  )

  const handleCellMouseDown = useCallback(
    (row: number, col: number, left: boolean) => {
      if (solved) return
      const current = gridState[row]?.[col] ?? 'empty'
      const action: DragAction = left
        ? current === 'filled' ? 'empty' : 'fill'
        : current === 'marked' ? 'unmark' : 'mark'
      dragRef.current = { action, painted: new Set([`${row},${col}`]) }
      applyCell(row, col, action)
    },
    [solved, gridState, applyCell],
  )

  const handleCellMouseEnter = useCallback(
    (row: number, col: number) => {
      const drag = dragRef.current
      if (!drag) return
      const key = `${row},${col}`
      if (drag.painted.has(key)) return
      drag.painted.add(key)
      applyCell(row, col, drag.action)
    },
    [applyCell],
  )

  useEffect(() => {
    const stop = () => { dragRef.current = null }
    window.addEventListener('mouseup', stop)
    window.addEventListener('touchend', stop)
    window.addEventListener('touchcancel', stop)
    return () => {
      window.removeEventListener('mouseup', stop)
      window.removeEventListener('touchend', stop)
      window.removeEventListener('touchcancel', stop)
    }
  }, [])

  return (
    <div className="game">
      <div className="game-mode-toggle" role="group" aria-label="Interaction mode">
        <button
          type="button"
          className={markMode ? 'mode-btn' : 'mode-btn active'}
          onClick={() => setMarkMode(false)}
          aria-pressed={!markMode}
        >
          Fill
        </button>
        <button
          type="button"
          className={markMode ? 'mode-btn active' : 'mode-btn'}
          onClick={() => setMarkMode(true)}
          aria-pressed={markMode}
        >
          Mark ✕
        </button>
      </div>
      <Grid
        puzzle={puzzle}
        gridState={gridState}
        onCellMouseDown={handleCellMouseDown}
        onCellMouseEnter={handleCellMouseEnter}
        markMode={markMode}
        disabled={solved}
      />
      {solved && (
        <div className="game-complete" role="status">
          <p>Puzzle complete!</p>
          {onNextPuzzle && (
            <button type="button" className="next-puzzle-btn" onClick={onNextPuzzle}>
              Next puzzle →
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default Game
