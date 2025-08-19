'use client';

import React from 'react';
import { EnhancedPlayer } from '@/types/player';

interface ADPComparisonProps {
  player: EnhancedPlayer;
  currentPick: number;
  className?: string;
  showDetails?: boolean;
}

interface ValueAnalysis {
  type: 'STEAL' | 'VALUE' | 'FAIR' | 'REACH' | 'MAJOR_REACH';
  difference: number;
  message: string;
  color: string;
  bgColor: string;
  icon: string;
}

export default function ADPComparison({ 
  player, 
  currentPick, 
  className = '',
  showDetails = true 
}: ADPComparisonProps) {
  
  const analyzeValue = (adp: number, pick: number): ValueAnalysis => {
    const difference = pick - adp;
    
    if (difference <= -24) {
      return {
        type: 'STEAL',
        difference,
        message: `STEAL! Available ${Math.abs(difference).toFixed(0)} picks later than ADP`,
        color: 'text-green-700',
        bgColor: 'bg-green-100 border-green-300',
        icon: '💎'
      };
    } else if (difference <= -12) {
      return {
        type: 'VALUE',
        difference,
        message: `Good value - ${Math.abs(difference).toFixed(0)} picks later than ADP`,
        color: 'text-green-600',
        bgColor: 'bg-green-50 border-green-200',
        icon: '✅'
      };
    } else if (difference >= 24) {
      return {
        type: 'MAJOR_REACH',
        difference,
        message: `MAJOR REACH - ${difference.toFixed(0)} picks earlier than ADP`,
        color: 'text-red-700',
        bgColor: 'bg-red-100 border-red-300',
        icon: '🚨'
      };
    } else if (difference >= 12) {
      return {
        type: 'REACH',
        difference,
        message: `Reach - ${difference.toFixed(0)} picks earlier than ADP`,
        color: 'text-orange-600',
        bgColor: 'bg-orange-50 border-orange-200',
        icon: '⚠️'
      };
    } else {
      return {
        type: 'FAIR',
        difference,
        message: 'Fair value - close to ADP',
        color: 'text-blue-600',
        bgColor: 'bg-blue-50 border-blue-200',
        icon: '👍'
      };
    }
  };

  const getPositionalADPContext = (player: EnhancedPlayer): string => {
    const positionRank = player.rankings.position_rank;
    
    switch (player.position) {
      case 'QB':
        if (positionRank <= 3) return 'Elite QB tier';
        if (positionRank <= 8) return 'QB1 tier';
        if (positionRank <= 12) return 'Starter tier';
        return 'Backup tier';
      
      case 'RB':
        if (positionRank <= 6) return 'RB1 tier';
        if (positionRank <= 12) return 'RB2 tier';
        if (positionRank <= 24) return 'Flex tier';
        return 'Handcuff tier';
      
      case 'WR':
        if (positionRank <= 6) return 'WR1 tier';
        if (positionRank <= 12) return 'WR2 tier';
        if (positionRank <= 24) return 'WR3/Flex tier';
        return 'Depth tier';
      
      case 'TE':
        if (positionRank <= 3) return 'Elite TE tier';
        if (positionRank <= 8) return 'TE1 tier';
        if (positionRank <= 12) return 'Streaming tier';
        return 'Waiver tier';
      
      default:
        return `${player.position}${positionRank}`;
    }
  };

  const getRoundFromPick = (pick: number): number => {
    return Math.ceil(pick / 12); // Assuming 12-team league
  };

  const analysis = analyzeValue(player.rankings.adp, currentPick);
  const positionContext = getPositionalADPContext(player);
  const currentRound = getRoundFromPick(currentPick);
  const adpRound = getRoundFromPick(player.rankings.adp);

  return (
    <div className={`${className}`}>
      {/* Main Value Indicator */}
      <div className={`border rounded-lg p-3 ${analysis.bgColor}`}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <span className="text-lg">{analysis.icon}</span>
            <span className={`font-semibold ${analysis.color}`}>
              {analysis.type.replace('_', ' ')}
            </span>
          </div>
          <div className="text-right">
            <div className="text-sm font-medium text-gray-700">
              Pick {currentPick} vs ADP {player.rankings.adp.toFixed(1)}
            </div>
            <div className="text-xs text-gray-500">
              Round {currentRound} vs Round {adpRound}
            </div>
          </div>
        </div>
        
        <div className={`text-sm ${analysis.color}`}>
          {analysis.message}
        </div>
      </div>

      {/* Detailed Analysis */}
      {showDetails && (
        <div className="mt-3 space-y-2">
          {/* Position Context */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Position Tier:</span>
            <span className="font-medium">{positionContext}</span>
          </div>

          {/* ADP Trend */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">ADP Trend:</span>
            <span className={`font-medium flex items-center ${
              player.rankings.adp_trend === 'UP' ? 'text-red-600' :
              player.rankings.adp_trend === 'DOWN' ? 'text-green-600' :
              'text-gray-600'
            }`}>
              {player.rankings.adp_trend === 'UP' && '↗️ Rising'}
              {player.rankings.adp_trend === 'DOWN' && '↘️ Falling'}
              {player.rankings.adp_trend === 'STABLE' && '➡️ Stable'}
            </span>
          </div>

          {/* Value Score */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Value Score:</span>
            <span className={`font-medium ${
              analysis.difference <= -12 ? 'text-green-600' :
              analysis.difference >= 12 ? 'text-red-600' :
              'text-blue-600'
            }`}>
              {analysis.difference > 0 ? '+' : ''}{analysis.difference.toFixed(1)}
            </span>
          </div>

          {/* Visual ADP Bar */}
          <div className="mt-3">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Round {Math.max(1, adpRound - 1)}</span>
              <span>Round {adpRound}</span>
              <span>Round {adpRound + 1}</span>
            </div>
            <div className="relative h-2 bg-gray-200 rounded-full">
              {/* ADP Position */}
              <div
                className="absolute top-0 w-1 h-2 bg-blue-500 rounded-full"
                style={{ left: '50%', transform: 'translateX(-50%)' }}
                title={`ADP: ${player.rankings.adp.toFixed(1)}`}
              />
              {/* Current Pick Position */}
              <div
                className={`absolute top-0 w-1 h-2 rounded-full ${
                  analysis.type === 'STEAL' || analysis.type === 'VALUE' ? 'bg-green-500' :
                  analysis.type === 'REACH' || analysis.type === 'MAJOR_REACH' ? 'bg-red-500' :
                  'bg-blue-500'
                }`}
                style={{ 
                  left: `${50 + (analysis.difference / 24) * 40}%`, 
                  transform: 'translateX(-50%)' 
                }}
                title={`Current Pick: ${currentPick}`}
              />
            </div>
            <div className="flex justify-center mt-1">
              <span className="text-xs text-gray-500">
                Blue = ADP | {analysis.type === 'STEAL' || analysis.type === 'VALUE' ? 'Green' : 
                analysis.type === 'REACH' || analysis.type === 'MAJOR_REACH' ? 'Red' : 'Blue'} = Current Pick
              </span>
            </div>
          </div>

          {/* Recommendation */}
          <div className="mt-3 p-2 bg-gray-50 rounded text-sm">
            <div className="font-medium text-gray-700 mb-1">Recommendation:</div>
            <div className="text-gray-600">
              {analysis.type === 'STEAL' && '🎯 Excellent pick! This player is falling significantly.'}
              {analysis.type === 'VALUE' && '👍 Good value pick. Getting this player later than expected.'}
              {analysis.type === 'FAIR' && '✅ Fair pick. Right around where this player typically goes.'}
              {analysis.type === 'REACH' && '⚠️ Slight reach. Consider if there are better values available.'}
              {analysis.type === 'MAJOR_REACH' && '🚨 Major reach! This player typically goes much later.'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
