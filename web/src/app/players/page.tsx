'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/auth';
import { Button, Alert, Modal } from '@/components/ui';
import { EnhancedPlayer, Position } from '@/types/player';
import PlayerSearch from '@/components/PlayerSearch';
import PlayerCard from '@/components/PlayerCard';
import { playerService } from '@/lib/playerService';

export default function PlayersPage() {
  const { user } = useAuth();
  const [selectedPlayer, setSelectedPlayer] = useState<EnhancedPlayer | null>(null);
  const [showPlayerModal, setShowPlayerModal] = useState(false);
  const [topPlayers, setTopPlayers] = useState<Record<Position, EnhancedPlayer[]>>({} as any);
  const [loadingTop, setLoadingTop] = useState(false);

  const handlePlayerSelect = (player: EnhancedPlayer) => {
    setSelectedPlayer(player);
    setShowPlayerModal(true);
  };

  const loadTopPlayersByPosition = async () => {
    setLoadingTop(true);
    try {
      const positions: Position[] = ['QB', 'RB', 'WR', 'TE'];
      const results: Record<Position, EnhancedPlayer[]> = {} as any;
      
      for (const position of positions) {
        const players = await playerService.getTopPlayersByPosition(position, 5);
        results[position] = players;
      }
      
      setTopPlayers(results);
    } catch (error) {
      console.error('Error loading top players:', error);
    } finally {
      setLoadingTop(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Player Database</h1>
              <p className="text-gray-600 mt-2">
                Enhanced player data with projections, rankings, and analytics
              </p>
            </div>
            <div className="flex space-x-3">
              <Button
                onClick={loadTopPlayersByPosition}
                loading={loadingTop}
                variant="outline"
              >
                Load Top Players
              </Button>
              <Button
                onClick={() => window.location.href = '/'}
                variant="outline"
              >
                ← Back to Home
              </Button>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="text-3xl font-bold text-blue-600">200+</div>
              <div className="text-sm text-gray-600">Total Players</div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="text-3xl font-bold text-green-600">32</div>
              <div className="text-sm text-gray-600">NFL Teams</div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="text-3xl font-bold text-purple-600">6</div>
              <div className="text-sm text-gray-600">Positions</div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="text-3xl font-bold text-orange-600">Live</div>
              <div className="text-sm text-gray-600">Data Updates</div>
            </div>
          </div>

          {/* Top Players by Position */}
          {Object.keys(topPlayers).length > 0 && (
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Top Players by Position</h2>
              <div className="space-y-8">
                {Object.entries(topPlayers).map(([position, players]) => (
                  <div key={position}>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Top {position}s
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                      {players.map(player => (
                        <PlayerCard
                          key={player.id}
                          player={player}
                          onClick={handlePlayerSelect}
                          showDetails={false}
                          showDraftInfo={true}
                          size="sm"
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Feature Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <span className="text-blue-600 text-xl">📊</span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Advanced Analytics</h3>
              </div>
              <p className="text-gray-600 text-sm mb-4">
                Target share, snap percentage, strength of schedule, and consistency scores
              </p>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Floor and ceiling projections</li>
                <li>• Playoff schedule analysis</li>
                <li>• Red zone usage metrics</li>
                <li>• Air yards and YAC data</li>
              </ul>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <span className="text-green-600 text-xl">🎯</span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Draft Intelligence</h3>
              </div>
              <p className="text-gray-600 text-sm mb-4">
                ADP trends, expert rankings, and value-based drafting insights
              </p>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Real-time ADP tracking</li>
                <li>• Tier-based rankings</li>
                <li>• Draft recommendations</li>
                <li>• Value identification</li>
              </ul>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <span className="text-purple-600 text-xl">📰</span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Live Updates</h3>
              </div>
              <p className="text-gray-600 text-sm mb-4">
                Injury reports, news updates, and fantasy impact analysis
              </p>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Injury status tracking</li>
                <li>• News impact scoring</li>
                <li>• Matchup analysis</li>
                <li>• Weather considerations</li>
              </ul>
            </div>
          </div>

          {/* Main Player Search */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Search All Players</h2>
            <PlayerSearch
              onPlayerSelect={handlePlayerSelect}
              showDraftInfo={true}
            />
          </div>

          {/* Usage Instructions */}
          <div className="mt-8">
            <Alert variant="info">
              <strong>How to use the Player Database:</strong><br />
              • Use filters to narrow down players by position, team, or availability<br />
              • Sort by different criteria like projections, ADP, or rankings<br />
              • Click on any player card to see detailed information<br />
              • Look for draft recommendations and tier classifications<br />
              <em>All data is enhanced with advanced analytics and projections</em>
            </Alert>
          </div>
        </div>

        {/* Player Detail Modal */}
        <Modal
          isOpen={showPlayerModal}
          onClose={() => setShowPlayerModal(false)}
          size="lg"
        >
          {selectedPlayer && (
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{selectedPlayer.name}</h2>
                  <p className="text-gray-600">
                    {selectedPlayer.position} • {selectedPlayer.team} • #{selectedPlayer.jersey_number}
                  </p>
                </div>
                <button
                  onClick={() => setShowPlayerModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>

              {/* Detailed Player Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Projections */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-3">2024 Projections</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Fantasy Points:</span>
                      <span className="font-medium">{selectedPlayer.projections.fantasy_points}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>PPR Points:</span>
                      <span className="font-medium">{selectedPlayer.projections.fantasy_points_ppr}</span>
                    </div>
                    {selectedPlayer.projections.passing_yards && (
                      <div className="flex justify-between">
                        <span>Passing Yards:</span>
                        <span className="font-medium">{selectedPlayer.projections.passing_yards}</span>
                      </div>
                    )}
                    {selectedPlayer.projections.rushing_yards && (
                      <div className="flex justify-between">
                        <span>Rushing Yards:</span>
                        <span className="font-medium">{selectedPlayer.projections.rushing_yards}</span>
                      </div>
                    )}
                    {selectedPlayer.projections.receiving_yards && (
                      <div className="flex justify-between">
                        <span>Receiving Yards:</span>
                        <span className="font-medium">{selectedPlayer.projections.receiving_yards}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Rankings */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-3">Rankings & ADP</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Overall Rank:</span>
                      <span className="font-medium">#{selectedPlayer.rankings.overall_rank}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Position Rank:</span>
                      <span className="font-medium">#{selectedPlayer.rankings.position_rank}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tier:</span>
                      <span className="font-medium">{selectedPlayer.rankings.tier}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>ADP:</span>
                      <span className="font-medium">{selectedPlayer.rankings.adp}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>ADP Trend:</span>
                      <span className="font-medium">{selectedPlayer.rankings.adp_trend}</span>
                    </div>
                  </div>
                </div>

                {/* Analytics */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-3">Advanced Analytics</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Consistency Score:</span>
                      <span className="font-medium">{selectedPlayer.analytics.consistency_score}/100</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Ceiling Score:</span>
                      <span className="font-medium">{selectedPlayer.analytics.ceiling_score}/100</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Floor Score:</span>
                      <span className="font-medium">{selectedPlayer.analytics.floor_score}/100</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Strength of Schedule:</span>
                      <span className="font-medium">{selectedPlayer.analytics.strength_of_schedule}/10</span>
                    </div>
                  </div>
                </div>

                {/* Recent Performance */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-3">Recent Performance</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Last 4 Weeks Avg:</span>
                      <span className="font-medium">{selectedPlayer.last_4_weeks_avg.toFixed(1)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Season Average:</span>
                      <span className="font-medium">{selectedPlayer.season_avg.toFixed(1)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Ownership:</span>
                      <span className="font-medium">{selectedPlayer.ownership_percentage.toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <span className="font-medium">{selectedPlayer.injury_status}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Draft Recommendation */}
              {selectedPlayer.draft_recommendation && (
                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <h3 className="font-semibold text-blue-900 mb-2">Draft Recommendation</h3>
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm font-medium">
                      {selectedPlayer.draft_recommendation}
                    </span>
                  </div>
                  {selectedPlayer.draft_notes && (
                    <p className="text-blue-800 text-sm">{selectedPlayer.draft_notes}</p>
                  )}
                </div>
              )}
            </div>
          )}
        </Modal>
      </div>
    </ProtectedRoute>
  );
}
