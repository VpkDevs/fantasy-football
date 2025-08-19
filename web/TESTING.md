# Testing Guide - Fantasy Football Assistant

This document outlines the comprehensive testing strategy for the Fantasy Football Assistant application.

## 🧪 Testing Stack

### Unit & Integration Testing
- **Jest** - Test runner and assertion library
- **React Testing Library** - Component testing utilities
- **@testing-library/jest-dom** - Custom Jest matchers
- **@testing-library/user-event** - User interaction simulation

### End-to-End Testing
- **Playwright** - Cross-browser e2e testing
- **Multiple browsers** - Chrome, Firefox, Safari, Mobile

## 📁 Test Structure

```
web/
├── src/
│   ├── lib/__tests__/           # Unit tests for utilities
│   ├── components/__tests__/    # Component unit tests
│   ├── contexts/__tests__/      # Context integration tests
│   └── **/*.test.{ts,tsx}      # Co-located tests
├── e2e/                        # End-to-end tests
│   ├── auth.spec.ts
│   ├── player-database.spec.ts
│   ├── draft-assistant.spec.ts
│   └── league-management.spec.ts
├── jest.config.js              # Jest configuration
├── jest.setup.js               # Test setup and mocks
├── playwright.config.ts        # Playwright configuration
└── scripts/test-runner.js      # Test runner utility
```

## 🚀 Running Tests

### Quick Start
```bash
# Install dependencies
npm install

# Install Playwright browsers
npx playwright install

# Run all tests
npm run test:all
```

### Individual Test Types
```bash
# Unit tests
npm run test                    # Run once
npm run test:watch             # Watch mode
npm run test:coverage          # With coverage

# E2E tests
npm run test:e2e               # Headless mode
npm run test:e2e:ui            # Interactive UI mode
```

### Using Test Runner Script
```bash
# Install everything
node scripts/test-runner.js install

# Run specific test types
node scripts/test-runner.js unit
node scripts/test-runner.js e2e
node scripts/test-runner.js all
```

## 📊 Coverage Requirements

### Minimum Coverage Thresholds
- **Branches**: 70%
- **Functions**: 70%
- **Lines**: 70%
- **Statements**: 70%

### Coverage Reports
- **HTML Report**: `coverage/lcov-report/index.html`
- **JSON Report**: `coverage/coverage-final.json`
- **Text Summary**: Displayed in terminal

## 🧪 Unit Testing

### What We Test
- **Utility Functions**: Pure functions and helpers
- **React Components**: Rendering, props, user interactions
- **Services**: Business logic and data operations
- **Hooks**: Custom React hooks behavior

### Testing Patterns

#### Component Testing
```typescript
import { render, screen, fireEvent } from '@testing-library/react'
import Button from '../Button'

test('handles click events', () => {
  const handleClick = jest.fn()
  render(<Button onClick={handleClick}>Click me</Button>)
  
  fireEvent.click(screen.getByRole('button'))
  expect(handleClick).toHaveBeenCalledTimes(1)
})
```

#### Service Testing
```typescript
import { playerService } from '../playerService'

test('filters players by position', async () => {
  const result = await playerService.getPlayers({ positions: ['QB'] })
  
  expect(result.players.every(p => p.position === 'QB')).toBe(true)
})
```

#### Hook Testing
```typescript
import { renderHook, act } from '@testing-library/react'
import { useAuth } from '../AuthContext'

test('provides authentication state', () => {
  const { result } = renderHook(() => useAuth(), {
    wrapper: AuthProvider
  })
  
  expect(result.current.isAuthenticated).toBe(false)
})
```

## 🔗 Integration Testing

### What We Test
- **Context Providers**: State management and data flow
- **Component Integration**: Multiple components working together
- **API Integration**: Service layer interactions
- **Authentication Flow**: Login, logout, session management

### Integration Test Examples
- AuthContext with login/logout flow
- PlayerService with filtering and sorting
- Draft Assistant with player selection
- League Management with CRUD operations

## 🎭 End-to-End Testing

### What We Test
- **User Journeys**: Complete workflows from start to finish
- **Cross-Browser**: Chrome, Firefox, Safari compatibility
- **Mobile Responsive**: Mobile viewport testing
- **Authentication**: Login, registration, session persistence
- **Core Features**: Player database, draft assistant, league management

