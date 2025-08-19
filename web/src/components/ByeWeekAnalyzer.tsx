'use client';

import React from 'react';
import { EnhancedPlayer, Position } from '@/types/player';

interface ByeWeekAnalyzerProps {
  userRoster: EnhancedPlayer[];
  targetPlayer?: EnhancedPlayer;
  className?: string;
}

interface ByeWeekConflict {
  week: number;
  players: EnhancedPlayer[];
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  impact: string;
  recommendation: string;
}

// 2024 NFL Bye Weeks (example - would need real data)
const BYE_WEEKS: Record<string, number> = {
  // Week 5
  'DET': 5, 'LAC': 5, 'PHI': 5, 'TEN': 5,
  // Week 6  
  'KC': 6, 'LAR': 6, 'MIA': 6, 'MIN': 6,
  // Week 7
  'CHI': 7, 'DAL': 7, 'LV': 7, 'SEA': 7,
  // Week 9
  'CLE': 9, 'GB': 9, 'HOU': 9, 'IND': 9,
  // Week 10
  'ATL': 10, 'DEN': 10, 'NO': 10, 'NYJ': 10,
  // Week 11
  'ARI': 11, 'CAR': 11, 'NYG': 11, 'TB': 11,
  // Week 12
  'BUF': 12, 'CIN': 12, 'JAX': 12, 'NE': 12,
  // Week 13
  'BAL': 13, 'PIT': 13, 'SF': 13, 'WAS': 13
};

