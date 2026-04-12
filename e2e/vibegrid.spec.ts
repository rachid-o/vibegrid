import { test, expect, Page } from '@playwright/test'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Returns the cell button at a given 1-based row and column in the play grid. */
function cell(page: Page, row: number, col: number) {
  return page.getByRole('region', { name: 'Nonogram grid' })
    .getByRole('button', { name: new RegExp(`Cell row ${row} column ${col},`) })
}

/** Returns the state string ("empty" | "filled" | "marked") of a cell. */
async function cellState(page: Page, row: number, col: number): Promise<string> {
  const label = await cell(page, row, col).getAttribute('aria-label')
  // aria-label format: "Cell row N column M, <state>"
  const match = label?.match(/, (\w+)$/)
  return match?.[1] ?? 'unknown'
}

// ---------------------------------------------------------------------------
// Game Loading
// ---------------------------------------------------------------------------

test.describe('Game loading', () => {
  test('should load the page without console errors', async ({ page }) => {
    const consoleErrors: string[] = []
    const pageErrors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text())
      }
    })
    // Catch uncaught JS exceptions (e.g. stale Vite cache / HMR runtime mismatch)
    page.on('pageerror', (err) => {
      pageErrors.push(err.message)
    })

    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Vibegrid' })).toBeVisible()

    // Filter out known non-critical errors (e.g. PWA service worker in dev mode)
    const realErrors = consoleErrors.filter(
      (e) => !e.includes('service-worker') && !e.includes('workbox'),
    )
    expect(realErrors).toEqual([])
    expect(pageErrors).toEqual([])
  })

  test('should display the page title', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle('Vibegrid – Nonogram')
  })
})

// ---------------------------------------------------------------------------
// Default puzzle rendering (Play mode)
// ---------------------------------------------------------------------------

test.describe('Default puzzle rendering', () => {
  test.beforeEach(async ({ page }) => {
    // Clear hash to ensure the default puzzle loads (Test 1x2)
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Vibegrid' })).toBeVisible()
  })

  test('should render the nonogram grid with clues and empty cells', async ({ page }) => {
    const grid = page.getByRole('region', { name: 'Nonogram grid' })
    await expect(grid).toBeVisible()

    // The default puzzle is "Test (1x2)": solution = [[1, 0]]
    // Row clue: [1], Column clues: [1] and [0]
    await expect(grid.locator('.clue--row')).toHaveCount(1)
    await expect(grid.locator('.clue--col')).toHaveCount(2)

    // All cells start empty
    const cells = grid.getByRole('button')
    await expect(cells).toHaveCount(2)
    expect(await cellState(page, 1, 1)).toBe('empty')
    expect(await cellState(page, 1, 2)).toBe('empty')
  })

  test('should show the puzzle selector defaulting to the first puzzle', async ({ page }) => {
    const select = page.getByLabel('Select puzzle')
    await expect(select).toBeVisible()
    await expect(select).toHaveValue('test-1x2')
  })

  test('should show Play and Create navigation buttons', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Play' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Create' })).toBeVisible()
  })
})

// ---------------------------------------------------------------------------
// Cell interactions
// ---------------------------------------------------------------------------

test.describe('Cell interactions', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('region', { name: 'Nonogram grid' })).toBeVisible()
  })

  test('should fill a cell on left click, and empty it on second click', async ({ page }) => {
    // Use a larger puzzle so filling one cell does not immediately solve it
    await page.getByLabel('Select puzzle').selectOption('heart-5')
    const grid = page.getByRole('region', { name: 'Nonogram grid' })
    await expect(grid).toBeVisible()

    // Initial state: empty
    expect(await cellState(page, 1, 1)).toBe('empty')

    // Left-click to fill
    await cell(page, 1, 1).click()
    expect(await cellState(page, 1, 1)).toBe('filled')

    // Left-click again to empty
    await cell(page, 1, 1).click()
    expect(await cellState(page, 1, 1)).toBe('empty')
  })

  test('should mark a cell on right click, and unmark on second right click', async ({ page }) => {
    expect(await cellState(page, 1, 2)).toBe('empty')

    // Right-click to mark
    await cell(page, 1, 2).click({ button: 'right' })
    expect(await cellState(page, 1, 2)).toBe('marked')

    // The marked cell should show the X mark
    await expect(cell(page, 1, 2).locator('.cell-mark')).toHaveText('\u2715')

    // Right-click again to unmark
    await cell(page, 1, 2).click({ button: 'right' })
    expect(await cellState(page, 1, 2)).toBe('empty')
  })

  test('should fill a cell via keyboard (Enter key)', async ({ page }) => {
    await cell(page, 1, 1).focus()
    await page.keyboard.press('Enter')
    expect(await cellState(page, 1, 1)).toBe('filled')
  })

  test('should mark a cell via keyboard (x key)', async ({ page }) => {
    await cell(page, 1, 2).focus()
    await page.keyboard.press('x')
    expect(await cellState(page, 1, 2)).toBe('marked')
  })
})

