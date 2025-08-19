'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui';

interface KeeperAdjustment {
  scenario: string;
  impact: string;
  strategy: string;
  playersToTarget: string[];
  playersToAvoid: string[];
}

const KEEPER_SCENARIOS: KeeperAdjustment[] = [
  {
    scenario: "Elite RBs Kept (McCaffrey, Barkley, etc.)",
    impact: "RB position becomes thin early",
    strategy: "Pivot to WR-heavy start, target RB depth later",
    playersToTarget: ["Tyreek Hill", "Stefon Diggs", "Davante Adams", "Josh Jacobs"],
    playersToAvoid: ["Reaching for mediocre RBs early"]
  },
  {
    scenario: "Elite WRs Kept (Hill, Jefferson, etc.)",
    impact: "WR position becomes scarce",
    strategy: "Prioritize remaining elite WRs or pivot to RB",
    playersToTarget: ["Any remaining elite WR", "Christian McCaffrey", "Saquon Barkley"],
    playersToAvoid: ["Waiting too long on WR"]
  },
  {
    scenario: "Elite QBs Kept (Allen, Mahomes, etc.)",
    impact: "QB position gets thin faster",
    strategy: "Target remaining elite QBs earlier than usual",
    playersToTarget: ["Lamar Jackson", "Jalen Hurts", "Tua Tagovailoa"],
    playersToAvoid: ["Waiting until Round 8+ for QB"]
  },
  {
    scenario: "Travis Kelce Kept",
    impact: "TE advantage gone, position flattens",
    strategy: "Wait on TE or target Mark Andrews early",
    playersToTarget: ["Mark Andrews", "Late-round TE streamers"],
    playersToAvoid: ["Reaching for mid-tier TEs"]
  },
  {
    scenario: "Mix of Positions Kept",
    impact: "Normal draft flow with some gaps",
    strategy: "Stick to best player available",
    playersToTarget: ["Highest remaining players in each tier"],
    playersToAvoid: ["Overthinking the keeper impact"]
  }
];

interface PickPositionStrategy {
  position: number;
  strategy: string;
  round1Targets: string[];
  round2Strategy: string;
  advantages: string[];
  challenges: string[];
}

const PICK_POSITION_STRATEGIES: PickPositionStrategy[] = [
  {
    position: 1,
    strategy: "Get the #1 overall player, then wait 23 picks",
    round1Targets: ["Christian McCaffrey", "Best available elite RB/WR"],
    round2Strategy: "Take best available, likely need to reach slightly",
    advantages: ["First pick at elite talent", "Set the tone"],
    challenges: ["Long wait between picks", "Others react to your pick"]
  },
  {
    position: 2,
    strategy: "Get elite talent, shorter wait than #1",
    round1Targets: ["Saquon Barkley", "Tyreek Hill", "Best remaining elite"],
    round2Strategy: "Excellent value usually available",
    advantages: ["Elite talent available", "Better pick spacing", "Can react to #1"],
    challenges: ["Miss out on #1 overall", "Still long wait"]
  },
  {
    position: 3,
    strategy: "Great value position with flexibility",
    round1Targets: ["Stefon Diggs", "Josh Allen if QB run", "Best available"],
    round2Strategy: "Usually great value at this spot",
    advantages: ["Excellent value", "Can pivot based on first 2 picks"],
    challenges: ["Top 2 players gone", "Need to be decisive"]
  }
];

interface KeeperLeaguePrepProps {
  className?: string;
}

