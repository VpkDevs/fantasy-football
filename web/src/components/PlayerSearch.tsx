'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { EnhancedPlayer, Position, PlayerFilters, PlayerSort } from '@/types/player';
import { playerService } from '@/lib/playerService';
import { Input, Select, Button, LoadingSpinner } from '@/components/ui';
import PlayerCard from './PlayerCard';
import { cn } from '@/lib/utils';

interface PlayerSearchProps {
  onPlayerSelect?: (player: EnhancedPlayer) => void;
  showDraftInfo?: boolean;
  initialFilters?: PlayerFilters;
  className?: string;
}

const PlayerSearch: React.FC<PlayerSearchProps> = ({
  onPlayerSelect,
  showDraftInfo = false,
  initialFilters,
  className
}) => {
  const [players, setPlayers] = useState<EnhancedPlayer[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<PlayerFilters>(initialFilters || {});
  const [sort, setSort] = useState<PlayerSort>({ field: 'overall_rank', direction: 'asc' });
  const [showFilters, setShowFilters] = useState(false);

  const ITEMS_PER_PAGE = 20;

  const fetchPlayers = useCallback(async (resetPage = false) => {
    setLoading(true);
    try {
      const currentPage = resetPage ? 1 : page;
      const offset = (currentPage - 1) * ITEMS_PER_PAGE;

      const result = await playerService.getPlayers(
        filters,
        sort,
        ITEMS_PER_PAGE,
        offset
      );

      if (resetPage) {
        setPlayers(result.players);
        setPage(1);
      } else {
        setPlayers(prev => currentPage === 1 ? result.players : [...prev, ...result.players]);
      }

      setTotal(result.total);
    } catch (error) {
      console.error('Error fetching players:', error);
    } finally {
      setLoading(false);
    }
  }, [filters, sort]);

  useEffect(() => {
    fetchPlayers(true);
  }, [filters, sort]);

  const handleFilterChange = (key: keyof PlayerFilters, value: string | string[] | number | boolean | undefined) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSortChange = (field: PlayerSort['field']) => {
    setSort(prev => ({
      field,
      direction: prev.field === field && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleLoadMore = () => {
    setPage(prev => prev + 1);
    fetchPlayers();
  };

  const clearFilters = () => {
    setFilters({});
  };

  const positions: Position[] = ['QB', 'RB', 'WR', 'TE', 'K', 'DST'];
  const teams = ['BUF', 'MIA', 'NE', 'NYJ', 'BAL', 'CIN', 'CLE', 'PIT', 'HOU', 'IND', 'JAX', 'TEN', 'DEN', 'KC', 'LV', 'LAC', 'DAL', 'NYG', 'PHI', 'WAS', 'CHI', 'DET', 'GB', 'MIN', 'ATL', 'CAR', 'NO', 'TB', 'ARI', 'LAR', 'SF', 'SEA'];

  return (
    <div className={cn('space-y-6', className)}>
      {/* Search and Filter Header */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between mb-4">
          <div className="flex-1 max-w-md">
            <Input
              placeholder="Search players..."
              value={filters.search_query || ''}
              onChange={(e) => handleFilterChange('search_query', e.target.value)}
              className="w-full"
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
            >
              Filters {showFilters ? '▲' : '▼'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={clearFilters}
            >
              Clear
            </Button>
          </div>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="border-t pt-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Position Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Positions
                </label>
                <div className="flex flex-wrap gap-1">
                  {positions.map(pos => (
                    <button
                      key={pos}
                      onClick={() => {
                        const current = filters.positions || [];
                        const updated = current.includes(pos)
                          ? current.filter(p => p !== pos)
                          : [...current, pos];
                        handleFilterChange('positions', updated.length ? updated : undefined);
                      }}
                      className={cn(
                        'px-2 py-1 text-xs rounded border',
                        filters.positions?.includes(pos)
                          ? 'bg-blue-100 text-blue-800 border-blue-300'
                          : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
                      )}
                    >
                      {pos}
                    </button>
                  ))}
                </div>
              </div>

              {/* Team Filter */}
              <div>
                <Select
                  label="Team"
                  value={filters.teams?.[0] || ''}
                  onChange={(e) => handleFilterChange('teams', e.target.value ? [e.target.value] : undefined)}
                >
                  <option value="">All Teams</option>
                  {teams.map(team => (
                    <option key={team} value={team}>{team}</option>
                  ))}
                </Select>
              </div>

              {/* Availability Filter */}
              <div>
                <Select
                  label="Availability"
                  value={filters.availability === undefined ? '' : filters.availability.toString()}
                  onChange={(e) => {
                    const value = e.target.value;
                    handleFilterChange('availability', value === '' ? undefined : value === 'true');
                  }}
                >
                  <option value="">All Players</option>
                  <option value="true">Available Only</option>
                  <option value="false">Taken Only</option>
                </Select>
              </div>

              {/* Projection Filter */}
              <div>
                <Input
                  label="Min Projection"
                  type="number"
                  placeholder="0"
                  value={filters.min_projection || ''}
                  onChange={(e) => handleFilterChange('min_projection', e.target.value ? Number(e.target.value) : undefined)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Sort Options */}
        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t">
          <span className="text-sm text-gray-600 mr-2">Sort by:</span>
          {[
            { field: 'overall_rank' as const, label: 'Overall Rank' },
            { field: 'fantasy_points' as const, label: 'Projections' },
            { field: 'adp' as const, label: 'ADP' },
            { field: 'name' as const, label: 'Name' },
            { field: 'position' as const, label: 'Position' }
          ].map(({ field, label }) => (
            <button
              key={field}
              onClick={() => handleSortChange(field)}
              className={cn(
                'px-3 py-1 text-sm rounded border transition-colors',
                sort.field === field
                  ? 'bg-blue-100 text-blue-800 border-blue-300'
                  : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
              )}
            >
              {label}
              {sort.field === field && (
                <span className="ml-1">
                  {sort.direction === 'asc' ? '↑' : '↓'}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          Showing {players.length} of {total} players
        </p>
        {Object.keys(filters).length > 0 && (
          <p className="text-sm text-blue-600">
            {Object.keys(filters).length} filter{Object.keys(filters).length !== 1 ? 's' : ''} applied
          </p>
        )}
      </div>

      {/* Player Grid */}
      {loading && players.length === 0 ? (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" text="Loading players..." />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {players.map(player => (
            <PlayerCard
              key={player.id}
              player={player}
              onClick={onPlayerSelect}
              showDraftInfo={showDraftInfo}
              showDetails={true}
              size="md"
            />
          ))}
        </div>
      )}

      {/* Load More */}
      {players.length < total && (
        <div className="text-center">
          <Button
            onClick={handleLoadMore}
            loading={loading}
            variant="outline"
          >
            Load More Players
          </Button>
        </div>
      )}

      {/* No Results */}
      {!loading && players.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            No players found
          </h3>
          <p className="text-gray-600 mb-4">
            Try adjusting your search criteria or filters
          </p>
          <Button onClick={clearFilters} variant="outline">
            Clear All Filters
          </Button>
        </div>
      )}
    </div>
  );
};

export default PlayerSearch;