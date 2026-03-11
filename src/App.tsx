import { useState } from 'react'
import { BUILT_IN_PUZZLES } from './data/puzzles'
import type { Puzzle } from './types/puzzle'
import Game from './components/Game'

function App() {
  const [puzzle, setPuzzle] = useState<Puzzle>(BUILT_IN_PUZZLES[0]!)

  return (
    <main style={{ padding: '1rem', maxWidth: '100%' }}>
      <h1>Vibegrid</h1>
      <div className="puzzle-select">
        <label htmlFor="puzzle-select">Puzzle:</label>
        <select
          id="puzzle-select"
          value={puzzle.id}
          onChange={(e) => {
            const p = BUILT_IN_PUZZLES.find((x) => x.id === e.target.value)
            if (p) setPuzzle(p)
          }}
          aria-label="Select puzzle"
        >
          {BUILT_IN_PUZZLES.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>
      <Game key={puzzle.id} puzzle={puzzle} />
    </main>
  )
}

export default App
