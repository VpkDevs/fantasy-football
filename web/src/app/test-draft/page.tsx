'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/auth';
import { Button, Alert, LoadingSpinner } from '@/components/ui';
import { EnhancedPlayer, Position } from '@/types/player';
import { playerService } from '@/lib/playerService';
import PlayerCard from '@/components/PlayerCard';
import PlayerSearch from '@/components/PlayerSearch';
import DraftAssistant from '@/components/DraftAssistant';

export default function TestDraftPage() {
  const { user } = useAuth();
  const [testResults, setTestResults] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState<EnhancedPlayer | null>(null);
  const [topPlayers, setTopPlayers] = useState<EnhancedPlayer[]>([]);
  const [draftRecommendations, setDraftRecommendations] = useState<any[]>([]);
  const [currentView, setCurrentView] = useState<'overview' | 'players' | 'draft'>('overview');

  const addResult = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const testPlayerService = async () => {
    setLoading(true);
    try {
      addResult('Testing player service...');
      
      // Test getting all players
      const allPlayers = await playerService.getPlayers();
      addResult(`✅ Loaded ${allPlayers.players.length} total players`);
      
      // Test filtering by position
      const qbs = await playerService.getPlayers({ positions: ['QB'] });
      addResult(`✅ Found ${qbs.players.length} quarterbacks`);
      
      // Test search
      const searchResults = await playerService.searchPlayers('Josh');
      addResult(`✅ Search for 'Josh' returned ${searchResults.length} results`);
      
      // Test top players by position
      const topQBs = await playerService.getTopPlayersByPosition('QB', 5);
      addResult(`✅ Top 5 QBs loaded: ${topQBs.map(p => p.name).join(', ')}`);
      setTopPlayers(topQBs);
      
    } catch (error: any) {
      addResult(`❌ Player service test failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testDraftRecommendations = async () => {
    setLoading(true);
    try {
      addResult('Testing draft recommendations...');
      
      const recommendations = await playerService.getDraftRecommendations(
        1, // round
        5, // pick
        [], // no drafted players yet
        ['QB', 'RB', 'WR'] // user needs
      );
      
      addResult(`✅ Generated ${recommendations.length} draft recommendations`);
      setDraftRecommendations(recommendations);
      
      recommendations.forEach((rec, index) => {
        addResult(`  ${index + 1}. ${rec.player.name} (${rec.confidence}% confidence) - ${rec.reason}`);
      });
      
    } catch (error: any) {
      addResult(`❌ Draft recommendations test failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testPlayerAnalytics = async () => {
    setLoading(true);
    try {
      addResult('Testing player analytics...');
      
      const player = await playerService.getPlayer(1); // Josh Allen
      if (player) {
        addResult(`✅ Loaded player: ${player.name}`);
        addResult(`  Analytics - Consistency: ${player.analytics.consistency_score}, Ceiling: ${player.analytics.ceiling_score}`);
        addResult(`  Rankings - Overall: #${player.rankings.overall_rank}, Position: #${player.rankings.position_rank}`);
        addResult(`  Projections - Fantasy Points: ${player.projections.fantasy_points}`);
        setSelectedPlayer(player);
      }
      
    } catch (error: any) {
      addResult(`❌ Player analytics test failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const clearResults = () => {
    setTestResults([]);
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">
              Player Data & Draft Assistant Test
            </h1>
            <Button
              onClick={() => window.location.href = '/'}
              variant="outline"
            >
              ← Back to Home
            </Button>
          </div>

          {/* Navigation */}
          <div className="flex space-x-1 bg-gray-100 rounded-lg p-1 mb-8 max-w-md">
            <button
              onClick={() => setCurrentView('overview')}
              className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
                currentView === 'overview'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setCurrentView('players')}
              className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
                currentView === 'players'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Players
            </button>
            <button
              onClick={() => setCurrentView('draft')}
              className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
                currentView === 'draft'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Draft
            </button>
          </div>

          {currentView === 'overview' && (
            <div className="space-y-8">
              {/* Test Actions */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold mb-4">Test Actions</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  <Button
                    onClick={testPlayerService}
                    loading={loading}
                    variant="primary"
                  >
                    Test Player Service
                  </Button>
                  
                  <Button
                    onClick={testDraftRecommendations}
                    loading={loading}
                    variant="secondary"
                  >
                    Test Draft Recs
                  </Button>
                  
                  <Button
                    onClick={testPlayerAnalytics}
                    loading={loading}
                    variant="outline"
                  >
                    Test Analytics
                  </Button>
                  
                  <Button
                    onClick={clearResults}
                    variant="danger"
                  >
                    Clear Results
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

              {/* Sample Data Display */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Top Players */}
                {topPlayers.length > 0 && (
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <h2 className="text-xl font-semibold mb-4">Top QBs Sample</h2>
                    <div className="space-y-3">
                      {topPlayers.map(player => (
                        <PlayerCard
                          key={player.id}
                          player={player}
                          size="sm"
                          showDraftInfo={true}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Draft Recommendations */}
                {draftRecommendations.length > 0 && (
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <h2 className="text-xl font-semibold mb-4">Draft Recommendations Sample</h2>
                    <div className="space-y-3">
                      {draftRecommendations.map((rec, index) => (
                        <div key={rec.player.id} className="border rounded-lg p-3">
                          <div className="flex items-center justify-between mb-2">
                            <div className="font-medium">{rec.player.name}</div>
                            <div className="text-sm text-green-600">{rec.confidence}%</div>
                          </div>
                          <div className="text-sm text-gray-600">{rec.reason}</div>
                          <div className="flex space-x-3 text-xs text-gray-500 mt-1">
                            <span>Need: {rec.positional_need_score}/10</span>
                            <span>Value: {rec.value_score}/10</span>
                            <span>Risk: {rec.risk_score}/10</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Selected Player Details */}
              {selectedPlayer && (
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h2 className="text-xl font-semibold mb-4">Selected Player Analytics</h2>
                  <PlayerCard
                    player={selectedPlayer}
                    showDetails={true}
                    showDraftInfo={true}
                    size="lg"
                  />
                </div>
              )}
            </div>
          )}

          {currentView === 'players' && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">Player Search & Filter Test</h2>
              <PlayerSearch
                showDraftInfo={true}
                onPlayerSelect={(player) => {
                  setSelectedPlayer(player);
                  addResult(`Selected player: ${player.name} (${player.position})`);
                }}
              />
            </div>
          )}

          {currentView === 'draft' && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">Draft Assistant Test</h2>
              <DraftAssistant
                onDraftComplete={(players) => {
                  addResult(`Draft completed with ${players.length} players`);
                }}
              />
            </div>
          )}

          {/* Instructions */}
          <div className="mt-8">
            <Alert variant="info">
              <strong>Test Instructions:</strong><br />
              • <strong>Overview:</strong> Run tests to verify player data service and draft recommendations<br />
              • <strong>Players:</strong> Test the enhanced player search and filtering system<br />
              • <strong>Draft:</strong> Experience the full draft assistant with AI recommendations<br />
              <em>All data includes advanced analytics, projections, and draft intelligence</em>
            </Alert>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