export default function ByeWeekAnalyzer({ 
  userRoster, 
  targetPlayer, 
  className = '' 
}: ByeWeekAnalyzerProps) {
  
  const getPlayerByeWeek = (player: EnhancedPlayer): number => {
    return BYE_WEEKS[player.team] || 0;
  };

  const analyzeByeWeekConflicts = (): ByeWeekConflict[] => {
    const rosterToAnalyze = targetPlayer ? [...userRoster, targetPlayer] : userRoster;
    const byeWeekGroups: Record<number, EnhancedPlayer[]> = {};

    // Group players by bye week
    rosterToAnalyze.forEach(player => {
      const byeWeek = getPlayerByeWeek(player);
      if (byeWeek > 0) {
        if (!byeWeekGroups[byeWeek]) {
          byeWeekGroups[byeWeek] = [];
        }
        byeWeekGroups[byeWeek].push(player);
      }
    });

    // Analyze conflicts
    const conflicts: ByeWeekConflict[] = [];
    
    Object.entries(byeWeekGroups).forEach(([week, players]) => {
      const weekNum = parseInt(week);
      if (players.length > 1) {
        const conflict = analyzeConflictSeverity(weekNum, players);
        conflicts.push(conflict);
      }
    });

    return conflicts.sort((a, b) => {
      const severityOrder = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
      return severityOrder[b.severity] - severityOrder[a.severity];
    });
  };

  const analyzeConflictSeverity = (week: number, players: EnhancedPlayer[]): ByeWeekConflict => {
    const positions = players.map(p => p.position);
    const starterPositions = positions.filter(pos => ['QB', 'RB', 'WR', 'TE'].includes(pos));
    
    let severity: ByeWeekConflict['severity'] = 'LOW';
    let impact = '';
    let recommendation = '';

    // Critical: Multiple starters from same position
    const positionCounts = positions.reduce((acc, pos) => {
      acc[pos] = (acc[pos] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const multipleQB = positionCounts['QB'] > 1;
    const multipleRB = positionCounts['RB'] > 2;
    const multipleWR = positionCounts['WR'] > 2;
    const multipleTE = positionCounts['TE'] > 1;

    if (multipleQB || multipleTE) {
      severity = 'CRITICAL';
      impact = 'Multiple starters at thin positions';
      recommendation = 'AVOID - This will severely hurt your lineup';
    } else if (multipleRB || multipleWR) {
      severity = 'HIGH';
      impact = 'Multiple starters at same position';
      recommendation = 'Risky - Consider alternatives if possible';
    } else if (starterPositions.length >= 4) {
      severity = 'HIGH';
      impact = 'Too many starters on bye';
      recommendation = 'Difficult bye week - plan ahead';
    } else if (starterPositions.length === 3) {
      severity = 'MEDIUM';
      impact = 'Several starters on bye';
      recommendation = 'Manageable but not ideal';
    } else {
      severity = 'LOW';
      impact = 'Minor bye week conflict';
      recommendation = 'Acceptable - easy to manage';
    }

    return {
      week,
      players,
      severity,
      impact,
      recommendation
    };
  };

  const getByeWeekDistribution = (): Record<number, number> => {
    const distribution: Record<number, number> = {};
    
    userRoster.forEach(player => {
      const byeWeek = getPlayerByeWeek(player);
      if (byeWeek > 0) {
        distribution[byeWeek] = (distribution[byeWeek] || 0) + 1;
      }
    });

    return distribution;
  };

  const conflicts = analyzeByeWeekConflicts();
  const distribution = getByeWeekDistribution();
  const targetByeWeek = targetPlayer ? getPlayerByeWeek(targetPlayer) : 0;

  const SEVERITY_COLORS = {
    CRITICAL: 'bg-red-100 border-red-300 text-red-800',
    HIGH: 'bg-orange-100 border-orange-300 text-orange-800',
    MEDIUM: 'bg-yellow-100 border-yellow-300 text-yellow-800',
    LOW: 'bg-blue-100 border-blue-300 text-blue-800'
  };

  const SEVERITY_ICONS = {
    CRITICAL: '🚨',
    HIGH: '⚠️',
    MEDIUM: '⚡',
    LOW: 'ℹ️'
  };

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        📅 Bye Week Analysis
      </h3>

      {/* Target Player Bye Week Check */}
      {targetPlayer && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <div className="font-medium">
              {targetPlayer.name} ({targetPlayer.team})
            </div>
            <div className="text-sm text-gray-600">
              Bye Week {targetByeWeek || 'Unknown'}
            </div>
          </div>
          
          {targetByeWeek > 0 && distribution[targetByeWeek] && (
            <div className={`text-sm p-2 rounded ${
              distribution[targetByeWeek] >= 3 ? 'bg-red-100 text-red-700' :
              distribution[targetByeWeek] === 2 ? 'bg-yellow-100 text-yellow-700' :
              'bg-green-100 text-green-700'
            }`}>
              {distribution[targetByeWeek] >= 3 && '🚨 WARNING: You already have multiple players on bye Week ' + targetByeWeek}
              {distribution[targetByeWeek] === 2 && '⚠️ CAUTION: You have 2 players on bye Week ' + targetByeWeek}
              {distribution[targetByeWeek] === 1 && '✅ SAFE: Only 1 other player on bye Week ' + targetByeWeek}
            </div>
          )}
        </div>
      )}

      {/* Bye Week Conflicts */}
      {conflicts.length > 0 ? (
        <div className="space-y-4 mb-6">
          <h4 className="font-medium text-gray-800">Bye Week Conflicts</h4>
          {conflicts.map((conflict, index) => (
            <div
              key={`${conflict.week}-${index}`}
              className={`border rounded-lg p-4 ${SEVERITY_COLORS[conflict.severity]}`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{SEVERITY_ICONS[conflict.severity]}</span>
                  <span className="font-semibold">
                    Week {conflict.week} - {conflict.severity} Risk
                  </span>
                </div>
                <div className="text-sm">
                  {conflict.players.length} players
                </div>
              </div>
              
              <div className="text-sm mb-2">
                <strong>Impact:</strong> {conflict.impact}
              </div>
              
              <div className="text-sm mb-3">
                <strong>Recommendation:</strong> {conflict.recommendation}
              </div>
              
              <div className="flex flex-wrap gap-2">
                {conflict.players.map(player => (
                  <span
                    key={player.id}
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      player.position === 'QB' ? 'bg-red-100 text-red-800' :
                      player.position === 'RB' ? 'bg-green-100 text-green-800' :
                      player.position === 'WR' ? 'bg-blue-100 text-blue-800' :
                      player.position === 'TE' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {player.name} ({player.position})
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mb-6 p-4 bg-green-50 rounded-lg">
          <div className="flex items-center">
            <span className="text-green-600 text-lg mr-2">✅</span>
            <span className="text-green-800 font-medium">
              No significant bye week conflicts detected!
            </span>
          </div>
        </div>
      )}

      {/* Bye Week Distribution Chart */}
      <div>
        <h4 className="font-medium text-gray-800 mb-3">Bye Week Distribution</h4>
        <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
          {[5, 6, 7, 9, 10, 11, 12, 13].map(week => (
            <div
              key={week}
              className={`text-center p-2 rounded border ${
                distribution[week] >= 3 ? 'bg-red-100 border-red-300' :
                distribution[week] === 2 ? 'bg-yellow-100 border-yellow-300' :
                distribution[week] === 1 ? 'bg-blue-100 border-blue-300' :
                'bg-gray-50 border-gray-200'
              }`}
            >
              <div className="text-xs text-gray-600">Week {week}</div>
              <div className="font-bold text-lg">
                {distribution[week] || 0}
              </div>
            </div>
          ))}
        </div>
        <div className="text-xs text-gray-500 mt-2">
          Red = 3+ players, Yellow = 2 players, Blue = 1 player, Gray = 0 players
        </div>
      </div>

      {/* Strategy Tips */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h5 className="text-sm font-medium text-gray-900 mb-2">Bye Week Strategy Tips</h5>
        <div className="text-sm text-gray-700 space-y-1">
          <div>• <strong>Avoid stacking:</strong> Don't draft multiple QBs or TEs with same bye</div>
          <div>• <strong>Spread the load:</strong> Try to distribute byes across different weeks</div>
          <div>• <strong>Plan ahead:</strong> Keep bench spots for bye week fill-ins</div>
          <div>• <strong>Weeks 5-7:</strong> Early byes - easier to stream replacements</div>
          <div>• <strong>Weeks 11-13:</strong> Late byes - playoff implications</div>
        </div>
      </div>
    </div>
  );
}
