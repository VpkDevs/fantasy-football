'use client';

import React, { useState } from 'react';
import { EnhancedPlayer } from '@/types/player';
import { Button } from '@/components/ui';

interface DraftRecapSummaryProps {
  userRoster: EnhancedPlayer[];
  totalRounds: number;
  leagueSize: number;
  className?: string;
}

interface RosterAnalysis {
  totalProjectedPoints: number;
  averageADP: number;
  positionBreakdown: Record<string, number>;
  strengthsAndWeaknesses: {
    strengths: string[];
    weaknesses: string[];
  };
  draftStrategy: string;
  keyPicks: {
    steals: EnhancedPlayer[];
    reaches: EnhancedPlayer[];
    sleepers: EnhancedPlayer[];
  };
}

export default function DraftRecapSummary({ 
  userRoster, 
  totalRounds, 
  leagueSize,
  className = '' 
}: DraftRecapSummaryProps) {
  const [showDetails, setShowDetails] = useState(false);

  const analyzeRoster = (): RosterAnalysis => {
    if (userRoster.length === 0) {
      return {
        totalProjectedPoints: 0,
        averageADP: 0,
        positionBreakdown: {},
        strengthsAndWeaknesses: { strengths: [], weaknesses: [] },
        draftStrategy: 'No picks made',
        keyPicks: { steals: [], reaches: [], sleepers: [] }
      };
    }

    // Calculate total projected points
    const totalProjectedPoints = userRoster.reduce((sum, player) => 
      sum + player.projections.fantasy_points, 0
    );

    // Calculate average ADP
    const averageADP = userRoster.reduce((sum, player) => 
      sum + player.rankings.adp, 0) / userRoster.length;

    // Position breakdown
    const positionBreakdown = userRoster.reduce((acc, player) => {
      acc[player.position] = (acc[player.position] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Identify key picks
    const keyPicks = {
      steals: userRoster.filter(p => {
        const pickNumber = userRoster.indexOf(p) + 1;
        const expectedPick = (pickNumber - 1) * leagueSize + Math.ceil(leagueSize / 2);
        return p.rankings.adp > expectedPick + 12;
      }),
      reaches: userRoster.filter(p => {
        const pickNumber = userRoster.indexOf(p) + 1;
        const expectedPick = (pickNumber - 1) * leagueSize + Math.ceil(leagueSize / 2);
        return p.rankings.adp < expectedPick - 12;
      }),
      sleepers: userRoster.filter(p => 
        p.rankings.adp > 100 && p.analytics.ceiling_score > 75
      )
    };

    // Analyze strengths and weaknesses
    const strengthsAndWeaknesses = analyzeStrengthsWeaknesses(positionBreakdown, userRoster);

    // Determine draft strategy
    const draftStrategy = determineDraftStrategy(positionBreakdown, userRoster);

    return {
      totalProjectedPoints,
      averageADP,
      positionBreakdown,
      strengthsAndWeaknesses,
      draftStrategy,
      keyPicks
    };
  };

  const analyzeStrengthsWeaknesses = (
    positions: Record<string, number>, 
    roster: EnhancedPlayer[]
  ): { strengths: string[]; weaknesses: string[] } => {
    const strengths: string[] = [];
    const weaknesses: string[] = [];

    // Position analysis
    if (positions.RB >= 4) strengths.push('Strong RB depth');
    if (positions.WR >= 5) strengths.push('Excellent WR corps');
    if (positions.QB >= 2) strengths.push('QB security');
    
    if (positions.RB < 3) weaknesses.push('Thin at RB');
    if (positions.WR < 4) weaknesses.push('Need more WR depth');
    if (!positions.TE) weaknesses.push('No TE drafted');
    if (!positions.QB) weaknesses.push('No QB drafted');

    // Quality analysis
    const elitePlayers = roster.filter(p => p.rankings.overall_rank <= 24);
    if (elitePlayers.length >= 3) strengths.push('Multiple elite players');
    
    const consistentPlayers = roster.filter(p => p.analytics.consistency_score > 80);
    if (consistentPlayers.length >= 4) strengths.push('High-floor roster');

    const upsidePlayers = roster.filter(p => p.analytics.ceiling_score > 85);
    if (upsidePlayers.length >= 3) strengths.push('High-ceiling potential');

    return { strengths, weaknesses };
  };

  const determineDraftStrategy = (
    positions: Record<string, number>, 
    roster: EnhancedPlayer[]
  ): string => {
    const rbCount = positions.RB || 0;
    const wrCount = positions.WR || 0;
    const qbCount = positions.QB || 0;

    if (rbCount > wrCount + 1) return 'RB-Heavy Strategy';
    if (wrCount > rbCount + 1) return 'WR-Heavy Strategy';
    if (qbCount >= 2 && roster.length <= 8) return 'Early QB Strategy';
    
    const earlyTE = roster.find(p => p.position === 'TE' && p.rankings.position_rank <= 5);
    if (earlyTE) return 'Elite TE Strategy';
    
    return 'Balanced Approach';
  };

  const getGradeColor = (points: number): string => {
    if (points >= 1800) return 'text-green-600';
    if (points >= 1600) return 'text-blue-600';
    if (points >= 1400) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getGradeLetter = (points: number): string => {
    if (points >= 1800) return 'A';
    if (points >= 1700) return 'B+';
    if (points >= 1600) return 'B';
    if (points >= 1500) return 'B-';
    if (points >= 1400) return 'C+';
    if (points >= 1300) return 'C';
    return 'C-';
  };

  const exportDraft = () => {
    const analysis = analyzeRoster();
    const exportData = {
      roster: userRoster.map(p => ({
        name: p.name,
        position: p.position,
        team: p.team,
        adp: p.rankings.adp,
        projectedPoints: p.projections.fantasy_points
      })),
      analysis,
      timestamp: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fantasy-draft-recap-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (userRoster.length === 0) {
    return (
      <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          📊 Draft Recap
        </h3>
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-2">📋</div>
          <p>No players drafted yet</p>
          <p className="text-sm mt-1">Your draft recap will appear here</p>
        </div>
      </div>
    );
  }

  const analysis = analyzeRoster();
  const isDraftComplete = userRoster.length >= totalRounds;

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          📊 Draft Recap {isDraftComplete && '(Complete!)'}
        </h3>
        <div className="flex space-x-2">
          <Button
            onClick={() => setShowDetails(!showDetails)}
            variant="outline"
            size="sm"
          >
            {showDetails ? 'Hide' : 'Show'} Details
          </Button>
          <Button
            onClick={exportDraft}
            variant="outline"
            size="sm"
          >
            📤 Export
          </Button>
        </div>
      </div>

      {/* Overall Grade */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex justify-between items-center">
          <div>
            <h4 className="font-medium text-gray-800">Overall Draft Grade</h4>
            <p className="text-sm text-gray-600">Based on projected points and value</p>
          </div>
          <div className="text-right">
            <div className={`text-3xl font-bold ${getGradeColor(analysis.totalProjectedPoints)}`}>
              {getGradeLetter(analysis.totalProjectedPoints)}
            </div>
            <div className="text-sm text-gray-600">
              {analysis.totalProjectedPoints.toFixed(0)} proj pts
            </div>
          </div>
        </div>
      </div>

      {/* Key Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="text-center p-3 bg-blue-50 rounded-lg">
          <div className="text-2xl font-bold text-blue-600">{userRoster.length}</div>
          <div className="text-sm text-gray-600">Players Drafted</div>
        </div>
        <div className="text-center p-3 bg-green-50 rounded-lg">
          <div className="text-2xl font-bold text-green-600">{analysis.averageADP.toFixed(1)}</div>
          <div className="text-sm text-gray-600">Avg ADP</div>
        </div>
        <div className="text-center p-3 bg-purple-50 rounded-lg">
          <div className="text-2xl font-bold text-purple-600">{analysis.keyPicks.steals.length}</div>
          <div className="text-sm text-gray-600">Steals</div>
        </div>
        <div className="text-center p-3 bg-orange-50 rounded-lg">
          <div className="text-2xl font-bold text-orange-600">{analysis.keyPicks.sleepers.length}</div>
          <div className="text-sm text-gray-600">Sleepers</div>
        </div>
      </div>

      {/* Position Breakdown */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-800 mb-3">Position Breakdown</h4>
        <div className="flex flex-wrap gap-2">
          {Object.entries(analysis.positionBreakdown).map(([position, count]) => (
            <span
              key={position}
              className={`px-3 py-1 rounded-full text-sm font-medium ${
                position === 'QB' ? 'bg-red-100 text-red-800' :
                position === 'RB' ? 'bg-green-100 text-green-800' :
                position === 'WR' ? 'bg-blue-100 text-blue-800' :
                position === 'TE' ? 'bg-yellow-100 text-yellow-800' :
                'bg-gray-100 text-gray-800'
              }`}
            >
              {count} {position}
            </span>
          ))}
        </div>
      </div>

      {/* Strategy & Analysis */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div>
          <h4 className="font-medium text-gray-800 mb-2">Draft Strategy</h4>
          <p className="text-sm text-gray-700 bg-blue-50 p-3 rounded">
            {analysis.draftStrategy}
          </p>
        </div>
        <div>
          <h4 className="font-medium text-gray-800 mb-2">Key Picks</h4>
          <div className="text-sm space-y-1">
            {analysis.keyPicks.steals.length > 0 && (
              <div className="text-green-700">
                💎 Steals: {analysis.keyPicks.steals.map(p => p.name).join(', ')}
              </div>
            )}
            {analysis.keyPicks.sleepers.length > 0 && (
              <div className="text-purple-700">
                🚀 Sleepers: {analysis.keyPicks.sleepers.map(p => p.name).join(', ')}
              </div>
            )}
            {analysis.keyPicks.reaches.length > 0 && (
              <div className="text-orange-700">
                ⚠️ Reaches: {analysis.keyPicks.reaches.map(p => p.name).join(', ')}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Detailed Analysis */}
      {showDetails && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-800 mb-2">💪 Strengths</h4>
              {analysis.strengthsAndWeaknesses.strengths.length > 0 ? (
                <ul className="text-sm text-green-700 space-y-1">
                  {analysis.strengthsAndWeaknesses.strengths.map((strength, index) => (
                    <li key={index}>✅ {strength}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-500 italic">No major strengths identified</p>
              )}
            </div>
            <div>
              <h4 className="font-medium text-gray-800 mb-2">⚠️ Areas to Address</h4>
              {analysis.strengthsAndWeaknesses.weaknesses.length > 0 ? (
                <ul className="text-sm text-red-700 space-y-1">
                  {analysis.strengthsAndWeaknesses.weaknesses.map((weakness, index) => (
                    <li key={index}>❌ {weakness}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-500 italic">No major weaknesses identified</p>
              )}
            </div>
          </div>

          {/* Full Roster */}
          <div>
            <h4 className="font-medium text-gray-800 mb-3">Complete Roster</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {userRoster.map((player, index) => (
                <div key={player.id} className="flex justify-between items-center p-2 bg-gray-50 rounded text-sm">
                  <div>
                    <span className="font-medium">{player.name}</span>
                    <span className="text-gray-500 ml-2">({player.position}, {player.team})</span>
                  </div>
                  <div className="text-right">
                    <div>{player.projections.fantasy_points.toFixed(1)} pts</div>
                    <div className="text-xs text-gray-500">ADP: {player.rankings.adp.toFixed(1)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {isDraftComplete && (
        <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <h4 className="font-medium text-green-800 mb-2">🎉 Draft Complete!</h4>
          <p className="text-sm text-green-700">
            Great job! Your draft is finished. Consider sharing your results or start preparing for the season.
          </p>
        </div>
      )}
    </div>
  );
}
