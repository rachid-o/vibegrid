import { useState, useCallback, useMemo } from 'react'
import type { Puzzle } from '../types/puzzle'
import { puzzleFromSolution } from '../lib/puzzleFromSolution'
import { rowCluesFromSolution, colCluesFromSolution } from '../lib/clues'
import CreateGrid from './CreateGrid'

const MIN_DIM = 5
const MAX_DIM = 25

export interface CreateViewProps {
  onPlayPuzzle: (puzzle: Puzzle) => void
  onCopyLink: (puzzle: Puzzle) => void
  theme: string
  onToggleTheme: () => void
  onOpenSettings: () => void
}

/**
 * Create view: set dimensions, draw solution grid, then play or copy share link.
 * Shows live row/column clue preview as you draw.
 */
export default function CreateView({ onPlayPuzzle, onCopyLink, theme, onToggleTheme, onOpenSettings }: CreateViewProps) {
  const [step, setStep] = useState<'dimensions' | 'drawing'>('dimensions')
  const [rows, setRows] = useState(10)
  const [cols, setCols] = useState(10)
  const [solution, setSolution] = useState<boolean[][]>([])
  const [name, setName] = useState('My puzzle')
  const [copyFeedback, setCopyFeedback] = useState(false)

  const handleStart = useCallback(() => {
    const r = Math.max(MIN_DIM, Math.min(MAX_DIM, rows))
    const c = Math.max(MIN_DIM, Math.min(MAX_DIM, cols))
    setRows(r)
    setCols(c)
    setSolution(
      Array.from({ length: r }, () => Array.from({ length: c }, () => false)),
    )
    setStep('drawing')
  }, [rows, cols])

  const handleToggle = useCallback((row: number, col: number) => {
    setSolution((prev) => {
      const next = prev.map((r) => [...r])
      const current = next[row]?.[col] ?? false
      next[row]![col] = !current
      return next
    })
  }, [])

  const buildPuzzle = useCallback((): Puzzle | null => {
    if (solution.length === 0 || solution[0]?.length === 0) return null
    return puzzleFromSolution(solution, name.trim() || 'My puzzle')
  }, [solution, name])

  const handlePlay = useCallback(() => {
    const p = buildPuzzle()
    if (p) onPlayPuzzle(p)
  }, [buildPuzzle, onPlayPuzzle])

  const handleCopy = useCallback(() => {
    const p = buildPuzzle()
    if (p) {
      onCopyLink(p)
      setCopyFeedback(true)
      setTimeout(() => setCopyFeedback(false), 2000)
    }
  }, [buildPuzzle, onCopyLink])

  // Live clue preview derived from current solution drawing
  const rowClues = useMemo(() => rowCluesFromSolution(solution), [solution])
  const colClues = useMemo(() => colCluesFromSolution(solution), [solution])

  if (step === 'dimensions') {
    return (
      <div className="create-view create-view--drawing">
        <p>Choose grid size (between {MIN_DIM} and {MAX_DIM}):</p>
        <div className="create-dimensions">
          <label>
            Rows:{' '}
            <input
              type="number"
              min={MIN_DIM}
              max={MAX_DIM}
              value={rows}
              onChange={(e) => setRows(Number(e.target.value) || MIN_DIM)}
              aria-label="Number of rows"
            />
          </label>
          <label>
            Cols:{' '}
            <input
              type="number"
              min={MIN_DIM}
              max={MAX_DIM}
              value={cols}
              onChange={(e) => setCols(Number(e.target.value) || MIN_DIM)}
              aria-label="Number of columns"
            />
          </label>
          <button type="button" onClick={handleStart} className="create-action-btn">
            Start drawing
          </button>
        </div>
        <div className="create-actions-bar">
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            style={{ marginLeft: 'auto' }}
          >
            {theme === 'dark' ? '☀' : '☽'}
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onOpenSettings}
            aria-label="Settings"
            title="Settings"
          >
            ⚙
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="create-view create-view--drawing">
      <div className="create-name">
        <label htmlFor="create-puzzle-name">Puzzle name:</label>
        <input
          id="create-puzzle-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="My puzzle"
          aria-label="Puzzle name"
        />
      </div>

      {/* Grid with live clue preview */}
      <div className="create-preview-wrapper">
        {/* Column clues above the grid */}
        <div className="create-preview-colclues">
          <div className="create-preview-corner" />
          {colClues.map((clue, c) => (
            <div key={c} className="clue clue--col create-clue-cell">
              {clue.length ? clue.map((n, i) => <span key={i}>{n}</span>) : <span>0</span>}
            </div>
          ))}
        </div>
        {/* Row clues left of grid + the grid itself */}
        <div className="create-preview-body">
          <div className="create-preview-rowclues">
            {rowClues.map((clue, r) => (
              <div key={r} className="clue clue--row create-clue-cell">
                {clue.length ? clue.join(' ') : '0'}
              </div>
            ))}
          </div>
          <CreateGrid
            rows={rows}
            cols={cols}
            solution={solution}
            onToggle={handleToggle}
          />
        </div>
      </div>

      {/* Fixed action bar at the bottom of the viewport */}
      <div className="create-actions-bar">
        <button
          type="button"
          onClick={handlePlay}
          className="create-action-btn"
          aria-label="Play this puzzle"
        >
          Play this puzzle
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="create-action-btn"
          aria-label="Copy share link"
        >
          {copyFeedback ? 'Link copied!' : 'Copy share link'}
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          style={{ marginLeft: 'auto' }}
        >
          {theme === 'dark' ? '☀' : '☽'}
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={onOpenSettings}
          aria-label="Settings"
          title="Settings"
        >
          ⚙
        </button>
      </div>
    </div>
  )
}
