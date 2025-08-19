'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/auth';
import { Button, Alert } from '@/components/ui';
import LeagueManagement from '@/components/LeagueManagement';
import LeagueConnection from '@/components/LeagueConnection';
import { initiateOAuthFlow, simulateOAuthFlow, isOAuthConfigured } from '@/lib/oauth';

export default function TestLeaguesPage() {
  const { user } = useAuth();
  const [testResults, setTestResults] = useState<string[]>([]);
  const [selectedLeague, setSelectedLeague] = useState<any>(null);
  const [showConnection, setShowConnection] = useState(false);

  const addResult = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const testOAuthFlow = async (provider: string) => {
    try {
      addResult(`Testing ${provider} OAuth flow...`);
      
      if (isOAuthConfigured(provider)) {
        addResult(`✅ ${provider} OAuth is configured`);
        // In a real app, this would redirect
        // initiateOAuthFlow(provider);
        addResult(`🔄 Would redirect to ${provider} OAuth (simulated)`);
      } else {
        addResult(`⚠️ ${provider} OAuth not configured, using simulation`);
        const result = await simulateOAuthFlow(provider);
        addResult(`✅ Simulated ${provider} OAuth successful`);
        addResult(`📊 Found ${result.leagues.length} leagues`);
      }
    } catch (error: any) {
      addResult(`❌ ${provider} OAuth failed: ${error.message}`);
    }
  };

  const testLeagueConnection = () => {
    addResult('Opening league connection form...');
    setShowConnection(true);
  };

  const handleLeagueConnected = (league: any) => {
    addResult(`✅ League connected: ${league.name || 'New League'}`);
    setShowConnection(false);
  };

  const handleLeagueSelected = (league: any) => {
    setSelectedLeague(league);
    addResult(`📋 League selected: ${league.name}`);
  };

  const clearResults = () => {
    setTestResults([]);
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">
              League Management Test
            </h1>
            <Button
              onClick={() => window.location.href = '/'}
              variant="outline"
            >
              ← Back to Home
            </Button>
          </div>

          {/* User Info */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">Current User</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-gray-600">Name:</p>
                <p className="font-medium">{user?.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Email:</p>
                <p className="font-medium">{user?.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">User ID:</p>
                <p className="font-medium">{user?.id}</p>
              </div>
            </div>
          </div>

          {/* Test Actions */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">Test Actions</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <Button
                onClick={() => testOAuthFlow('espn')}
                variant="primary"
              >
                Test ESPN OAuth
              </Button>
              
              <Button
                onClick={() => testOAuthFlow('yahoo')}
                variant="secondary"
              >
                Test Yahoo OAuth
              </Button>
              
              <Button
                onClick={testLeagueConnection}
                variant="outline"
              >
                Test Manual Connection
              </Button>
              
              <Button
                onClick={clearResults}
                variant="danger"
              >
                Clear Results
              </Button>
            </div>

            {/* OAuth Configuration Status */}
            <div className="bg-blue-50 rounded-lg p-4">
              <h3 className="font-medium text-blue-900 mb-2">OAuth Configuration Status:</h3>
              <div className="space-y-1 text-sm">
                <p className="text-blue-800">
                  ESPN: {isOAuthConfigured('espn') ? '✅ Configured' : '❌ Not Configured (using simulation)'}
                </p>
                <p className="text-blue-800">
                  Yahoo: {isOAuthConfigured('yahoo') ? '✅ Configured' : '❌ Not Configured (using simulation)'}
                </p>
              </div>
            </div>
          </div>

          {/* Test Results */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Test Results</h2>
              <Button
                onClick={clearResults}
                variant="outline"
                size="sm"
              >
                Clear
              </Button>
            </div>
            
            {testResults.length === 0 ? (
              <p className="text-gray-500 italic">No test results yet. Run some tests above.</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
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

          {/* League Management Component */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">League Management</h2>
            <LeagueManagement onLeagueSelected={handleLeagueSelected} />
          </div>

          {/* Selected League Info */}
          {selectedLeague && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">Selected League</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Name:</p>
                  <p className="font-medium">{selectedLeague.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Platform:</p>
                  <p className="font-medium capitalize">{selectedLeague.platform}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Season:</p>
                  <p className="font-medium">{selectedLeague.season}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Teams:</p>
                  <p className="font-medium">{selectedLeague.team_count}</p>
                </div>
              </div>
            </div>
          )}

          {/* Manual Connection Modal */}
          {showConnection && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">Test League Connection</h3>
                  <button
                    onClick={() => setShowConnection(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ×
                  </button>
                </div>
                <LeagueConnection onLeagueConnected={handleLeagueConnected} />
              </div>
            </div>
          )}

          {/* Instructions */}
          <div className="mt-8">
            <Alert variant="info">
              <strong>Test Instructions:</strong><br />
              1. Test OAuth flows (currently simulated for MVP)<br />
              2. Test manual league connection with any League ID<br />
              3. View and manage connected leagues<br />
              4. Select leagues to see detailed information<br />
              <em>All data is simulated for testing purposes</em>
            </Alert>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
