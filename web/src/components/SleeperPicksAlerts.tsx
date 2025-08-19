'use client';

import React, { useState, useEffect } from 'react';
import { EnhancedPlayer, Position } from '@/types/player';
import { playerService } from '@/lib/playerService';
import PlayerCard from './PlayerCard';
import { LoadingSpinner } from '@/components/ui';

interface SleeperPick {
  player: EnhancedPlayer;
  sleeperScore: number;
  category: 'BREAKOUT' | 'ROOKIE' | 'BOUNCE_BACK' | 'DEEP_SLEEPER' | 'HANDCUFF_GOLD';
  reasoning: string;
  targetRounds: number[];
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  upside: string;
}

interface SleeperPicksAlertsProps {
  currentRound: number;
  availablePlayers?: EnhancedPlayer[];
  className?: string;
}

export default function SleeperPicksAlerts({ 
  currentRound, 
  availablePlayers = [],
  className = '' 
}: SleeperPicksAlertsProps) {
  const [sleeperPicks, setSleeperPicks] = useState<SleeperPick[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  useEffect(() => {
    identifySleeperPicks();
  }, [currentRound, availablePlayers]);

  const identifySleeperPicks = async () => {
    try {
      setLoading(true);
      
      let playersToAnalyze = availablePlayers;
      if (playersToAnalyze.length === 0) {
        const { players } = await playerService.getPlayers({}, undefined, 200);
        playersToAnalyze = players;
      }

      const sleepers = playersToAnalyze
        .map(player => analyzeSleeperPotential(player, currentRound))
        .filter(sleeper => sleeper !== null)
        .sort((a, b) => b!.sleeperScore - a!.sleeperScore);

      setSleeperPicks(sleepers as SleeperPick[]);
    } catch (error) {
      console.error('Failed to identify sleeper picks:', error);
    } finally {
      setLoading(false);
    }
  };

  const analyzeSleeperPotential = (player: EnhancedPlayer, round: number): SleeperPick | null => {
    let sleeperScore = 0;
    let category: SleeperPick['category'] = 'DEEP_SLEEPER';
    let reasoning = '';
    let targetRounds: number[] = [];
    let riskLevel: SleeperPick['riskLevel'] = 'MEDIUM';
    let upside = '';

    // Skip if player is going too early (not a sleeper)
    if (player.rankings.adp < round * 12 - 24) {
      return null;
    }

    // BREAKOUT CANDIDATES
    if (isBreakoutCandidate(player)) {
      sleeperScore += 30;
      category = 'BREAKOUT';
      reasoning = 'Young player with increasing opportunity and talent';
      targetRounds = [6, 7, 8, 9];
      riskLevel = 'MEDIUM';
      upside = 'Top-12 at position potential';
    }

    // ROOKIE ANALYSIS
    if (isRookieWithUpside(player)) {
      sleeperScore += 25;
      category = 'ROOKIE';
      reasoning = 'Rookie with favorable landing spot and opportunity';
      targetRounds = [8, 9, 10, 11];
      riskLevel = 'HIGH';
      upside = 'Immediate impact potential';
    }

    // BOUNCE BACK CANDIDATES
    if (isBounceBackCandidate(player)) {
      sleeperScore += 20;
      category = 'BOUNCE_BACK';
      reasoning = 'Veteran returning from injury or poor season';
      targetRounds = [7, 8, 9];
      riskLevel = 'MEDIUM';
      upside = 'Return to previous form';
    }

    // HANDCUFF GOLD
    if (isHandcuffGold(player)) {
      sleeperScore += 15;
      category = 'HANDCUFF_GOLD';
      reasoning = 'Backup with standalone value and injury upside';
      targetRounds = [10, 11, 12];
      riskLevel = 'LOW';
      upside = 'RB2/WR2 if starter injured';
    }

    // DEEP SLEEPERS
    if (isDeepSleeper(player, round)) {
      sleeperScore += 10;
      category = 'DEEP_SLEEPER';
      reasoning = 'Late round flyer with lottery ticket upside';
      targetRounds = [12, 13, 14];
      riskLevel = 'HIGH';
      upside = 'League winner potential';
    }

    // Adjust score based on current round appropriateness
    if (targetRounds.includes(round)) {
      sleeperScore += 10;
    } else if (round < Math.min(...targetRounds)) {
      sleeperScore -= 5; // Too early
    } else if (round > Math.max(...targetRounds)) {
      sleeperScore += 5; // Great value
    }

    // Must have minimum sleeper score to qualify
    if (sleeperScore < 15) {
      return null;
    }

    return {
      player,
      sleeperScore,
      category,
      reasoning,
      targetRounds,
      riskLevel,
      upside
    };
  };

  const isBreakoutCandidate = (player: EnhancedPlayer): boolean => {
    // Young players with increasing opportunity
    const hasUpside = player.analytics.ceiling_score > 80;
    const lowOwnership = player.ownership_percentage < 60;
    const goodTeamSituation = player.analytics.target_share > 0.15;
    
    return hasUpside && lowOwnership && goodTeamSituation;
  };

  const isRookieWithUpside = (player: EnhancedPlayer): boolean => {
    // Simulate rookie identification (would need real rookie data)
    const isLikelyRookie = player.name.includes('Jr') || player.rankings.adp > 100;
    const goodLandingSpot = player.analytics.snap_percentage > 0.6;
    
    return isLikelyRookie && goodLandingSpot;
  };

  const isBounceBackCandidate = (player: EnhancedPlayer): boolean => {
    // Players who underperformed last year but have talent
    const hadInjuries = player.injury_status !== 'HEALTHY' || player.recent_news.some(news => 
      news.headline.toLowerCase().includes('injury') || news.headline.toLowerCase().includes('return')
    );
    const stillTalented = player.projections.fantasy_points > 100;
    const fallenADP = player.rankings.adp_trend === 'DOWN';
    
    return hadInjuries && stillTalented && fallenADP;
  };

  const isHandcuffGold = (player: EnhancedPlayer): boolean => {
    // Backup RBs with standalone value
    const isRB = player.position === 'RB';
    const hasOpportunity = player.analytics.snap_percentage > 0.3;
    const goodTeam = ['SF', 'BUF', 'KC', 'PHI', 'DAL'].includes(player.team);
    
    return isRB && hasOpportunity && goodTeam;
  };

  const isDeepSleeper = (player: EnhancedPlayer, round: number): boolean => {
    // Late round lottery tickets
    const lateRound = round >= 12;
    const hasUpside = player.analytics.ceiling_score > 70;
    const lowADP = player.rankings.adp > 150;
    
    return lateRound && hasUpside && lowADP;
  };

  const filteredSleepers = selectedCategory === 'ALL' 
    ? sleeperPicks 
    : sleeperPicks.filter(sleeper => sleeper.category === selectedCategory);

  const getSleepersByRound = (round: number): SleeperPick[] => {
    return sleeperPicks.filter(sleeper => sleeper.targetRounds.includes(round));
  };

  const currentRoundSleepers = getSleepersByRound(currentRound);

  const CATEGORY_COLORS = {
    BREAKOUT: 'bg-green-100 text-green-800 border-green-300',
    ROOKIE: 'bg-blue-100 text-blue-800 border-blue-300',
    BOUNCE_BACK: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    DEEP_SLEEPER: 'bg-purple-100 text-purple-800 border-purple-300',
    HANDCUFF_GOLD: 'bg-orange-100 text-orange-800 border-orange-300'
  };

  const CATEGORY_ICONS = {
    BREAKOUT: '🚀',
    ROOKIE: '⭐',
    BOUNCE_BACK: '🔄',
    DEEP_SLEEPER: '💎',
    HANDCUFF_GOLD: '🔒'
  };

  const RISK_COLORS = {
    LOW: 'text-green-600',
    MEDIUM: 'text-yellow-600',
    HIGH: 'text-red-600'
  };

  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
        <div className="flex items-center justify-center py-8">
          <LoadingSpinner size="lg" />
          <span className="ml-3 text-gray-600">Identifying sleeper picks...</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          💎 Sleeper Picks Alert
        </h3>
        
        {/* Category Filter */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="border border-gray-300 rounded px-3 py-1 text-sm"
        >
          <option value="ALL">All Categories</option>
          <option value="BREAKOUT">🚀 Breakouts</option>
          <option value="ROOKIE">⭐ Rookies</option>
          <option value="BOUNCE_BACK">🔄 Bounce Backs</option>
          <option value="HANDCUFF_GOLD">🔒 Handcuff Gold</option>
          <option value="DEEP_SLEEPER">💎 Deep Sleepers</option>
        </select>
      </div>

      {/* Current Round Sleepers */}
      {currentRoundSleepers.length > 0 && (
        <div className="mb-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="font-medium text-blue-800 mb-3">
            🎯 Round {currentRound} Sleeper Targets ({currentRoundSleepers.length})
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentRoundSleepers.slice(0, 4).map(sleeper => (
              <div
                key={sleeper.player.id}
                className={`border rounded-lg p-3 ${CATEGORY_COLORS[sleeper.category]}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">{CATEGORY_ICONS[sleeper.category]}</span>
                    <span className="font-medium">{sleeper.player.name}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">Score: {sleeper.sleeperScore}</div>
                    <div className={`text-xs ${RISK_COLORS[sleeper.riskLevel]}`}>
                      {sleeper.riskLevel} Risk
                    </div>
                  </div>
                </div>
                <div className="text-sm mb-1">
                  <strong>Why:</strong> {sleeper.reasoning}
                </div>
                <div className="text-sm">
                  <strong>Upside:</strong> {sleeper.upside}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Sleeper Picks */}
      <div className="space-y-4">
        <h4 className="font-medium text-gray-800">
          All Sleeper Picks ({filteredSleepers.length})
        </h4>
        
        {filteredSleepers.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <div className="text-4xl mb-2">🔍</div>
            <p>No sleeper picks found for current filters.</p>
            <p className="text-sm mt-1">Try adjusting your category filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSleepers.slice(0, 12).map(sleeper => (
              <div
                key={sleeper.player.id}
                className={`border rounded-lg p-4 ${CATEGORY_COLORS[sleeper.category]}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">{CATEGORY_ICONS[sleeper.category]}</span>
                    <div>
                      <div className="font-medium">{sleeper.player.name}</div>
                      <div className="text-xs opacity-75">
                        {sleeper.player.position} • {sleeper.player.team}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold">{sleeper.sleeperScore}</div>
                    <div className="text-xs">Score</div>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div>
                    <strong>Category:</strong> {sleeper.category.replace('_', ' ')}
                  </div>
                  <div>
                    <strong>Target Rounds:</strong> {sleeper.targetRounds.join(', ')}
                  </div>
                  <div>
                    <strong>Risk:</strong> <span className={RISK_COLORS[sleeper.riskLevel]}>{sleeper.riskLevel}</span>
                  </div>
                  <div>
                    <strong>Why:</strong> {sleeper.reasoning}
                  </div>
                  <div>
                    <strong>Upside:</strong> {sleeper.upside}
                  </div>
                  <div className="text-xs text-gray-600">
                    ADP: {sleeper.player.rankings.adp.toFixed(1)} • 
                    Proj: {sleeper.player.projections.fantasy_points.toFixed(1)} pts
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sleeper Strategy Tips */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h5 className="text-sm font-medium text-gray-900 mb-2">💡 Sleeper Pick Strategy</h5>
        <div className="text-sm text-gray-700 space-y-1">
          <div>• <strong>Breakouts (Rounds 6-9):</strong> Young players with increasing opportunity</div>
          <div>• <strong>Rookies (Rounds 8-11):</strong> High upside but unproven at NFL level</div>
          <div>• <strong>Bounce Backs (Rounds 7-9):</strong> Proven players returning from down years</div>
          <div>• <strong>Handcuff Gold (Rounds 10-12):</strong> Backups with standalone value</div>
          <div>• <strong>Deep Sleepers (Rounds 12-14):</strong> Lottery tickets with league-winning upside</div>
        </div>
      </div>
    </div>
  );
}
