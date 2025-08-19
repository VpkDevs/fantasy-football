'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/auth';
import { Button, Alert, LoadingSpinner } from '@/components/ui';
import { EnhancedPlayer, Position } from '@/types/player';
import { playerService } from '@/lib/playerService';
import { vorpCalculator, DraftState } from '@/lib/vorpCalculator';
import { handcuffService } from '@/lib/handcuffService';
import PersonalWeightingSystem, { UserWeights } from '@/components/PersonalWeightingSystem';
import PositionalScarcityIndicator from '@/components/PositionalScarcityIndicator';
import HandcuffAlerts from '@/components/HandcuffAlerts';
import WaiverWireHeatmap from '@/components/WaiverWireHeatmap';
import PlayerCard from '@/components/PlayerCard';

export default function EnhancedDraftPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [players, setPlayers] = useState<EnhancedPlayer[]>([]);
  const [userRoster, setUserRoster] = useState<EnhancedPlayer[]>([]);
  const [draftState, setDraftState] = useState<DraftState>({
    draftedPlayers: [],
    currentRound: 1,
    currentPick: 1,
    totalTeams: 12,
    totalRounds: 16
  });
  const [userWeights, setUserWeights] = useState<UserWeights | null>(null);
  const [activeTab, setActiveTab] = useState<'draft' | 'scarcity' | 'handcuffs' | 'waiver' | 'settings'>('draft');

  useEffect(() => {
    loadDraftData();
  }, []);

  const loadDraftData = async () => {
    try {
      setLoading(true);
      
      // Load all available players
      const { players: allPlayers } = await playerService.getPlayers({}, undefined, 300);
      setPlayers(allPlayers);
      
    } catch (error) {
      console.error('Failed to load draft data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleWeightsChange = (weights: UserWeights) => {
    setUserWeights(weights);
    // Apply weights to current player rankings
    if (players.length > 0) {
      const weightedPlayers = playerService.applyUserWeights(players, weights);
      setPlayers(weightedPlayers);
    }
  };

  const draftPlayer = (player: EnhancedPlayer) => {
    // Add to user roster
    setUserRoster(prev => [...prev, player]);
    
    // Update draft state
    setDraftState(prev => ({
      ...prev,
      draftedPlayers: [...prev.draftedPlayers, player.id],
      currentPick: prev.currentPick + 1,
      currentRound: Math.ceil((prev.currentPick + 1) / prev.totalTeams)
    }));

    // Remove from available players
    setPlayers(prev => prev.filter(p => p.id !== player.id));
  };

  const getAvailablePlayers = () => {
    return players.filter(p => !draftState.draftedPlayers.includes(p.id));
  };

  const getUserNeeds = (): Position[] => {
    const needs: Position[] = [];
    const rosterCounts = {
      QB: userRoster.filter(p => p.position === 'QB').length,
      RB: userRoster.filter(p => p.position === 'RB').length,
      WR: userRoster.filter(p => p.position === 'WR').length,
      TE: userRoster.filter(p => p.position === 'TE').length,
      K: userRoster.filter(p => p.position === 'K').length,
      DST: userRoster.filter(p => p.position === 'DST').length
    };

    // Standard roster needs
    if (rosterCounts.QB < 2) needs.push('QB');
    if (rosterCounts.RB < 4) needs.push('RB');
    if (rosterCounts.WR < 5) needs.push('WR');
    if (rosterCounts.TE < 2) needs.push('TE');
    if (rosterCounts.K < 1) needs.push('K');
    if (rosterCounts.DST < 1) needs.push('DST');

    return needs;
  };

  const getScarcityData = () => {
    const availablePlayers = getAvailablePlayers();
    const positions: Position[] = ['QB', 'RB', 'WR', 'TE'];
    
    return positions.map(position => {
      const scarcity = vorpCalculator.getPositionalScarcity(position, availablePlayers);
      return {
        position,
        ...scarcity
      };
    });
  };

  const getHandcuffAlerts = () => {
    const availablePlayers = getAvailablePlayers();
    const alerts = handcuffService.getHandcuffAlerts(userRoster, availablePlayers);
    const insurance = handcuffService.getInsuranceOpportunities(availablePlayers, players);
    return { alerts, insurance };
  };

  const getVORPRecommendations = () => {
    const availablePlayers = getAvailablePlayers();
    const userNeeds = getUserNeeds();
    
    return vorpCalculator.getDraftRecommendationWithVORP(
      availablePlayers,
      draftState,
      userNeeds
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="lg" />
        <span className="ml-3 text-gray-600">Loading enhanced draft tools...</span>
      </div>
    );
  }

  const scarcityData = getScarcityData();
  const { alerts: handcuffAlerts, insurance: insuranceOpportunities } = getHandcuffAlerts();
  const vorpRecommendations = getVORPRecommendations();

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                🚀 Enhanced Draft Assistant
              </h1>
              <p className="text-gray-600 mt-1">
                Advanced draft tools with VORP, scarcity analysis, and personalized recommendations
              </p>
            </div>
            <Button
              onClick={() => window.location.href = '/'}
              variant="outline"
            >
              ← Back to Home
            </Button>
          </div>

          {/* Draft Status */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  Round {draftState.currentRound}
                </div>
                <div className="text-sm text-gray-600">Current Round</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  Pick {draftState.currentPick}
                </div>
                <div className="text-sm text-gray-600">Overall Pick</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {userRoster.length}
                </div>
                <div className="text-sm text-gray-600">Your Players</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {getAvailablePlayers().length}
                </div>
                <div className="text-sm text-gray-600">Available</div>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="bg-white rounded-lg shadow-md mb-8">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8 px-6">
                {[
                  { id: 'draft', label: 'Draft Board', icon: '🎯' },
                  { id: 'scarcity', label: 'Scarcity Analysis', icon: '📊' },
                  { id: 'handcuffs', label: 'Handcuffs', icon: '🔒' },
                  { id: 'waiver', label: 'Waiver Wire', icon: '🔥' },
                  { id: 'settings', label: 'Settings', icon: '⚙️' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`py-4 px-1 border-b-2 font-medium text-sm ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <span className="mr-2">{tab.icon}</span>
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>

            <div className="p-6">
              {/* Draft Board Tab */}
              {activeTab === 'draft' && (
                <div className="space-y-8">
                  {/* VORP Recommendations */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4">🎯 Top VORP Recommendations</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {vorpRecommendations.topRecommendations.slice(0, 6).map(player => (
                        <div key={player.id} className="relative">
                          <PlayerCard
                            player={player}
                            showDetails={true}
                            showDraftInfo={true}
                            size="sm"
                            onClick={() => draftPlayer(player)}
                          />
                          {player.vorp_data && (
                            <div className="absolute top-2 right-2 bg-blue-600 text-white text-xs px-2 py-1 rounded">
                              VORP: {player.vorp_data.vorp.toFixed(1)}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Scarcity Alerts */}
                  {vorpRecommendations.scarcityAlerts.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold mb-4">⚠️ Scarcity Alerts</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {vorpRecommendations.scarcityAlerts.map(alert => (
                          <div
                            key={alert.position}
                            className={`p-4 rounded-lg border ${
                              alert.urgency === 'CRITICAL' ? 'bg-red-50 border-red-200' :
                              alert.urgency === 'HIGH' ? 'bg-orange-50 border-orange-200' :
                              alert.urgency === 'MEDIUM' ? 'bg-yellow-50 border-yellow-200' :
                              'bg-blue-50 border-blue-200'
                            }`}
                          >
                            <div className="font-semibold">{alert.position} - {alert.urgency}</div>
                            <div className="text-sm text-gray-600">{alert.alert}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Value Opportunities */}
                  {vorpRecommendations.valueOpportunities.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold mb-4">💎 Value Opportunities</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {vorpRecommendations.valueOpportunities.map(player => (
                          <PlayerCard
                            key={player.id}
                            player={player}
                            showDetails={true}
                            size="sm"
                            onClick={() => draftPlayer(player)}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Scarcity Analysis Tab */}
              {activeTab === 'scarcity' && (
                <PositionalScarcityIndicator scarcityData={scarcityData} />
              )}

              {/* Handcuffs Tab */}
              {activeTab === 'handcuffs' && (
                <HandcuffAlerts 
                  alerts={handcuffAlerts} 
                  insuranceOpportunities={insuranceOpportunities} 
                />
              )}

              {/* Waiver Wire Tab */}
              {activeTab === 'waiver' && (
                <WaiverWireHeatmap userRoster={userRoster} />
              )}

              {/* Settings Tab */}
              {activeTab === 'settings' && (
                <PersonalWeightingSystem onWeightsChange={handleWeightsChange} />
              )}
            </div>
          </div>

          {/* Your Roster */}
          {userRoster.length > 0 && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">
                👥 Your Roster ({userRoster.length}/{draftState.totalRounds})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {userRoster.map((player, index) => (
                  <div key={player.id} className="relative">
                    <PlayerCard
                      player={player}
                      size="sm"
                      showDetails={false}
                    />
                    <div className="absolute top-2 left-2 bg-green-600 text-white text-xs px-2 py-1 rounded">
                      R{Math.ceil((index + 1) / draftState.totalTeams)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
