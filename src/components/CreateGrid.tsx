import { memo, useEffect, useRef } from 'react'

export interface CreateGridProps {
  rows: number
  cols: number
  solution: boolean[][]
  onToggle: (row: number, col: number) => void
}

/**
 * Grid of click/drag-to-toggle cells for drawing a puzzle solution.
 * No clues; left-click or drag fills/clears cells.
 */
function CreateGrid({ rows, cols, solution, onToggle }: CreateGridProps) {
  const dragRef = useRef<{ fill: boolean; painted: Set<string> } | null>(null)

  useEffect(() => {
    const stop = () => { dragRef.current = null }
    window.addEventListener('mouseup', stop)
    return () => window.removeEventListener('mouseup', stop)
  }, [])

  function paint(r: number, c: number) {
    const drag = dragRef.current
    if (!drag) return
    const key = `${r},${c}`
    if (drag.painted.has(key)) return
    drag.painted.add(key)
    const current = solution[r]?.[c] ?? false
    if (current !== drag.fill) onToggle(r, c)
  }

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
        userSelect: 'none',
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
            onMouseDown={(e) => {
              e.preventDefault()
              const targetFill = !filled
              dragRef.current = { fill: targetFill, painted: new Set([`${r},${c}`]) }
              onToggle(r, c)
            }}
            onMouseEnter={() => paint(r, c)}
            onContextMenu={(e) => e.preventDefault()}
            draggable={false}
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
