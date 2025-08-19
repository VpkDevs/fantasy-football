'use client';

import React, { useState } from 'react';

interface CheatSheetPlayer {
  name: string;
  position: string;
  team: string;
  tier: number;
  adp: number;
  notes: string;
  targetRounds: string;
}

// Based on the visible players in the screenshot
const LEAGUE_1_CHEAT_SHEET: CheatSheetPlayer[] = [
  // Tier 1 - Elite (Rounds 1-2)
  { name: "Christian McCaffrey", position: "RB", team: "SF", tier: 1, adp: 1.2, notes: "Elite RB1 when healthy", targetRounds: "1" },
  { name: "Tyreek Hill", position: "WR", team: "MIA", tier: 1, adp: 3.5, notes: "Explosive WR1 upside", targetRounds: "1" },
  { name: "Stefon Diggs", position: "WR", team: "BUF", tier: 1, adp: 8.2, notes: "Consistent target monster", targetRounds: "1-2" },
  { name: "Saquon Barkley", position: "RB", team: "PHI", tier: 1, adp: 6.8, notes: "Bounce-back in Eagles offense", targetRounds: "1-2" },
  { name: "Josh Allen", position: "QB", team: "BUF", tier: 1, adp: 15.3, notes: "Elite dual-threat QB", targetRounds: "2-3" },
  
  // Tier 2 - High Value (Rounds 2-4)
  { name: "Davante Adams", position: "WR", team: "LV", tier: 2, adp: 18.7, notes: "Elite route runner", targetRounds: "2-3" },
  { name: "Josh Jacobs", position: "RB", team: "GB", tier: 2, adp: 22.1, notes: "Workhorse in new system", targetRounds: "2-3" },
  { name: "Travis Kelce", position: "TE", team: "KC", tier: 2, adp: 25.4, notes: "Massive TE advantage", targetRounds: "2-3" },
  { name: "Lamar Jackson", position: "QB", team: "BAL", tier: 2, adp: 28.9, notes: "Rushing floor QB1", targetRounds: "3-4" },
  { name: "Mark Andrews", position: "TE", team: "BAL", tier: 2, adp: 35.2, notes: "Top-3 TE when healthy", targetRounds: "4-5" },
  
  // Tier 3 - Solid Starters (Rounds 4-6)
  { name: "Jalen Hurts", position: "QB", team: "PHI", tier: 3, adp: 42.1, notes: "Rushing floor QB", targetRounds: "4-6" },
  { name: "DeAndre Hopkins", position: "WR", team: "TEN", tier: 3, adp: 45.8, notes: "Veteran WR1 upside", targetRounds: "4-6" },
  { name: "Tony Pollard", position: "RB", team: "TEN", tier: 3, adp: 48.3, notes: "Lead back opportunity", targetRounds: "5-6" },
  { name: "Amari Cooper", position: "WR", team: "CLE", tier: 3, adp: 52.7, notes: "Consistent WR2", targetRounds: "5-6" },
  
  // Tier 4 - Value Picks (Rounds 6-8)
  { name: "Tua Tagovailoa", position: "QB", team: "MIA", tier: 4, adp: 65.2, notes: "High-volume passer", targetRounds: "6-8" },
  { name: "Jaylen Waddle", position: "WR", team: "MIA", tier: 4, adp: 58.9, notes: "Target share monster", targetRounds: "6-7" },
  { name: "Rachaad White", position: "RB", team: "TB", tier: 4, adp: 62.4, notes: "Pass-catching back", targetRounds: "6-8" },
  { name: "George Kittle", position: "TE", team: "SF", tier: 4, adp: 68.1, notes: "Elite when healthy", targetRounds: "7-8" },
  
  // Tier 5 - Sleepers/Depth (Rounds 8-12)
  { name: "Gus Edwards", position: "RB", team: "LAC", tier: 5, adp: 95.3, notes: "Goal line back", targetRounds: "9-11" },
  { name: "Rome Odunze", position: "WR", team: "CHI", tier: 5, adp: 88.7, notes: "Rookie WR upside", targetRounds: "8-10" },
  { name: "Dalton Kincaid", position: "TE", team: "BUF", tier: 5, adp: 78.4, notes: "Breakout candidate", targetRounds: "8-9" },
  { name: "Geno Smith", position: "QB", team: "SEA", tier: 5, adp: 125.6, notes: "Late QB option", targetRounds: "10-12" }
];

interface League1CheatSheetProps {
  currentRound: number;
  className?: string;
}

