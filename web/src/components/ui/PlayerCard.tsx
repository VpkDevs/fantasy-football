import React from 'react';
import { cn } from '@/lib/utils';

interface Player {
  id: number;
  name: string;
  team: string;
  position: string;
  bye_week?: number;
  adp?: number;
  season_projection?: number;
  ownership_percentage?: number;
  is_available: boolean;
  injury_status?: string;
}

interface PlayerCardProps {
  player: Player;
  onClick?: (player: Player) => void;
  className?: string;
  showActions?: boolean;
  actions?: React.ReactNode;
}

const PlayerCard: React.FC<PlayerCardProps> = ({ 
  player, 
  onClick, 
  className,
  showActions = false,
  actions
}) => {
  const getPositionColor = (position: string) => {
    const colors = {
      QB: 'bg-red-100 text-red-800',
      RB: 'bg-green-100 text-green-800',
      WR: 'bg-blue-100 text-blue-800',
      TE: 'bg-yellow-100 text-yellow-800',
      K: 'bg-purple-100 text-purple-800',
      DST: 'bg-gray-100 text-gray-800',
    };
    return colors[position as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getInjuryStatusColor = (status?: string) => {
    if (!status || status === 'healthy') return '';
    const colors = {
      questionable: 'text-yellow-600',
      doubtful: 'text-orange-600',
      out: 'text-red-600',
      ir: 'text-red-800',
    };
    return colors[status as keyof typeof colors] || 'text-gray-600';
  };

  return (
    <div
      className={cn(
        'bg-white rounded-lg border border-gray-200 p-4 transition-all duration-200',
        onClick && 'cursor-pointer hover:shadow-md hover:border-blue-300',
        !player.is_available && 'opacity-60',
        className
      )}
      onClick={() => onClick?.(player)}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-lg font-semibold text-gray-900 truncate">
              {player.name}
            </h3>
            {player.injury_status && player.injury_status !== 'healthy' && (
              <span className={cn('text-xs font-medium', getInjuryStatusColor(player.injury_status))}>
                {player.injury_status.toUpperCase()}
              </span>
            )}
          </div>
          
          <div className="flex items-center gap-3 mb-3">
            <span className={cn(
              'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
              getPositionColor(player.position)
            )}>
              {player.position}
            </span>
            <span className="text-sm text-gray-600">{player.team}</span>
            {player.bye_week && (
              <span className="text-xs text-gray-500">Bye: {player.bye_week}</span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            {player.season_projection && (
              <div>
                <span className="text-gray-500">Projection:</span>
                <span className="ml-1 font-medium">{player.season_projection.toFixed(1)}</span>
              </div>
            )}
            {player.adp && (
              <div>
                <span className="text-gray-500">ADP:</span>
                <span className="ml-1 font-medium">{player.adp.toFixed(1)}</span>
              </div>
            )}
            {player.ownership_percentage !== undefined && (
              <div>
                <span className="text-gray-500">Owned:</span>
                <span className="ml-1 font-medium">{player.ownership_percentage.toFixed(1)}%</span>
              </div>
            )}
            <div>
              <span className="text-gray-500">Status:</span>
              <span className={cn(
                'ml-1 font-medium',
                player.is_available ? 'text-green-600' : 'text-red-600'
              )}>
                {player.is_available ? 'Available' : 'Taken'}
              </span>
            </div>
          </div>
        </div>

        {showActions && actions && (
          <div className="ml-4 flex-shrink-0">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
};

export default PlayerCard;
