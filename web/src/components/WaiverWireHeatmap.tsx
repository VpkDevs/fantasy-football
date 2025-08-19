'use client';

import React, { useState, useEffect } from 'react';
import { EnhancedPlayer, Position } from '@/types/player';
import { playerService } from '@/lib/playerService';
import PlayerCard from './PlayerCard';
import { Button, LoadingSpinner, Alert } from '@/components/ui';

interface WaiverTarget {
  player: EnhancedPlayer;
  shortTermValue: number;
  longTermValue: number;
  acquisitionPriority: number;
  reasoning: string;
  category: 'MUST_ADD' | 'HIGH_PRIORITY' | 'MONITOR' | 'DEEP_LEAGUE';
}

interface WaiverWireHeatmapProps {
  userRoster?: EnhancedPlayer[];
  className?: string;
}

export default function WaiverWireHeatmap({ 
  userRoster = [], 
  className = '' 
}: WaiverWireHeatmapProps) {
  const [targets, setTargets] = useState<WaiverTarget[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPosition, setSelectedPosition] = useState<Position | 'ALL'>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  useEffect(() => {
    loadWaiverTargets();
  }, []);

  const loadWaiverTargets = async () => {
    try {
      setLoading(true);
      
      // Get low-owned players (simulating waiver wire)
      const { players } = await playerService.getPlayers(
        { 
          availability: true,
          max_ownership: 60 // Players owned in less than 60% of leagues
        },
        { field: 'fantasy_points', direction: 'desc' },
        100
      );

      const waiverTargets = players.map(player => calculateWaiverValue(player, userRoster));
      
      setTargets(waiverTargets.sort((a, b) => b.acquisitionPriority - a.acquisitionPriority));
    } catch (error) {
      console.error('Failed to load waiver targets:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateWaiverValue = (player: EnhancedPlayer, roster: EnhancedPlayer[]): WaiverTarget => {
    // Short-term value (next 4 weeks)
    const shortTermValue = calculateShortTermValue(player);
    
    // Long-term value (rest of season)
    const longTermValue = calculateLongTermValue(player);
    
    // Acquisition priority (0-100)
    const acquisitionPriority = calculateAcquisitionPriority(player, shortTermValue, longTermValue, roster);
    
    // Category classification
    const category = classifyWaiverTarget(acquisitionPriority, player);
    
    // Reasoning
    const reasoning = generateReasoning(player, shortTermValue, longTermValue, category);

    return {
      player,
      shortTermValue,
      longTermValue,
      acquisitionPriority,
      reasoning,
      category
    };
  };

  const calculateShortTermValue = (player: EnhancedPlayer): number => {
    let value = 0;

    // Base projection value
    value += player.projections.fantasy_points * 0.3;

    // Injury replacement value
    if (player.recent_news.some(news => news.headline.toLowerCase().includes('starter'))) {
      value += 20;
    }

    // Matchup boost (simulated)
    const hasGoodMatchup = Math.random() > 0.6;
    if (hasGoodMatchup) {
      value += 15;
    }

    // Trending up
    if (player.last_4_weeks_avg > player.season_avg) {
      value += 10;
    }

    return Math.min(100, Math.max(0, value));
  };

  const calculateLongTermValue = (player: EnhancedPlayer): number => {
    let value = 0;

    // Season projection value
    value += player.projections.fantasy_points * 0.4;

    // Age factor (younger players have more upside)
    if (player.name.includes('rookie') || player.analytics.target_share > 0.15) {
      value += 15;
    }

    // Team situation
    if (player.analytics.snap_percentage > 0.7) {
      value += 10;
    }

    // Consistency
    value += player.analytics.consistency_score * 0.2;

    return Math.min(100, Math.max(0, value));
  };

  const calculateAcquisitionPriority = (
    player: EnhancedPlayer, 
    shortTerm: number, 
    longTerm: number, 
    roster: EnhancedPlayer[]
  ): number => {
    let priority = (shortTerm * 0.4) + (longTerm * 0.6);

    // Position need boost
    const positionNeed = calculatePositionNeed(player.position, roster);
    priority += positionNeed * 10;

    // Ownership penalty (higher owned = lower priority)
    priority -= (player.ownership_percentage * 0.2);

    // Injury status boost
    if (player.injury_status === 'HEALTHY') {
      priority += 5;
    }

    return Math.min(100, Math.max(0, Math.round(priority)));
  };

  const calculatePositionNeed = (position: Position, roster: EnhancedPlayer[]): number => {
    const positionCount = roster.filter(p => p.position === position).length;
    
    const idealCounts: Record<Position, number> = {
      QB: 2, RB: 4, WR: 5, TE: 2, K: 1, DST: 1
    };

    const ideal = idealCounts[position] || 2;
    return Math.max(0, ideal - positionCount) / ideal;
  };

  const classifyWaiverTarget = (priority: number, player: EnhancedPlayer): WaiverTarget['category'] => {
    if (priority >= 80) return 'MUST_ADD';
    if (priority >= 60) return 'HIGH_PRIORITY';
    if (priority >= 40) return 'MONITOR';
    return 'DEEP_LEAGUE';
  };

  const generateReasoning = (
    player: EnhancedPlayer, 
    shortTerm: number, 
    longTerm: number, 
    category: WaiverTarget['category']
  ): string => {
    const reasons = [];

    if (shortTerm > 70) reasons.push('Strong short-term upside');
    if (longTerm > 70) reasons.push('Excellent season-long value');
    if (player.ownership_percentage < 20) reasons.push('Low ownership');
    if (player.last_4_weeks_avg > player.season_avg) reasons.push('Trending up');
    if (player.analytics.consistency_score > 80) reasons.push('Consistent performer');
    if (player.injury_status === 'HEALTHY') reasons.push('Healthy');

    return reasons.join(', ') || 'Solid waiver option';
  };

  const filteredTargets = targets.filter(target => {
    const positionMatch = selectedPosition === 'ALL' || target.player.position === selectedPosition;
    const categoryMatch = selectedCategory === 'ALL' || target.category === selectedCategory;
    return positionMatch && categoryMatch;
  });

  const CATEGORY_COLORS = {
    MUST_ADD: 'bg-red-100 text-red-800 border-red-200',
    HIGH_PRIORITY: 'bg-orange-100 text-orange-800 border-orange-200',
    MONITOR: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    DEEP_LEAGUE: 'bg-blue-100 text-blue-800 border-blue-200'
  };

  const CATEGORY_LABELS = {
    MUST_ADD: 'Must Add',
    HIGH_PRIORITY: 'High Priority',
    MONITOR: 'Monitor',
    DEEP_LEAGUE: 'Deep League'
  };

  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
        <div className="flex items-center justify-center py-8">
          <LoadingSpinner size="lg" />
          <span className="ml-3 text-gray-600">Loading waiver wire targets...</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          🔥 Waiver Wire Heatmap
        </h3>
        <Button
          onClick={loadWaiverTargets}
          variant="outline"
          size="sm"
        >
          Refresh
        </Button>
      </div>

      <Alert variant="info" className="mb-6">
        <strong>Waiver Wire Strategy:</strong> Prioritized list of available players based on 
        short-term upside, long-term value, and your roster needs.
      </Alert>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-6">
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">Position</label>
          <select
            value={selectedPosition}
            onChange={(e) => setSelectedPosition(e.target.value as Position | 'ALL')}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm"
          >
            <option value="ALL">All Positions</option>
            <option value="QB">QB</option>
            <option value="RB">RB</option>
            <option value="WR">WR</option>
            <option value="TE">TE</option>
          </select>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">Priority</label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm"
          >
            <option value="ALL">All Priorities</option>
            <option value="MUST_ADD">Must Add</option>
            <option value="HIGH_PRIORITY">High Priority</option>
            <option value="MONITOR">Monitor</option>
            <option value="DEEP_LEAGUE">Deep League</option>
          </select>
        </div>
      </div>

      {/* Targets List */}
      <div className="space-y-4">
        {filteredTargets.slice(0, 20).map((target, index) => (
          <div
            key={target.player.id}
            className={`border rounded-lg p-4 ${CATEGORY_COLORS[target.category]}`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className="text-lg font-bold text-gray-600">
                  #{index + 1}
                </div>
                <div>
                  <div className="font-semibold">
                    {target.player.name} ({target.player.team})
                  </div>
                  <div className="text-sm opacity-75">
                    {target.player.position} • {target.player.ownership_percentage.toFixed(1)}% owned
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${CATEGORY_COLORS[target.category]}`}>
                  {CATEGORY_LABELS[target.category]}
                </div>
                <div className="text-sm font-medium mt-1">
                  Priority: {target.acquisitionPriority}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-3">
              <div className="text-center">
                <div className="text-lg font-semibold text-blue-600">
                  {target.shortTermValue}
                </div>
                <div className="text-xs text-gray-600">Short-term</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-green-600">
                  {target.longTermValue}
                </div>
                <div className="text-xs text-gray-600">Long-term</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-purple-600">
                  {target.player.projections.fantasy_points.toFixed(1)}
                </div>
                <div className="text-xs text-gray-600">Proj Points</div>
              </div>
            </div>

            <div className="text-sm">
              <strong>Why:</strong> {target.reasoning}
            </div>
          </div>
        ))}
      </div>

      {filteredTargets.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-2">🔍</div>
          <p>No waiver targets found with current filters.</p>
          <p className="text-sm mt-1">Try adjusting your position or priority filters.</p>
        </div>
      )}
    </div>
  );
}
