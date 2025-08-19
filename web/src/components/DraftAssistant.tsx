'use client';

import React, { useState, useEffect } from 'react';
import { EnhancedPlayer, Position, DraftRecommendation } from '@/types/player';
import { playerService } from '@/lib/playerService';
import { Button, Alert, LoadingSpinner, Modal } from '@/components/ui';
import PlayerCard from './PlayerCard';
import PlayerSearch from './PlayerSearch';
import { cn } from '@/lib/utils';

interface DraftSettings {
  teams: number;
  rounds: number;
  scoring: 'standard' | 'ppr' | 'half_ppr';
  roster_positions: Record<Position, number>;
}

interface DraftPick {
  round: number;
  pick: number;
  overall_pick: number;
  player?: EnhancedPlayer;
  team_index: number;
}

interface DraftAssistantProps {
  league?: Record<string, unknown>;
  onDraftComplete?: (draftedPlayers: EnhancedPlayer[]) => void;
}

const DraftAssistant: React.FC<DraftAssistantProps> = ({ league, onDraftComplete }) => {
  const [draftSettings, setDraftSettings] = useState<DraftSettings>({
    teams: 12,
    rounds: 16,
    scoring: 'ppr',
    roster_positions: { QB: 1, RB: 2, WR: 2, TE: 1, K: 1, DST: 1 }
  });

  const [draftBoard, setDraftBoard] = useState<DraftPick[]>([]);
  const [currentPick, setCurrentPick] = useState(1);
  const [userTeamIndex, setUserTeamIndex] = useState(0);
  const [draftedPlayers, setDraftedPlayers] = useState<EnhancedPlayer[]>([]);
  const [recommendations, setRecommendations] = useState<DraftRecommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [showPlayerSearch, setShowPlayerSearch] = useState(false);
  const [userNeeds, setUserNeeds] = useState<Position[]>(['QB', 'RB', 'WR', 'TE']);

  // Initialize draft board
  useEffect(() => {
    const picks: DraftPick[] = [];
    for (let round = 1; round <= draftSettings.rounds; round++) {
      for (let pick = 1; pick <= draftSettings.teams; pick++) {
        const isSnake = round % 2 === 0;
        const teamIndex = isSnake ? draftSettings.teams - pick : pick - 1;
        const overallPick = (round - 1) * draftSettings.teams + pick;
        
        picks.push({
          round,
          pick,
          overall_pick: overallPick,
          team_index: teamIndex
        });
      }
    }
    setDraftBoard(picks);
  }, [draftSettings]);

  // Get recommendations for current pick
  useEffect(() => {
    if (isUserTurn() && draftBoard.length > 0) {
      fetchRecommendations();
    }
  }, [currentPick, draftedPlayers]);

  const isUserTurn = () => {
    const currentPickData = draftBoard[currentPick - 1];
    return currentPickData?.team_index === userTeamIndex;
  };

  const fetchRecommendations = async () => {
    setLoading(true);
    try {
      const currentPickData = draftBoard[currentPick - 1];
      const recs = await playerService.getDraftRecommendations(
        currentPickData.round,
        currentPickData.pick,
        draftedPlayers.map(p => p.id),
        userNeeds
      );
      setRecommendations(recs);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const draftPlayer = (player: EnhancedPlayer) => {
    const currentPickData = draftBoard[currentPick - 1];
    if (!currentPickData) return;

    // Update draft board
    const updatedBoard = [...draftBoard];
    updatedBoard[currentPick - 1] = { ...currentPickData, player };
    setDraftBoard(updatedBoard);

    // Update drafted players
    setDraftedPlayers(prev => [...prev, player]);

    // Update user needs if it's user's pick
    if (isUserTurn()) {
      updateUserNeeds(player.position);
    }

    // Move to next pick
    setCurrentPick(prev => prev + 1);
    setShowPlayerSearch(false);

    // Check if draft is complete
    if (currentPick >= draftSettings.teams * draftSettings.rounds) {
      onDraftComplete?.(draftedPlayers);
    }
  };

  const updateUserNeeds = (draftedPosition: Position) => {
    const userPicks = draftBoard
      .slice(0, currentPick)
      .filter(pick => pick.team_index === userTeamIndex && pick.player)
      .map(pick => pick.player!.position);

    const positionCounts = userPicks.reduce((acc, pos) => {
      acc[pos] = (acc[pos] || 0) + 1;
      return acc;
    }, {} as Record<Position, number>);

    const needs: Position[] = [];
    Object.entries(draftSettings.roster_positions).forEach(([pos, required]) => {
      const current = positionCounts[pos as Position] || 0;
      if (current < required) {
        for (let i = 0; i < required - current; i++) {
          needs.push(pos as Position);
        }
      }
    });

    setUserNeeds(needs);
  };

  const simulateAIPick = async () => {
    if (isUserTurn()) return;

    setLoading(true);
    try {
      // Simulate AI thinking time
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Get available players and pick one
      const availablePlayers = await playerService.getPlayers(
        { availability: true },
        { field: 'overall_rank', direction: 'asc' },
        50
      );

      const notDrafted = availablePlayers.players.filter(p => 
        !draftedPlayers.some(dp => dp.id === p.id)
      );

      if (notDrafted.length > 0) {
        // AI picks based on best available with some randomness
        const topPicks = notDrafted.slice(0, Math.min(5, notDrafted.length));
        const randomPick = topPicks[Math.floor(Math.random() * topPicks.length)];
        draftPlayer(randomPick);
      }
    } catch (error) {
      console.error('Error simulating AI pick:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentPickInfo = () => {
    const pickData = draftBoard[currentPick - 1];
    if (!pickData) return null;
    return pickData;
  };

  const getUserRoster = () => {
    return draftBoard
      .filter(pick => pick.team_index === userTeamIndex && pick.player)
      .map(pick => pick.player!);
  };

  const currentPickInfo = getCurrentPickInfo();
  const userRoster = getUserRoster();

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Draft Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Draft Assistant</h2>
            <p className="text-gray-600">
              {draftSettings.teams} teams • {draftSettings.rounds} rounds • {draftSettings.scoring.toUpperCase()} scoring
            </p>
          </div>
          
          {currentPickInfo && (
            <div className="text-right">
              <div className="text-lg font-semibold text-gray-900">
                Round {currentPickInfo.round}, Pick {currentPickInfo.pick}
              </div>
              <div className="text-sm text-gray-600">
                Overall Pick #{currentPickInfo.overall_pick}
              </div>
              <div className={cn(
                'text-sm font-medium',
                isUserTurn() ? 'text-green-600' : 'text-blue-600'
              )}>
                {isUserTurn() ? 'Your Turn!' : `Team ${currentPickInfo.team_index + 1}'s Turn`}
              </div>
            </div>
          )}
        </div>

        {/* Current Pick Actions */}
        {currentPickInfo && (
          <div className="flex flex-wrap gap-3">
            {isUserTurn() ? (
              <>
                <Button
                  onClick={() => setShowPlayerSearch(true)}
                  className="flex items-center space-x-2"
                >
                  <span>🔍</span>
                  <span>Search Players</span>
                </Button>
                {recommendations.length > 0 && (
                  <Button
                    onClick={() => draftPlayer(recommendations[0].player)}
                    variant="outline"
                  >
                    Draft Top Recommendation
                  </Button>
                )}
              </>
            ) : (
              <Button
                onClick={simulateAIPick}
                loading={loading}
                variant="secondary"
              >
                Simulate AI Pick
              </Button>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recommendations */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {isUserTurn() ? 'Recommendations for You' : 'Top Available Players'}
            </h3>
            
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <LoadingSpinner text="Getting recommendations..." />
              </div>
            ) : recommendations.length > 0 ? (
              <div className="space-y-4">
                {recommendations.slice(0, 3).map((rec, index) => (
                  <div key={rec.player.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className={cn(
                          'w-8 h-8 rounded-full flex items-center justify-center text-white font-bold',
                          index === 0 ? 'bg-green-500' : index === 1 ? 'bg-blue-500' : 'bg-gray-500'
                        )}>
                          {index + 1}
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">{rec.player.name}</h4>
                          <p className="text-sm text-gray-600">{rec.player.position} • {rec.player.team}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-900">
                          Confidence: {rec.confidence}%
                        </div>
                        <Button
                          size="sm"
                          onClick={() => draftPlayer(rec.player)}
                          disabled={!isUserTurn()}
                        >
                          Draft
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{rec.reason}</p>
                    <div className="flex space-x-4 text-xs text-gray-500">
                      <span>Need: {rec.positional_need_score}/10</span>
                      <span>Value: {rec.value_score}/10</span>
                      <span>Risk: {rec.risk_score}/10</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">
                No recommendations available
              </p>
            )}
          </div>
        </div>

        {/* User Roster & Needs */}
        <div className="space-y-6">
          {/* Positional Needs */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Needs</h3>
            {userNeeds.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {userNeeds.map((need, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-medium"
                  >
                    {need}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-green-600 text-sm">All positions filled!</p>
            )}
          </div>

          {/* User Roster */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Your Roster ({userRoster.length})
            </h3>
            {userRoster.length > 0 ? (
              <div className="space-y-2">
                {userRoster.map((player, index) => (
                  <div key={player.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div>
                      <div className="font-medium text-sm">{player.name}</div>
                      <div className="text-xs text-gray-600">{player.position} • {player.team}</div>
                    </div>
                    <div className="text-xs text-gray-500">
                      R{Math.floor(index / draftSettings.teams) + 1}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No players drafted yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Player Search Modal */}
      <Modal
        isOpen={showPlayerSearch}
        onClose={() => setShowPlayerSearch(false)}
        size="xl"
      >
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Select Player to Draft
          </h3>
          <PlayerSearch
            onPlayerSelect={draftPlayer}
            showDraftInfo={true}
            initialFilters={{ availability: true }}
          />
        </div>
      </Modal>
    </div>
  );
};

export default DraftAssistant;