### E2E Test Structure
```typescript
test.describe('Feature Name', () => {
  test.beforeEach(async ({ page }) => {
    // Setup (login, navigation, etc.)
  })

  test('should perform user action', async ({ page }) => {
    // Test implementation
    await expect(page.getByText('Expected Text')).toBeVisible()
  })
})
```

### Browser Coverage
- **Desktop**: Chrome, Firefox, Safari
- **Mobile**: Chrome Mobile, Safari Mobile
- **Viewports**: 1920x1080, 1366x768, 375x667 (mobile)

## 🛠️ Test Configuration

### Jest Configuration
- **Environment**: jsdom for DOM testing
- **Setup Files**: Mocks and global test setup
- **Module Mapping**: Path aliases (@/ -> src/)
- **Coverage**: Comprehensive coverage reporting

### Playwright Configuration
- **Browsers**: Chromium, Firefox, WebKit
- **Base URL**: http://localhost:3000
- **Retries**: 2 retries on CI, 0 locally
- **Parallel**: Full parallel execution
- **Reports**: HTML reports with screenshots/videos

## 🔧 Mocking Strategy

### What We Mock
- **Next.js Router**: Navigation and routing
- **localStorage/sessionStorage**: Browser storage
- **fetch**: HTTP requests
- **External APIs**: Third-party services
- **Date/Time**: Consistent test timing

### Mock Examples
```typescript
// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
  })
}))

// Mock localStorage
const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}
global.localStorage = mockLocalStorage
```

## 📈 Test Data Management

### Mock Data Strategy
- **Realistic Data**: Representative of production data
- **Consistent**: Same data across test runs
- **Comprehensive**: Covers edge cases and variations
- **Maintainable**: Easy to update and extend

### Test Data Examples
- **Players**: 200+ mock players with full analytics
- **Leagues**: Demo leagues with various configurations
- **Users**: Test users with different states
- **Draft Data**: Mock draft scenarios and recommendations

## 🚨 Debugging Tests

### Common Issues
1. **Async Operations**: Use proper async/await patterns
2. **Component Cleanup**: Ensure proper unmounting
3. **Mock Cleanup**: Reset mocks between tests
4. **Timing Issues**: Use waitFor for async operations

### Debugging Tools
```bash
# Run specific test file
npm test -- PlayerCard.test.tsx

# Run tests in debug mode
npm test -- --detectOpenHandles

# Run e2e tests with debug
npx playwright test --debug

# Open Playwright UI
npx playwright test --ui
```

## 📋 Test Checklist

### Before Committing
- [ ] All unit tests pass
- [ ] Integration tests pass
- [ ] E2E tests pass (critical paths)
- [ ] Coverage thresholds met
- [ ] No console errors in tests
- [ ] Mock cleanup verified

### Before Deploying
- [ ] Full test suite passes
- [ ] Cross-browser e2e tests pass
- [ ] Mobile responsive tests pass
- [ ] Performance tests acceptable
- [ ] Security tests pass

## 🎯 Testing Best Practices

### Unit Tests
- Test behavior, not implementation
- Use descriptive test names
- Keep tests focused and isolated
- Mock external dependencies
- Test edge cases and error conditions

### Integration Tests
- Test component interactions
- Verify data flow between layers
- Test error handling and recovery
- Use realistic test scenarios

### E2E Tests
- Test critical user journeys
- Keep tests stable and reliable
- Use page object patterns for complex flows
- Test across different browsers and devices
- Include accessibility testing

## 📊 Continuous Integration

### CI Pipeline
1. **Install Dependencies**: npm install
2. **Lint Code**: npm run lint
3. **Unit Tests**: npm run test:coverage
4. **Build Application**: npm run build
5. **E2E Tests**: npm run test:e2e
6. **Upload Reports**: Coverage and test reports

### Quality Gates
- **Test Coverage**: Minimum 70% coverage
- **Test Success**: All tests must pass
- **No Critical Issues**: No high-severity test failures
- **Performance**: E2E tests complete within time limits

This comprehensive testing strategy ensures the Fantasy Football Assistant maintains high quality, reliability, and user experience across all features and platforms.