// ---------------------------------------------------------------------------
// Fill / Mark mode toggle
// ---------------------------------------------------------------------------

test.describe('Fill/Mark mode toggle', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    // Use heart puzzle so single cell click doesn't immediately solve it
    await page.getByLabel('Select puzzle').selectOption('heart-5')
    await expect(page.getByRole('region', { name: 'Nonogram grid' })).toBeVisible()
  })

  test('should show Fill and Mark mode buttons', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Fill' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Mark ✕' })).toBeVisible()
  })

  test('Fill button should be active by default', async ({ page }) => {
    const fillBtn = page.getByRole('button', { name: 'Fill' })
    await expect(fillBtn).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('button', { name: 'Mark ✕' })).toHaveAttribute('aria-pressed', 'false')
  })

  test('clicking a cell in Fill mode should fill it', async ({ page }) => {
    // Fill mode is default
    await cell(page, 1, 1).click()
    expect(await cellState(page, 1, 1)).toBe('filled')
  })

  test('clicking a cell in Mark mode should mark it', async ({ page }) => {
    // Switch to mark mode
    await page.getByRole('button', { name: 'Mark ✕' }).click()
    await expect(page.getByRole('button', { name: 'Mark ✕' })).toHaveAttribute('aria-pressed', 'true')

    // Click a cell — should mark, not fill
    await cell(page, 1, 1).click()
    expect(await cellState(page, 1, 1)).toBe('marked')
  })

  test('switching back to Fill mode fills cells again', async ({ page }) => {
    // Switch to mark mode, mark a cell
    await page.getByRole('button', { name: 'Mark ✕' }).click()
    await cell(page, 1, 1).click()
    expect(await cellState(page, 1, 1)).toBe('marked')

    // Switch back to fill mode
    await page.getByRole('button', { name: 'Fill' }).click()
    await expect(page.getByRole('button', { name: 'Fill' })).toHaveAttribute('aria-pressed', 'true')

    // Click a different cell — should fill
    await cell(page, 1, 2).click()
    expect(await cellState(page, 1, 2)).toBe('filled')
  })

  test('right-click always marks regardless of mode', async ({ page }) => {
    // In default fill mode, right-click should still mark
    await cell(page, 1, 2).click({ button: 'right' })
    expect(await cellState(page, 1, 2)).toBe('marked')
  })
})

// ---------------------------------------------------------------------------
// Drag to paint multiple cells
// ---------------------------------------------------------------------------

test.describe('Drag painting', () => {
  test('should fill multiple cells in one drag gesture', async ({ page }) => {
    // Use Heart 5x5 puzzle for a larger grid to drag across
    await page.goto('/')
    await page.getByLabel('Select puzzle').selectOption('heart-5')
    await expect(page.getByRole('region', { name: 'Nonogram grid' })).toBeVisible()

    // Verify cells start empty
    expect(await cellState(page, 1, 1)).toBe('empty')
    expect(await cellState(page, 1, 2)).toBe('empty')
    expect(await cellState(page, 1, 3)).toBe('empty')

    // Simulate drag: mousedown on cell (1,1), move to (1,2), then (1,3), mouseup
    const c1 = cell(page, 1, 1)
    const c2 = cell(page, 1, 2)
    const c3 = cell(page, 1, 3)

    const box1 = await c1.boundingBox()
    const box2 = await c2.boundingBox()
    const box3 = await c3.boundingBox()
    expect(box1).not.toBeNull()
    expect(box2).not.toBeNull()
    expect(box3).not.toBeNull()

    // Mousedown on cell (1,1)
    await page.mouse.move(box1!.x + box1!.width / 2, box1!.y + box1!.height / 2)
    await page.mouse.down()

    // Drag to cell (1,2)
    await page.mouse.move(box2!.x + box2!.width / 2, box2!.y + box2!.height / 2)

    // Drag to cell (1,3)
    await page.mouse.move(box3!.x + box3!.width / 2, box3!.y + box3!.height / 2)

    // Release
    await page.mouse.up()

    // All three cells should now be filled
    expect(await cellState(page, 1, 1)).toBe('filled')
    expect(await cellState(page, 1, 2)).toBe('filled')
    expect(await cellState(page, 1, 3)).toBe('filled')
  })
})

