'use client';

import React, { useState } from 'react';
import { Position } from '@/types/player';

interface RoundTarget {
  round: number;
  primaryTargets: Position[];
  secondaryTargets: Position[];
  avoid: Position[];
  strategy: string;
  reasoning: string;
  keyPlayers: string[];
}

interface PositionTargetsByRoundProps {
  currentRound: number;
  userRoster: EnhancedPlayer[];
  leagueSize?: number;
  className?: string;
}

const DRAFT_STRATEGY_BY_ROUND: RoundTarget[] = [
  {
    round: 1,
    primaryTargets: ['RB', 'WR'],
    secondaryTargets: [],
    avoid: ['QB', 'TE', 'K', 'DST'],
    strategy: 'Elite RB/WR Only',
    reasoning: 'Target elite RB1s or WR1s with proven track records. Avoid QB/TE in Round 1.',
    keyPlayers: ['McCaffrey', 'Hill', 'Jefferson', 'Kupp', 'Taylor']
  },
  {
    round: 2,
    primaryTargets: ['RB', 'WR'],
    secondaryTargets: [],
    avoid: ['QB', 'TE', 'K', 'DST'],
    strategy: 'Best Player Available',
    reasoning: 'Continue building RB/WR foundation. Elite talent still available.',
    keyPlayers: ['Barkley', 'Adams', 'Brown', 'Jacobs', 'Evans']
  },
  {
    round: 3,
    primaryTargets: ['RB', 'WR'],
    secondaryTargets: ['TE'],
    avoid: ['QB', 'K', 'DST'],
    strategy: 'RB/WR or Elite TE',
    reasoning: 'Last chance at RB2/WR2 tier. Consider Kelce/Andrews if available.',
    keyPlayers: ['Kelce', 'Andrews', 'Mixon', 'Smith-Schuster', 'Pittman']
  },
  {
    round: 4,
    primaryTargets: ['RB', 'WR', 'TE'],
    secondaryTargets: ['QB'],
    avoid: ['K', 'DST'],
    strategy: 'Fill Skill Positions',
    reasoning: 'Round out starting lineup. Consider top-tier QB if fell.',
    keyPlayers: ['Mahomes', 'Allen', 'Waller', 'Higgins', 'Pollard']
  },
  {
    round: 5,
    primaryTargets: ['QB', 'RB', 'WR', 'TE'],
    secondaryTargets: [],
    avoid: ['K', 'DST'],
    strategy: 'Address Needs',
    reasoning: 'Target QB if not drafted. Fill remaining starting spots.',
    keyPlayers: ['Burrow', 'Herbert', 'Goedert', 'Wilson', 'Pierce']
  },
  {
    round: 6,
    primaryTargets: ['QB', 'RB', 'WR', 'TE'],
    secondaryTargets: [],
    avoid: ['K', 'DST'],
    strategy: 'Starter or Upside',
    reasoning: 'Last chance at reliable starters. Target upside plays.',
    keyPlayers: ['Tua', 'Richardson', 'Hockenson', 'London', 'Walker']
  },
  {
    round: 7,
    primaryTargets: ['RB', 'WR'],
    secondaryTargets: ['QB', 'TE'],
    avoid: ['K', 'DST'],
    strategy: 'Depth & Upside',
    reasoning: 'Build bench depth. Target breakout candidates.',
    keyPlayers: ['Young QBs', 'Handcuffs', 'Rookie WRs', 'Backup RBs']
  },
  {
    round: 8,
    primaryTargets: ['RB', 'WR'],
    secondaryTargets: ['QB', 'TE'],
    avoid: ['K', 'DST'],
    strategy: 'Lottery Tickets',
    reasoning: 'High-upside players. Handcuffs for your RBs.',
    keyPlayers: ['Rookie RBs', 'Injury Replacements', 'Sleeper WRs']
  },
  {
    round: 9,
    primaryTargets: ['RB', 'WR'],
    secondaryTargets: ['QB', 'TE'],
    avoid: ['K', 'DST'],
    strategy: 'Bench Depth',
    reasoning: 'Solid bench players. Consider QB2 if needed.',
    keyPlayers: ['Veteran WRs', 'Backup QBs', 'Handcuff RBs']
  },
  {
    round: 10,
    primaryTargets: ['RB', 'WR'],
    secondaryTargets: ['QB', 'TE'],
    avoid: ['K', 'DST'],
    strategy: 'Depth & Speculation',
    reasoning: 'Continue building depth. Speculative adds.',
    keyPlayers: ['Deep Sleepers', 'Injury Prone Backups', 'Rookie Flyers']
  },
  {
    round: 11,
    primaryTargets: ['RB', 'WR', 'TE'],
    secondaryTargets: ['QB'],
    avoid: ['K', 'DST'],
    strategy: 'Final Skill Positions',
    reasoning: 'Last quality skill position players available.',
    keyPlayers: ['TE Streamers', 'WR Depth', 'RB Handcuffs']
  },
  {
    round: 12,
    primaryTargets: ['RB', 'WR', 'TE'],
    secondaryTargets: ['QB'],
    avoid: ['K', 'DST'],
    strategy: 'Best Available',
    reasoning: 'Take best remaining skill position players.',
    keyPlayers: ['Late Round Flyers', 'Injury Replacements']
  },
  {
    round: 13,
    primaryTargets: ['DST'],
    secondaryTargets: ['RB', 'WR', 'TE', 'QB'],
    avoid: ['K'],
    strategy: 'Defense First',
    reasoning: 'Start taking defense. Avoid kickers until last round.',
    keyPlayers: ['49ers DST', 'Bills DST', 'Cowboys DST']
  },
  {
    round: 14,
    primaryTargets: ['DST', 'RB', 'WR'],
    secondaryTargets: ['TE', 'QB'],
    avoid: ['K'],
    strategy: 'Defense or Flyer',
    reasoning: 'Defense if not taken, otherwise final flyers.',
    keyPlayers: ['Top Defenses', 'Final Lottery Tickets']
  },
  {
    round: 15,
    primaryTargets: ['K', 'DST'],
    secondaryTargets: ['RB', 'WR'],
    avoid: [],
    strategy: 'Kicker Time',
    reasoning: 'Take kicker. Defense if still needed.',
    keyPlayers: ['Tucker', 'Bass', 'McPherson', 'Butker']
  },
  {
    round: 16,
    primaryTargets: ['K', 'DST', 'RB', 'WR'],
    secondaryTargets: [],
    avoid: [],
    strategy: 'Fill Remaining',
    reasoning: 'Complete roster. Take best available.',
    keyPlayers: ['Any Remaining Kicker/DST', 'Final Flyers']
  }
];

