'use client';

import React, { useState } from 'react';
import { LEAGUE_1_STRATEGY, LEAGUE_1_POSITION_ADVICE, LEAGUE_1_CHECKLIST } from '@/data/league1-custom-strategy';

interface League1CustomStrategyProps {
  currentRound: number;
  draftPosition?: number;
  className?: string;
}

export default function League1CustomStrategy({ 
  currentRound, 
  draftPosition,
  className = '' 
}: League1CustomStrategyProps) {
  const [activeSection, setActiveSection] = useState<'strategy' | 'targets' | 'checklist'>('strategy');

  const getCurrentRoundStrategy = () => {
    return LEAGUE_1_STRATEGY.roundStrategy.find(r => r.round === currentRound) || 
           LEAGUE_1_STRATEGY.roundStrategy[LEAGUE_1_STRATEGY.roundStrategy.length - 1];
  };

  const getUpcomingRounds = () => {
    return LEAGUE_1_STRATEGY.roundStrategy.filter(r => r.round >= currentRound && r.round <= currentRound + 2);
  };

  const currentStrategy = getCurrentRoundStrategy();
  const upcomingRounds = getUpcomingRounds();

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          🎯 League #1 Custom Strategy
        </h3>
        <div className="text-sm text-gray-600">
          Round {currentRound} • {LEAGUE_1_STRATEGY.scoringFormat.toUpperCase()} Scoring
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex space-x-4 mb-6 border-b border-gray-200">
        {[
          { id: 'strategy', label: 'Round Strategy', icon: '📋' },
          { id: 'targets', label: 'Target Players', icon: '🎯' },
          { id: 'checklist', label: 'Draft Checklist', icon: '✅' }
        ].map((section) => (
          <button
            key={section.id}
            onClick={() => setActiveSection(section.id as any)}
            className={`pb-2 px-1 border-b-2 font-medium text-sm ${
              activeSection === section.id
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <span className="mr-2">{section.icon}</span>
            {section.label}
          </button>
        ))}
      </div>

      {/* Current Round Strategy */}
      {activeSection === 'strategy' && (
        <div className="space-y-6">
          {/* Current Round Focus */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="font-medium text-blue-800 mb-3">
              🎯 Round {currentRound} Strategy
            </h4>
            <div className="space-y-3">
              <div>
                <strong className="text-blue-700">Focus:</strong>
                <span className="ml-2 text-blue-600">{currentStrategy.strategy}</span>
              </div>
              
              <div>
                <strong className="text-blue-700">Primary Targets:</strong>
                <div className="flex flex-wrap gap-1 mt-1">
                  {currentStrategy.primaryTargets.map((target, index) => (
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
                <strong className="text-blue-700">Fallback Options:</strong>
                <div className="flex flex-wrap gap-1 mt-1">
                  {currentStrategy.fallbackOptions.map((fallback, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-800"
                    >
                      {fallback}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-2 bg-blue-100 rounded text-sm text-blue-700">
                <strong>Notes:</strong> {currentStrategy.notes}
              </div>
            </div>
          </div>

          {/* Upcoming Rounds Preview */}
          <div>
            <h4 className="font-medium text-gray-800 mb-3">📅 Upcoming Rounds</h4>
            <div className="space-y-3">
              {upcomingRounds.slice(1).map((round) => (
                <div key={round.round} className="border border-gray-200 rounded p-3">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium text-gray-700">Round {round.round}</span>
                    <span className="text-sm text-gray-500">{round.strategy}</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    <strong>Targets:</strong> {round.primaryTargets.join(', ')}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Position-Specific Advice */}
          <div>
            <h4 className="font-medium text-gray-800 mb-3">📊 Position Advice</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(LEAGUE_1_POSITION_ADVICE).map(([position, advice]) => (
                <div key={position} className="border border-gray-200 rounded p-3">
                  <div className="flex items-center mb-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium mr-2 ${
                      position === 'QB' ? 'bg-red-100 text-red-800' :
                      position === 'RB' ? 'bg-green-100 text-green-800' :
                      position === 'WR' ? 'bg-blue-100 text-blue-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {position}
                    </span>
                    <span className="font-medium text-gray-700">{advice.rounds}</span>
                  </div>
                  <div className="text-sm text-gray-600 mb-2">
                    <strong>Strategy:</strong> {advice.strategy}
                  </div>
                  <div className="text-sm text-gray-600 mb-2">
                    <strong>Top Targets:</strong> {advice.targets.join(', ')}
                  </div>
                  <div className="text-xs text-gray-500 italic">
                    {advice.notes}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Target Players */}
      {activeSection === 'targets' && (
        <div className="space-y-4">
          <h4 className="font-medium text-gray-800">🎯 Priority Target Players</h4>
          
          {['HIGH', 'MEDIUM', 'LOW'].map(priority => {
            const targets = LEAGUE_1_STRATEGY.targetPlayers.filter(t => t.priority === priority);
            if (targets.length === 0) return null;

            return (
              <div key={priority}>
                <h5 className={`text-sm font-medium mb-2 ${
                  priority === 'HIGH' ? 'text-red-700' :
                  priority === 'MEDIUM' ? 'text-yellow-700' :
                  'text-green-700'
                }`}>
                  {priority} Priority
                </h5>
                <div className="space-y-2">
                  {targets.map((target, index) => (
                    <div key={index} className="border border-gray-200 rounded p-3">
                      <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">{target.playerName}</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            target.position === 'QB' ? 'bg-red-100 text-red-800' :
                            target.position === 'RB' ? 'bg-green-100 text-green-800' :
                            target.position === 'WR' ? 'bg-blue-100 text-blue-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {target.position}
                          </span>
                        </div>
                        <div className="text-sm text-gray-500">
                          Rounds {target.targetRounds.join(', ')}
                        </div>
                      </div>
                      <div className="text-sm text-gray-600">
                        {target.reasoning}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {/* Players to Avoid */}
          <div className="mt-6">
            <h5 className="text-sm font-medium text-red-700 mb-2">❌ Avoid Early</h5>
            <div className="space-y-2">
              {LEAGUE_1_STRATEGY.avoidPlayers.map((avoid, index) => (
                <div key={index} className="border border-red-200 rounded p-3 bg-red-50">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-medium text-red-800">{avoid.playerName}</span>
                    <span className="text-xs text-red-600">{avoid.position}</span>
                  </div>
                  <div className="text-sm text-red-700 mb-1">
                    {avoid.reasoning}
                  </div>
                  <div className="text-xs text-red-600">
                    <strong>Instead:</strong> {avoid.alternativeOptions.join(', ')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Draft Checklist */}
      {activeSection === 'checklist' && (
        <div className="space-y-4">
          <h4 className="font-medium text-gray-800">✅ Draft Day Checklist</h4>
          <div className="space-y-2">
            {LEAGUE_1_CHECKLIST.map((item, index) => (
              <div key={index} className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  className="rounded border-gray-300"
                  id={`checklist-${index}`}
                />
                <label
                  htmlFor={`checklist-${index}`}
                  className="text-sm text-gray-700 cursor-pointer"
                >
                  {item.replace('✅ ', '')}
                </label>
              </div>
            ))}
          </div>

          {/* Quick Stats */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h5 className="text-sm font-medium text-gray-900 mb-2">📊 League #1 Quick Stats</h5>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="font-medium">League Size:</div>
                <div className="text-gray-600">{LEAGUE_1_STRATEGY.totalTeams} teams</div>
              </div>
              <div>
                <div className="font-medium">Scoring:</div>
                <div className="text-gray-600">{LEAGUE_1_STRATEGY.scoringFormat.toUpperCase()}</div>
              </div>
              <div>
                <div className="font-medium">High Priority Targets:</div>
                <div className="text-gray-600">{LEAGUE_1_STRATEGY.targetPlayers.filter(t => t.priority === 'HIGH').length} players</div>
              </div>
              <div>
                <div className="font-medium">Draft Position:</div>
                <div className="text-gray-600">{draftPosition ? `Pick ${draftPosition}` : 'TBD'}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
