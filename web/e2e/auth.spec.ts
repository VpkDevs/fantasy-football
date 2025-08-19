import { test, expect } from '@playwright/test'

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('should display unauthenticated state on home page', async ({ page }) => {
    // Should show welcome message for unauthenticated users
    await expect(page.getByText('Welcome to Fantasy Football Assistant')).toBeVisible()
    
    // Should show sign in/up buttons
    await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible()
    await expect(page.getByRole('button', { name: /sign up/i })).toBeVisible()
    
    // Should show feature highlights
    await expect(page.getByText('Draft Assistant')).toBeVisible()
    await expect(page.getByText('Lineup Optimizer')).toBeVisible()
    await expect(page.getByText('Waiver Wire')).toBeVisible()
  })

  test('should open auth modal when clicking sign in', async ({ page }) => {
    await page.getByRole('button', { name: /sign in/i }).first().click()
    
    // Modal should be visible
    await expect(page.getByText('Sign In')).toBeVisible()
    await expect(page.getByPlaceholder('your@email.com')).toBeVisible()
    await expect(page.getByPlaceholder('Enter your password')).toBeVisible()
  })

  test('should switch between login and register forms', async ({ page }) => {
    await page.getByRole('button', { name: /sign up/i }).first().click()
    
    // Should show register form
    await expect(page.getByText('Create Account')).toBeVisible()
    await expect(page.getByPlaceholder('Your full name')).toBeVisible()
    
    // Switch to login
    await page.getByRole('button', { name: /sign in/i }).click()
    await expect(page.getByText('Sign In')).toBeVisible()
  })

  test('should login with demo credentials', async ({ page }) => {
    await page.getByRole('button', { name: /sign in/i }).first().click()
    
    // Fill in demo credentials
    await page.getByPlaceholder('your@email.com').fill('demo@example.com')
    await page.getByPlaceholder('Enter your password').fill('demo123')
    
    // Submit form
    await page.getByRole('button', { name: /sign in/i }).last().click()
    
    // Should be authenticated
    await expect(page.getByText('My Leagues')).toBeVisible()
    await expect(page.getByText('Demo User')).toBeVisible()
  })

  test('should register new user', async ({ page }) => {
    await page.getByRole('button', { name: /sign up/i }).first().click()
    
    // Fill registration form
    await page.getByPlaceholder('Your full name').fill('Test User')
    await page.getByPlaceholder('your@email.com').fill('test@newuser.com')
    await page.getByPlaceholder('Create a password').fill('password123')
    await page.getByPlaceholder('Confirm your password').fill('password123')
    
    // Submit form
    await page.getByRole('button', { name: /create account/i }).click()
    
    // Should be authenticated
    await expect(page.getByText('My Leagues')).toBeVisible()
    await expect(page.getByText('Test User')).toBeVisible()
  })

  test('should show validation errors for invalid registration', async ({ page }) => {
    await page.getByRole('button', { name: /sign up/i }).first().click()
    
    // Try to submit with mismatched passwords
    await page.getByPlaceholder('Your full name').fill('Test User')
    await page.getByPlaceholder('your@email.com').fill('test@example.com')
    await page.getByPlaceholder('Create a password').fill('password123')
    await page.getByPlaceholder('Confirm your password').fill('different')
    
    await page.getByRole('button', { name: /create account/i }).click()
    
    // Should show error
    await expect(page.getByText('Passwords do not match')).toBeVisible()
  })

  test('should logout user', async ({ page }) => {
    // Login first
    await page.getByRole('button', { name: /sign in/i }).first().click()
    await page.getByPlaceholder('your@email.com').fill('demo@example.com')
    await page.getByPlaceholder('Enter your password').fill('demo123')
    await page.getByRole('button', { name: /sign in/i }).last().click()
    
    // Wait for authentication
    await expect(page.getByText('Demo User')).toBeVisible()
    
    // Open user menu and logout
    await page.getByText('Demo User').click()
    await page.getByText('Sign Out').click()
    
    // Should be logged out
    await expect(page.getByText('Welcome to Fantasy Football Assistant')).toBeVisible()
    await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible()
  })

  test('should persist authentication across page reloads', async ({ page }) => {
    // Login
    await page.getByRole('button', { name: /sign in/i }).first().click()
    await page.getByPlaceholder('your@email.com').fill('demo@example.com')
    await page.getByPlaceholder('Enter your password').fill('demo123')
    await page.getByRole('button', { name: /sign in/i }).last().click()
    
    await expect(page.getByText('Demo User')).toBeVisible()
    
    // Reload page
    await page.reload()
    
    // Should still be authenticated
    await expect(page.getByText('Demo User')).toBeVisible()
    await expect(page.getByText('My Leagues')).toBeVisible()
  })

  test('should navigate to dedicated auth page', async ({ page }) => {
    await page.goto('/auth')
    
    // Should show auth page
    await expect(page.getByText('Fantasy Football Assistant')).toBeVisible()
    await expect(page.getByText('Sign in to your account')).toBeVisible()
    
    // Should have toggle between sign in and sign up
    await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible()
    await expect(page.getByRole('button', { name: /sign up/i })).toBeVisible()
  })

  test('should redirect authenticated user from auth page', async ({ page }) => {
    // Login first
    await page.getByRole('button', { name: /sign in/i }).first().click()
    await page.getByPlaceholder('your@email.com').fill('demo@example.com')
    await page.getByPlaceholder('Enter your password').fill('demo123')
    await page.getByRole('button', { name: /sign in/i }).last().click()
    
    await expect(page.getByText('Demo User')).toBeVisible()
    
    // Navigate to auth page
    await page.goto('/auth')
    
    // Should show welcome back message
    await expect(page.getByText('Welcome back, Demo User!')).toBeVisible()
    await expect(page.getByText('You are successfully signed in')).toBeVisible()
  })
})
