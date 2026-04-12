import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { Puzzle } from '../types/puzzle'
import type { CellState } from '../types/puzzle'
import { isSolved } from '../lib/solveCheck'
import Grid from './Grid'

export interface GameProps {
  puzzle: Puzzle
  onNextPuzzle?: () => void
  devMode?: boolean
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

function emptyGrid(rows: number, cols: number): CellState[][] {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => 'empty'),
  )
}

function loadProgress(puzzleId: string, rows: number, cols: number): CellState[][] {
  try {
    const saved = localStorage.getItem(`vibegrid-progress-${puzzleId}`)
    if (!saved) return emptyGrid(rows, cols)
    const parsed = JSON.parse(saved) as CellState[][]
    if (Array.isArray(parsed) && parsed.length === rows && parsed[0]?.length === cols) {
      return parsed
    }
  } catch { /* ignore malformed data */ }
  return emptyGrid(rows, cols)
}

const MAX_HISTORY = 50

/**
 * Game container: holds cell state, handles fill/mark via click and drag, checks win.
 * markMode toggles whether interactions fill or mark cells (used for touch devices).
 */
function Game({ puzzle, onNextPuzzle, devMode = false }: GameProps) {
  const [gridState, setGridState] = useState<CellState[][]>(() =>
    loadProgress(puzzle.id, puzzle.rows, puzzle.cols),
  )
  const [markMode, setMarkMode] = useState(false)
  const [errorCells, setErrorCells] = useState<Set<string>>(new Set())

  const solved = useMemo(
    () => isSolved(gridState, puzzle.solution),
    [gridState, puzzle.solution],
  )

  const dragRef = useRef<{ action: DragAction; painted: Set<string> } | null>(null)
  const historyRef = useRef<CellState[][][]>([])
  const gameRef = useRef<HTMLDivElement>(null)
  const [cellVars, setCellVars] = useState<Record<string, string>>({})
  const [cellPx, setCellPx] = useState(28)
  const [cluePx, setCluePx] = useState(48)
  const [containerW, setContainerW] = useState(0)

  // Dynamically size cells so the grid fills the available container width.
  // Uses clue-to-cell ratio of 1.6 to derive both --cell-size and --clue-size.
  useLayoutEffect(() => {
    const game = gameRef.current
    if (!game) return
    const calc = (width: number) => {
      if (width < 50) return
      setContainerW(width)
      const RATIO = 1.6
      const rawCell = Math.floor(width / (RATIO + puzzle.cols))
      const cell = Math.min(28, Math.max(16, rawCell))
      const clue = Math.max(32, Math.min(56, Math.round(cell * RATIO)))
      setCellPx(cell)
      setCluePx(clue)
      setCellVars({ '--cell-size': `${cell}px`, '--clue-size': `${clue}px` })
    }
    const ro = new ResizeObserver((entries) => {
      calc(entries[0]?.contentRect.width ?? game.clientWidth)
    })
    ro.observe(game)
    calc(game.clientWidth)
    return () => ro.disconnect()
  }, [puzzle.cols])

  // Persist progress to localStorage (including solved state)
  useEffect(() => {
    localStorage.setItem(`vibegrid-progress-${puzzle.id}`, JSON.stringify(gridState))
  }, [gridState, puzzle.id])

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
      // Snapshot current state as undo checkpoint (once per drag/click, not per cell)
      historyRef.current.push(gridState.map((r) => [...r]))
      if (historyRef.current.length > MAX_HISTORY) historyRef.current.shift()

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

  // Undo on Ctrl+Z / Cmd+Z
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault()
        const prev = historyRef.current.pop()
        if (prev) setGridState(prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Reset: clear the grid and saved progress
  const handleReset = useCallback(() => {
    historyRef.current = []
    setGridState(emptyGrid(puzzle.rows, puzzle.cols))
    localStorage.removeItem(`vibegrid-progress-${puzzle.id}`)
  }, [puzzle])

  // Check: briefly highlight incorrectly filled cells (filled but shouldn't be)
  const handleCheck = useCallback(() => {
    if (solved) return
    const errors = new Set<string>()
    for (let r = 0; r < puzzle.rows; r++) {
      for (let c = 0; c < puzzle.cols; c++) {
        if (gridState[r]?.[c] === 'filled' && !puzzle.solution[r]?.[c]) {
          errors.add(`${r},${c}`)
        }
      }
    }
    setErrorCells(errors)
    const timer = setTimeout(() => setErrorCells(new Set()), 1500)
    return () => clearTimeout(timer)
  }, [gridState, puzzle, solved])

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
    <div ref={gameRef} className="game" style={cellVars as React.CSSProperties}>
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
        {!solved && (
          <button
            type="button"
            className="mode-btn"
            onClick={handleCheck}
            aria-label="Check for mistakes"
          >
            Check
          </button>
        )}
        <button
          type="button"
          className="mode-btn mode-btn--reset"
          onClick={handleReset}
          aria-label="Reset puzzle"
        >
          Reset
        </button>
      </div>
      <Grid
        puzzle={puzzle}
        gridState={gridState}
        onCellMouseDown={handleCellMouseDown}
        onCellMouseEnter={handleCellMouseEnter}
        markMode={markMode}
        disabled={solved}
        errorCells={errorCells}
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
      {devMode && (
        <div className="dev-info" aria-hidden="true">
          <div>Screen: {window.innerWidth}×{window.innerHeight}px · container: {containerW}px</div>
          <div>
            Grid: {cluePx + puzzle.cols * cellPx}×{cluePx + puzzle.rows * cellPx}px
            &nbsp;({puzzle.cols}×{puzzle.rows} cells · {cellPx}px/cell · clue {cluePx}px)
          </div>
        </div>
      )}
    </div>
  )
}

export default Game
