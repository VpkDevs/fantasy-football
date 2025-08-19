'use client';

import React, { useState } from 'react';
import { EnhancedPlayer } from '@/types/player';

interface DraftPick {
  pick: number;
  round: number;
  team: number;
  player: EnhancedPlayer;
  timestamp: Date;
  isUser: boolean;
  adpDifference: number;
}

interface DraftHistoryTrackerProps {
  draftPicks: DraftPick[];
  totalTeams: number;
  currentPick: number;
  className?: string;
}

export default function DraftHistoryTracker({ 
  draftPicks, 
  totalTeams = 12, 
  currentPick,
  className = '' 
}: DraftHistoryTrackerProps) {
  const [viewMode, setViewMode] = useState<'recent' | 'rounds' | 'teams'>('recent');
  const [selectedRound, setSelectedRound] = useState<number>(1);

  const getTeamName = (teamNumber: number): string => {
    if (teamNumber === 1) return 'You';
    return `Team ${teamNumber}`;
  };

  const getRoundFromPick = (pick: number): number => {
    return Math.ceil(pick / totalTeams);
  };

  const getPickInRound = (pick: number): number => {
    return ((pick - 1) % totalTeams) + 1;
  };

  const formatTimestamp = (timestamp: Date): string => {
    return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getValueIndicator = (adpDifference: number): { icon: string; color: string; label: string } => {
    if (adpDifference <= -12) {
      return { icon: '💎', color: 'text-green-600', label: 'STEAL' };
    } else if (adpDifference <= -6) {
      return { icon: '✅', color: 'text-green-500', label: 'VALUE' };
    } else if (adpDifference >= 12) {
      return { icon: '🚨', color: 'text-red-600', label: 'REACH' };
    } else if (adpDifference >= 6) {
      return { icon: '⚠️', color: 'text-orange-500', label: 'EARLY' };
    } else {
      return { icon: '👍', color: 'text-blue-500', label: 'FAIR' };
    }
  };

  const getRecentPicks = (): DraftPick[] => {
    return draftPicks.slice(-10).reverse();
  };

  const getPicksByRound = (round: number): DraftPick[] => {
    return draftPicks.filter(pick => pick.round === round);
  };

  const getPicksByTeam = (): Record<number, DraftPick[]> => {
    const teamPicks: Record<number, DraftPick[]> = {};
    for (let i = 1; i <= totalTeams; i++) {
      teamPicks[i] = draftPicks.filter(pick => pick.team === i);
    }
    return teamPicks;
  };

  const getPositionTrends = (): Record<string, number[]> => {
    const trends: Record<string, number[]> = {
      QB: [], RB: [], WR: [], TE: [], K: [], DST: []
    };

    draftPicks.forEach(pick => {
      const position = pick.player.position;
      if (trends[position]) {
        trends[position].push(pick.pick);
      }
    });

    return trends;
  };

  const currentRound = getRoundFromPick(currentPick);
  const maxRounds = Math.ceil(draftPicks.length / totalTeams) + 1;

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          📝 Draft History
        </h3>
        
        {/* View Mode Selector */}
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
          {[
            { id: 'recent', label: 'Recent', icon: '🕒' },
            { id: 'rounds', label: 'Rounds', icon: '🔄' },
            { id: 'teams', label: 'Teams', icon: '👥' }
          ].map(mode => (
            <button
              key={mode.id}
              onClick={() => setViewMode(mode.id as 'recent' | 'rounds' | 'teams')}
              className={`px-3 py-1 text-sm rounded-md transition-colors ${
                viewMode === mode.id
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <span className="mr-1">{mode.icon}</span>
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {/* Draft Progress */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">Draft Progress</span>
          <span className="text-sm text-gray-600">
            Pick {currentPick} of {totalTeams * 16}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(draftPicks.length / (totalTeams * 16)) * 100}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>Round {currentRound}</span>
          <span>{draftPicks.length} picks made</span>
        </div>
      </div>

      {/* Recent Picks View */}
      {viewMode === 'recent' && (
        <div className="space-y-3">
          <h4 className="font-medium text-gray-800">Recent Picks</h4>
          {getRecentPicks().map(pick => {
            const value = getValueIndicator(pick.adpDifference);
            return (
              <div
                key={pick.pick}
                className={`border rounded-lg p-3 ${
                  pick.isUser ? 'bg-blue-50 border-blue-200' : 'bg-white border-gray-200'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-3">
                    <div className="text-sm font-medium text-gray-600">
                      {pick.round}.{getPickInRound(pick.pick)}
                    </div>
                    <div className="font-medium">
                      {pick.player.name}
                    </div>
                    <div className={`text-xs px-2 py-1 rounded-full ${
                      pick.player.position === 'QB' ? 'bg-red-100 text-red-800' :
                      pick.player.position === 'RB' ? 'bg-green-100 text-green-800' :
                      pick.player.position === 'WR' ? 'bg-blue-100 text-blue-800' :
                      pick.player.position === 'TE' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {pick.player.position}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`text-sm ${value.color}`}>
                      {value.icon} {value.label}
                    </span>
                    <span className="text-xs text-gray-500">
                      {formatTimestamp(pick.timestamp)}
                    </span>
                  </div>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>{getTeamName(pick.team)}</span>
                  <span>ADP: {pick.player.rankings.adp.toFixed(1)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Rounds View */}
      {viewMode === 'rounds' && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-medium text-gray-800">Round by Round</h4>
            <select
              value={selectedRound}
              onChange={(e) => setSelectedRound(parseInt(e.target.value))}
              className="text-sm border border-gray-300 rounded px-2 py-1"
            >
              {Array.from({ length: maxRounds }, (_, i) => i + 1).map(round => (
                <option key={round} value={round}>
                  Round {round}
                </option>
              ))}
            </select>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {getPicksByRound(selectedRound).map(pick => {
              const value = getValueIndicator(pick.adpDifference);
              return (
                <div
                  key={pick.pick}
                  className={`border rounded p-3 ${
                    pick.isUser ? 'bg-blue-50 border-blue-200' : 'bg-white border-gray-200'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-medium text-sm">
                      {getPickInRound(pick.pick)}. {pick.player.name}
                    </span>
                    <span className={`text-xs ${value.color}`}>
                      {value.icon}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>{getTeamName(pick.team)}</span>
                    <span>{pick.player.position} • ADP {pick.player.rankings.adp.toFixed(1)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Teams View */}
      {viewMode === 'teams' && (
        <div>
          <h4 className="font-medium text-gray-800 mb-4">Team Rosters</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(getPicksByTeam()).map(([teamNum, picks]) => (
              <div key={teamNum} className="border rounded-lg p-3">
                <div className={`font-medium mb-2 ${
                  parseInt(teamNum) === 1 ? 'text-blue-600' : 'text-gray-800'
                }`}>
                  {getTeamName(parseInt(teamNum))} ({picks.length})
                </div>
                <div className="space-y-1">
                  {picks.map(pick => (
                    <div key={pick.pick} className="text-sm flex justify-between">
                      <span>{pick.player.name}</span>
                      <span className="text-gray-500">{pick.player.position}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Position Trends */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <h4 className="font-medium text-gray-800 mb-3">Position Trends</h4>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          {Object.entries(getPositionTrends()).map(([position, picks]) => (
            <div key={position} className="text-center">
              <div className={`text-lg font-bold ${
                position === 'QB' ? 'text-red-600' :
                position === 'RB' ? 'text-green-600' :
                position === 'WR' ? 'text-blue-600' :
                position === 'TE' ? 'text-yellow-600' :
                'text-gray-600'
              }`}>
                {picks.length}
              </div>
              <div className="text-xs text-gray-600">{position}</div>
              {picks.length > 0 && (
                <div className="text-xs text-gray-500">
                  Avg: {(picks.reduce((a, b) => a + b, 0) / picks.length).toFixed(1)}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}