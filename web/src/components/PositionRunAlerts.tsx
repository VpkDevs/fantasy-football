'use client';

import React, { useState, useEffect } from 'react';
import { EnhancedPlayer, Position } from '@/types/player';

interface DraftPick {
  pick: number;
  round: number;
  team: number;
  player: EnhancedPlayer;
  timestamp: Date;
  isUser: boolean;
  adpDifference: number;
}

interface PositionRun {
  position: Position;
  consecutivePicks: number;
  startPick: number;
  endPick: number;
  players: EnhancedPlayer[];
  severity: 'MILD' | 'MODERATE' | 'SEVERE' | 'EXTREME';
  message: string;
  recommendation: string;
}

interface PositionRunAlertsProps {
  draftPicks: DraftPick[];
  currentPick: number;
  availablePlayers: EnhancedPlayer[];
  className?: string;
}

export default function PositionRunAlerts({ 
  draftPicks, 
  currentPick, 
  availablePlayers,
  className = '' 
}: PositionRunAlertsProps) {
  const [activeRuns, setActiveRuns] = useState<PositionRun[]>([]);
  const [recentRuns, setRecentRuns] = useState<PositionRun[]>([]);

  useEffect(() => {
    analyzePositionRuns();
  }, [draftPicks, currentPick]);

  const analyzePositionRuns = () => {
    const runs = detectPositionRuns();
    const active = runs.filter(run => run.endPick >= currentPick - 3);
    const recent = runs.filter(run => run.endPick < currentPick - 3 && run.endPick >= currentPick - 10);
    
    setActiveRuns(active);
    setRecentRuns(recent);
  };

  const detectPositionRuns = (): PositionRun[] => {
    const runs: PositionRun[] = [];
    const recentPicks = draftPicks.slice(-10); // Look at last 10 picks
    
    if (recentPicks.length < 2) return runs;

    let currentRun: { position: Position; picks: DraftPick[] } | null = null;

    recentPicks.forEach((pick, index) => {
      const position = pick.player.position;
      
      if (!currentRun || currentRun.position !== position) {
        // End previous run if it was significant
        if (currentRun && currentRun.picks.length >= 2) {
          runs.push(createPositionRun(currentRun.position, currentRun.picks));
        }
        
        // Start new run
        currentRun = { position, picks: [pick] };
      } else {
        // Continue current run
        currentRun.picks.push(pick);
      }
    });

    // Check final run
    if (currentRun && currentRun.picks.length >= 2) {
      runs.push(createPositionRun(currentRun.position, currentRun.picks));
    }

    return runs;
  };

  const createPositionRun = (position: Position, picks: DraftPick[]): PositionRun => {
    const consecutivePicks = picks.length;
    const startPick = picks[0].pick;
    const endPick = picks[picks.length - 1].pick;
    const players = picks.map(p => p.player);

    let severity: PositionRun['severity'] = 'MILD';
    let message = '';
    let recommendation = '';

    // Determine severity based on position and consecutive picks
    if (consecutivePicks >= 5) {
      severity = 'EXTREME';
      message = `🚨 EXTREME ${position} RUN! ${consecutivePicks} straight picks`;
      recommendation = `Position completely depleted - pivot immediately or wait for run to end`;
    } else if (consecutivePicks >= 4) {
      severity = 'SEVERE';
      message = `🔥 SEVERE ${position} RUN! ${consecutivePicks} consecutive picks`;
      recommendation = `Major position run - consider jumping in now or avoiding completely`;
    } else if (consecutivePicks >= 3) {
      severity = 'MODERATE';
      message = `⚠️ ${position} RUN ALERT! ${consecutivePicks} in a row`;
      recommendation = `Position run starting - decide quickly if you want in`;
    } else {
      severity = 'MILD';
      message = `📊 ${position} trend: ${consecutivePicks} recent picks`;
      recommendation = `Monitor this position - could develop into a run`;
    }

    return {
      position,
      consecutivePicks,
      startPick,
      endPick,
      players,
      severity,
      message,
      recommendation
    };
  };

  const getPositionDepth = (position: Position): { remaining: number; quality: number } => {
    const positionPlayers = availablePlayers.filter(p => p.position === position);
    const qualityThreshold = position === 'QB' ? 15 : position === 'TE' ? 12 : 24;
    const qualityPlayers = positionPlayers.filter(p => p.rankings.position_rank <= qualityThreshold);
    
    return {
      remaining: positionPlayers.length,
      quality: qualityPlayers.length
    };
  };

  const getSeverityColor = (severity: PositionRun['severity']): string => {
    switch (severity) {
      case 'EXTREME': return 'bg-red-100 border-red-300 text-red-800';
      case 'SEVERE': return 'bg-orange-100 border-orange-300 text-orange-800';
      case 'MODERATE': return 'bg-yellow-100 border-yellow-300 text-yellow-800';
      case 'MILD': return 'bg-blue-100 border-blue-300 text-blue-800';
      default: return 'bg-gray-100 border-gray-300 text-gray-800';
    }
  };

  const getPositionColor = (position: Position): string => {
    switch (position) {
      case 'QB': return 'bg-red-100 text-red-800';
      case 'RB': return 'bg-green-100 text-green-800';
      case 'WR': return 'bg-blue-100 text-blue-800';
      case 'TE': return 'bg-yellow-100 text-yellow-800';
      case 'K': return 'bg-gray-100 text-gray-800';
      case 'DST': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const allRuns = [...activeRuns, ...recentRuns];

  if (allRuns.length === 0) {
    return (
      <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          📊 Position Run Alerts
        </h3>
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-2">📈</div>
          <p>No position runs detected</p>
          <p className="text-sm mt-1">Alerts will appear when 2+ players from same position are drafted consecutively</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          📊 Position Run Alerts
        </h3>
        <div className="text-sm text-gray-600">
          {activeRuns.length} active • {recentRuns.length} recent
        </div>
      </div>

      {/* Active Runs */}
      {activeRuns.length > 0 && (
        <div className="mb-6">
          <h4 className="font-medium text-gray-800 mb-3">🔥 Active Runs</h4>
          <div className="space-y-3">
            {activeRuns.map((run, index) => {
              const depth = getPositionDepth(run.position);
              
              return (
                <div
                  key={`active-${index}`}
                  className={`border rounded-lg p-4 ${getSeverityColor(run.severity)}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPositionColor(run.position)}`}>
                        {run.position}
                      </span>
                      <span className="font-semibold">{run.message}</span>
                    </div>
                    <div className="text-right text-sm">
                      <div>Picks {run.startPick}-{run.endPick}</div>
                      <div className="text-xs opacity-75">
                        {depth.quality} quality left
                      </div>
                    </div>
                  </div>

                  <div className="mb-3">
                    <div className="text-sm font-medium mb-1">Players Drafted:</div>
                    <div className="flex flex-wrap gap-1">
                      {run.players.map(player => (
                        <span
                          key={player.id}
                          className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-white bg-opacity-50"
                        >
                          {player.name}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="text-sm">
                    <strong>Strategy:</strong> {run.recommendation}
                  </div>

                  {/* Position Depth Indicator */}
                  <div className="mt-3 pt-3 border-t border-white border-opacity-30">
                    <div className="flex justify-between text-xs">
                      <span>Remaining {run.position}s: {depth.remaining}</span>
                      <span>Quality options: {depth.quality}</span>
                    </div>
                    <div className="w-full bg-white bg-opacity-30 rounded-full h-2 mt-1">
                      <div
                        className={`h-2 rounded-full ${
                          depth.quality > 5 ? 'bg-green-500' :
                          depth.quality > 2 ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`}
                        style={{ width: `${Math.min(100, (depth.quality / 10) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent Runs */}
      {recentRuns.length > 0 && (
        <div>
          <h4 className="font-medium text-gray-800 mb-3">📈 Recent Runs</h4>
          <div className="space-y-2">
            {recentRuns.map((run, index) => (
              <div
                key={`recent-${index}`}
                className="border border-gray-200 rounded p-3 bg-gray-50"
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPositionColor(run.position)}`}>
                      {run.position}
                    </span>
                    <span className="text-sm">{run.consecutivePicks} consecutive picks</span>
                    <span className="text-xs text-gray-500">
                      (Picks {run.startPick}-{run.endPick})
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    {run.players.map(p => p.name).join(', ')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Strategy Tips */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h5 className="text-sm font-medium text-gray-900 mb-2">💡 Position Run Strategy</h5>
        <div className="text-sm text-gray-700 space-y-1">
          <div>• <strong>Join early:</strong> If you need the position, jump in before it's too late</div>
          <div>• <strong>Avoid the run:</strong> If you don't need it, wait for better value elsewhere</div>
          <div>• <strong>Monitor depth:</strong> Check how many quality players remain</div>
          <div>• <strong>Stay flexible:</strong> Runs can end as quickly as they start</div>
        </div>
      </div>
    </div>
  );
}
