'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { Button, LoadingSpinner, Alert, PlayerCard, Select } from '@/components/ui';

interface Player {
  id: string;
  name: string;
  team: string;
  position: string;
  bye_week?: number;
  adp?: number;
  projection?: number;
  risk?: number;
}

interface DraftPick {
  overall: number;
  team_index: number;
  player_id: string;
}

interface DraftState {
  league_id: string;
  teams: number;
  rounds: number;
  picks: DraftPick[];
}

interface VORPResult {
  player_id: string;
  value: number;
}

interface DraftAssistantProps {
  leagueId: string;
  teamCount: number;
  userTeamIndex: number;
}

export default function DraftAssistantBoard({ leagueId, teamCount, userTeamIndex }: DraftAssistantProps) {
  const [draftState, setDraftState] = useState<DraftState>({
    league_id: leagueId,
    teams: teamCount,
    rounds: 16,
    picks: []
  });
  const [suggestions, setSuggestions] = useState<VORPResult[]>([]);
  const [players, setPlayers] = useState<Record<string, Player>>({});
  const [loading, setLoading] = useState(false);
  const [currentPick, setCurrentPick] = useState(1);
  const [currentTeam, setCurrentTeam] = useState(0);

  useEffect(() => {
    loadPlayers();
    loadDraftBoard();
  }, [leagueId]);

  useEffect(() => {
    if (Object.keys(players).length > 0) {
      getSuggestions();
    }
  }, [draftState.picks, players]);

  const loadPlayers = async () => {
    try {
      const playersData = await api<Player[]>(`/players/league/${leagueId}`);
const playersMap = playersData.reduce((acc, player) => {
  acc[player.id] = player;




        acc[player.id] = player;
        return acc;
      }, {} as Record<string, Player>);
      setPlayers(playersMap);
    } catch (error) {
      console.error('Failed to load players:', error);
    }
  };

  const loadDraftBoard = async () => {
    try {
      const board = await api<DraftState>(`/draft/board/${leagueId}`);
      if (board) {
        setDraftState(board);
        setCurrentPick(board.picks.length + 1);
        setCurrentTeam(getCurrentTeamIndex(board.picks.length + 1, teamCount));
      }
    } catch (error) {
      console.error('Failed to load draft board:', error);
    }
  };

  const getSuggestions = async () => {
    if (draftState.picks.length === 0 && Object.keys(players).length === 0) return;
    
    setLoading(true);
    try {
      const suggestionRequest = {
        league_id: leagueId,
        team_index: userTeamIndex,
        draft_state: draftState
      };
      const suggestionsData = await api<VORPResult[]>('/draft/suggest', {
        method: 'POST',
        body: JSON.stringify(suggestionRequest)
      });
      setSuggestions(suggestionsData);
    } catch (error) {
      console.error('Failed to get suggestions:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentTeamIndex = (pickNumber: number, teams: number): number => {
    const round = Math.ceil(pickNumber / teams);
    const pickInRound = ((pickNumber - 1) % teams) + 1;
    
    // Snake draft logic
    if (round % 2 === 1) {
      return pickInRound - 1;
    } else {
      return teams - pickInRound;
    }
  };

  const draftPlayer = async (playerId: string) => {
    const newPick: DraftPick = {
      overall: currentPick,
      team_index: currentTeam,
      player_id: playerId
    };

    const newDraftState = {
      ...draftState,
      picks: [...draftState.picks, newPick]
    };

    setDraftState(newDraftState);
    setCurrentPick(currentPick + 1);
    setCurrentTeam(getCurrentTeamIndex(currentPick + 1, teamCount));

    // Save to backend
    try {
      await api('/draft/save_board', {
        method: 'POST',
        body: JSON.stringify(newDraftState)
      });
    } catch (error) {
      console.error('Failed to save draft board:', error);
    }
  };

  const undoLastPick = () => {
    if (draftState.picks.length === 0) return;

    const newDraftState = {
      ...draftState,
      picks: draftState.picks.slice(0, -1)
    };

    setDraftState(newDraftState);
    setCurrentPick(currentPick - 1);
    setCurrentTeam(getCurrentTeamIndex(currentPick - 1, teamCount));
  };

  const getDraftedPlayers = () => {
    return draftState.picks.map(pick => players[pick.player_id]).filter(Boolean);
  };

  const getTeamRoster = (teamIndex: number) => {
    return draftState.picks
      .filter(pick => pick.team_index === teamIndex)
      .map(pick => players[pick.player_id])
      .filter(Boolean);
  };

  const isPlayerDrafted = (playerId: string) => {
    return draftState.picks.some(pick => pick.player_id === playerId);
  };

  return (
    <div className="space-y-6">
      {/* Draft Status */}
      <div className="bg-opacity-10 bg-white rounded-lg shadow-lg border border-gray-700 p-4">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold text-supernova">Draft Oracle Active</h3>
            <p className="text-gray-400">
              Pick {currentPick} • Team {currentTeam + 1} • Round {Math.ceil(currentPick / teamCount)}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={undoLastPick}
              disabled={draftState.picks.length === 0}
              variant="secondary"
            >
              Undo Pick
            </Button>
            <Button onClick={getSuggestions} loading={loading}>
              Refresh Oracle
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Draft Suggestions */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-2xl font-bold text-plasma">Prophetic Recommendations</h3>
          
          {loading ? (
            <LoadingSpinner text="Consulting the draft spirits..." />
          ) : suggestions.length > 0 ? (
            <div className="space-y-2">
              {suggestions.slice(0, 8).map((suggestion, index) => {
                const player = players[suggestion.player_id];
                if (!player || isPlayerDrafted(player.id)) return null;

                return (
                  <div
                    key={player.id}
                    className={`bg-opacity-10 bg-white rounded-lg border border-gray-700 p-4 clickable scroll-effect ${
                      index === 0 ? 'border-supernova bg-opacity-20 bg-supernova' : ''
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-4">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                          index === 0 ? 'bg-supernova text-black' : 'bg-gray-600 text-white'
                        }`}>
                          {index + 1}
                        </div>
                        <div>
                          <h4 className="font-bold text-white">{player.name}</h4>
                          <p className="text-sm text-gray-400">
                            {player.position} • {player.team} • ADP: {player.adp?.toFixed(1) || 'N/A'}




                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className="text-sm text-supernova font-bold">
                            Value: {suggestion.value.toFixed(2)}
                          </p>
                          <p className="text-xs text-gray-400">
                            Proj: {player.projection?.toFixed(1) || 'N/A'}




                          </p>
                        </div>
                        <Button
                          onClick={() => draftPlayer(player.id)}
                          size="sm"
                          className={index === 0 ? 'bg-supernova text-black hover:bg-yellow-400' : ''}
                        >
                          Draft
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <Alert variant="info" title="Awaiting Vision">
              The Oracle requires player data to provide guidance. Ensure your league is synced.
            </Alert>
          )}
        </div>

        {/* Team Roster */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-ectoplasm">Your Ethereal Roster</h3>
          
          <div className="bg-opacity-10 bg-white rounded-lg border border-gray-700 p-4">
            {getTeamRoster(userTeamIndex).length > 0 ? (
              <div className="space-y-2">
                {getTeamRoster(userTeamIndex).map((player, index) => (
                  <div key={player.id} className="flex justify-between items-center py-2 border-b border-gray-700 last:border-b-0">
                    <div>
                      <p className="font-medium text-white">{player.name}</p>
                      <p className="text-sm text-gray-400">{player.position} • {player.team}</p>
                    </div>
                    <div className="text-xs text-gray-500">
                      Pick {draftState.picks.find(p => p.player_id === player.id)?.overall}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400 text-center py-4">Your roster awaits the first spirit...</p>
            )}
          </div>

          {/* Position Needs */}
          <div className="bg-opacity-10 bg-blue-500 rounded-lg p-4">
            <h4 className="font-bold text-plasma mb-2">Roster Needs</h4>
            <div className="space-y-1 text-sm">
              {['QB', 'RB', 'WR', 'TE', 'K', 'DST'].map(position => {
                const needed = position === 'QB' || position === 'TE' || position === 'K' || position === 'DST' ? 1 : 2;
                const drafted = getTeamRoster(userTeamIndex).filter(p => p.position === position).length;
                const remaining = Math.max(0, needed - drafted);
                
                return (
                  <div key={position} className="flex justify-between">
                    <span className="text-gray-300">{position}:</span>
                    <span className={remaining > 0 ? 'text-supernova' : 'text-ectoplasm'}>
                      {drafted}/{needed} {remaining > 0 && `(need ${remaining})`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