export default function PositionTargetsByRound({ 
  currentRound, 
  userRoster = [], 
  leagueSize = 12,
  className = '' 
}: PositionTargetsByRoundProps) {
  const [selectedRound, setSelectedRound] = useState(currentRound);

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
    if (rosterCounts.QB === 0) needs.push('QB');
    if (rosterCounts.RB < 2) needs.push('RB');
    if (rosterCounts.WR < 2) needs.push('WR');
    if (rosterCounts.TE === 0) needs.push('TE');
    if (rosterCounts.K === 0 && currentRound >= 14) needs.push('K');
    if (rosterCounts.DST === 0 && currentRound >= 13) needs.push('DST');

    return needs;
  };

  const getPersonalizedStrategy = (round: RoundTarget): string => {
    const needs = getRosterNeeds();
    const urgentNeeds = needs.filter(need => round.primaryTargets.includes(need));
    
    if (urgentNeeds.length > 0) {
      return `PRIORITY: Target ${urgentNeeds.join(' or ')} - you need these positions!`;
    }
    
    return round.strategy;
  };

  const currentStrategy = DRAFT_STRATEGY_BY_ROUND[selectedRound - 1];
  const needs = getRosterNeeds();

  const POSITION_COLORS: Record<Position, string> = {
    QB: 'bg-red-100 text-red-800',
    RB: 'bg-green-100 text-green-800',
    WR: 'bg-blue-100 text-blue-800',
    TE: 'bg-yellow-100 text-yellow-800',
    K: 'bg-gray-100 text-gray-800',
    DST: 'bg-purple-100 text-purple-800'
  };

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          🎯 Position Targets by Round
        </h3>
        
        {/* Round Selector */}
        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium text-gray-700">Round:</label>
          <select
            value={selectedRound}
            onChange={(e) => setSelectedRound(parseInt(e.target.value))}
            className="border border-gray-300 rounded px-3 py-1 text-sm"
          >
            {Array.from({ length: 16 }, (_, i) => i + 1).map(round => (
              <option key={round} value={round}>
                {round} {round === currentRound ? '(Current)' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Current Round Highlight */}
      {selectedRound === currentRound && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center mb-2">
            <span className="text-blue-600 text-lg mr-2">🔴</span>
            <span className="font-semibold text-blue-800">CURRENT ROUND {currentRound}</span>
          </div>
          <div className="text-blue-700">
            {getPersonalizedStrategy(currentStrategy)}
          </div>
        </div>
      )}

      {/* Your Needs */}
      {needs.length > 0 && (
        <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-lg">
          <h4 className="font-medium text-orange-800 mb-2">🚨 Your Roster Needs</h4>
          <div className="flex flex-wrap gap-2">
            {needs.map(position => (
              <span
                key={position}
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${POSITION_COLORS[position]} border`}
              >
                {position}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Round Strategy */}
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Primary Targets */}
          <div>
            <h4 className="font-medium text-gray-800 mb-3">🎯 Primary Targets</h4>
            <div className="space-y-2">
              {currentStrategy.primaryTargets.map(position => (
                <div
                  key={position}
                  className={`p-3 rounded-lg border ${POSITION_COLORS[position]} ${
                    needs.includes(position) ? 'ring-2 ring-orange-400' : ''
                  }`}
                >
                  <div className="font-semibold">{position}</div>
                  {needs.includes(position) && (
                    <div className="text-xs mt-1 text-orange-600">⚠️ ROSTER NEED</div>
                  )}
                </div>
              ))}
              {currentStrategy.primaryTargets.length === 0 && (
                <div className="text-gray-500 italic">No primary targets this round</div>
              )}
            </div>
          </div>

          {/* Secondary Targets */}
          <div>
            <h4 className="font-medium text-gray-800 mb-3">⚡ Secondary Targets</h4>
            <div className="space-y-2">
              {currentStrategy.secondaryTargets.map(position => (
                <div
                  key={position}
                  className={`p-3 rounded-lg border opacity-75 ${POSITION_COLORS[position]}`}
                >
                  <div className="font-medium">{position}</div>
                  <div className="text-xs mt-1">If good value</div>
                </div>
              ))}
              {currentStrategy.secondaryTargets.length === 0 && (
                <div className="text-gray-500 italic">No secondary targets</div>
              )}
            </div>
          </div>

          {/* Avoid */}
          <div>
            <h4 className="font-medium text-gray-800 mb-3">🚫 Avoid</h4>
            <div className="space-y-2">
              {currentStrategy.avoid.map(position => (
                <div
                  key={position}
                  className="p-3 rounded-lg border bg-red-50 text-red-800 border-red-200"
                >
                  <div className="font-medium">{position}</div>
                  <div className="text-xs mt-1">Too early</div>
                </div>
              ))}
              {currentStrategy.avoid.length === 0 && (
                <div className="text-gray-500 italic">No positions to avoid</div>
              )}
            </div>
          </div>
        </div>

        {/* Strategy Details */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <h4 className="font-medium text-gray-800 mb-2">📋 Round {selectedRound} Strategy</h4>
          <div className="text-sm text-gray-700 mb-3">
            <strong>Focus:</strong> {currentStrategy.strategy}
          </div>
          <div className="text-sm text-gray-600 mb-3">
            <strong>Reasoning:</strong> {currentStrategy.reasoning}
          </div>
          {currentStrategy.keyPlayers.length > 0 && (
            <div className="text-sm text-gray-600">
              <strong>Key Players:</strong> {currentStrategy.keyPlayers.join(', ')}
            </div>
          )}
        </div>

        {/* Round Navigation */}
        <div className="flex justify-center space-x-2">
          <button
            onClick={() => setSelectedRound(Math.max(1, selectedRound - 1))}
            disabled={selectedRound === 1}
            className="px-3 py-1 text-sm border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            ← Previous
          </button>
          <button
            onClick={() => setSelectedRound(currentRound)}
            className="px-3 py-1 text-sm bg-blue-100 text-blue-800 border border-blue-300 rounded"
          >
            Current Round
          </button>
          <button
            onClick={() => setSelectedRound(Math.min(16, selectedRound + 1))}
            disabled={selectedRound === 16}
            className="px-3 py-1 text-sm border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  );
}