'use client';

import React from 'react';
import { Button } from '@/components/ui';

interface PrintablePlayer {
  name: string;
  position: string;
  team: string;
  tier: number;
  adp: number;
  notes: string;
}

const PRINTABLE_RANKINGS: PrintablePlayer[] = [
  // Tier 1 - Must Have (Rounds 1-2)
  { name: "Christian McCaffrey", position: "RB", team: "SF", tier: 1, adp: 1.2, notes: "Elite RB1 when healthy" },
  { name: "Tyreek Hill", position: "WR", team: "MIA", tier: 1, adp: 3.5, notes: "Explosive WR1" },
  { name: "Saquon Barkley", position: "RB", team: "PHI", tier: 1, adp: 6.8, notes: "Bounce-back candidate" },
  { name: "Stefon Diggs", position: "WR", team: "BUF", tier: 1, adp: 8.2, notes: "Target monster" },
  { name: "Josh Allen", position: "QB", team: "BUF", tier: 1, adp: 15.3, notes: "Elite dual-threat" },

  // Tier 2 - High Value (Rounds 2-4)
  { name: "Davante Adams", position: "WR", team: "LV", tier: 2, adp: 18.7, notes: "Elite route runner" },
  { name: "Josh Jacobs", position: "RB", team: "GB", tier: 2, adp: 22.1, notes: "Workhorse back" },
  { name: "Travis Kelce", position: "TE", team: "KC", tier: 2, adp: 25.4, notes: "TE advantage" },
  { name: "Lamar Jackson", position: "QB", team: "BAL", tier: 2, adp: 28.9, notes: "Rushing floor" },
  { name: "Mark Andrews", position: "TE", team: "BAL", tier: 2, adp: 35.2, notes: "Top-3 TE" },

  // Tier 3 - Solid Starters (Rounds 4-6)
  { name: "Jalen Hurts", position: "QB", team: "PHI", tier: 3, adp: 42.1, notes: "Rushing QB" },
  { name: "DeAndre Hopkins", position: "WR", team: "TEN", tier: 3, adp: 45.8, notes: "Veteran WR1" },
  { name: "Tony Pollard", position: "RB", team: "TEN", tier: 3, adp: 48.3, notes: "Lead back" },
  { name: "Amari Cooper", position: "WR", team: "CLE", tier: 3, adp: 52.7, notes: "Consistent WR2" },
  { name: "George Kittle", position: "TE", team: "SF", tier: 3, adp: 58.1, notes: "Elite when healthy" },

  // Tier 4 - Value Picks (Rounds 6-8)
  { name: "Jaylen Waddle", position: "WR", team: "MIA", tier: 4, adp: 58.9, notes: "Target share" },
  { name: "Rachaad White", position: "RB", team: "TB", tier: 4, adp: 62.4, notes: "Pass-catching" },
  { name: "Tua Tagovailoa", position: "QB", team: "MIA", tier: 4, adp: 65.2, notes: "High-volume" },
  { name: "Calvin Ridley", position: "WR", team: "TEN", tier: 4, adp: 68.7, notes: "Comeback player" },
  { name: "Dalton Kincaid", position: "TE", team: "BUF", tier: 4, adp: 78.4, notes: "Breakout candidate" },

  // Tier 5 - Sleepers (Rounds 8-12)
  { name: "Rome Odunze", position: "WR", team: "CHI", tier: 5, adp: 88.7, notes: "Rookie upside" },
  { name: "Gus Edwards", position: "RB", team: "LAC", tier: 5, adp: 95.3, notes: "Goal line back" },
  { name: "Geno Smith", position: "QB", team: "SEA", tier: 5, adp: 125.6, notes: "Late QB option" },
  { name: "Chuba Hubbard", position: "RB", team: "CAR", tier: 5, adp: 135.2, notes: "Handcuff value" },
  { name: "Tyler Boyd", position: "WR", team: "TEN", tier: 5, adp: 142.8, notes: "Slot specialist" }
];

interface PrintableDraftSheetProps {
  draftPosition?: number;
  className?: string;
}

