'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { EnhancedPlayer, Position } from '@/types/player';
import { playerService } from '@/lib/playerService';
import PlayerCard from './PlayerCard';
import { LoadingSpinner } from '@/components/ui';

interface QuickPlayerLookupProps {
  onPlayerSelect?: (player: EnhancedPlayer) => void;
  availablePlayers?: EnhancedPlayer[];
  className?: string;
}

export default function QuickPlayerLookup({ 
  onPlayerSelect, 
  availablePlayers = [],
  className = '' 
}: QuickPlayerLookupProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<EnhancedPlayer[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [quickFilters, setQuickFilters] = useState<{
    position: Position | 'ALL';
    tier: string;
  }>({
    position: 'ALL',
    tier: 'ALL'
  });

  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Global keyboard shortcut to focus search
  useEffect(() => {
    const handleGlobalKeydown = (e: KeyboardEvent) => {
      // Ctrl+F or Cmd+F to focus search
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
      
      // Escape to close
      if (e.key === 'Escape') {
        setIsOpen(false);
        setQuery('');
        inputRef.current?.blur();
      }
    };

    document.addEventListener('keydown', handleGlobalKeydown);
    return () => document.removeEventListener('keydown', handleGlobalKeydown);
  }, []);

  // Search functionality
  const performSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      let searchResults: EnhancedPlayer[];
      
      if (availablePlayers.length > 0) {
        // Search within available players
        searchResults = availablePlayers.filter(player =>
          player.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          player.team.toLowerCase().includes(searchQuery.toLowerCase()) ||
          player.position.toLowerCase().includes(searchQuery.toLowerCase())
        );
      } else {
        // Search all players
        searchResults = await playerService.searchPlayers(searchQuery, 20);
      }

      // Apply quick filters
      if (quickFilters.position !== 'ALL') {
        searchResults = searchResults.filter(p => p.position === quickFilters.position);
      }
      
      if (quickFilters.tier !== 'ALL') {
        searchResults = searchResults.filter(p => p.rankings.tier === quickFilters.tier);
      }

      // Sort by relevance (exact name matches first, then by overall rank)
      searchResults.sort((a, b) => {
        const aExact = a.name.toLowerCase().startsWith(searchQuery.toLowerCase()) ? 1 : 0;
        const bExact = b.name.toLowerCase().startsWith(searchQuery.toLowerCase()) ? 1 : 0;
        
        if (aExact !== bExact) return bExact - aExact;
        return a.rankings.overall_rank - b.rankings.overall_rank;
      });

      setResults(searchResults.slice(0, 10));
      setSelectedIndex(0);
    } catch (error) {
      console.error('Search failed:', error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [availablePlayers, quickFilters]);

  // Debounced search
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (query) {
        performSearch(query);
        setIsOpen(true);
      } else {
        setResults([]);
        setIsOpen(false);
      }
    }, 200);

    return () => clearTimeout(timeoutId);
  }, [query, performSearch]);

  // Keyboard navigation
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || results.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, results.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (results[selectedIndex]) {
          handlePlayerSelect(results[selectedIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setQuery('');
        break;
    }
  };

  const handlePlayerSelect = (player: EnhancedPlayer) => {
    onPlayerSelect?.(player);
    setQuery('');
    setIsOpen(false);
    inputRef.current?.blur();
  };

  const handleQuickFilter = (type: 'position' | 'tier', value: string) => {
    setQuickFilters(prev => ({ ...prev, [type]: value }));
    if (query) {
      performSearch(query);
    }
  };

  return (
    <div className={`relative ${className}`}>
      {/* Search Input */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => query && setIsOpen(true)}
          placeholder="Quick player search... (Ctrl+F)"
          className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-lg"
        />
        {loading && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
            <LoadingSpinner size="sm" />
          </div>
        )}
      </div>

      {/* Quick Filters */}
      <div className="flex space-x-2 mt-2">
        <select
          value={quickFilters.position}
          onChange={(e) => handleQuickFilter('position', e.target.value)}
          className="text-sm border border-gray-300 rounded px-2 py-1"
        >
          <option value="ALL">All Positions</option>
          <option value="QB">QB</option>
          <option value="RB">RB</option>
          <option value="WR">WR</option>
          <option value="TE">TE</option>
          <option value="K">K</option>
          <option value="DST">DST</option>
        </select>

        <select
          value={quickFilters.tier}
          onChange={(e) => handleQuickFilter('tier', e.target.value)}
          className="text-sm border border-gray-300 rounded px-2 py-1"
        >
          <option value="ALL">All Tiers</option>
          <option value="ELITE">Elite</option>
          <option value="GREAT">Great</option>
          <option value="GOOD">Good</option>
          <option value="AVERAGE">Average</option>
        </select>

        <div className="text-xs text-gray-500 flex items-center ml-2">
          Use ↑↓ to navigate, Enter to select
        </div>
      </div>

      {/* Search Results Dropdown */}
      {isOpen && (
        <div 
          ref={resultsRef}
          className="absolute z-50 mt-1 w-full bg-white shadow-lg max-h-96 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none"
        >
          {loading && (
            <div className="px-4 py-3 text-center">
              <LoadingSpinner size="sm" />
              <span className="ml-2 text-gray-600">Searching...</span>
            </div>
          )}

          {!loading && results.length === 0 && query && (
            <div className="px-4 py-3 text-center text-gray-500">
              No players found for "{query}"
            </div>
          )}

          {!loading && results.map((player, index) => (
            <div
              key={player.id}
              onClick={() => handlePlayerSelect(player)}
              className={`cursor-pointer px-4 py-3 hover:bg-gray-100 ${
                index === selectedIndex ? 'bg-blue-50 border-l-4 border-blue-500' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                    player.position === 'QB' ? 'bg-red-100 text-red-800' :
                    player.position === 'RB' ? 'bg-green-100 text-green-800' :
                    player.position === 'WR' ? 'bg-blue-100 text-blue-800' :
                    player.position === 'TE' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {player.position}
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">
                      {player.name}
                    </div>
                    <div className="text-sm text-gray-500">
                      {player.team} • #{player.rankings.overall_rank} overall
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900">
                    {player.projections.fantasy_points.toFixed(1)} pts
                  </div>
                  <div className="text-xs text-gray-500">
                    ADP: {player.rankings.adp.toFixed(1)}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Keyboard shortcuts help */}
          {results.length > 0 && (
            <div className="border-t border-gray-200 px-4 py-2 bg-gray-50">
              <div className="text-xs text-gray-500">
                <span className="font-medium">Shortcuts:</span> ↑↓ navigate • Enter select • Esc close • Ctrl+F focus
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