// ---------------------------------------------------------------------------
// Solving the Test puzzle
// ---------------------------------------------------------------------------

test.describe('Solving the Test puzzle', () => {
  test('should display "Puzzle complete!" when the Test (1x2) puzzle is solved', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('region', { name: 'Nonogram grid' })).toBeVisible()

    // The Test (1x2) puzzle solution is [[1, 0]], meaning only cell (1,1) should be filled.
    // Cell (1,2) should remain empty.

    // Win message should not be present yet
    await expect(page.locator('.game-complete')).not.toBeVisible()

    // Fill cell (1,1) - the only filled cell in the solution
    await cell(page, 1, 1).click()

    // The puzzle should now be solved
    await expect(page.getByRole('status')).toContainText('Puzzle complete!')
    await expect(page.locator('.game-complete')).toBeVisible()
  })

  test('should disable cells after puzzle is solved', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('region', { name: 'Nonogram grid' })).toBeVisible()

    // Solve the puzzle
    await cell(page, 1, 1).click()
    await expect(page.locator('.game-complete')).toBeVisible()

    // Try to modify cell (1,2) - it should remain empty since the puzzle is solved
    await cell(page, 1, 2).click()
    expect(await cellState(page, 1, 2)).toBe('empty')
  })
})

// ---------------------------------------------------------------------------
// Puzzle selector
// ---------------------------------------------------------------------------

test.describe('Puzzle selector', () => {
  test('should switch to a different puzzle when selected', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('region', { name: 'Nonogram grid' })).toBeVisible()

    // Start with test puzzle: 1 row x 2 cols = 2 cells
    const grid = page.getByRole('region', { name: 'Nonogram grid' })
    await expect(grid.getByRole('button')).toHaveCount(2)

    // Switch to Heart (5x5) puzzle: 5 rows x 5 cols = 25 cells
    await page.getByLabel('Select puzzle').selectOption('heart-5')
    await expect(grid.getByRole('button')).toHaveCount(25)

    // Row clues should now be 5
    await expect(grid.locator('.clue--row')).toHaveCount(5)
    // Column clues should now be 5
    await expect(grid.locator('.clue--col')).toHaveCount(5)
  })
})

// ---------------------------------------------------------------------------
// Create mode
// ---------------------------------------------------------------------------

