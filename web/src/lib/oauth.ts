// OAuth integration utilities for fantasy platforms
// This is a placeholder for future OAuth implementation

export interface OAuthConfig {
  clientId: string;
  redirectUri: string;
  scope: string[];
  responseType: 'code' | 'token';
}

export interface OAuthProvider {
  name: string;
  authUrl: string;
  tokenUrl: string;
  userInfoUrl: string;
  config: OAuthConfig;
}

// OAuth provider configurations
export const OAUTH_PROVIDERS: Record<string, OAuthProvider> = {
  espn: {
    name: 'ESPN Fantasy',
    authUrl: 'https://ha.espn.com/oauth/authorize',
    tokenUrl: 'https://ha.espn.com/oauth/token',
    userInfoUrl: 'https://ha.espn.com/oauth/userinfo',
    config: {
      clientId: process.env.NEXT_PUBLIC_ESPN_CLIENT_ID || '',
      redirectUri: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback/espn`,
      scope: ['fantasy_read', 'profile'],
      responseType: 'code'
    }
  },
  yahoo: {
    name: 'Yahoo Fantasy',
    authUrl: 'https://api.login.yahoo.com/oauth2/request_auth',
    tokenUrl: 'https://api.login.yahoo.com/oauth2/get_token',
    userInfoUrl: 'https://api.login.yahoo.com/openid/v1/userinfo',
    config: {
      clientId: process.env.NEXT_PUBLIC_YAHOO_CLIENT_ID || '',
      redirectUri: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback/yahoo`,
      scope: ['fantasy_read', 'profile'],
      responseType: 'code'
    }
  }
};

// Generate OAuth authorization URL
export const generateAuthUrl = (provider: string, state?: string): string => {
  const oauthProvider = OAUTH_PROVIDERS[provider];
  if (!oauthProvider) {
    throw new Error(`Unsupported OAuth provider: ${provider}`);
  }

  const params = new URLSearchParams({
    client_id: oauthProvider.config.clientId,
    redirect_uri: oauthProvider.config.redirectUri,
    response_type: oauthProvider.config.responseType,
    scope: oauthProvider.config.scope.join(' '),
    ...(state && { state })
  });

  return `${oauthProvider.authUrl}?${params.toString()}`;
};

// Exchange authorization code for access token
export const exchangeCodeForToken = async (
  provider: string,
  code: string,
  state?: string
): Promise<{
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  token_type: string;
}> => {
  const oauthProvider = OAUTH_PROVIDERS[provider];
  if (!oauthProvider) {
    throw new Error(`Unsupported OAuth provider: ${provider}`);
  }

  const response = await fetch(oauthProvider.tokenUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: oauthProvider.config.clientId,
      client_secret: process.env.OAUTH_CLIENT_SECRET || '',
      code,
      redirect_uri: oauthProvider.config.redirectUri,
      ...(state && { state })
    })
  });

  if (!response.ok) {
    throw new Error(`OAuth token exchange failed: ${response.statusText}`);
  }

  return response.json();
};

// Get user information using access token
export const getUserInfo = async (
  provider: string,
  accessToken: string
): Promise<{
  id: string;
  email: string;
  name: string;
  leagues?: Record<string, unknown>[];
}> => {
  const oauthProvider = OAUTH_PROVIDERS[provider];
  if (!oauthProvider) {
    throw new Error(`Unsupported OAuth provider: ${provider}`);
  }

  const response = await fetch(oauthProvider.userInfoUrl, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch user info: ${response.statusText}`);
  }

  return response.json();
};

// Initiate OAuth flow
export const initiateOAuthFlow = (provider: string): void => {
  // Generate a random state parameter for security
  const state = Math.random().toString(36).substring(2, 15);
  
  // Store state in sessionStorage for verification
  sessionStorage.setItem(`oauth_state_${provider}`, state);
  
  // Generate authorization URL
  const authUrl = generateAuthUrl(provider, state);
  
  // Redirect to OAuth provider
  window.location.href = authUrl;
};

// Handle OAuth callback
export const handleOAuthCallback = async (
  provider: string,
  code: string,
  state: string
): Promise<{
  user: any;
  leagues: any[];
  accessToken: string;
}> => {
  // Verify state parameter
  const storedState = sessionStorage.getItem(`oauth_state_${provider}`);
  if (!storedState || storedState !== state) {
    throw new Error('Invalid OAuth state parameter');
  }

  // Clean up stored state
  sessionStorage.removeItem(`oauth_state_${provider}`);

  try {
    // Exchange code for token
    const tokenData = await exchangeCodeForToken(provider, code, state);
    
    // Get user information
    const userInfo = await getUserInfo(provider, tokenData.access_token);
    
    // Fetch user's leagues (provider-specific implementation needed)
    const leagues = await fetchUserLeagues(provider, tokenData.access_token);
    
    return {
      user: userInfo,
      leagues,
      accessToken: tokenData.access_token
    };
  } catch (error) {
    console.error('OAuth callback error:', error);
    throw error;
  }
};

// Fetch user's fantasy leagues (provider-specific)
const fetchUserLeagues = async (provider: string, accessToken: string): Promise<any[]> => {
  // This would be implemented per provider
  // For now, return empty array as placeholder
  console.log(`Fetching leagues for ${provider} with token:`, accessToken);
  return [];
};

// Demo OAuth simulation for MVP
export const simulateOAuthFlow = async (provider: string): Promise<{
  user: any;
  leagues: any[];
  accessToken: string;
}> => {
  // Simulate OAuth delay
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Return demo data
  return {
    user: {
      id: `${provider}_user_${Date.now()}`,
      email: `user@${provider}.com`,
      name: `${provider.charAt(0).toUpperCase() + provider.slice(1)} User`,
    },
    leagues: [
      {
        id: `${provider}_league_1`,
        name: `My ${provider.toUpperCase()} League`,
        platform: provider,
        season: 2024,
        team_count: 12
      }
    ],
    accessToken: `demo_${provider}_token_${Date.now()}`
  };
};

// Check if OAuth is configured for a provider
export const isOAuthConfigured = (provider: string): boolean => {
  const oauthProvider = OAUTH_PROVIDERS[provider];
  return !!(oauthProvider && oauthProvider.config.clientId);
};

// Get available OAuth providers
export const getAvailableProviders = (): string[] => {
  return Object.keys(OAUTH_PROVIDERS).filter(isOAuthConfigured);
};