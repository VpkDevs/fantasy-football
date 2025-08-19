'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/auth';
import { Button, Alert } from '@/components/ui';
import { EnhancedPlayer } from '@/types/player';
import { playerService } from '@/lib/playerService';

// Import all the new draft day components
import DraftTimer from '@/components/DraftTimer';
import QuickPlayerLookup from '@/components/QuickPlayerLookup';
import ADPComparison from '@/components/ADPComparison';
import ByeWeekAnalyzer from '@/components/ByeWeekAnalyzer';
import DraftHistoryTracker from '@/components/DraftHistoryTracker';
import PositionTargetsByRound from '@/components/PositionTargetsByRound';
import SleeperPicksAlerts from '@/components/SleeperPicksAlerts';
import BackupPlanGenerator from '@/components/BackupPlanGenerator';
import TeamStackingAnalyzer from '@/components/TeamStackingAnalyzer';
import DraftGradeAnalyzer from '@/components/DraftGradeAnalyzer';
import KeyboardShortcutsHelp from '@/components/KeyboardShortcutsHelp';
import PlayerComparison from '@/components/PlayerComparison';
import DraftNotes from '@/components/DraftNotes';
import PositionRunAlerts from '@/components/PositionRunAlerts';
import ValueReachAlerts from '@/components/ValueReachAlerts';
import SnakeDraftPredictor from '@/components/SnakeDraftPredictor';
import DarkModeToggle from '@/components/DarkModeToggle';
import DraftRecapSummary from '@/components/DraftRecapSummary';
import League1CustomStrategy from '@/components/League1CustomStrategy';
import League1CheatSheet from '@/components/League1CheatSheet';
import PlayerCard from '@/components/PlayerCard';

interface DraftPick {
  pick: number;
  round: number;
  team: number;
  player: EnhancedPlayer;
  timestamp: Date;
  isUser: boolean;
  adpDifference: number;
}

