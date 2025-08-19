import { User } from '@/contexts/AuthContext';

// Storage keys
const AUTH_TOKEN_KEY = 'fantasy_auth_token';
const USER_DATA_KEY = 'fantasy_user_data';

// Token management
export const getAuthToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(AUTH_TOKEN_KEY);
};

export const setAuthToken = (token: string): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(AUTH_TOKEN_KEY, token);
};

export const removeAuthToken = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(USER_DATA_KEY);
};

// User data management
export const getUserData = (): User | null => {
  if (typeof window === 'undefined') return null;
  
  try {
    const userData = localStorage.getItem(USER_DATA_KEY);
    return userData ? JSON.parse(userData) : null;
  } catch (error) {
    console.error('Error parsing user data:', error);
    return null;
  }
};

export const setUserData = (user: User): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(USER_DATA_KEY, JSON.stringify(user));
};

// Demo authentication functions (for MVP testing)
export const demoLogin = async (email: string, password: string): Promise<{ user: User; token: string }> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Demo credentials
  const demoUsers = [
    {
      id: 1,
      email: 'demo@example.com',
      name: 'Demo User',
      created_at: new Date().toISOString(),
    },
    {
      id: 2,
      email: 'test@example.com',
      name: 'Test User',
      created_at: new Date().toISOString(),
    },
  ];
  
  // Check demo credentials
  if (email === 'demo@example.com' && password === 'demo123') {
    const user = demoUsers[0];
    const token = `demo_token_${user.id}_${Date.now()}`;
    return { user, token };
  }
  
  if (email === 'test@example.com' && password === 'test123') {
    const user = demoUsers[1];
    const token = `demo_token_${user.id}_${Date.now()}`;
    return { user, token };
  }
  
  // Allow any email/password combination for demo purposes
  if (email && password) {
    const user: User = {
      id: Math.floor(Math.random() * 1000) + 100,
      email,
      name: email.split('@')[0].replace(/[^a-zA-Z0-9]/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      created_at: new Date().toISOString(),
    };
    const token = `demo_token_${user.id}_${Date.now()}`;
    return { user, token };
  }
  
  throw new Error('Invalid email or password');
};

export const demoRegister = async (
  email: string, 
  password: string, 
  name: string
): Promise<{ user: User; token: string }> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1200));
  
  // Basic validation
  if (!email || !password || !name) {
    throw new Error('All fields are required');
  }
  
  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters');
  }
  
  if (!email.includes('@')) {
    throw new Error('Please enter a valid email address');
  }
  
  // Create demo user
  const user: User = {
    id: Math.floor(Math.random() * 1000) + 100,
    email,
    name,
    created_at: new Date().toISOString(),
  };
  
  const token = `demo_token_${user.id}_${Date.now()}`;
  
  return { user, token };
};

export const demoValidateToken = async (token: string): Promise<User | null> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Check if token format is valid
  if (!token || !token.startsWith('demo_token_')) {
    return null;
  }
  
  // Extract user ID from token
  const parts = token.split('_');
  if (parts.length < 3) {
    return null;
  }
  
  const userId = parseInt(parts[2]);
  if (isNaN(userId)) {
    return null;
  }
  
  // Get user data from localStorage
  const userData = getUserData();
  if (userData && userData.id === userId) {
    return userData;
  }
  
  // Return a default user if no stored data
  return {
    id: userId,
    email: 'demo@example.com',
    name: 'Demo User',
    created_at: new Date().toISOString(),
  };
};

// API request helper with authentication
export const authenticatedFetch = async (url: string, options: RequestInit = {}): Promise<Response> => {
  const token = getAuthToken();
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  return fetch(url, {
    ...options,
    headers,
  });
};
