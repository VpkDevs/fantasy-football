'use client';

import React, { useState } from 'react';
import { EnhancedPlayer } from '@/types/player';
import { Button } from '@/components/ui';

interface PlayerComparisonProps {
  players: EnhancedPlayer[];
  onClose: () => void;
  className?: string;
}

export default function PlayerComparison({ players, onClose, className = '' }: PlayerComparisonProps) {
  const [selectedStats, setSelectedStats] = useState<string[]>([
    'projections.fantasy_points',
    'rankings.overall_rank',
    'rankings.adp',
    'ownership_percentage',
    'analytics.consistency_score'
  ]);

  const getStatValue = (player: EnhancedPlayer, statPath: string): unknown => {
    return statPath.split('.').reduce((obj: Record<string, unknown>, key) => {
      if (obj && typeof obj === 'object' && key in obj) {
        return obj[key];
      }
      return undefined;
    }, player as unknown as Record<string, unknown>);
  };

  const formatStatValue = (value: unknown, statPath: string): string => {
    if (value === null || value === undefined) return 'N/A';
    
    if (typeof value === 'number') {
      if (statPath.includes('percentage') || statPath.includes('score')) {
        return `${value.toFixed(1)}%`;
      }
      if (statPath.includes('points') || statPath.includes('adp')) {
        return value.toFixed(1);
      }
      return value.toString();
    }
    
    return value.toString();
  };

  const getStatComparison = (players: EnhancedPlayer[], statPath: string): 'higher_better' | 'lower_better' => {
    const lowerBetterStats = ['rankings.overall_rank', 'rankings.position_rank', 'rankings.adp'];
    return lowerBetterStats.includes(statPath) ? 'lower_better' : 'higher_better';
  };

  const getBestPlayerForStat = (players: EnhancedPlayer[], statPath: string): number => {
    const comparison = getStatComparison(players, statPath);
    const values = players.map(p => getStatValue(p, statPath)).filter(v => v !== null && v !== undefined);
    
    if (values.length === 0) return -1;
    
    const bestValue = comparison === 'higher_better' ? Math.max(...values) : Math.min(...values);
    return players.findIndex(p => getStatValue(p, statPath) === bestValue);
  };

  const availableStats = [
    { path: 'projections.fantasy_points', label: 'Projected Points', category: 'Projections' },
    { path: 'projections.fantasy_points_ppr', label: 'PPR Points', category: 'Projections' },
    { path: 'rankings.overall_rank', label: 'Overall Rank', category: 'Rankings' },
    { path: 'rankings.position_rank', label: 'Position Rank', category: 'Rankings' },
    { path: 'rankings.adp', label: 'ADP', category: 'Rankings' },
    { path: 'ownership_percentage', label: 'Ownership %', category: 'Popularity' },
    { path: 'analytics.consistency_score', label: 'Consistency', category: 'Analytics' },
    { path: 'analytics.ceiling_score', label: 'Ceiling', category: 'Analytics' },
    { path: 'analytics.floor_score', label: 'Floor', category: 'Analytics' },
    { path: 'analytics.target_share', label: 'Target Share', category: 'Analytics' },
    { path: 'analytics.snap_percentage', label: 'Snap %', category: 'Analytics' },
    { path: 'last_4_weeks_avg', label: 'Last 4 Weeks', category: 'Recent' },
    { path: 'season_avg', label: 'Season Average', category: 'Recent' }
  ];

  const categories = Array.from(new Set(availableStats.map(s => s.category)));

  if (players.length < 2) {
    return (
      <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-2">⚖️</div>
          <p>Select 2+ players to compare</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-md ${className}`}>
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-900">
            ⚖️ Player Comparison ({players.length} players)
          </h3>
          <Button onClick={onClose} variant="outline" size="sm">
            ✕ Close
          </Button>
        </div>

        {/* Stat Selection */}
        <div className="mb-6">
          <h4 className="font-medium text-gray-800 mb-3">Select Stats to Compare</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {categories.map(category => (
              <div key={category}>
                <h5 className="text-sm font-medium text-gray-700 mb-2">{category}</h5>
                <div className="space-y-1">
                  {availableStats.filter(s => s.category === category).map(stat => (
                    <label key={stat.path} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={selectedStats.includes(stat.path)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedStats(prev => [...prev, stat.path]);
                          } else {
                            setSelectedStats(prev => prev.filter(s => s !== stat.path));
                          }
                        }}
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-700">{stat.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Comparison Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left p-3 font-medium text-gray-800">Stat</th>
                {players.map((player, index) => (
                  <th key={player.id} className="text-center p-3 font-medium text-gray-800">
                    <div className="space-y-1">
                      <div className="font-semibold">{player.name}</div>
                      <div className="text-xs text-gray-500">
                        {player.position} • {player.team}
                      </div>
                      <div className={`text-xs px-2 py-1 rounded-full ${
                        player.position === 'QB' ? 'bg-red-100 text-red-800' :
                        player.position === 'RB' ? 'bg-green-100 text-green-800' :
                        player.position === 'WR' ? 'bg-blue-100 text-blue-800' :
                        player.position === 'TE' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        #{player.rankings.overall_rank}
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {selectedStats.map(statPath => {
                const stat = availableStats.find(s => s.path === statPath);
                const bestPlayerIndex = getBestPlayerForStat(players, statPath);
                
                return (
                  <tr key={statPath} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="p-3 font-medium text-gray-700">
                      {stat?.label || statPath}
                    </td>
                    {players.map((player, index) => {
                      const value = getStatValue(player, statPath);
                      const isBest = index === bestPlayerIndex;
                      
                      return (
                        <td key={player.id} className={`p-3 text-center ${
                          isBest ? 'bg-green-100 text-green-800 font-semibold' : 'text-gray-700'
                        }`}>
                          {formatStatValue(value, statPath)}
                          {isBest && <span className="ml-1">👑</span>}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Summary */}
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h4 className="font-medium text-gray-800 mb-2">📊 Quick Summary</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            {players.map(player => {
              const wins = selectedStats.filter(stat => 
                getBestPlayerForStat(players, stat) === players.indexOf(player)
              ).length;
              
              return (
                <div key={player.id} className="flex justify-between items-center">
                  <span className="font-medium">{player.name}</span>
                  <span className={`px-2 py-1 rounded text-xs ${
                    wins > selectedStats.length / 2 ? 'bg-green-100 text-green-800' :
                    wins > 0 ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {wins}/{selectedStats.length} categories
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex justify-center space-x-3">
          <Button variant="outline" size="sm">
            📋 Export Comparison
          </Button>
          <Button variant="outline" size="sm">
            🔄 Reset Stats
          </Button>
        </div>
      </div>
    </div>
  );
}