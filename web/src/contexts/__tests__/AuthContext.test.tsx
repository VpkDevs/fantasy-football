import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { AuthProvider, useAuth } from '../AuthContext'
import * as authLib from '@/lib/auth'

// Mock the auth library
jest.mock('@/lib/auth')
const mockAuthLib = authLib as jest.Mocked<typeof authLib>

// Test component that uses the auth context
const TestComponent = () => {
  const { user, isAuthenticated, loading, login, logout, register } = useAuth()

  if (loading) return <div>Loading...</div>

  return (
    <div>
      <div data-testid="auth-status">
        {isAuthenticated ? 'Authenticated' : 'Not Authenticated'}
      </div>
      {user && (
        <div data-testid="user-info">
          <div>Name: {user.name}</div>
          <div>Email: {user.email}</div>
          <div>ID: {user.id}</div>
        </div>
      )}
      <button onClick={() => login('test@example.com', 'password')}>
        Login
      </button>
      <button onClick={() => register('new@example.com', 'password', 'New User')}>
        Register
      </button>
      <button onClick={logout}>
        Logout
      </button>
    </div>
  )
}

const renderWithAuth = () => {
  return render(
    <AuthProvider>
      <TestComponent />
    </AuthProvider>
  )
}

describe('AuthContext', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockAuthLib.getAuthToken.mockReturnValue(null)
    mockAuthLib.getUserData.mockReturnValue(null)
  })

  it('provides initial unauthenticated state', async () => {
    mockAuthLib.demoValidateToken.mockResolvedValue(null)
    
    renderWithAuth()
    
    await waitFor(() => {
      expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
    })
    
    expect(screen.getByTestId('auth-status')).toHaveTextContent('Not Authenticated')
    expect(screen.queryByTestId('user-info')).not.toBeInTheDocument()
  })

  it('loads existing user session on mount', async () => {
    const mockUser = {
      id: 1,
      email: 'test@example.com',
      name: 'Test User',
      created_at: '2024-01-01T00:00:00Z'
    }
    
    mockAuthLib.getAuthToken.mockReturnValue('test-token')
    mockAuthLib.demoValidateToken.mockResolvedValue(mockUser)
    
    renderWithAuth()
    
    await waitFor(() => {
      expect(screen.getByTestId('auth-status')).toHaveTextContent('Authenticated')
    })
    
    expect(screen.getByTestId('user-info')).toBeInTheDocument()
    expect(screen.getByText('Name: Test User')).toBeInTheDocument()
    expect(screen.getByText('Email: test@example.com')).toBeInTheDocument()
  })

  it('handles login successfully', async () => {
    const mockUser = {
      id: 1,
      email: 'test@example.com',
      name: 'Test User',
      created_at: '2024-01-01T00:00:00Z'
    }
    
    mockAuthLib.demoLogin.mockResolvedValue({
      user: mockUser,
      token: 'new-token'
    })
    
    renderWithAuth()
    
    await waitFor(() => {
      expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
    })
    
    fireEvent.click(screen.getByText('Login'))
    
    await waitFor(() => {
      expect(screen.getByTestId('auth-status')).toHaveTextContent('Authenticated')
    })
    
    expect(mockAuthLib.demoLogin).toHaveBeenCalledWith('test@example.com', 'password')
    expect(mockAuthLib.setAuthToken).toHaveBeenCalledWith('new-token')
    expect(mockAuthLib.setUserData).toHaveBeenCalledWith(mockUser)
    expect(screen.getByTestId('user-info')).toBeInTheDocument()
  })

  it('handles login failure', async () => {
    mockAuthLib.demoLogin.mockRejectedValue(new Error('Invalid credentials'))
    
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
    
    renderWithAuth()
    
    await waitFor(() => {
      expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
    })
    
    fireEvent.click(screen.getByText('Login'))
    
    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith('Login error:', expect.any(Error))
    })
    
    expect(screen.getByTestId('auth-status')).toHaveTextContent('Not Authenticated')
    
    consoleSpy.mockRestore()
  })

  it('handles registration successfully', async () => {
    const mockUser = {
      id: 2,
      email: 'new@example.com',
      name: 'New User',
      created_at: '2024-01-01T00:00:00Z'
    }
    
    mockAuthLib.demoRegister.mockResolvedValue({
      user: mockUser,
      token: 'new-token'
    })
    
    renderWithAuth()
    
    await waitFor(() => {
      expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
    })
    
    fireEvent.click(screen.getByText('Register'))
    
    await waitFor(() => {
      expect(screen.getByTestId('auth-status')).toHaveTextContent('Authenticated')
    })
    
    expect(mockAuthLib.demoRegister).toHaveBeenCalledWith('new@example.com', 'password', 'New User')
    expect(mockAuthLib.setAuthToken).toHaveBeenCalledWith('new-token')
    expect(mockAuthLib.setUserData).toHaveBeenCalledWith(mockUser)
  })

  it('handles logout', async () => {
    const mockUser = {
      id: 1,
      email: 'test@example.com',
      name: 'Test User',
      created_at: '2024-01-01T00:00:00Z'
    }
    
    // Start with authenticated user
    mockAuthLib.getAuthToken.mockReturnValue('test-token')
    mockAuthLib.demoValidateToken.mockResolvedValue(mockUser)
    
    renderWithAuth()
    
    await waitFor(() => {
      expect(screen.getByTestId('auth-status')).toHaveTextContent('Authenticated')
    })
    
    fireEvent.click(screen.getByText('Logout'))
    
    expect(mockAuthLib.removeAuthToken).toHaveBeenCalled()
    expect(screen.getByTestId('auth-status')).toHaveTextContent('Not Authenticated')
    expect(screen.queryByTestId('user-info')).not.toBeInTheDocument()
  })

  it('handles invalid token on mount', async () => {
    mockAuthLib.getAuthToken.mockReturnValue('invalid-token')
    mockAuthLib.demoValidateToken.mockResolvedValue(null)
    
    renderWithAuth()
    
    await waitFor(() => {
      expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
    })
    
    expect(mockAuthLib.removeAuthToken).toHaveBeenCalled()
    expect(screen.getByTestId('auth-status')).toHaveTextContent('Not Authenticated')
  })

  it('handles token validation error', async () => {
    mockAuthLib.getAuthToken.mockReturnValue('test-token')
    mockAuthLib.demoValidateToken.mockRejectedValue(new Error('Validation failed'))
    
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
    
    renderWithAuth()
    
    await waitFor(() => {
      expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
    })
    
    expect(consoleSpy).toHaveBeenCalledWith('Auth check failed:', expect.any(Error))
    expect(mockAuthLib.removeAuthToken).toHaveBeenCalled()
    expect(screen.getByTestId('auth-status')).toHaveTextContent('Not Authenticated')
    
    consoleSpy.mockRestore()
  })

  it('throws error when useAuth is used outside provider', () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
    
    expect(() => {
      render(<TestComponent />)
    }).toThrow('useAuth must be used within an AuthProvider')
    
    consoleSpy.mockRestore()
  })

  it('provides correct isAuthenticated value', async () => {
    renderWithAuth()
    
    await waitFor(() => {
      expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
    })
    
    // Initially not authenticated
    expect(screen.getByTestId('auth-status')).toHaveTextContent('Not Authenticated')
    
    // Mock successful login
    const mockUser = {
      id: 1,
      email: 'test@example.com',
      name: 'Test User',
      created_at: '2024-01-01T00:00:00Z'
    }
    
    mockAuthLib.demoLogin.mockResolvedValue({
      user: mockUser,
      token: 'new-token'
    })
    
    fireEvent.click(screen.getByText('Login'))
    
    await waitFor(() => {
      expect(screen.getByTestId('auth-status')).toHaveTextContent('Authenticated')
    })
  })
})
