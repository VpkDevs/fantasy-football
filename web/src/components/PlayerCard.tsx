'use client';

import React from 'react';
import { EnhancedPlayer, Position } from '@/types/player';
import { cn } from '@/lib/utils';

interface PlayerCardProps {
  player: EnhancedPlayer;
  onClick?: (player: EnhancedPlayer) => void;
  showDetails?: boolean;
  showDraftInfo?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const PlayerCard: React.FC<PlayerCardProps> = ({
  player,
  onClick,
  showDetails = false,
  showDraftInfo = false,
  className,
  size = 'md'
}) => {
  const getPositionColor = (position: Position) => {
    const colors = {
      QB: 'bg-red-100 text-red-800 border-red-200',
      RB: 'bg-green-100 text-green-800 border-green-200',
      WR: 'bg-blue-100 text-blue-800 border-blue-200',
      TE: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      K: 'bg-purple-100 text-purple-800 border-purple-200',
      DST: 'bg-gray-100 text-gray-800 border-gray-200'
    };
    return colors[position] || colors.QB;
  };

  const getInjuryStatusColor = (status: string) => {
    const colors = {
      HEALTHY: 'text-green-600',
      QUESTIONABLE: 'text-yellow-600',
      DOUBTFUL: 'text-orange-600',
      OUT: 'text-red-600',
      IR: 'text-red-800',
      PUP: 'text-red-800'
    };
    return colors[status as keyof typeof colors] || colors.HEALTHY;
  };

  const getTierColor = (tier: string) => {
    const colors = {
      ELITE: 'text-purple-600 bg-purple-50',
      GREAT: 'text-blue-600 bg-blue-50',
      GOOD: 'text-green-600 bg-green-50',
      AVERAGE: 'text-yellow-600 bg-yellow-50',
      BELOW_AVERAGE: 'text-orange-600 bg-orange-50',
      WAIVER: 'text-gray-600 bg-gray-50'
    };
    return colors[tier as keyof typeof colors] || colors.AVERAGE;
  };

  const getDraftRecommendationColor = (rec: string) => {
    const colors = {
      TARGET: 'text-green-600 bg-green-100',
      VALUE: 'text-blue-600 bg-blue-100',
      REACH: 'text-orange-600 bg-orange-100',
      AVOID: 'text-red-600 bg-red-100'
    };
    return colors[rec as keyof typeof colors] || colors.VALUE;
  };

  const getADPTrendIcon = (trend: string) => {
    const icons = {
      UP: '↗️',
      DOWN: '↘️',
      STABLE: '➡️'
    };
    return icons[trend as keyof typeof icons] || icons.STABLE;
  };

  const sizeClasses = {
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6'
  };

  return (
    <div
      className={cn(
        'bg-white rounded-lg shadow-md border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer',
        sizeClasses[size],
        className
      )}
      onClick={() => onClick?.(player)}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <h3 className="font-semibold text-gray-900 text-sm md:text-base">
              {player.name}
            </h3>
            {player.jersey_number && (
              <span className="text-xs text-gray-500">#{player.jersey_number}</span>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <span className={cn(
              'px-2 py-1 rounded-full text-xs font-medium border',
              getPositionColor(player.position)
            )}>
              {player.position}
            </span>
            <span className="text-sm font-medium text-gray-700">{player.team}</span>
            {player.injury_status !== 'HEALTHY' && (
              <span className={cn('text-xs font-medium', getInjuryStatusColor(player.injury_status))}>
                {player.injury_status}
              </span>
            )}
          </div>
        </div>

        <div className="text-right">
          <div className="text-lg font-bold text-gray-900">
            {player.projections.fantasy_points.toFixed(1)}
          </div>
          <div className="text-xs text-gray-500">Proj Pts</div>
        </div>
      </div>

      {/* Rankings */}
      <div className="grid grid-cols-3 gap-2 mb-3 text-center">
        <div>
          <div className="text-sm font-semibold text-gray-900">#{player.rankings.overall_rank}</div>
          <div className="text-xs text-gray-500">Overall</div>
        </div>
        <div>
          <div className="text-sm font-semibold text-gray-900">#{player.rankings.position_rank}</div>
          <div className="text-xs text-gray-500">{player.position}</div>
        </div>
        <div>
          <div className="flex items-center justify-center space-x-1">
            <span className="text-sm font-semibold text-gray-900">{player.rankings.adp}</span>
            <span className="text-xs">{getADPTrendIcon(player.rankings.adp_trend)}</span>
          </div>
          <div className="text-xs text-gray-500">ADP</div>
        </div>
      </div>

      {/* Tier */}
      <div className="flex items-center justify-center mb-3">
        <span className={cn(
          'px-2 py-1 rounded-full text-xs font-medium',
          getTierColor(player.rankings.tier)
        )}>
          {player.rankings.tier}
        </span>
      </div>

      {/* Draft Info */}
      {showDraftInfo && (
        <div className="border-t pt-3 mb-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-600">Draft Rec:</span>
            <span className={cn(
              'px-2 py-1 rounded text-xs font-medium',
              getDraftRecommendationColor(player.draft_recommendation)
            )}>
              {player.draft_recommendation}
            </span>
          </div>
          {player.draft_notes && (
            <p className="text-xs text-gray-600 italic">{player.draft_notes}</p>
          )}
        </div>
      )}

      {/* Detailed Stats */}
      {showDetails && (
        <div className="border-t pt-3 space-y-2">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-gray-600">Last 4 Avg:</span>
              <span className="font-medium ml-1">{player.last_4_weeks_avg.toFixed(1)}</span>
            </div>
            <div>
              <span className="text-gray-600">Season Avg:</span>
              <span className="font-medium ml-1">{player.season_avg.toFixed(1)}</span>
            </div>
            <div>
              <span className="text-gray-600">Owned:</span>
              <span className="font-medium ml-1">{player.ownership_percentage.toFixed(1)}%</span>
            </div>
            <div>
              <span className="text-gray-600">Consistency:</span>
              <span className="font-medium ml-1">{player.analytics.consistency_score}</span>
            </div>
          </div>

          {/* Analytics */}
          <div className="bg-gray-50 rounded p-2">
            <div className="text-xs text-gray-600 mb-1">Analytics</div>
            <div className="grid grid-cols-3 gap-1 text-xs">
              <div>
                <span className="text-gray-500">Floor:</span>
                <span className="font-medium ml-1">{player.analytics.floor_score}</span>
              </div>
              <div>
                <span className="text-gray-500">Ceiling:</span>
                <span className="font-medium ml-1">{player.analytics.ceiling_score}</span>
              </div>
              <div>
                <span className="text-gray-500">SOS:</span>
                <span className="font-medium ml-1">{player.analytics.strength_of_schedule}/10</span>
              </div>
            </div>
          </div>

          {/* Recent News */}
          {player.recent_news.length > 0 && (
            <div className="bg-blue-50 rounded p-2">
              <div className="text-xs text-blue-800 font-medium mb-1">Latest News</div>
              <p className="text-xs text-blue-700">{player.recent_news[0].headline}</p>
            </div>
          )}
        </div>
      )}

      {/* Availability Status */}
      <div className="flex items-center justify-between mt-3 pt-2 border-t">
        <div className="flex items-center space-x-2">
          <div className={cn(
            'w-2 h-2 rounded-full',
            player.is_available ? 'bg-green-500' : 'bg-red-500'
          )} />
          <span className="text-xs text-gray-600">
            {player.is_available ? 'Available' : 'Taken'}
          </span>
        </div>
        
        <div className="text-xs text-gray-500">
          Updated {new Date(player.last_updated).toLocaleDateString()}
        </div>
      </div>
    </div>
  );
};

export default PlayerCard;
