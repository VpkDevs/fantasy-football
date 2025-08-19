'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button, Alert } from '@/components/ui';

export default function TestAuthPage() {
  const { user, isAuthenticated, login, register, logout, loading } = useAuth();
  const [testResults, setTestResults] = useState<string[]>([]);

  const addResult = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const testDemoLogin = async () => {
    try {
      addResult('Testing demo login...');
      await login('demo@example.com', 'demo123');
      addResult('✅ Demo login successful');
    } catch (error: any) {
      addResult(`❌ Demo login failed: ${error.message}`);
    }
  };

  const testCustomLogin = async () => {
    try {
      addResult('Testing custom login...');
      await login('test@custom.com', 'password123');
      addResult('✅ Custom login successful');
    } catch (error: any) {
      addResult(`❌ Custom login failed: ${error.message}`);
    }
  };

  const testRegistration = async () => {
    try {
      addResult('Testing registration...');
      await register('newuser@test.com', 'newpassword123', 'New Test User');
      addResult('✅ Registration successful');
    } catch (error: any) {
      addResult(`❌ Registration failed: ${error.message}`);
    }
  };

  const testLogout = () => {
    addResult('Testing logout...');
    logout();
    addResult('✅ Logout successful');
  };

  const clearResults = () => {
    setTestResults([]);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Loading authentication state...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Authentication System Test
        </h1>

        {/* Current Auth State */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Current Authentication State</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Status:</p>
              <p className={`font-medium ${isAuthenticated ? 'text-green-600' : 'text-red-600'}`}>
                {isAuthenticated ? '✅ Authenticated' : '❌ Not Authenticated'}
              </p>
            </div>
            
            {user && (
              <>
                <div>
                  <p className="text-sm text-gray-600">User ID:</p>
                  <p className="font-medium">{user.id}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Name:</p>
                  <p className="font-medium">{user.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Email:</p>
                  <p className="font-medium">{user.email}</p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Test Actions */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Test Actions</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button
              onClick={testDemoLogin}
              disabled={isAuthenticated}
              variant="primary"
            >
              Test Demo Login
            </Button>
            
            <Button
              onClick={testCustomLogin}
              disabled={isAuthenticated}
              variant="secondary"
            >
              Test Custom Login
            </Button>
            
            <Button
              onClick={testRegistration}
              disabled={isAuthenticated}
              variant="outline"
            >
              Test Registration
            </Button>
            
            <Button
              onClick={testLogout}
              disabled={!isAuthenticated}
              variant="danger"
            >
              Test Logout
            </Button>
          </div>
        </div>

        {/* Test Results */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Test Results</h2>
            <Button
              onClick={clearResults}
              variant="outline"
              size="sm"
            >
              Clear Results
            </Button>
          </div>
          
          {testResults.length === 0 ? (
            <p className="text-gray-500 italic">No test results yet. Run some tests above.</p>
          ) : (
            <div className="space-y-2">
              {testResults.map((result, index) => (
                <div
                  key={index}
                  className="p-3 bg-gray-50 rounded-md font-mono text-sm"
                >
                  {result}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Demo Credentials */}
        <div className="mt-8">
          <Alert variant="info">
            <strong>Demo Credentials:</strong><br />
            Email: demo@example.com | Password: demo123<br />
            Email: test@example.com | Password: test123<br />
            <em>Or use any email/password combination for testing</em>
          </Alert>
        </div>

        {/* Navigation */}
        <div className="mt-8 text-center">
          <Button
            onClick={() => window.location.href = '/'}
            variant="outline"
          >
            ← Back to Home
          </Button>
        </div>
      </div>
    </div>
  );
}