export default function LiveDraftPage() {
  const { user } = useAuth();
  const [players, setPlayers] = useState<EnhancedPlayer[]>([]);
  const [userRoster, setUserRoster] = useState<EnhancedPlayer[]>([]);
  const [draftPicks, setDraftPicks] = useState<DraftPick[]>([]);
  const [currentPick, setCurrentPick] = useState(1);
  const [totalTeams] = useState(12);
  const [userTeam] = useState(1);
  const [selectedPlayer, setSelectedPlayer] = useState<EnhancedPlayer | null>(null);
  const [timerActive, setTimerActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'draft' | 'strategy' | 'sleepers' | 'stacking' | 'grade' | 'tools'>('draft');
  const [comparisonPlayers, setComparisonPlayers] = useState<EnhancedPlayer[]>([]);
  const [showComparison, setShowComparison] = useState(false);

  useEffect(() => {
    loadPlayers();
  }, []);

  const loadPlayers = async () => {
    try {
      const { players: allPlayers } = await playerService.getPlayers({}, undefined, 300);
      setPlayers(allPlayers);
    } catch (error) {
      console.error('Failed to load players:', error);
    } finally {
      setLoading(false);
    }
  };

  const isUserTurn = (): boolean => {
    const currentRound = Math.ceil(currentPick / totalTeams);
    const pickInRound = ((currentPick - 1) % totalTeams) + 1;
    
    // Snake draft logic
    if (currentRound % 2 === 1) {
      // Odd rounds: 1, 2, 3, ..., 12
      return pickInRound === userTeam;
    } else {
      // Even rounds: 12, 11, 10, ..., 1
      return pickInRound === (totalTeams - userTeam + 1);
    }
  };

  const draftPlayer = (player: EnhancedPlayer, isUserPick: boolean = true) => {
    const currentRound = Math.ceil(currentPick / totalTeams);
    const team = isUserPick ? userTeam : Math.floor(Math.random() * totalTeams) + 1;
    
    const pick: DraftPick = {
      pick: currentPick,
      round: currentRound,
      team,
      player,
      timestamp: new Date(),
      isUser: isUserPick,
      adpDifference: currentPick - player.rankings.adp
    };

    setDraftPicks(prev => [...prev, pick]);
    
    if (isUserPick) {
      setUserRoster(prev => [...prev, player]);
    }
    
    // Remove player from available pool
    setPlayers(prev => prev.filter(p => p.id !== player.id));
    
    // Advance to next pick
    setCurrentPick(prev => prev + 1);
    setSelectedPlayer(null);
    setTimerActive(false);
  };

  const simulateAIPick = () => {
    if (players.length === 0) return;
    
    // Simple AI: pick best available player
    const availablePlayers = players.filter(p => !draftPicks.some(pick => pick.player.id === p.id));
    if (availablePlayers.length > 0) {
      const aiPick = availablePlayers[0]; // Best available by ranking
      draftPlayer(aiPick, false);
    }
  };

  const getAvailablePlayers = (): EnhancedPlayer[] => {
    const draftedIds = draftPicks.map(pick => pick.player.id);
    return players.filter(p => !draftedIds.includes(p.id));
  };

  const getTopAvailable = (count: number = 6): EnhancedPlayer[] => {
    return getAvailablePlayers().slice(0, count);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading draft room...</p>
        </div>
      </div>
    );
  }

  const userTurn = isUserTurn();
  const availablePlayers = getAvailablePlayers();

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto p-4">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                🔴 LIVE DRAFT
              </h1>
              <p className="text-gray-600">
                Round {Math.ceil(currentPick / totalTeams)}, Pick {currentPick}
                {userTurn ? ' - YOUR TURN!' : ` - Team ${Math.floor(Math.random() * totalTeams) + 1}'s turn`}
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <DarkModeToggle />
              <Button
                onClick={() => window.location.href = '/'}
                variant="outline"
              >
                ← Exit Draft
              </Button>
            </div>
          </div>

          {/* Turn Alert */}
          {userTurn && (
            <Alert variant="info" className="mb-6">
              <strong>🎯 YOUR TURN!</strong> Select a player to draft or use the quick search below.
            </Alert>
          )}

          {/* Navigation Tabs */}
          <div className="bg-white rounded-lg shadow-md mb-6">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8 px-6">
                {[
                  { id: 'draft', label: 'Draft Board', icon: '🎯' },
                  { id: 'strategy', label: 'Strategy', icon: '📋' },
                  { id: 'sleepers', label: 'Sleepers', icon: '💎' },
                  { id: 'stacking', label: 'Stacking', icon: '🔗' },
                  { id: 'grade', label: 'Grade', icon: '📊' },
                  { id: 'tools', label: 'Tools', icon: '🛠️' }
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
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Draft Tools */}
            <div className="lg:col-span-2 space-y-6">
              {/* Tab Content */}
              {activeTab === 'draft' && (
                <>
                  {/* Quick Player Lookup */}
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <h3 className="text-lg font-semibold mb-4">🔍 Quick Player Search</h3>
                    <QuickPlayerLookup
                      availablePlayers={availablePlayers}
                      onPlayerSelect={setSelectedPlayer}
                    />
                  </div>

              {/* Selected Player Analysis */}
              {selectedPlayer && (
                <div className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">📊 Player Analysis</h3>
                    {userTurn && (
                      <Button
                        onClick={() => draftPlayer(selectedPlayer)}
                        variant="primary"
                      >
                        Draft {selectedPlayer.name}
                      </Button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <PlayerCard
                      player={selectedPlayer}
                      showDetails={true}
                      showDraftInfo={true}
                    />
                    <div className="space-y-4">
                      <ADPComparison
                        player={selectedPlayer}
                        currentPick={currentPick}
                      />
                      <ByeWeekAnalyzer
                        userRoster={userRoster}
                        targetPlayer={selectedPlayer}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Top Available Players */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">🎯 Top Available</h3>
                  {!userTurn && (
                    <Button
                      onClick={simulateAIPick}
                      variant="secondary"
                      size="sm"
                    >
                      Simulate AI Pick
                    </Button>
                  )}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {getTopAvailable().map(player => (
                    <div
                      key={player.id}
                      className="cursor-pointer"
                      onClick={() => setSelectedPlayer(player)}
                    >
                      <PlayerCard
                        player={player}
                        size="sm"
                        showDetails={false}
                        className={`transition-all hover:shadow-lg ${
                          selectedPlayer?.id === player.id ? 'ring-2 ring-blue-500' : ''
                        }`}
                      />
                    </div>
                  ))}
                </div>
              </div>

                  {/* Draft History */}
                  <DraftHistoryTracker
                    draftPicks={draftPicks}
                    totalTeams={totalTeams}
                    currentPick={currentPick}
                  />
                </>
              )}

              {/* Strategy Tab */}
              {activeTab === 'strategy' && (
                <>
                  <League1CustomStrategy
                    currentRound={Math.ceil(currentPick / totalTeams)}
                    draftPosition={userTeam}
                  />
                  <League1CheatSheet
                    currentRound={Math.ceil(currentPick / totalTeams)}
                  />
                  <PositionTargetsByRound
                    currentRound={Math.ceil(currentPick / totalTeams)}
                    userRoster={userRoster}
                  />
                  <BackupPlanGenerator
                    availablePlayers={availablePlayers}
                    userRoster={userRoster}
                    currentPick={currentPick}
                    targetPlayers={selectedPlayer ? [selectedPlayer] : []}
                  />
                </>
              )}

              {/* Sleepers Tab */}
              {activeTab === 'sleepers' && (
                <SleeperPicksAlerts
                  currentRound={Math.ceil(currentPick / totalTeams)}
                  availablePlayers={availablePlayers}
                />
              )}

              {/* Stacking Tab */}
              {activeTab === 'stacking' && (
                <TeamStackingAnalyzer
                  availablePlayers={availablePlayers}
                  userRoster={userRoster}
                />
              )}

              {/* Grade Tab */}
              {activeTab === 'grade' && (
                <DraftGradeAnalyzer
                  userRoster={userRoster}
                  currentRound={Math.ceil(currentPick / totalTeams)}
                />
              )}

              {/* Tools Tab */}
              {activeTab === 'tools' && (
                <>
                  <PositionRunAlerts
                    draftPicks={draftPicks}
                    currentPick={currentPick}
                    availablePlayers={availablePlayers}
                  />
                  <ValueReachAlerts
                    availablePlayers={availablePlayers}
                    currentPick={currentPick}
                  />
                  <DraftNotes players={availablePlayers} />
                  {showComparison && (
                    <PlayerComparison
                      players={comparisonPlayers}
                      onClose={() => setShowComparison(false)}
                    />
                  )}
                </>
              )}
            </div>

            {/* Right Column - Draft Status */}
            <div className="space-y-6">
              {/* Draft Timer */}
              <DraftTimer
                timeLimit={90}
                isActive={timerActive}
                onTimeExpired={() => {
                  if (userTurn && availablePlayers.length > 0) {
                    // Auto-draft best available if time expires
                    draftPlayer(availablePlayers[0]);
                  }
                }}
                onTimerToggle={setTimerActive}
              />

              {/* Snake Draft Predictor */}
              <SnakeDraftPredictor
                currentPick={currentPick}
                totalTeams={totalTeams}
                userTeam={userTeam}
              />

              {/* Your Roster */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold mb-4">
                  👥 Your Roster ({userRoster.length})
                </h3>
                
                {userRoster.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <div className="text-4xl mb-2">📋</div>
                    <p>No players drafted yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {userRoster.map((player, index) => (
                      <div key={player.id} className="flex items-center space-x-3 p-2 bg-gray-50 rounded">
                        <div className="text-sm font-medium text-gray-600">
                          R{Math.ceil((index + 1) / totalTeams)}
                        </div>
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          player.position === 'QB' ? 'bg-red-100 text-red-800' :
                          player.position === 'RB' ? 'bg-green-100 text-green-800' :
                          player.position === 'WR' ? 'bg-blue-100 text-blue-800' :
                          player.position === 'TE' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {player.position}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-sm">{player.name}</div>
                          <div className="text-xs text-gray-500">{player.team}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Bye Week Analysis */}
              {userRoster.length > 0 && (
                <ByeWeekAnalyzer
                  userRoster={userRoster}
                />
              )}

              {/* Draft Recap */}
              <DraftRecapSummary
                userRoster={userRoster}
                totalRounds={16}
                leagueSize={totalTeams}
              />
            </div>
          </div>

          {/* Keyboard Shortcuts Help */}
          <KeyboardShortcutsHelp />
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
