import {
  getAuthToken,
  setAuthToken,
  removeAuthToken,
  getUserData,
  setUserData,
  demoLogin,
  demoRegister,
  demoValidateToken,
  authenticatedFetch
} from '../auth'

// Mock localStorage
const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage
})

describe('auth utilities', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    // Mock window object
    Object.defineProperty(window, 'window', {
      value: window,
      writable: true
    })
  })

  describe('token management', () => {
    it('should get auth token from localStorage', () => {
      mockLocalStorage.getItem.mockReturnValue('test-token')
      expect(getAuthToken()).toBe('test-token')
      expect(mockLocalStorage.getItem).toHaveBeenCalledWith('fantasy_auth_token')
    })

    it('should return null when no token exists', () => {
      mockLocalStorage.getItem.mockReturnValue(null)
      expect(getAuthToken()).toBeNull()
    })

    it('should set auth token in localStorage', () => {
      setAuthToken('new-token')
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith('fantasy_auth_token', 'new-token')
    })

    it('should remove auth token and user data', () => {
      removeAuthToken()
      expect(mockLocalStorage.removeItem).toHaveBeenCalledWith('fantasy_auth_token')
      expect(mockLocalStorage.removeItem).toHaveBeenCalledWith('fantasy_user_data')
    })
  })

  describe('user data management', () => {
    const mockUser = {
      id: 1,
      email: 'test@example.com',
      name: 'Test User',
      created_at: '2024-01-01T00:00:00Z'
    }

    it('should get user data from localStorage', () => {
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(mockUser))
      expect(getUserData()).toEqual(mockUser)
    })

    it('should return null when no user data exists', () => {
      mockLocalStorage.getItem.mockReturnValue(null)
      expect(getUserData()).toBeNull()
    })

    it('should handle invalid JSON in localStorage', () => {
      mockLocalStorage.getItem.mockReturnValue('invalid-json')
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      expect(getUserData()).toBeNull()
      expect(consoleSpy).toHaveBeenCalled()
      consoleSpy.mockRestore()
    })

    it('should set user data in localStorage', () => {
      setUserData(mockUser)
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith('fantasy_user_data', JSON.stringify(mockUser))
    })
  })

  describe('demo authentication', () => {
    it('should login with demo credentials', async () => {
      const result = await demoLogin('demo@example.com', 'demo123')
      
      expect(result.user.email).toBe('demo@example.com')
      expect(result.user.name).toBe('Demo User')
      expect(result.token).toMatch(/^demo_token_/)
    })

    it('should login with test credentials', async () => {
      const result = await demoLogin('test@example.com', 'test123')
      
      expect(result.user.email).toBe('test@example.com')
      expect(result.user.name).toBe('Test User')
      expect(result.token).toMatch(/^demo_token_/)
    })

    it('should login with any valid email/password', async () => {
      const result = await demoLogin('any@email.com', 'password')
      
      expect(result.user.email).toBe('any@email.com')
      expect(result.user.name).toBe('Any')
      expect(result.token).toMatch(/^demo_token_/)
    })

    it('should throw error for empty credentials', async () => {
      await expect(demoLogin('', '')).rejects.toThrow('Invalid email or password')
    })

    it('should register new user', async () => {
      const result = await demoRegister('new@example.com', 'password123', 'New User')
      
      expect(result.user.email).toBe('new@example.com')
      expect(result.user.name).toBe('New User')
      expect(result.token).toMatch(/^demo_token_/)
    })

    it('should validate registration input', async () => {
      await expect(demoRegister('', 'password', 'Name')).rejects.toThrow('All fields are required')
      await expect(demoRegister('email@test.com', '123', 'Name')).rejects.toThrow('Password must be at least 6 characters')
      await expect(demoRegister('invalid-email', 'password123', 'Name')).rejects.toThrow('Please enter a valid email address')
    })

    it('should validate token', async () => {
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify({
        id: 123,
        email: 'test@example.com',
        name: 'Test User',
        created_at: '2024-01-01T00:00:00Z'
      }))

      const result = await demoValidateToken('demo_token_123_1234567890')
      expect(result).toBeTruthy()
      expect(result?.id).toBe(123)
    })

    it('should return null for invalid token', async () => {
      const result = await demoValidateToken('invalid-token')
      expect(result).toBeNull()
    })
  })

  describe('authenticated fetch', () => {
    beforeEach(() => {
      global.fetch = jest.fn()
    })

    it('should add authorization header when token exists', async () => {
      mockLocalStorage.getItem.mockReturnValue('test-token')
      
      await authenticatedFetch('/api/test')
      
      expect(fetch).toHaveBeenCalledWith('/api/test', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      })
    })

    it('should work without token', async () => {
      mockLocalStorage.getItem.mockReturnValue(null)
      
      await authenticatedFetch('/api/test')
      
      expect(fetch).toHaveBeenCalledWith('/api/test', {
        headers: {
          'Content-Type': 'application/json'
        }
      })
    })

    it('should merge custom headers', async () => {
      mockLocalStorage.getItem.mockReturnValue('test-token')
      
      await authenticatedFetch('/api/test', {
        headers: {
          'Custom-Header': 'value'
        }
      })
      
      expect(fetch).toHaveBeenCalledWith('/api/test', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token',
          'Custom-Header': 'value'
        }
      })
    })
  })
})
