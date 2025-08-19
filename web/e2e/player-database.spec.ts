import { test, expect } from '@playwright/test'

test.describe('Player Database', () => {
  test.beforeEach(async ({ page }) => {
    // Login first
    await page.goto('/')
    await page.getByRole('button', { name: /sign in/i }).first().click()
    await page.getByPlaceholder('your@email.com').fill('demo@example.com')
    await page.getByPlaceholder('Enter your password').fill('demo123')
    await page.getByRole('button', { name: /sign in/i }).last().click()
    await expect(page.getByText('Demo User')).toBeVisible()
  })

  test('should navigate to player database', async ({ page }) => {
    await page.getByRole('button', { name: /player database/i }).click()
    
    await expect(page.getByText('Player Database')).toBeVisible()
    await expect(page.getByText('Enhanced player data with projections')).toBeVisible()
  })

  test('should display player statistics', async ({ page }) => {
    await page.goto('/players')
    
    // Should show quick stats
    await expect(page.getByText('200+')).toBeVisible()
    await expect(page.getByText('Total Players')).toBeVisible()
    await expect(page.getByText('32')).toBeVisible()
    await expect(page.getByText('NFL Teams')).toBeVisible()
  })

  test('should load top players by position', async ({ page }) => {
    await page.goto('/players')
    
    await page.getByRole('button', { name: /load top players/i }).click()
    
    // Should show top players sections
    await expect(page.getByText('Top QBs')).toBeVisible()
    await expect(page.getByText('Top RBs')).toBeVisible()
    await expect(page.getByText('Top WRs')).toBeVisible()
    await expect(page.getByText('Top TEs')).toBeVisible()
  })

  test('should search for players', async ({ page }) => {
    await page.goto('/players')
    
    // Search for Josh
    await page.getByPlaceholder('Search players...').fill('Josh')
    
    // Should show search results
    await expect(page.getByText('Josh Allen')).toBeVisible()
  })

  test('should filter players by position', async ({ page }) => {
    await page.goto('/players')
    
    // Open filters
    await page.getByRole('button', { name: /filters/i }).click()
    
    // Select QB position
    await page.getByRole('button', { name: 'QB' }).click()
    
    // Should show only QBs
    await expect(page.getByText('QB')).toBeVisible()
  })

  test('should sort players', async ({ page }) => {
    await page.goto('/players')
    
    // Click on projections sort
    await page.getByRole('button', { name: /projections/i }).click()
    
    // Should show sorted results
    await expect(page.getByText('Showing')).toBeVisible()
  })

  test('should open player detail modal', async ({ page }) => {
    await page.goto('/players')
    
    // Load top players first
    await page.getByRole('button', { name: /load top players/i }).click()
    await expect(page.getByText('Josh Allen')).toBeVisible()
    
    // Click on a player card
    await page.getByText('Josh Allen').first().click()
    
    // Should open modal with player details
    await expect(page.getByText('2024 Projections')).toBeVisible()
    await expect(page.getByText('Rankings & ADP')).toBeVisible()
    await expect(page.getByText('Advanced Analytics')).toBeVisible()
  })

  test('should display player projections in modal', async ({ page }) => {
    await page.goto('/players')
    
    await page.getByRole('button', { name: /load top players/i }).click()
    await page.getByText('Josh Allen').first().click()
    
    // Should show projection details
    await expect(page.getByText('Fantasy Points:')).toBeVisible()
    await expect(page.getByText('PPR Points:')).toBeVisible()
    await expect(page.getByText('Passing Yards:')).toBeVisible()
  })

  test('should show player rankings in modal', async ({ page }) => {
    await page.goto('/players')
    
    await page.getByRole('button', { name: /load top players/i }).click()
    await page.getByText('Josh Allen').first().click()
    
    // Should show ranking details
    await expect(page.getByText('Overall Rank:')).toBeVisible()
    await expect(page.getByText('Position Rank:')).toBeVisible()
    await expect(page.getByText('ADP:')).toBeVisible()
  })

  test('should display advanced analytics in modal', async ({ page }) => {
    await page.goto('/players')
    
    await page.getByRole('button', { name: /load top players/i }).click()
    await page.getByText('Josh Allen').first().click()
    
    // Should show analytics
    await expect(page.getByText('Consistency Score:')).toBeVisible()
    await expect(page.getByText('Ceiling Score:')).toBeVisible()
    await expect(page.getByText('Floor Score:')).toBeVisible()
  })

  test('should close player modal', async ({ page }) => {
    await page.goto('/players')
    
    await page.getByRole('button', { name: /load top players/i }).click()
    await page.getByText('Josh Allen').first().click()
    
    // Close modal
    await page.getByText('✕').click()
    
    // Modal should be closed
    await expect(page.getByText('2024 Projections')).not.toBeVisible()
  })

  test('should load more players', async ({ page }) => {
    await page.goto('/players')
    
    // Should show load more button
    await expect(page.getByRole('button', { name: /load more players/i })).toBeVisible()
    
    // Click load more
    await page.getByRole('button', { name: /load more players/i }).click()
    
    // Should load additional players
    await expect(page.getByText('Showing')).toBeVisible()
  })

  test('should clear filters', async ({ page }) => {
    await page.goto('/players')
    
    // Apply a filter
    await page.getByRole('button', { name: /filters/i }).click()
    await page.getByRole('button', { name: 'QB' }).click()
    
    // Clear filters
    await page.getByRole('button', { name: /clear/i }).click()
    
    // Should show all players again
    await expect(page.getByText('Showing')).toBeVisible()
  })

  test('should handle no search results', async ({ page }) => {
    await page.goto('/players')
    
    // Search for non-existent player
    await page.getByPlaceholder('Search players...').fill('NONEXISTENTPLAYER123')
    
    // Should show no results message
    await expect(page.getByText('No players found')).toBeVisible()
    await expect(page.getByText('Try adjusting your search criteria')).toBeVisible()
  })

  test('should navigate back to home', async ({ page }) => {
    await page.goto('/players')
    
    await page.getByRole('button', { name: /back to home/i }).click()
    
    // Should be back on home page
    await expect(page.getByText('My Leagues')).toBeVisible()
  })
})
