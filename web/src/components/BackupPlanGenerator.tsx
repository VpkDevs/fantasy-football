'use client';

import React, { useState, useEffect } from 'react';
import { EnhancedPlayer, Position } from '@/types/player';
import PlayerCard from './PlayerCard';
import { Button } from '@/components/ui';

interface BackupPlan {
  primaryTarget: EnhancedPlayer;
  backupOptions: EnhancedPlayer[];
  reasoning: string;
  strategy: 'SAME_POSITION' | 'PIVOT_POSITION' | 'BEST_VALUE' | 'NEED_BASED';
}

interface BackupPlanGeneratorProps {
  availablePlayers: EnhancedPlayer[];
  userRoster: EnhancedPlayer[];
  currentPick: number;
  targetPlayers?: EnhancedPlayer[];
  className?: string;
}

export default function BackupPlanGenerator({ 
  availablePlayers, 
  userRoster, 
  currentPick,
  targetPlayers = [],
  className = '' 
}: BackupPlanGeneratorProps) {
  const [backupPlans, setBackupPlans] = useState<BackupPlan[]>([]);
  const [selectedTarget, setSelectedTarget] = useState<EnhancedPlayer | null>(null);

  useEffect(() => {
    generateBackupPlans();
  }, [availablePlayers, userRoster, currentPick, targetPlayers]);

  const generateBackupPlans = () => {
    const plans: BackupPlan[] = [];
    
    // If user has specific targets, create plans for those
    if (targetPlayers.length > 0) {
      targetPlayers.forEach(target => {
        const plan = createBackupPlan(target);
        if (plan) plans.push(plan);
      });
    } else {
      // Generate plans for top available players
      const topPlayers = availablePlayers.slice(0, 6);
      topPlayers.forEach(target => {
        const plan = createBackupPlan(target);
        if (plan) plans.push(plan);
      });
    }

    setBackupPlans(plans);
  };

  const createBackupPlan = (primaryTarget: EnhancedPlayer): BackupPlan | null => {
    const backupOptions: EnhancedPlayer[] = [];
    let strategy: BackupPlan['strategy'] = 'SAME_POSITION';
    let reasoning = '';

    // Strategy 1: Same Position Alternatives
    const samePositionPlayers = availablePlayers
      .filter(p => p.position === primaryTarget.position && p.id !== primaryTarget.id)
      .slice(0, 3);
    
    if (samePositionPlayers.length > 0) {
      backupOptions.push(...samePositionPlayers);
      strategy = 'SAME_POSITION';
      reasoning = `Similar ${primaryTarget.position} options if ${primaryTarget.name} gets taken`;
    }

    // Strategy 2: Position Pivot (if roster needs allow)
    const rosterNeeds = getRosterNeeds();
    if (rosterNeeds.length > 1) {
      const pivotPosition = rosterNeeds.find(pos => pos !== primaryTarget.position);
      if (pivotPosition) {
        const pivotPlayers = availablePlayers
          .filter(p => p.position === pivotPosition)
          .slice(0, 2);
        
        if (pivotPlayers.length > 0) {
          backupOptions.push(...pivotPlayers);
          if (strategy === 'SAME_POSITION') strategy = 'PIVOT_POSITION';
          reasoning += ` or pivot to ${pivotPosition} to address roster needs`;
        }
      }
    }

    // Strategy 3: Best Value Available
    const valuePicksNearADP = availablePlayers
      .filter(p => {
        const adpDiff = currentPick - p.rankings.adp;
        return adpDiff >= -6 && adpDiff <= 12 && p.id !== primaryTarget.id; // Good value range
      })
      .slice(0, 2);

    if (valuePicksNearADP.length > 0) {
      backupOptions.push(...valuePicksNearADP);
      if (strategy === 'SAME_POSITION') strategy = 'BEST_VALUE';
      reasoning += ` or take best value available`;
    }

    // Remove duplicates and limit to top 5 options
    const uniqueBackups = Array.from(new Set(backupOptions.map(p => p.id)))
      .map(id => backupOptions.find(p => p.id === id)!)
      .slice(0, 5);

    if (uniqueBackups.length === 0) return null;

    return {
      primaryTarget,
      backupOptions: uniqueBackups,
      reasoning,
      strategy
    };
  };

  const getRosterNeeds = (): Position[] => {
    const rosterCounts = {
      QB: userRoster.filter(p => p.position === 'QB').length,
      RB: userRoster.filter(p => p.position === 'RB').length,
      WR: userRoster.filter(p => p.position === 'WR').length,
      TE: userRoster.filter(p => p.position === 'TE').length,
      K: userRoster.filter(p => p.position === 'K').length,
      DST: userRoster.filter(p => p.position === 'DST').length
    };

    const needs: Position[] = [];
    const currentRound = Math.ceil(currentPick / 12);

    // Early round needs
    if (currentRound <= 6) {
      if (rosterCounts.QB === 0 && currentRound >= 4) needs.push('QB');
      if (rosterCounts.RB < 2) needs.push('RB');
      if (rosterCounts.WR < 2) needs.push('WR');
      if (rosterCounts.TE === 0 && currentRound >= 3) needs.push('TE');
    }
    
    // Late round needs
    if (currentRound >= 13) {
      if (rosterCounts.DST === 0) needs.push('DST');
    }
    if (currentRound >= 15) {
      if (rosterCounts.K === 0) needs.push('K');
    }

    return needs;
  };

  const getStrategyColor = (strategy: BackupPlan['strategy']): string => {
    switch (strategy) {
      case 'SAME_POSITION': return 'bg-blue-100 text-blue-800';
      case 'PIVOT_POSITION': return 'bg-green-100 text-green-800';
      case 'BEST_VALUE': return 'bg-purple-100 text-purple-800';
      case 'NEED_BASED': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStrategyIcon = (strategy: BackupPlan['strategy']): string => {
    switch (strategy) {
      case 'SAME_POSITION': return '🎯';
      case 'PIVOT_POSITION': return '🔄';
      case 'BEST_VALUE': return '💎';
      case 'NEED_BASED': return '📋';
      default: return '🤔';
    }
  };

  if (backupPlans.length === 0) {
    return (
      <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          🔄 Backup Plan Generator
        </h3>
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-2">📋</div>
          <p>No backup plans needed right now.</p>
          <p className="text-sm mt-1">Plans will appear when you have target players.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          🔄 Backup Plan Generator
        </h3>
        <div className="text-sm text-gray-600">
          Pick {currentPick} • {backupPlans.length} plans ready
        </div>
      </div>

      {/* Plan Selector */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2">
          {backupPlans.map((plan, index) => (
            <button
              key={plan.primaryTarget.id}
              onClick={() => setSelectedTarget(plan.primaryTarget)}
              className={`px-3 py-2 text-sm rounded-lg border transition-colors ${
                selectedTarget?.id === plan.primaryTarget.id
                  ? 'bg-blue-100 text-blue-800 border-blue-300'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {plan.primaryTarget.name}
            </button>
          ))}
        </div>
      </div>

      {/* Selected Plan Details */}
      {selectedTarget && (
        <div className="space-y-6">
          {backupPlans
            .filter(plan => plan.primaryTarget.id === selectedTarget.id)
            .map(plan => (
              <div key={plan.primaryTarget.id}>
                {/* Primary Target */}
                <div className="mb-6">
                  <h4 className="font-medium text-gray-800 mb-3">🎯 Primary Target</h4>
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className="font-semibold text-lg">{plan.primaryTarget.name}</div>
                        <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                          plan.primaryTarget.position === 'QB' ? 'bg-red-100 text-red-800' :
                          plan.primaryTarget.position === 'RB' ? 'bg-green-100 text-green-800' :
                          plan.primaryTarget.position === 'WR' ? 'bg-blue-100 text-blue-800' :
                          plan.primaryTarget.position === 'TE' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {plan.primaryTarget.position}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium">
                          #{plan.primaryTarget.rankings.overall_rank} overall
                        </div>
                        <div className="text-xs text-gray-600">
                          ADP: {plan.primaryTarget.rankings.adp.toFixed(1)}
                        </div>
                      </div>
                    </div>
                    <div className="text-sm text-blue-700">
                      {plan.primaryTarget.projections.fantasy_points.toFixed(1)} projected points
                    </div>
                  </div>
                </div>

                {/* Strategy */}
                <div className="mb-6">
                  <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStrategyColor(plan.strategy)}`}>
                    <span className="mr-2">{getStrategyIcon(plan.strategy)}</span>
                    {plan.strategy.replace('_', ' ')} Strategy
                  </div>
                  <div className="text-sm text-gray-600 mt-2">
                    {plan.reasoning}
                  </div>
                </div>

                {/* Backup Options */}
                <div>
                  <h4 className="font-medium text-gray-800 mb-3">
                    🔄 Backup Options ({plan.backupOptions.length})
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {plan.backupOptions.map((backup, index) => (
                      <div key={backup.id} className="relative">
                        <div className="absolute top-2 left-2 bg-orange-600 text-white text-xs px-2 py-1 rounded-full z-10">
                          Plan {String.fromCharCode(65 + index)}
                        </div>
                        <PlayerCard
                          player={backup}
                          size="sm"
                          showDetails={false}
                          className="h-full"
                        />
                        <div className="mt-2 p-2 bg-gray-50 rounded text-xs">
                          <div className="flex justify-between">
                            <span>ADP: {backup.rankings.adp.toFixed(1)}</span>
                            <span className={
                              currentPick - backup.rankings.adp > 6 ? 'text-red-600' :
                              currentPick - backup.rankings.adp < -6 ? 'text-green-600' :
                              'text-blue-600'
                            }>
                              {currentPick - backup.rankings.adp > 0 ? 'REACH' : 
                               currentPick - backup.rankings.adp < -6 ? 'VALUE' : 'FAIR'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* Auto-select first plan if none selected */}
      {!selectedTarget && backupPlans.length > 0 && (
        <div className="text-center py-4">
          <Button
            onClick={() => setSelectedTarget(backupPlans[0].primaryTarget)}
            variant="primary"
          >
            View Backup Plan for {backupPlans[0].primaryTarget.name}
          </Button>
        </div>
      )}

      {/* Quick Tips */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h5 className="text-sm font-medium text-gray-900 mb-2">💡 Backup Plan Tips</h5>
        <div className="text-sm text-gray-700 space-y-1">
          <div>• <strong>Have 3-4 backup options</strong> ready before your pick</div>
          <div>• <strong>Same position:</strong> Safest backup strategy</div>
          <div>• <strong>Position pivot:</strong> Address different roster need</div>
          <div>• <strong>Value picks:</strong> Take best player available</div>
          <div>• <strong>Stay flexible:</strong> Adapt based on what others do</div>
        </div>
      </div>
    </div>
  );
}