export default function KeeperLeaguePrep({ className = '' }: KeeperLeaguePrepProps) {
  const [selectedScenario, setSelectedScenario] = useState<KeeperAdjustment | null>(null);
  const [draftPosition, setDraftPosition] = useState<number>(2);

  const getCurrentPositionStrategy = (): PickPositionStrategy => {
    return PICK_POSITION_STRATEGIES.find(p => p.position === draftPosition) || PICK_POSITION_STRATEGIES[1];
  };

  const exportPrepSheet = () => {
    const prepData = {
      leagueType: "Keeper League (1 player kept)",
      draftPosition: draftPosition,
      scenarios: KEEPER_SCENARIOS,
      positionStrategy: getCurrentPositionStrategy(),
      quickReference: {
        round1Strategy: "Take best available elite player",
        round2Strategy: "Adjust based on what was kept",
        generalTips: [
          "Don't panic if your target was kept",
          "Value shifts when elite players are kept",
          "Be flexible with your strategy",
          "Target depth at scarce positions"
        ]
      },
      timestamp: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(prepData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `keeper-league-prep-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const printPrepSheet = () => {
    window.print();
  };

  const positionStrategy = getCurrentPositionStrategy();

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          🏆 Keeper League Prep (Tonight)
        </h3>
        <div className="flex space-x-2">
          <Button onClick={printPrepSheet} variant="outline" size="sm">
            🖨️ Print
          </Button>
          <Button onClick={exportPrepSheet} variant="outline" size="sm">
            📤 Export
          </Button>
        </div>
      </div>

      {/* Draft Position Selector */}
      <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h4 className="font-medium text-blue-800 mb-3">📍 Your Draft Position</h4>
        <div className="flex items-center space-x-4">
          <label className="text-sm font-medium text-blue-700">Pick Position:</label>
          <select
            value={draftPosition}
            onChange={(e) => setDraftPosition(parseInt(e.target.value))}
            className="px-3 py-2 border border-blue-300 rounded text-sm"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(pos => (
              <option key={pos} value={pos}>#{pos}</option>
            ))}
          </select>
          <div className="text-sm text-blue-600">
            (Update when you find out your position)
          </div>
        </div>
      </div>

      {/* Position Strategy */}
      <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
        <h4 className="font-medium text-green-800 mb-3">
          🎯 Pick #{draftPosition} Strategy
        </h4>
        <div className="space-y-3">
          <div>
            <strong className="text-green-700">Overall Strategy:</strong>
            <span className="ml-2 text-green-600">{positionStrategy.strategy}</span>
          </div>
          
          <div>
            <strong className="text-green-700">Round 1 Targets:</strong>
            <div className="flex flex-wrap gap-1 mt-1">
              {positionStrategy.round1Targets.map((target, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800"
                >
                  {target}
                </span>
              ))}
            </div>
          </div>

          <div>
            <strong className="text-green-700">Round 2 Strategy:</strong>
            <span className="ml-2 text-green-600">{positionStrategy.round2Strategy}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <strong className="text-green-700">Advantages:</strong>
              <ul className="text-sm text-green-600 mt-1">
                {positionStrategy.advantages.map((advantage, index) => (
                  <li key={index}>✅ {advantage}</li>
                ))}
              </ul>
            </div>
            <div>
              <strong className="text-green-700">Challenges:</strong>
              <ul className="text-sm text-green-600 mt-1">
                {positionStrategy.challenges.map((challenge, index) => (
                  <li key={index}>⚠️ {challenge}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Keeper Scenarios */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-800 mb-3">🔄 Keeper Impact Scenarios</h4>
        <div className="space-y-3">
          {KEEPER_SCENARIOS.map((scenario, index) => (
            <div
              key={index}
              onClick={() => setSelectedScenario(scenario)}
              className={`border rounded-lg p-3 cursor-pointer transition-all ${
                selectedScenario === scenario 
                  ? 'ring-2 ring-blue-500 bg-blue-50' 
                  : 'bg-white hover:shadow-md'
              }`}
            >
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium text-gray-800">{scenario.scenario}</span>
                <span className="text-xs text-gray-500">Click for details</span>
              </div>
              <div className="text-sm text-gray-600">
                <strong>Impact:</strong> {scenario.impact}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Selected Scenario Details */}
      {selectedScenario && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h4 className="font-medium text-yellow-800 mb-3">
            📋 Scenario: {selectedScenario.scenario}
          </h4>
          
          <div className="space-y-3">
            <div>
              <strong className="text-yellow-700">Strategy:</strong>
              <span className="ml-2 text-yellow-600">{selectedScenario.strategy}</span>
            </div>

            <div>
              <strong className="text-yellow-700">Players to Target:</strong>
              <div className="flex flex-wrap gap-1 mt-1">
                {selectedScenario.playersToTarget.map((player, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800"
                  >
                    {player}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <strong className="text-yellow-700">Avoid:</strong>
              <div className="flex flex-wrap gap-1 mt-1">
                {selectedScenario.playersToAvoid.map((avoid, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-red-100 text-red-800"
                  >
                    {avoid}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Reference */}
      <div className="p-4 bg-gray-50 rounded-lg">
        <h5 className="text-sm font-medium text-gray-900 mb-2">⚡ Quick Reference for Tonight</h5>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <div className="font-medium text-gray-800 mb-1">Key Strategy:</div>
            <ul className="text-gray-700 space-y-1">
              <li>• Stay flexible - adapt to keepers</li>
              <li>• Don't panic if targets are kept</li>
              <li>• Value shifts when elite players kept</li>
              <li>• Target depth at scarce positions</li>
            </ul>
          </div>
          <div>
            <div className="font-medium text-gray-800 mb-1">Draft Night Tips:</div>
            <ul className="text-gray-700 space-y-1">
              <li>• Ask about keepers when you arrive</li>
              <li>• Adjust your first 3 picks based on keepers</li>
              <li>• Have backup plans for each round</li>
              <li>• Focus on best available early</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
