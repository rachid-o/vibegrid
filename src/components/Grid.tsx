import { memo, Fragment } from 'react'
import type { Puzzle } from '../types/puzzle'
import type { CellState } from '../types/puzzle'
import Cell from './Cell'

export interface GridProps {
  puzzle: Puzzle
  gridState: CellState[][]
  onCellMouseDown: (row: number, col: number, left: boolean) => void
  onCellMouseEnter: (row: number, col: number) => void
  disabled?: boolean
}

/**
 * Renders the nonogram grid with row/column clues and interactive cells.
 * Layout: corner (top-left), column clues on top, row clues on left, grid in the rest.
 */
function Grid({
  puzzle,
  gridState,
  onCellMouseDown,
  onCellMouseEnter,
  disabled = false,
}: GridProps) {
  const { rows, cols, rowClues, colClues } = puzzle

  return (
    <div
      className="grid-wrapper"
      role="region"
      aria-label="Nonogram grid"
      style={{
        display: 'grid',
        gridTemplateColumns: `var(--clue-size) repeat(${cols}, var(--cell-size))`,
        gridTemplateRows: `var(--clue-size) repeat(${rows}, var(--cell-size))`,
        gap: 0,
        width: 'fit-content',
        userSelect: 'none',
      }}
    >
      {/* Corner */}
      <div className="grid-corner" />
      {/* Column clues */}
      {colClues.map((clue, c) => (
        <div
          key={`col-${c}`}
          className="clue clue--col"
          aria-label={`Column ${c + 1}: ${clue.join(' ') || '0'}`}
        >
          {clue.length ? clue.join(' ') : '0'}
        </div>
      ))}
      {/* Row clues and cells */}
      {rowClues.map((clue, r) => (
        <Fragment key={r}>
          <div
            className="clue clue--row"
            aria-label={`Row ${r + 1}: ${clue.join(' ') || '0'}`}
          >
            {clue.length ? clue.join(' ') : '0'}
          </div>
          {Array.from({ length: cols }, (_, c) => {
            const state = gridState[r]?.[c] ?? 'empty'
            return (
              <Cell
                key={`${r}-${c}`}
                state={state}
                onMouseDown={(left) => !disabled && onCellMouseDown(r, c, left)}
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
