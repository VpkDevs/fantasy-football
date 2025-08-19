'use client';

import React, { useState, useEffect } from 'react';
import { EnhancedPlayer } from '@/types/player';

interface StackingOpportunity {
  team: string;
  stackType: 'QB_WR' | 'QB_TE' | 'QB_WR_WR' | 'RB_DST' | 'WR_WR';
  players: EnhancedPlayer[];
  synergy: number;
  reasoning: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  upside: string;
  recommendation: string;
}

interface TeamStackingAnalyzerProps {
  availablePlayers: EnhancedPlayer[];
  userRoster: EnhancedPlayer[];
  className?: string;
}

export default function TeamStackingAnalyzer({ 
  availablePlayers, 
  userRoster, 
  className = '' 
}: TeamStackingAnalyzerProps) {
  const [stackingOpportunities, setStackingOpportunities] = useState<StackingOpportunity[]>([]);
  const [selectedStack, setSelectedStack] = useState<StackingOpportunity | null>(null);

  useEffect(() => {
    analyzeStackingOpportunities();
  }, [availablePlayers, userRoster]);

  const analyzeStackingOpportunities = () => {
    const opportunities: StackingOpportunity[] = [];
    const teams = getTopOffenses();

    teams.forEach(team => {
      const teamPlayers = availablePlayers.filter(p => p.team === team);
      const userTeamPlayers = userRoster.filter(p => p.team === team);
      
      // QB + WR Stacks
      const qbs = teamPlayers.filter(p => p.position === 'QB');
      const wrs = teamPlayers.filter(p => p.position === 'WR');
      
      qbs.forEach(qb => {
        wrs.forEach(wr => {
          const stack = createQBWRStack(qb, wr, userTeamPlayers);
          if (stack) opportunities.push(stack);
        });
      });

      // QB + TE Stacks
      const tes = teamPlayers.filter(p => p.position === 'TE');
      qbs.forEach(qb => {
        tes.forEach(te => {
          const stack = createQBTEStack(qb, te, userTeamPlayers);
          if (stack) opportunities.push(stack);
        });
      });

      // WR + WR Stacks (same team)
      if (wrs.length >= 2) {
        for (let i = 0; i < wrs.length - 1; i++) {
          for (let j = i + 1; j < wrs.length; j++) {
            const stack = createWRWRStack(wrs[i], wrs[j], userTeamPlayers);
            if (stack) opportunities.push(stack);
          }
        }
      }

      // RB + DST Stacks (game script correlation)
      const rbs = teamPlayers.filter(p => p.position === 'RB');
      const dsts = teamPlayers.filter(p => p.position === 'DST');
      
      rbs.forEach(rb => {
        dsts.forEach(dst => {
          const stack = createRBDSTStack(rb, dst, userTeamPlayers);
          if (stack) opportunities.push(stack);
        });
      });
    });

    // Sort by synergy score
    opportunities.sort((a, b) => b.synergy - a.synergy);
    setStackingOpportunities(opportunities.slice(0, 15)); // Top 15 opportunities
  };

  const getTopOffenses = (): string[] => {
    // 2024 top offensive teams for stacking
    return ['KC', 'BUF', 'MIA', 'CIN', 'DAL', 'SF', 'PHI', 'LAC', 'MIN', 'DET', 'SEA', 'ATL'];
  };

  const createQBWRStack = (qb: EnhancedPlayer, wr: EnhancedPlayer, userTeamPlayers: EnhancedPlayer[]): StackingOpportunity | null => {
    let synergy = 50; // Base synergy

    // Boost for elite QB
    if (qb.rankings.position_rank <= 5) synergy += 20;
    
    // Boost for WR1 on team
    if (wr.rankings.position_rank <= 12) synergy += 15;
    
    // Boost for high-volume passing offense
    if (['KC', 'BUF', 'MIA', 'CIN'].includes(qb.team)) synergy += 10;
    
    // Penalty if already have team players
    if (userTeamPlayers.length > 0) synergy -= 10;

    // Must meet minimum synergy threshold
    if (synergy < 60) return null;

    return {
      team: qb.team,
      stackType: 'QB_WR',
      players: [qb, wr],
      synergy,
      reasoning: `${qb.name} + ${wr.name} correlation - when QB throws TDs, WR likely benefits`,
      riskLevel: synergy > 80 ? 'LOW' : synergy > 70 ? 'MEDIUM' : 'HIGH',
      upside: 'High ceiling weeks when offense explodes',
      recommendation: synergy > 80 ? 'Excellent stack opportunity' : 
                     synergy > 70 ? 'Good stack if value aligns' : 
                     'Risky but high upside'
    };
  };

  const createQBTEStack = (qb: EnhancedPlayer, te: EnhancedPlayer, userTeamPlayers: EnhancedPlayer[]): StackingOpportunity | null => {
    let synergy = 45; // Base synergy (lower than QB-WR)

    // Boost for elite TE
    if (te.rankings.position_rank <= 5) synergy += 25;
    
    // Boost for TE-heavy offense
    if (['KC', 'LV', 'SF'].includes(qb.team)) synergy += 15;
    
    // Penalty if already have team players
    if (userTeamPlayers.length > 0) synergy -= 10;

    if (synergy < 55) return null;

    return {
      team: qb.team,
      stackType: 'QB_TE',
      players: [qb, te],
      synergy,
      reasoning: `${qb.name} + ${te.name} red zone correlation - TEs often get goal line targets`,
      riskLevel: synergy > 75 ? 'LOW' : synergy > 65 ? 'MEDIUM' : 'HIGH',
      upside: 'Consistent floor with TD upside',
      recommendation: synergy > 75 ? 'Elite TE stack' : 'Solid but not spectacular'
    };
  };

  const createWRWRStack = (wr1: EnhancedPlayer, wr2: EnhancedPlayer, userTeamPlayers: EnhancedPlayer[]): StackingOpportunity | null => {
    let synergy = 40; // Base synergy

    // Boost for high-volume passing offense
    if (['KC', 'BUF', 'MIA', 'CIN', 'LAC'].includes(wr1.team)) synergy += 15;
    
    // Boost if both are startable WRs
    if (wr1.rankings.position_rank <= 24 && wr2.rankings.position_rank <= 36) synergy += 10;
    
    // Penalty for same-team WR cannibalization
    synergy -= 15;

    if (synergy < 45) return null;

    return {
      team: wr1.team,
      stackType: 'WR_WR',
      players: [wr1, wr2],
      synergy,
      reasoning: `${wr1.name} + ${wr2.name} - high-volume passing offense can support multiple WRs`,
      riskLevel: 'HIGH',
      upside: 'Massive ceiling if offense has big day',
      recommendation: 'Risky but league-winning potential'
    };
  };

  const createRBDSTStack = (rb: EnhancedPlayer, dst: EnhancedPlayer, userTeamPlayers: EnhancedPlayer[]): StackingOpportunity | null => {
    let synergy = 35; // Base synergy

    // Boost for good defense
    if (['SF', 'BUF', 'DAL', 'PIT'].includes(rb.team)) synergy += 15;
    
    // Boost for bell-cow RB
    if (rb.rankings.position_rank <= 12) synergy += 10;

    if (synergy < 45) return null;

    return {
      team: rb.team,
      stackType: 'RB_DST',
      players: [rb, dst],
      synergy,
      reasoning: `${rb.name} + ${dst.name} - positive game script benefits both RB usage and DST`,
      riskLevel: 'MEDIUM',
      upside: 'Benefits from positive game scripts',
      recommendation: 'Solid floor play with upside'
    };
  };

  const getStackTypeLabel = (stackType: StackingOpportunity['stackType']): string => {
    switch (stackType) {
      case 'QB_WR': return 'QB + WR';
      case 'QB_TE': return 'QB + TE';
      case 'QB_WR_WR': return 'QB + WR + WR';
      case 'RB_DST': return 'RB + DST';
      case 'WR_WR': return 'WR + WR';
      default: return stackType;
    }
  };

  const getStackTypeColor = (stackType: StackingOpportunity['stackType']): string => {
    switch (stackType) {
      case 'QB_WR': return 'bg-blue-100 text-blue-800';
      case 'QB_TE': return 'bg-green-100 text-green-800';
      case 'QB_WR_WR': return 'bg-purple-100 text-purple-800';
      case 'RB_DST': return 'bg-orange-100 text-orange-800';
      case 'WR_WR': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRiskColor = (risk: StackingOpportunity['riskLevel']): string => {
    switch (risk) {
      case 'LOW': return 'text-green-600';
      case 'MEDIUM': return 'text-yellow-600';
      case 'HIGH': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          🔗 Team Stacking Opportunities
        </h3>
        <div className="text-sm text-gray-600">
          {stackingOpportunities.length} stacks identified
        </div>
      </div>

      {stackingOpportunities.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-2">🔗</div>
          <p>No stacking opportunities found.</p>
          <p className="text-sm mt-1">Stacks appear when multiple players from same team are available.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top Stacking Opportunities */}
          <div>
            <h4 className="font-medium text-gray-800 mb-4">Top Stacking Opportunities</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {stackingOpportunities.slice(0, 6).map((stack, index) => (
                <div
                  key={`${stack.team}-${stack.stackType}-${index}`}
                  onClick={() => setSelectedStack(stack)}
                  className={`border rounded-lg p-4 cursor-pointer transition-all hover:shadow-md ${
                    selectedStack === stack ? 'ring-2 ring-blue-500 bg-blue-50' : 'bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold">{stack.team}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStackTypeColor(stack.stackType)}`}>
                        {getStackTypeLabel(stack.stackType)}
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-blue-600">{stack.synergy}</div>
                      <div className="text-xs text-gray-500">Synergy</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-1">
                      {stack.players.map(player => (
                        <span
                          key={player.id}
                          className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800"
                        >
                          {player.name} ({player.position})
                        </span>
                      ))}
                    </div>
                    
                    <div className="text-sm text-gray-600">
                      <strong>Risk:</strong> <span className={getRiskColor(stack.riskLevel)}>{stack.riskLevel}</span>
                    </div>
                    
                    <div className="text-sm text-gray-600">
                      {stack.reasoning}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Selected Stack Details */}
          {selectedStack && (
            <div className="p-6 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-medium text-blue-800 mb-4">
                📊 {selectedStack.team} {getStackTypeLabel(selectedStack.stackType)} Stack Analysis
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h5 className="font-medium text-gray-800 mb-2">Players</h5>
                  <div className="space-y-2">
                    {selectedStack.players.map(player => (
                      <div key={player.id} className="flex justify-between items-center p-2 bg-white rounded">
                        <div>
                          <div className="font-medium">{player.name}</div>
                          <div className="text-sm text-gray-600">
                            {player.position} • #{player.rankings.overall_rank} overall
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium">
                            {player.projections.fantasy_points.toFixed(1)} pts
                          </div>
                          <div className="text-xs text-gray-500">
                            ADP: {player.rankings.adp.toFixed(1)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h5 className="font-medium text-gray-800 mb-2">Analysis</h5>
                    <div className="space-y-2 text-sm">
                      <div>
                        <strong>Synergy Score:</strong> {selectedStack.synergy}/100
                      </div>
                      <div>
                        <strong>Risk Level:</strong> <span className={getRiskColor(selectedStack.riskLevel)}>{selectedStack.riskLevel}</span>
                      </div>
                      <div>
                        <strong>Upside:</strong> {selectedStack.upside}
                      </div>
                      <div>
                        <strong>Recommendation:</strong> {selectedStack.recommendation}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h5 className="font-medium text-gray-800 mb-2">Strategy</h5>
                    <div className="text-sm text-gray-700">
                      {selectedStack.reasoning}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Stacking Strategy Guide */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <h5 className="text-sm font-medium text-gray-900 mb-2">🎯 Stacking Strategy Guide</h5>
            <div className="text-sm text-gray-700 space-y-1">
              <div>• <strong>QB + WR:</strong> Highest correlation - when QB throws TDs, WR benefits</div>
              <div>• <strong>QB + TE:</strong> Red zone correlation - consistent but lower ceiling</div>
              <div>• <strong>WR + WR:</strong> High risk/reward - requires high-volume passing offense</div>
              <div>• <strong>RB + DST:</strong> Game script correlation - positive game flow helps both</div>
              <div>• <strong>Best teams:</strong> KC, BUF, MIA, CIN, DAL for offensive stacks</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
