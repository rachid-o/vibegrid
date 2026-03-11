import { memo } from 'react'

export interface CreateGridProps {
  rows: number
  cols: number
  solution: boolean[][]
  onToggle: (row: number, col: number) => void
}

/**
 * Grid of click-to-toggle cells for drawing a puzzle solution.
 * No clues; each cell toggles filled/empty on click.
 */
function CreateGrid({ rows, cols, solution, onToggle }: CreateGridProps) {
  return (
    <div
      className="create-grid"
      role="grid"
      aria-label="Drawing grid"
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${cols}, var(--cell-size))`,
        gridTemplateRows: `repeat(${rows}, var(--cell-size))`,
        width: 'fit-content',
        border: '1px solid var(--color-border, #333)',
      }}
    >
      {Array.from({ length: rows * cols }, (_, i) => {
        const r = Math.floor(i / cols)
        const c = i % cols
        const filled = solution[r]?.[c] ?? false
        return (
          <button
            key={`${r}-${c}`}
            type="button"
            className={`cell cell--${filled ? 'filled' : 'empty'} create-grid-cell`}
            onClick={() => onToggle(r, c)}
            aria-label={`Cell ${r + 1}, ${c + 1}: ${filled ? 'filled' : 'empty'}`}
          >
            {filled && <span className="cell-fill" aria-hidden />}
          </button>
        )
      })}
    </div>
  )
}

export default memo(CreateGrid)
