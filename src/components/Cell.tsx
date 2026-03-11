import { memo } from 'react'
import type { CellState } from '../types/puzzle'

export interface CellProps {
  state: CellState
  onLeft: () => void
  onRight: () => void
  'aria-label': string
}

/**
 * Single nonogram cell. Left-click toggles fill, right-click toggles mark (X).
 * Keyboard: focusable; Enter/Space fill, context menu or modifier for mark.
 */
function Cell({ state, onLeft, onRight, 'aria-label': ariaLabel }: CellProps) {
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()
    if (e.button === 0) onLeft()
    else if (e.button === 2) onRight()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      onLeft()
    }
    // Optional: allow a second key for mark (e.g. 'x' or Shift+Space)
    if (e.key === 'x' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault()
      onRight()
    }
  }

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    onRight()
  }

  return (
    <button
      type="button"
      className={`cell cell--${state}`}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      onKeyDown={handleKeyDown}
      aria-label={ariaLabel}
    >
      {state === 'marked' && <span className="cell-mark" aria-hidden>✕</span>}
      {state === 'filled' && <span className="cell-fill" aria-hidden />}
    </button>
  )
}

export default memo(Cell)