test.describe('Create mode', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Create' }).click()
  })

  test('should show the dimension selector when entering Create mode', async ({ page }) => {
    await expect(page.getByLabel('Number of rows')).toBeVisible()
    await expect(page.getByLabel('Number of columns')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Start drawing' })).toBeVisible()
  })

  test('should show the drawing grid after setting dimensions', async ({ page }) => {
    // Set dimensions to 5x5
    await page.getByLabel('Number of rows').fill('5')
    await page.getByLabel('Number of columns').fill('5')
    await page.getByRole('button', { name: 'Start drawing' }).click()

    const drawingGrid = page.getByRole('grid', { name: 'Drawing grid' })
    await expect(drawingGrid).toBeVisible()

    // 5x5 = 25 cells
    await expect(drawingGrid.getByRole('button')).toHaveCount(25)
  })

  test('should allow drawing cells on the create grid', async ({ page }) => {
    await page.getByLabel('Number of rows').fill('5')
    await page.getByLabel('Number of columns').fill('5')
    await page.getByRole('button', { name: 'Start drawing' }).click()

    const drawingGrid = page.getByRole('grid', { name: 'Drawing grid' })
    await expect(drawingGrid).toBeVisible()

    // Click the first cell - should toggle to filled
    const firstCell = drawingGrid.getByRole('button', { name: /Cell 1, 1/ })
    await expect(firstCell).toHaveClass(/cell--empty/)
    await firstCell.click()
    await expect(firstCell).toHaveClass(/cell--filled/)

    // Click again - should toggle back to empty
    await firstCell.click()
    await expect(firstCell).toHaveClass(/cell--empty/)
  })

  test('should show puzzle name input and action buttons in drawing step', async ({ page }) => {
    await page.getByLabel('Number of rows').fill('5')
    await page.getByLabel('Number of columns').fill('5')
    await page.getByRole('button', { name: 'Start drawing' }).click()

    await expect(page.getByLabel('Puzzle name')).toBeVisible()
    await expect(page.getByLabel('Puzzle name')).toHaveValue('My puzzle')
    await expect(page.getByRole('button', { name: 'Play this puzzle' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Copy share link' })).toBeVisible()
  })

  test('should produce a URL with #puzzle= hash when copying share link', async ({ page }) => {
    await page.getByLabel('Number of rows').fill('5')
    await page.getByLabel('Number of columns').fill('5')
    await page.getByRole('button', { name: 'Start drawing' }).click()

    const drawingGrid = page.getByRole('grid', { name: 'Drawing grid' })

    // Draw a few cells so the puzzle has content
    await drawingGrid.getByRole('button', { name: /Cell 1, 1/ }).click()
    await drawingGrid.getByRole('button', { name: /Cell 1, 2/ }).click()
    await drawingGrid.getByRole('button', { name: /Cell 2, 1/ }).click()

    // Grant clipboard permissions and click copy
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
    const copyBtn = page.getByRole('button', { name: 'Copy share link' })
    await copyBtn.click()

    // After clicking, the URL hash should contain #puzzle=
    await expect(page).toHaveURL(/#puzzle=/)

    // Button text should show feedback (aria-label stays "Copy share link")
    await expect(copyBtn).toHaveText('Link copied!')
  })

  test('should switch to Play mode with drawn puzzle when clicking "Play this puzzle"', async ({ page }) => {
    await page.getByLabel('Number of rows').fill('5')
    await page.getByLabel('Number of columns').fill('5')
    await page.getByRole('button', { name: 'Start drawing' }).click()

    const drawingGrid = page.getByRole('grid', { name: 'Drawing grid' })
    // Draw at least one cell
    await drawingGrid.getByRole('button', { name: /Cell 1, 1/ }).click()

    // Set a custom name
    await page.getByLabel('Puzzle name').fill('My custom puzzle')

    // Click play
    await page.getByRole('button', { name: 'Play this puzzle' }).click()

    // Should switch to play mode with the nonogram grid
    await expect(page.getByRole('region', { name: 'Nonogram grid' })).toBeVisible()

    // The play nav button should be active
    await expect(page.getByRole('button', { name: 'Play' })).toHaveAttribute('aria-current', 'page')
  })
})

// ---------------------------------------------------------------------------
// Mode switching
// ---------------------------------------------------------------------------

test.describe('Mode switching', () => {
  test('should switch between Play and Create modes', async ({ page }) => {
    await page.goto('/')

    // Should start in Play mode
    await expect(page.getByRole('region', { name: 'Nonogram grid' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Play' })).toHaveAttribute('aria-current', 'page')

    // Switch to Create
    await page.getByRole('button', { name: 'Create' }).click()
    await expect(page.getByLabel('Number of rows')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Create' })).toHaveAttribute('aria-current', 'page')
    // Play grid should be gone
    await expect(page.getByRole('region', { name: 'Nonogram grid' })).not.toBeVisible()

    // Switch back to Play
    await page.getByRole('button', { name: 'Play' }).click()
    await expect(page.getByRole('region', { name: 'Nonogram grid' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Play' })).toHaveAttribute('aria-current', 'page')
  })
})

// ---------------------------------------------------------------------------
// Shared puzzle via URL hash
// ---------------------------------------------------------------------------

test.describe('Shared puzzle via URL hash', () => {
  test('should load a puzzle from a #puzzle= hash in the URL', async ({ page, baseURL }) => {
    // First, create a puzzle and capture the hash
    await page.goto('/')

    // Navigate to create mode, draw something, and copy the link
    await page.getByRole('button', { name: 'Create' }).click()
    await page.getByLabel('Number of rows').fill('5')
    await page.getByLabel('Number of columns').fill('5')
    await page.getByRole('button', { name: 'Start drawing' }).click()

    const drawingGrid = page.getByRole('grid', { name: 'Drawing grid' })
    await drawingGrid.getByRole('button', { name: /Cell 1, 1/ }).click()

    // Click "Copy share link" to set the hash
    await page.getByRole('button', { name: 'Copy share link' }).click()

    // Capture the current URL hash
    const url = page.url()
    const hash = new URL(url).hash
    expect(hash).toMatch(/^#puzzle=/)

    // Navigate to a blank page first, then load the app with the hash.
    // This forces a full page load (same-origin hash-only changes won't reload).
    await page.goto('about:blank')
    await page.goto(`${baseURL}/${hash}`)
    await expect(page.getByRole('region', { name: 'Nonogram grid' })).toBeVisible()

    // The custom puzzle should be in the dropdown (it won't match any built-in id)
    // and the grid should have 5x5 = 25 cells
    const grid = page.getByRole('region', { name: 'Nonogram grid' })
    await expect(grid.getByRole('button')).toHaveCount(25)
  })
})

// ---------------------------------------------------------------------------
// Copy link in Play mode
// ---------------------------------------------------------------------------

test.describe('Copy link in Play mode', () => {
  test('should show "Link copied!" feedback when clicking Copy link', async ({ page }) => {
    await page.goto('/')
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])

    const copyButton = page.getByRole('button', { name: 'Copy share link' })
    await expect(copyButton).toBeVisible()
    await expect(copyButton).toHaveText('Copy link')
    await copyButton.click()

    // The button text should change to "Link copied!" (aria-label stays the same)
    await expect(copyButton).toHaveText('Link copied!')

    // URL should have the hash
    await expect(page).toHaveURL(/#puzzle=/)

    // After ~2 seconds, the text should revert (wait up to 3s)
    await expect(copyButton).toHaveText('Copy link', { timeout: 4000 })
  })
})

// ---------------------------------------------------------------------------
// Progress save (localStorage)
// ---------------------------------------------------------------------------

test.describe('Progress save', () => {
  test('should restore cell state after page reload', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('region', { name: 'Nonogram grid' })).toBeVisible()

    // Default puzzle is test-1x2 (2 cells). Mark cell (1,2) — marking never triggers
    // a solve, so progress won't be cleared before we can reload.
    await cell(page, 1, 2).click({ button: 'right' })
    expect(await cellState(page, 1, 2)).toBe('marked')

    // Reload the page — puzzle stays as test-1x2 (default)
    await page.reload()
    await expect(page.getByRole('region', { name: 'Nonogram grid' })).toBeVisible()

    // Progress should be restored
    expect(await cellState(page, 1, 2)).toBe('marked')
  })
})

// ---------------------------------------------------------------------------
// Undo
// ---------------------------------------------------------------------------

test.describe('Undo', () => {
  test('Ctrl+Z should undo the last fill action', async ({ page }) => {
    await page.goto('/')
    await page.getByLabel('Select puzzle').selectOption('heart-5')
    await expect(page.getByRole('region', { name: 'Nonogram grid' })).toBeVisible()

    // Fill a cell
    await cell(page, 1, 1).click()
    expect(await cellState(page, 1, 1)).toBe('filled')

    // Undo
    await page.keyboard.press('Control+z')
    expect(await cellState(page, 1, 1)).toBe('empty')
  })
})

// ---------------------------------------------------------------------------
// Check button
// ---------------------------------------------------------------------------

test.describe('Check button', () => {
  test('should briefly highlight incorrectly filled cells', async ({ page }) => {
    await page.goto('/')
    await page.getByLabel('Select puzzle').selectOption('heart-5')
    await expect(page.getByRole('region', { name: 'Nonogram grid' })).toBeVisible()

    // The heart-5 solution has row 1, col 1 empty (top-left is 0 in solution)
    // Fill a cell that is NOT in the solution (row 1, col 1 of heart is 0)
    await cell(page, 1, 1).click()
    expect(await cellState(page, 1, 1)).toBe('filled')

    // Click Check
    await page.getByRole('button', { name: 'Check for mistakes' }).click()

    // The incorrect cell should briefly get the error class
    await expect(cell(page, 1, 1)).toHaveClass(/cell--error/, { timeout: 500 })

    // After ~1.5s it clears
    await expect(cell(page, 1, 1)).not.toHaveClass(/cell--error/, { timeout: 3000 })
  })
})

// ---------------------------------------------------------------------------
// Row/column completion highlighting
// ---------------------------------------------------------------------------

test.describe('Row/column completion', () => {
  test('should dim the row clue when that row is fully satisfied', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('region', { name: 'Nonogram grid' })).toBeVisible()

    // Default puzzle: test-1x2, solution = [[true, false]]
    // Row 1 clue is [1] — fill col 1 only to satisfy it
    await cell(page, 1, 1).click()
    expect(await cellState(page, 1, 1)).toBe('filled')

    // The row clue for row 1 should now have the clue--done class
    const rowClue = page.getByRole('region', { name: 'Nonogram grid' })
      .locator('.clue--row').first()
    await expect(rowClue).toHaveClass(/clue--done/)
  })
})

// ---------------------------------------------------------------------------
// Arrow key navigation
// ---------------------------------------------------------------------------

test.describe('Arrow key navigation', () => {
  test('ArrowRight should move focus to the next cell in the row', async ({ page }) => {
    await page.goto('/')
    await page.getByLabel('Select puzzle').selectOption('heart-5')
    await expect(page.getByRole('region', { name: 'Nonogram grid' })).toBeVisible()

    // Focus the first cell and press ArrowRight
    await cell(page, 1, 1).focus()
    await page.keyboard.press('ArrowRight')

    // The second cell in row 1 should now be focused
    await expect(cell(page, 1, 2)).toBeFocused()
  })
})