export default function League1CheatSheet({ currentRound, className = '' }: League1CheatSheetProps) {
  const [selectedTier, setSelectedTier] = useState<number | 'all'>('all');
  const [selectedPosition, setSelectedPosition] = useState<string | 'all'>('all');

  const filteredPlayers = LEAGUE_1_CHEAT_SHEET.filter(player => {
    const tierMatch = selectedTier === 'all' || player.tier === selectedTier;
    const positionMatch = selectedPosition === 'all' || player.position === selectedPosition;
    return tierMatch && positionMatch;
  });

  const getRelevantPlayers = () => {
    // Show players relevant to current round (+/- 2 rounds)
    const relevantTiers = [];
    if (currentRound <= 2) relevantTiers.push(1, 2);
    else if (currentRound <= 4) relevantTiers.push(2, 3);
    else if (currentRound <= 6) relevantTiers.push(3, 4);
    else if (currentRound <= 8) relevantTiers.push(4, 5);
    else relevantTiers.push(5);

    return LEAGUE_1_CHEAT_SHEET.filter(p => relevantTiers.includes(p.tier));
  };

  const getTierColor = (tier: number): string => {
    switch (tier) {
      case 1: return 'bg-red-100 text-red-800 border-red-300';
      case 2: return 'bg-orange-100 text-orange-800 border-orange-300';
      case 3: return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 4: return 'bg-green-100 text-green-800 border-green-300';
      case 5: return 'bg-blue-100 text-blue-800 border-blue-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getPositionColor = (position: string): string => {
    switch (position) {
      case 'QB': return 'bg-red-100 text-red-800';
      case 'RB': return 'bg-green-100 text-green-800';
      case 'WR': return 'bg-blue-100 text-blue-800';
      case 'TE': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTierLabel = (tier: number): string => {
    switch (tier) {
      case 1: return 'Elite';
      case 2: return 'High Value';
      case 3: return 'Solid Starters';
      case 4: return 'Value Picks';
      case 5: return 'Sleepers/Depth';
      default: return 'Unknown';
    }
  };

  const positions = ['QB', 'RB', 'WR', 'TE'];
  const tiers = [1, 2, 3, 4, 5];

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          📋 League #1 Cheat Sheet
        </h3>
        <div className="text-sm text-gray-600">
          Round {currentRound} Focus
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-6">
        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium text-gray-700">Tier:</label>
          <select
            value={selectedTier}
            onChange={(e) => setSelectedTier(e.target.value === 'all' ? 'all' : parseInt(e.target.value))}
            className="px-3 py-1 border border-gray-300 rounded text-sm"
          >
            <option value="all">All Tiers</option>
            {tiers.map(tier => (
              <option key={tier} value={tier}>Tier {tier} - {getTierLabel(tier)}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium text-gray-700">Position:</label>
          <select
            value={selectedPosition}
            onChange={(e) => setSelectedPosition(e.target.value)}
            className="px-3 py-1 border border-gray-300 rounded text-sm"
          >
            <option value="all">All Positions</option>
            {positions.map(pos => (
              <option key={pos} value={pos}>{pos}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Current Round Recommendations */}
      <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h4 className="font-medium text-blue-800 mb-3">🎯 Round {currentRound} Targets</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {getRelevantPlayers().slice(0, 6).map((player, index) => (
            <div key={index} className={`p-2 border rounded ${getTierColor(player.tier)}`}>
              <div className="flex justify-between items-center mb-1">
                <span className="font-medium text-sm">{player.name}</span>
                <span className={`px-1 py-0.5 rounded text-xs ${getPositionColor(player.position)}`}>
                  {player.position}
                </span>
              </div>
              <div className="text-xs opacity-75">
                {player.team} • ADP: {player.adp} • {player.targetRounds}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Full Player List */}
      <div className="space-y-4">
        <h4 className="font-medium text-gray-800">Complete Player Rankings</h4>
        
        {tiers.map(tier => {
          const tierPlayers = filteredPlayers.filter(p => p.tier === tier);
          if (tierPlayers.length === 0) return null;

          return (
            <div key={tier} className="space-y-2">
              <h5 className={`text-sm font-medium px-3 py-1 rounded ${getTierColor(tier)}`}>
                Tier {tier} - {getTierLabel(tier)}
              </h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {tierPlayers.map((player, index) => (
                  <div key={index} className="border border-gray-200 rounded p-3 hover:bg-gray-50">
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{player.name}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPositionColor(player.position)}`}>
                          {player.position}
                        </span>
                        <span className="text-xs text-gray-500">{player.team}</span>
                      </div>
                      <div className="text-right text-xs">
                        <div>ADP: {player.adp}</div>
                        <div className="text-gray-500">{player.targetRounds}</div>
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">
                      {player.notes}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Reference */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h5 className="text-sm font-medium text-gray-900 mb-2">🔥 Quick Reference</h5>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <div className="font-medium text-red-700">Must-Have (Tier 1)</div>
            <div className="text-gray-600">{LEAGUE_1_CHEAT_SHEET.filter(p => p.tier === 1).length} players</div>
          </div>
          <div>
            <div className="font-medium text-orange-700">High Value (Tier 2)</div>
            <div className="text-gray-600">{LEAGUE_1_CHEAT_SHEET.filter(p => p.tier === 2).length} players</div>
          </div>
          <div>
            <div className="font-medium text-green-700">Solid Picks (Tier 3)</div>
            <div className="text-gray-600">{LEAGUE_1_CHEAT_SHEET.filter(p => p.tier === 3).length} players</div>
          </div>
          <div>
            <div className="font-medium text-blue-700">Sleepers (Tier 5)</div>
            <div className="text-gray-600">{LEAGUE_1_CHEAT_SHEET.filter(p => p.tier === 5).length} players</div>
          </div>
        </div>
      </div>
    </div>
  );
}
