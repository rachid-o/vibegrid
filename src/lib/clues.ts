/**
 * Compute clue (run lengths) for a single row or column of booleans.
 * @param line - Array of filled (true) or empty (false)
 * @returns Array of run lengths, e.g. [2, 1] for "2 filled, gap, 1 filled"
 */
export function clueFromLine(line: boolean[]): number[] {
  const out: number[] = []
  let run = 0
  for (const filled of line) {
    if (filled) {
      run += 1
    } else if (run > 0) {
      out.push(run)
      run = 0
    }
  }
  if (run > 0) out.push(run)
  return out
}

/**
 * Compute row clues from a 2D solution grid.
 */
export function rowCluesFromSolution(solution: boolean[][]): number[][] {
  return solution.map((row) => clueFromLine(row))
}

/**
 * Compute column clues from a 2D solution grid.
 */
export function colCluesFromSolution(solution: boolean[][]): number[][] {
  if (solution.length === 0) return []
  const cols = solution[0].length
  return Array.from({ length: cols }, (_, c) =>
    clueFromLine(solution.map((row) => row[c])),
  )
}