export default function PrintableDraftSheet({ draftPosition = 2, className = '' }: PrintableDraftSheetProps) {
  
  const printSheet = () => {
    window.print();
  };

  const getTierColor = (tier: number): string => {
    switch (tier) {
      case 1: return 'bg-red-50 border-red-200';
      case 2: return 'bg-orange-50 border-orange-200';
      case 3: return 'bg-yellow-50 border-yellow-200';
      case 4: return 'bg-green-50 border-green-200';
      case 5: return 'bg-blue-50 border-blue-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  const getTierLabel = (tier: number): string => {
    switch (tier) {
      case 1: return 'Must Have';
      case 2: return 'High Value';
      case 3: return 'Solid Starters';
      case 4: return 'Value Picks';
      case 5: return 'Sleepers';
      default: return 'Unknown';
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

  const getRoundStrategy = (round: number): string => {
    switch (round) {
      case 1: return "Elite RB/WR only";
      case 2: return "Best available, consider Kelce";
      case 3: return "Fill RB/WR or elite TE";
      case 4: return "Address QB or continue skill";
      case 5: return "QB if needed, otherwise depth";
      case 6: return "Complete starting lineup";
      default: return "Depth and sleepers";
    }
  };

  return (
    <div className={`bg-white ${className}`}>
      {/* Print Header */}
      <div className="print:block hidden mb-4">
        <h1 className="text-2xl font-bold text-center">Fantasy Football Draft Cheat Sheet</h1>
        <div className="text-center text-sm text-gray-600">
          Draft Position: #{draftPosition} • Generated: {new Date().toLocaleDateString()}
        </div>
      </div>

      {/* Screen Header */}
      <div className="print:hidden flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          📄 Printable Draft Cheat Sheet
        </h3>
        <Button onClick={printSheet} variant="primary">
          🖨️ Print Cheat Sheet
        </Button>
      </div>

      {/* Quick Strategy Guide */}
      <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg print:break-inside-avoid">
        <h4 className="font-bold text-blue-800 mb-3">🎯 Draft Position #{draftPosition} Strategy</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <div className="font-medium text-blue-700 mb-1">Round 1-3 Strategy:</div>
            <ul className="text-blue-600 space-y-1">
              <li>• Round 1: {getRoundStrategy(1)}</li>
              <li>• Round 2: {getRoundStrategy(2)}</li>
              <li>• Round 3: {getRoundStrategy(3)}</li>
            </ul>
          </div>
          <div>
            <div className="font-medium text-blue-700 mb-1">Key Tips:</div>
            <ul className="text-blue-600 space-y-1">
              <li>• Have 3 backup options per round</li>
              <li>• Don't reach more than 1 round early</li>
              <li>• Target handcuffs in rounds 10-12</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Player Rankings by Tier */}
      <div className="space-y-6">
        {[1, 2, 3, 4, 5].map(tier => {
          const tierPlayers = PRINTABLE_RANKINGS.filter(p => p.tier === tier);
          
          return (
            <div key={tier} className={`p-4 border rounded-lg print:break-inside-avoid ${getTierColor(tier)}`}>
              <h4 className="font-bold text-gray-800 mb-3">
                Tier {tier} - {getTierLabel(tier)} 
                <span className="text-sm font-normal ml-2">
                  (Rounds {tier === 1 ? '1-2' : tier === 2 ? '2-4' : tier === 3 ? '4-6' : tier === 4 ? '6-8' : '8-12'})
                </span>
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {tierPlayers.map((player, index) => (
                  <div key={index} className="flex justify-between items-center p-2 bg-white rounded border">
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getPositionColor(player.position)}`}>
                        {player.position}
                      </span>
                      <div>
                        <div className="font-medium text-sm">{player.name}</div>
                        <div className="text-xs text-gray-500">{player.team} • {player.notes}</div>
                      </div>
                    </div>
                    <div className="text-right text-xs">
                      <div className="font-medium">ADP: {player.adp}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Round-by-Round Strategy */}
      <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-lg print:break-inside-avoid">
        <h4 className="font-bold text-gray-800 mb-3">📋 Round-by-Round Strategy</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(round => (
            <div key={round} className="text-center">
              <div className="font-medium text-gray-700">Round {round}</div>
              <div className="text-xs text-gray-600">{getRoundStrategy(round)}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Position Targets */}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4 print:break-inside-avoid">
        {['QB', 'RB', 'WR', 'TE'].map(position => {
          const positionPlayers = PRINTABLE_RANKINGS.filter(p => p.position === position).slice(0, 8);
          
          return (
            <div key={position} className="p-3 border border-gray-200 rounded">
              <h5 className={`font-medium text-center mb-2 px-2 py-1 rounded text-sm ${getPositionColor(position)}`}>
                {position} Rankings
              </h5>
              <div className="space-y-1">
                {positionPlayers.map((player, index) => (
                  <div key={index} className="text-xs">
                    <div className="font-medium">{index + 1}. {player.name}</div>
                    <div className="text-gray-500">{player.team} • {player.adp}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Draft Notes Section */}
      <div className="mt-6 p-4 border border-gray-200 rounded-lg print:break-inside-avoid">
        <h4 className="font-bold text-gray-800 mb-3">📝 Draft Notes</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <div className="font-medium text-gray-700 mb-1">Targets:</div>
            <div className="space-y-1 text-sm">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="border-b border-gray-300 pb-1">
                  ________________________________
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="font-medium text-gray-700 mb-1">Avoid:</div>
            <div className="space-y-1 text-sm">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="border-b border-gray-300 pb-1">
                  ________________________________
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="font-medium text-gray-700 mb-1">Sleepers:</div>
            <div className="space-y-1 text-sm">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="border-b border-gray-300 pb-1">
                  ________________________________
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Print Styles */}
      <style jsx>{`
        @media print {
          .print\\:block { display: block !important; }
          .print\\:hidden { display: none !important; }
          .print\\:break-inside-avoid { break-inside: avoid; }
          body { font-size: 12px; }
          h1 { font-size: 18px; }
          h3, h4 { font-size: 14px; }
          h5 { font-size: 12px; }
        }
      `}</style>
    </div>
  );
}
