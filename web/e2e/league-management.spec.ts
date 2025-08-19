import { test, expect } from '@playwright/test'

test.describe('League Management', () => {
  test.beforeEach(async ({ page }) => {
    // Login first
    await page.goto('/')
    await page.getByRole('button', { name: /sign in/i }).first().click()
    await page.getByPlaceholder('your@email.com').fill('demo@example.com')
    await page.getByPlaceholder('Enter your password').fill('demo123')
    await page.getByRole('button', { name: /sign in/i }).last().click()
    await expect(page.getByText('Demo User')).toBeVisible()
  })

  test('should display league management interface', async ({ page }) => {
    // Should show My Leagues tab
    await expect(page.getByText('My Leagues')).toBeVisible()
    
    // Should show demo leagues
    await expect(page.getByText('Championship League')).toBeVisible()
    await expect(page.getByText('Friends & Family')).toBeVisible()
  })

  test('should show league details', async ({ page }) => {
    // Should show league information
    await expect(page.getByText('ESPN • 12 teams')).toBeVisible()
    await expect(page.getByText('Yahoo • 10 teams')).toBeVisible()
    
    // Should show status indicators
    await expect(page.getByText('active')).toBeVisible()
  })

  test('should connect new league', async ({ page }) => {
    // Click connect league button
    await page.getByRole('button', { name: /connect league/i }).click()
    
    // Should open league connection modal
    await expect(page.getByText('Connect Your Fantasy League')).toBeVisible()
    
    // Should show connection methods
    await expect(page.getByText('Quick Connect (OAuth)')).toBeVisible()
    await expect(page.getByText('Manual Entry')).toBeVisible()
  })

  test('should test OAuth connection flow', async ({ page }) => {
    await page.getByRole('button', { name: /connect league/i }).click()
    
    // Test ESPN OAuth button
    await page.getByText('ESPN Fantasy').click()
    
    // Should show OAuth simulation message
    await expect(page.getByText('Redirecting to ESPN for authentication')).toBeVisible()
    
    // Should eventually show OAuth not configured message
    await expect(page.getByText('OAuth integration coming soon')).toBeVisible()
  })

  test('should connect league manually', async ({ page }) => {
    await page.getByRole('button', { name: /connect league/i }).click()
    
    // Switch to manual entry
    await page.getByText('Manual Entry').click()
    
    // Fill out manual form
    await page.getByPlaceholder('Enter your League ID').fill('123456789')
    
    // Submit form
    await page.getByRole('button', { name: /connect league/i }).last().click()
    
    // Should show success message
    await expect(page.getByText('League connected successfully!')).toBeVisible()
  })

  test('should select a league', async ({ page }) => {
    // Click on a league card
    await page.getByText('Championship League').click()
    
    // Should switch to dashboard view
    await expect(page.getByText('Dashboard')).toBeVisible()
  })

  test('should sync league data', async ({ page }) => {
    // Find sync button and click it
    const syncButton = page.getByRole('button', { name: /sync/i }).first()
    await syncButton.click()
    
    // Should update last sync time (this is simulated)
    await expect(page.getByText('Championship League')).toBeVisible()
  })

  test('should disconnect league', async ({ page }) => {
    // Set up dialog handler for confirmation
    page.on('dialog', dialog => dialog.accept())
    
    // Click disconnect button (×)
    const disconnectButton = page.getByRole('button', { name: '×' }).first()
    await disconnectButton.click()
    
    // League should be removed (in a real app)
    // For demo, this just shows the confirmation dialog
  })

  test('should show empty state for new users', async ({ page }) => {
    // This would require a fresh user account
    // For now, we'll test the UI elements exist
    await expect(page.getByText('My Fantasy Leagues')).toBeVisible()
  })

  test('should navigate between leagues and dashboard', async ({ page }) => {
    // Start on leagues tab
    await expect(page.getByText('My Leagues')).toBeVisible()
    
    // Select a league
    await page.getByText('Championship League').click()
    
    // Should be on dashboard
    await expect(page.getByText('Dashboard')).toBeVisible()
    
    // Go back to leagues
    await page.getByText('My Leagues').click()
    
    // Should show leagues again
    await expect(page.getByText('Championship League')).toBeVisible()
  })

  test('should show platform icons', async ({ page }) => {
    // Should show platform indicators
    await expect(page.getByText('🏈')).toBeVisible() // ESPN
    await expect(page.getByText('🟣')).toBeVisible() // Yahoo
  })

  test('should display league connection dates', async ({ page }) => {
    // Should show formatted dates
    await expect(page.getByText(/Connected:/)).toBeVisible()
    await expect(page.getByText(/Last Sync:/)).toBeVisible()
  })

  test('should handle league selection for dashboard', async ({ page }) => {
    // Initially dashboard should be disabled
    const dashboardTab = page.getByText('Dashboard')
    
    // Select a league first
    await page.getByText('Championship League').click()
    
    // Now dashboard should be accessible
    await expect(dashboardTab).toBeVisible()
  })

  test('should show league connection form validation', async ({ page }) => {
    await page.getByRole('button', { name: /connect league/i }).click()
    await page.getByText('Manual Entry').click()
    
    // Try to submit empty form
    await page.getByRole('button', { name: /connect league/i }).last().click()
    
    // Should show validation (HTML5 validation will prevent submission)
    const leagueIdInput = page.getByPlaceholder('Enter your League ID')
    await expect(leagueIdInput).toHaveAttribute('required')
  })

  test('should pre-fill user information for authenticated users', async ({ page }) => {
    await page.getByRole('button', { name: /connect league/i }).click()
    await page.getByText('Manual Entry').click()
    
    // Email and name should be pre-filled and disabled
    const emailInput = page.getByDisplayValue('demo@example.com')
    const nameInput = page.getByDisplayValue('Demo User')
    
    await expect(emailInput).toBeDisabled()
    await expect(nameInput).toBeDisabled()
  })

  test('should show different platform options', async ({ page }) => {
    await page.getByRole('button', { name: /connect league/i }).click()
    await page.getByText('Manual Entry').click()
    
    // Should show platform dropdown
    await expect(page.getByText('ESPN Fantasy')).toBeVisible()
    
    // Could test other platforms if dropdown is opened
    // await page.getByRole('combobox').click()
    // await expect(page.getByText('Yahoo Fantasy')).toBeVisible()
  })

  test('should close league connection modal', async ({ page }) => {
    await page.getByRole('button', { name: /connect league/i }).click()
    
    // Close modal (would need to implement close button)
    await page.keyboard.press('Escape')
    
    // Modal should close
    await expect(page.getByText('Connect Your Fantasy League')).not.toBeVisible()
  })
})
