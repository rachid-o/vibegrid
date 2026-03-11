/**
 * Check if the current grid state matches the puzzle solution.
 * Only "filled" cells are compared; "marked" and "empty" are treated as not filled.
 *
 * @param gridState - 2D array of cell states (empty | filled | marked)
 * @param solution - 2D array of booleans (expected filled cells)
 * @returns true if every solution cell is filled and no extra cell is filled
 */
export function isSolved(
  gridState: ('empty' | 'filled' | 'marked')[][],
  solution: boolean[][],
): boolean {
  if (
    gridState.length !== solution.length ||
    (gridState[0]?.length ?? 0) !== (solution[0]?.length ?? 0)
  ) {
    return false
  }
  for (let r = 0; r < solution.length; r++) {
    for (let c = 0; c < solution[r].length; c++) {
      const filled = gridState[r]?.[c] === 'filled'
      if (filled !== solution[r]?.[c]) return false
    }
  }
  return true
}
