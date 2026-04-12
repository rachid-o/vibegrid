import { memo, useCallback, useEffect, useRef } from 'react'

export interface CreateGridProps {
  rows: number
  cols: number
  solution: boolean[][]
  onToggle: (row: number, col: number) => void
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
 * Grid of click/drag-to-toggle cells for drawing a puzzle solution.
 * No clues; left-click or drag fills/clears cells. Touch drag is supported.
 */
function CreateGrid({ rows, cols, solution, onToggle }: CreateGridProps) {
  const dragRef = useRef<{ fill: boolean; painted: Set<string> } | null>(null)
  const wasTouchRef = useRef(false)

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

  function paint(r: number, c: number) {
    const drag = dragRef.current
    if (!drag) return
    const key = `${r},${c}`
    if (drag.painted.has(key)) return
    drag.painted.add(key)
    const current = solution[r]?.[c] ?? false
    if (current !== drag.fill) onToggle(r, c)
  }

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault()
      wasTouchRef.current = true
      const touch = e.touches[0]
      if (!touch) return
      const cell = getCellAtPoint(touch.clientX, touch.clientY)
      if (!cell) return
      const { row, col } = cell
      const filled = solution[row]?.[col] ?? false
      dragRef.current = { fill: !filled, painted: new Set([`${row},${col}`]) }
      onToggle(row, col)
    },
    [solution, onToggle],
  )

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault()
      const touch = e.touches[0]
      if (!touch) return
      const cell = getCellAtPoint(touch.clientX, touch.clientY)
      if (cell) paint(cell.row, cell.col)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [solution, onToggle],
  )

  return (
    <div
      className="create-grid"
      role="grid"
      aria-label="Drawing grid"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${cols}, var(--cell-size))`,
        gridTemplateRows: `repeat(${rows}, var(--cell-size))`,
        width: 'fit-content',
        border: '1px solid var(--color-border, #333)',
        userSelect: 'none',
        touchAction: 'none',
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
            data-row={r}
            data-col={c}
            onMouseDown={(e) => {
              if (wasTouchRef.current) { wasTouchRef.current = false; return }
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
          </button>
        )
      })}
    </div>
  )
}

export default memo(CreateGrid)
