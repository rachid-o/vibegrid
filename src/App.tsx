import { useState, useCallback, useEffect, useLayoutEffect } from 'react'
import { BUILT_IN_PUZZLES } from './data/puzzles'
import type { Puzzle } from './types/puzzle'
import { decodePuzzleFromUrl, encodePuzzleForUrl } from './lib/urlPuzzle'
import Game from './components/Game'
import CreateView from './components/CreateView'

type Theme = 'light' | 'dark'

function getInitialTheme(): Theme {
  const saved = localStorage.getItem('vibegrid-theme')
  if (saved === 'light' || saved === 'dark') return saved
  return 'light'
}

function getInitialPuzzle(): Puzzle {
  const decoded = decodePuzzleFromUrl(window.location.hash)
  return decoded ?? BUILT_IN_PUZZLES[0]!
}

type AppMode = 'play' | 'create'

function App() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const [mode, setMode] = useState<AppMode>('play')
  const [puzzle, setPuzzle] = useState<Puzzle>(getInitialPuzzle)
  const [copyFeedback, setCopyFeedback] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [devMode, setDevMode] = useState(() => localStorage.getItem('vibegrid-devmode') === 'true')

  useEffect(() => {
    localStorage.setItem('vibegrid-devmode', String(devMode))
  }, [devMode])

  // When a new service worker takes control, reload to get fresh assets
  useLayoutEffect(() => {
    if (!('serviceWorker' in navigator)) return
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      window.location.reload()
    })
  }, [])

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    localStorage.setItem('vibegrid-theme', theme)
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  }, [])

  const handleCopyLink = useCallback(() => {
    copyPuzzleToClipboard(puzzle)
    setCopyFeedback(true)
    setTimeout(() => setCopyFeedback(false), 2000)
  }, [puzzle])

  const copyPuzzleToClipboard = useCallback((p: Puzzle) => {
    const encoded = encodePuzzleForUrl(p)
    const url = `${window.location.origin}${window.location.pathname}#puzzle=${encoded}`
    window.location.hash = `puzzle=${encoded}`
    navigator.clipboard.writeText(url).catch(() => {})
  }, [])

  const puzzleOptions =
    BUILT_IN_PUZZLES.some((p) => p.id === puzzle.id)
      ? BUILT_IN_PUZZLES
      : [puzzle, ...BUILT_IN_PUZZLES]

  return (
    <main style={{ padding: '1rem', maxWidth: '100%', paddingBottom: '5rem' }}>
      <h1>Vibegrid</h1>
      <nav className="app-nav" aria-label="Main">
        <button
          type="button"
          className={mode === 'play' ? 'app-nav-btn active' : 'app-nav-btn'}
          onClick={() => setMode('play')}
          aria-current={mode === 'play' ? 'page' : undefined}
        >
          Play
        </button>
        <button
          type="button"
          className="reload-btn icon-btn"
          onClick={async () => {
            if ('serviceWorker' in navigator) {
              const regs = await navigator.serviceWorker.getRegistrations()
              await Promise.all(regs.map((r) => r.unregister()))
            }
            window.location.reload()
          }}
          aria-label="Reload app"
          title="Reload (clears cache)"
        >
          ↻
        </button>
      </nav>

      {mode === 'play' && (
        <>
          <div className="puzzle-select">
            <label htmlFor="puzzle-select">Puzzle:</label>
            <select
              id="puzzle-select"
              value={puzzle.id}
              onChange={(e) => {
                const p = puzzleOptions.find((x) => x.id === e.target.value)
                if (p) setPuzzle(p)
              }}
              aria-label="Select puzzle"
            >
              {puzzleOptions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}{p.difficulty ? ` · ${p.difficulty}` : ''}
                </option>
              ))}
            </select>
          </div>
          <Game
            key={puzzle.id}
            puzzle={puzzle}
            onNextPuzzle={(() => {
              const idx = puzzleOptions.findIndex((p) => p.id === puzzle.id)
              const next = puzzleOptions[idx + 1]
              return next ? () => setPuzzle(next) : undefined
            })()}
            devMode={devMode}
          />
          <div className="play-actions-bar">
            <button
              type="button"
              className="create-action-btn"
              onClick={() => setMode('create')}
            >
              Create puzzle
            </button>
            <button
              type="button"
              className="create-action-btn"
              onClick={handleCopyLink}
              aria-label="Share this puzzle"
            >
              {copyFeedback ? 'Link copied!' : 'Share this puzzle'}
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              style={{ marginLeft: 'auto' }}
            >
              {theme === 'dark' ? '☀' : '☽'}
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setSettingsOpen(true)}
              aria-label="Settings"
              title="Settings"
            >
              ⚙
            </button>
          </div>
        </>
      )}

      {mode === 'create' && (
        <CreateView
          onPlayPuzzle={(p) => {
            setPuzzle(p)
            setMode('play')
          }}
          onCopyLink={copyPuzzleToClipboard}
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      {settingsOpen && (
        <div
          className="settings-overlay"
          onClick={() => setSettingsOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Settings"
        >
          <div className="settings-panel" onClick={(e) => e.stopPropagation()}>
            <div className="settings-header">
              <h2>Settings</h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setSettingsOpen(false)}
                aria-label="Close settings"
              >
                ✕
              </button>
            </div>
            <label className="settings-row">
              <span>Dev mode</span>
              <input
                type="checkbox"
                checked={devMode}
                onChange={(e) => setDevMode(e.target.checked)}
              />
            </label>
          </div>
        </div>
      )}
    </main>
  )
}

export default App
