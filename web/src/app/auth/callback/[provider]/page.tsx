'use client';

import { useEffect, useState } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { handleOAuthCallback, simulateOAuthFlow } from '@/lib/oauth';
import { LoadingSpinner, Alert, Button } from '@/components/ui';

export default function OAuthCallbackPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [oauthData, setOauthData] = useState<any>(null);

  const provider = params.provider as string;
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const errorParam = searchParams.get('error');

  useEffect(() => {
    handleCallback();
  }, []);

  const handleCallback = async () => {
    try {
      setLoading(true);
      setError('');

      // Check for OAuth error
      if (errorParam) {
        throw new Error(`OAuth error: ${errorParam}`);
      }

      // Check for required parameters
      if (!code || !state) {
        throw new Error('Missing OAuth parameters');
      }

      // For MVP, use simulated OAuth flow
      const result = await simulateOAuthFlow(provider);
      
      setOauthData(result);
      setSuccess(`Successfully connected to ${provider.toUpperCase()}!`);
      
      // Auto-redirect after success
      setTimeout(() => {
        router.push('/?oauth_success=true');
      }, 3000);

    } catch (err: any) {
      console.error('OAuth callback error:', err);
      setError(err.message || 'OAuth authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    router.push('/');
  };

  const handleContinue = () => {
    router.push('/?oauth_success=true');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <h2 className="text-xl font-semibold text-gray-900 mt-4 mb-2">
            Connecting to {provider?.toUpperCase()}
          </h2>
          <p className="text-gray-600">
            Please wait while we complete the authentication...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full mx-auto p-6">
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Authentication Failed
            </h2>
            
            <Alert variant="error" className="mb-6">
              {error}
            </Alert>
            
            <div className="space-y-3">
              <Button
                onClick={handleRetry}
                className="w-full"
              >
                Try Again
              </Button>
              
              <Button
                variant="outline"
                onClick={() => router.push('/')}
                className="w-full"
              >
                Back to Home
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (success && oauthData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full mx-auto p-6">
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Successfully Connected!
            </h2>
            
            <Alert variant="success" className="mb-6">
              {success}
            </Alert>
            
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h3 className="font-medium text-gray-900 mb-2">Connected Account:</h3>
              <p className="text-sm text-gray-600 mb-1">
                <strong>Name:</strong> {oauthData.user.name}
              </p>
              <p className="text-sm text-gray-600 mb-1">
                <strong>Email:</strong> {oauthData.user.email}
              </p>
              <p className="text-sm text-gray-600">
                <strong>Leagues Found:</strong> {oauthData.leagues.length}
              </p>
            </div>
            
            <div className="space-y-3">
              <Button
                onClick={handleContinue}
                className="w-full"
              >
                Continue to Dashboard
              </Button>
              
              <p className="text-xs text-gray-500">
                Redirecting automatically in 3 seconds...
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
