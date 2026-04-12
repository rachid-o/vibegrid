import { memo } from 'react'
import type { CellState } from '../types/puzzle'

export interface CellProps {
  row: number
  col: number
  state: CellState
  hasError?: boolean
  onMouseDown: (left: boolean) => void
  onMouseEnter: () => void
  'aria-label': string
}

/**
 * Single nonogram cell. Left-click/drag toggles fill, right-click/drag toggles mark (X).
 * Keyboard: focusable; Enter/Space fill, 'x' for mark.
 * data-row/data-col attributes allow touch drag to identify cells via elementFromPoint.
 */
function Cell({ row, col, state, hasError = false, onMouseDown, onMouseEnter, 'aria-label': ariaLabel }: CellProps) {
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    if (e.button === 0) onMouseDown(true)
    else if (e.button === 2) onMouseDown(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      onMouseDown(true)
    }
    if (e.key === 'x' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault()
      onMouseDown(false)
    }
  }

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
  }

  return (
    <button
      type="button"
      className={`cell cell--${state}${hasError ? ' cell--error' : ''}`}
      data-row={row}
      data-col={col}
      onMouseDown={handleMouseDown}
      onMouseEnter={onMouseEnter}
      onContextMenu={handleContextMenu}
      onKeyDown={handleKeyDown}
      draggable={false}
      aria-label={ariaLabel}
    >
      {state === 'marked' && <span className="cell-mark" aria-hidden>✕</span>}
    </button>
  )
}

export default memo(Cell)
