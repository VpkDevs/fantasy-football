'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/auth';
import { Button, Alert, LoadingSpinner } from '@/components/ui';
import { EnhancedPlayer } from '@/types/player';
import { playerService } from '@/lib/playerService';
import PlayerCard from '@/components/PlayerCard';

export default function TestRealDataPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [players, setPlayers] = useState<EnhancedPlayer[]>([]);
  const [stats, setStats] = useState<any>({});
  const [testResults, setTestResults] = useState<string[]>([]);

  const addResult = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  useEffect(() => {
    // Get initial stats
    getDataStats();
  }, []);

  const getDataStats = async () => {
    try {
      const totalCount = await playerService.getTotalPlayerCount();
      const qbs = await playerService.getTopPlayersByPosition('QB', 5);
      const rbs = await playerService.getTopPlayersByPosition('RB', 5);
      const wrs = await playerService.getTopPlayersByPosition('WR', 5);
      const tes = await playerService.getTopPlayersByPosition('TE', 5);

      setStats({
        total: totalCount,
        qbs: qbs.length,
        rbs: rbs.length,
        wrs: wrs.length,
        tes: tes.length
      });

      setPlayers([...qbs.slice(0, 3), ...rbs.slice(0, 3), ...wrs.slice(0, 3)]);
    } catch (error) {
      console.error('Error getting stats:', error);
    }
  };

  const testRealDataFetch = async () => {
    setLoading(true);
    try {
      addResult('Testing real data fetch...');
      
      // Refresh data
      await playerService.refreshData();
      addResult('✅ Data refresh completed');
      
      // Get updated stats
      await getDataStats();
      addResult(`✅ Loaded ${stats.total} total players`);
      
      // Test search
      const searchResults = await playerService.searchPlayers('Josh Allen');
      addResult(`✅ Search for 'Josh Allen' returned ${searchResults.length} results`);
      
      if (searchResults.length > 0) {
        const player = searchResults[0];
        addResult(`  Found: ${player.name} (${player.position}, ${player.team})`);
        addResult(`  Injury Status: ${player.injury_status}`);
        addResult(`  Projected Points: ${player.projections.fantasy_points.toFixed(1)}`);
        addResult(`  Overall Rank: #${player.rankings.overall_rank}`);
      }
      
    } catch (error: any) {
      addResult(`❌ Real data test failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testPositionFiltering = async () => {
    setLoading(true);
    try {
      addResult('Testing position filtering...');
      
      const positions = ['QB', 'RB', 'WR', 'TE'];
      for (const position of positions) {
        const players = await playerService.getTopPlayersByPosition(position, 3);
        addResult(`✅ ${position}: ${players.length} players found`);
        if (players.length > 0) {
          addResult(`  Top ${position}: ${players[0].name} (${players[0].team})`);
        }
      }
      
    } catch (error: any) {
      addResult(`❌ Position filtering test failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testDraftRecommendations = async () => {
    setLoading(true);
    try {
      addResult('Testing draft recommendations...');
      
      const recommendations = await playerService.getDraftRecommendations(
        1, 1, [], ['QB', 'RB', 'WR']
      );
      
      addResult(`✅ Generated ${recommendations.length} recommendations`);
      recommendations.forEach((rec, index) => {
        addResult(`  ${index + 1}. ${rec.player.name} (${rec.confidence}% confidence)`);
      });
      
    } catch (error: any) {
      addResult(`❌ Draft recommendations test failed: ${error.message}`);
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
              Real NFL Data Test
            </h1>
            <Button
              onClick={() => window.location.href = '/'}
              variant="outline"
            >
              ← Back to Home
            </Button>
          </div>

          {/* Data Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="text-3xl font-bold text-blue-600">{stats.total || 0}</div>
              <div className="text-sm text-gray-600">Total Players</div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="text-3xl font-bold text-red-600">{stats.qbs || 0}</div>
              <div className="text-sm text-gray-600">Quarterbacks</div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="text-3xl font-bold text-green-600">{stats.rbs || 0}</div>
              <div className="text-sm text-gray-600">Running Backs</div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="text-3xl font-bold text-blue-600">{stats.wrs || 0}</div>
              <div className="text-sm text-gray-600">Wide Receivers</div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="text-3xl font-bold text-yellow-600">{stats.tes || 0}</div>
              <div className="text-sm text-gray-600">Tight Ends</div>
            </div>
          </div>

          {/* Test Actions */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">Real Data Tests</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Button
                onClick={testRealDataFetch}
                loading={loading}
                variant="primary"
              >
                Test Data Refresh
              </Button>
              
              <Button
                onClick={testPositionFiltering}
                loading={loading}
                variant="secondary"
              >
                Test Position Filter
              </Button>
              
              <Button
                onClick={testDraftRecommendations}
                loading={loading}
                variant="outline"
              >
                Test Draft Recs
              </Button>
            </div>

            <Button
              onClick={clearResults}
              variant="danger"
              size="sm"
            >
              Clear Results
            </Button>
          </div>

          {/* Sample Players */}
          {players.length > 0 && (
            <div className="bg-white rounded-lg shadow-md p-6 mb-8">
              <h2 className="text-xl font-semibold mb-4">Sample Real Players</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {players.map(player => (
                  <PlayerCard
                    key={player.id}
                    player={player}
                    showDetails={true}
                    showDraftInfo={true}
                    size="sm"
                  />
                ))}
              </div>
            </div>
          )}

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

          {/* Instructions */}
          <div className="mt-8">
            <Alert variant="info">
              <strong>Real Data Integration Status:</strong><br />
              • <strong>ESPN API:</strong> Fetching player projections and ownership data<br />
              • <strong>Sleeper API:</strong> Getting roster info, injury status, and team data<br />
              • <strong>Data Merging:</strong> Combining both sources for comprehensive player profiles<br />
              <em>This is live NFL data for the 2024 season!</em>
            </Alert>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
