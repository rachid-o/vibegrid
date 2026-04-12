import { memo, Fragment, useCallback, useMemo, useRef } from 'react'
import type { Puzzle } from '../types/puzzle'
import type { CellState } from '../types/puzzle'
import Cell from './Cell'
import { completedRows, completedCols } from '../lib/clueProgress'

export interface GridProps {
  puzzle: Puzzle
  gridState: CellState[][]
  onCellMouseDown: (row: number, col: number, left: boolean) => void
  onCellMouseEnter: (row: number, col: number) => void
  markMode: boolean
  disabled?: boolean
  errorCells?: Set<string>
}

function getCellAtPoint(x: number, y: number): { row: number; col: number } | null {
  const el = document.elementFromPoint(x, y)
  const btn = el?.closest('[data-row]') as HTMLElement | null
  if (!btn) return null
  const row = parseInt(btn.dataset.row ?? '', 10)
  const col = parseInt(btn.dataset.col ?? '', 10)
  if (isNaN(row) || isNaN(col)) return null
  return { row, col }
}

/**
 * Renders the nonogram grid with row/column clues and interactive cells.
 * Layout: corner (top-left), column clues on top, row clues on left, grid in the rest.
 * Touch events on the wrapper translate to the same onCellMouseDown/onCellMouseEnter calls.
 * Arrow keys move focus between cells.
 */
function Grid({
  puzzle,
  gridState,
  onCellMouseDown,
  onCellMouseEnter,
  markMode,
  disabled = false,
  errorCells = new Set(),
}: GridProps) {
  const { rows, cols, rowClues, colClues } = puzzle

  const doneRows = useMemo(() => completedRows(gridState, rowClues), [gridState, rowClues])
  const doneCols = useMemo(() => completedCols(gridState, colClues), [gridState, colClues])

  // Tracks whether the last interaction was touch, so we can skip the synthetic
  // mousedown that browsers fire ~300ms after a touch event.
  const wasTouchRef = useRef(false)

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (disabled) return
      e.preventDefault()
      wasTouchRef.current = true
      const touch = e.touches[0]
      if (!touch) return
      const cell = getCellAtPoint(touch.clientX, touch.clientY)
      if (cell) onCellMouseDown(cell.row, cell.col, !markMode)
    },
    [disabled, markMode, onCellMouseDown],
  )

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (disabled) return
      e.preventDefault()
      const touch = e.touches[0]
      if (!touch) return
      const cell = getCellAtPoint(touch.clientX, touch.clientY)
      if (cell) onCellMouseEnter(cell.row, cell.col)
    },
    [disabled, onCellMouseEnter],
  )

  // Arrow key navigation: move focus between cells
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const dirs: Record<string, [number, number]> = {
        ArrowUp: [-1, 0],
        ArrowDown: [1, 0],
        ArrowLeft: [0, -1],
        ArrowRight: [0, 1],
      }
      const dir = dirs[e.key]
      if (!dir) return

      const active = document.activeElement as HTMLElement | null
      const rAttr = active?.dataset.row
      const cAttr = active?.dataset.col
      if (rAttr === undefined || cAttr === undefined) return

      e.preventDefault()
      const nr = Math.max(0, Math.min(rows - 1, parseInt(rAttr) + dir[0]))
      const nc = Math.max(0, Math.min(cols - 1, parseInt(cAttr) + dir[1]))
      const target = document.querySelector<HTMLElement>(`[data-row="${nr}"][data-col="${nc}"]`)
      target?.focus()
    },
    [rows, cols],
  )

  return (
    <div
      className="grid-wrapper"
      role="region"
      aria-label="Nonogram grid"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onKeyDown={handleKeyDown}
      style={{
        display: 'grid',
        gridTemplateColumns: `var(--clue-size) repeat(${cols}, var(--cell-size))`,
        gridTemplateRows: `var(--clue-size) repeat(${rows}, var(--cell-size))`,
        gap: 0,
        width: 'fit-content',
        userSelect: 'none',
        touchAction: 'none',
      }}
    >
      {/* Corner */}
      <div className="grid-corner" />
      {/* Column clues */}
      {colClues.map((clue, c) => (
        <div
          key={`col-${c}`}
          className={`clue clue--col${doneCols[c] ? ' clue--done' : ''}`}
          aria-label={`Column ${c + 1}: ${clue.join(' ') || '0'}`}
        >
          {clue.length ? clue.map((n, i) => <span key={i}>{n}</span>) : <span>0</span>}
        </div>
      ))}
      {/* Row clues and cells */}
      {rowClues.map((clue, r) => (
        <Fragment key={r}>
          <div
            className={`clue clue--row${doneRows[r] ? ' clue--done' : ''}`}
            aria-label={`Row ${r + 1}: ${clue.join(' ') || '0'}`}
          >
            {clue.length ? clue.join(' ') : '0'}
          </div>
          {Array.from({ length: cols }, (_, c) => {
            const state = gridState[r]?.[c] ?? 'empty'
            return (
              <Cell
                key={`${r}-${c}`}
                row={r}
                col={c}
                state={state}
                hasError={errorCells.has(`${r},${c}`)}
                onMouseDown={(mouseLeft) => {
                  // Skip synthetic mouse events fired after a touch interaction
                  if (wasTouchRef.current) { wasTouchRef.current = false; return }
                  // In mark mode, treat left-click as mark (right-click stays mark too)
                  const left = markMode ? false : mouseLeft
                  if (!disabled) onCellMouseDown(r, c, left)
                }}
                onMouseEnter={() => !disabled && onCellMouseEnter(r, c)}
                aria-label={`Cell row ${r + 1} column ${c + 1}, ${state}`}
              />
            )
          })}
        </Fragment>
      ))}
    </div>
  )
}

export default memo(Grid)
