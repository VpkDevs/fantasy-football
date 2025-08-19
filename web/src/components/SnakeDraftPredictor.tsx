'use client';

import React from 'react';

interface SnakeDraftPredictorProps {
  currentPick: number;
  totalTeams: number;
  userTeam: number;
  totalRounds?: number;
  className?: string;
}

interface PickPrediction {
  round: number;
  pick: number;
  pickInRound: number;
  picksUntil: number;
  isUserPick: boolean;
}

export default function SnakeDraftPredictor({ 
  currentPick, 
  totalTeams, 
  userTeam, 
  totalRounds = 16,
  className = '' 
}: SnakeDraftPredictorProps) {
  
  const calculateUserPicks = (): PickPrediction[] => {
    const picks: PickPrediction[] = [];
    
    for (let round = 1; round <= totalRounds; round++) {
      let pickInRound: number;
      
      if (round % 2 === 1) {
        // Odd rounds: normal order (1, 2, 3, ..., totalTeams)
        pickInRound = userTeam;
      } else {
        // Even rounds: reverse order (totalTeams, ..., 3, 2, 1)
        pickInRound = totalTeams - userTeam + 1;
      }
      
      const overallPick = (round - 1) * totalTeams + pickInRound;
      const picksUntil = overallPick - currentPick;
      
      picks.push({
        round,
        pick: overallPick,
        pickInRound,
        picksUntil,
        isUserPick: true
      });
    }
    
    return picks.filter(p => p.pick >= currentPick);
  };

  const getNextFewPicks = (): PickPrediction[] => {
    const nextPicks: PickPrediction[] = [];
    
    for (let pick = currentPick; pick < currentPick + 20 && pick <= totalTeams * totalRounds; pick++) {
      const round = Math.ceil(pick / totalTeams);
      const pickInRound = ((pick - 1) % totalTeams) + 1;
      
      let actualPickInRound: number;
      if (round % 2 === 1) {
        actualPickInRound = pickInRound;
      } else {
        actualPickInRound = totalTeams - pickInRound + 1;
      }
      
      const isUserPick = actualPickInRound === userTeam;
      
      nextPicks.push({
        round,
        pick,
        pickInRound: actualPickInRound,
        picksUntil: pick - currentPick,
        isUserPick
      });
    }
    
    return nextPicks;
  };

  const userPicks = calculateUserPicks();
  const nextPicks = getNextFewPicks();
  const nextUserPick = userPicks[0];
  
  const getCurrentRound = (): number => {
    return Math.ceil(currentPick / totalTeams);
  };

  const getPicksUntilRoundEnd = (): number => {
    const currentRound = getCurrentRound();
    const lastPickOfRound = currentRound * totalTeams;
    return lastPickOfRound - currentPick + 1;
  };

  const getTimeEstimate = (picks: number): string => {
    const minutesPerPick = 1.5; // Assume 90 seconds per pick
    const totalMinutes = picks * minutesPerPick;
    
    if (totalMinutes < 60) {
      return `~${Math.round(totalMinutes)} min`;
    } else {
      const hours = Math.floor(totalMinutes / 60);
      const minutes = Math.round(totalMinutes % 60);
      return `~${hours}h ${minutes}m`;
    }
  };

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        🐍 Snake Draft Predictor
      </h3>

      {/* Current Status */}
      <div className="mb-6 p-4 bg-blue-50 rounded-lg">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-blue-600">{currentPick}</div>
            <div className="text-sm text-gray-600">Current Pick</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-600">{getCurrentRound()}</div>
            <div className="text-sm text-gray-600">Current Round</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-orange-600">{getPicksUntilRoundEnd()}</div>
            <div className="text-sm text-gray-600">Picks Left in Round</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-purple-600">
              {nextUserPick ? nextUserPick.picksUntil : 'Done'}
            </div>
            <div className="text-sm text-gray-600">Until Your Turn</div>
          </div>
        </div>
      </div>

      {/* Next User Pick */}
      {nextUserPick && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <h4 className="font-medium text-green-800 mb-2">🎯 Your Next Pick</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <div className="font-semibold text-green-700">Round {nextUserPick.round}</div>
              <div className="text-green-600">Pick #{nextUserPick.pick}</div>
            </div>
            <div>
              <div className="font-semibold text-green-700">{nextUserPick.pickInRound} of {totalTeams}</div>
              <div className="text-green-600">In Round</div>
            </div>
            <div>
              <div className="font-semibold text-green-700">{nextUserPick.picksUntil} picks</div>
              <div className="text-green-600">To Wait</div>
            </div>
            <div>
              <div className="font-semibold text-green-700">{getTimeEstimate(nextUserPick.picksUntil)}</div>
              <div className="text-green-600">Estimated Time</div>
            </div>
          </div>
        </div>
      )}

      {/* Next Few Picks */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-800 mb-3">📅 Next 10 Picks</h4>
        <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
          {nextPicks.slice(0, 10).map((pick, index) => (
            <div
              key={pick.pick}
              className={`text-center p-2 rounded text-xs ${
                pick.isUserPick 
                  ? 'bg-green-100 text-green-800 border-2 border-green-300 font-bold' 
                  : 'bg-gray-100 text-gray-700'
              }`}
            >
              <div className="font-medium">{pick.pick}</div>
              <div className="text-xs opacity-75">
                {pick.isUserPick ? 'YOU' : `T${pick.pickInRound}`}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* All Your Remaining Picks */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-800 mb-3">
          📋 Your Remaining Picks ({userPicks.length})
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {userPicks.slice(0, 8).map((pick, index) => (
            <div
              key={pick.pick}
              className={`p-3 rounded-lg border ${
                index === 0 
                  ? 'bg-green-50 border-green-200' 
                  : 'bg-gray-50 border-gray-200'
              }`}
            >
              <div className="flex justify-between items-center mb-1">
                <span className="font-semibold text-sm">Round {pick.round}</span>
                <span className={`text-xs px-2 py-1 rounded ${
                  index === 0 ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'
                }`}>
                  {index === 0 ? 'NEXT' : `+${pick.picksUntil}`}
                </span>
              </div>
              <div className="text-xs text-gray-600">
                Pick #{pick.pick} ({pick.pickInRound} of {totalTeams})
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {getTimeEstimate(pick.picksUntil)}
              </div>
            </div>
          ))}
        </div>
        
        {userPicks.length > 8 && (
          <div className="mt-3 text-center text-sm text-gray-500">
            ... and {userPicks.length - 8} more picks
          </div>
        )}
      </div>

      {/* Draft Strategy Based on Position */}
      <div className="p-4 bg-gray-50 rounded-lg">
        <h5 className="text-sm font-medium text-gray-900 mb-2">🎯 Position Strategy</h5>
        <div className="text-sm text-gray-700 space-y-1">
          {userTeam <= 3 && (
            <div>• <strong>Early picks:</strong> You get first crack at elite players but wait longer between picks</div>
          )}
          {userTeam >= totalTeams - 2 && (
            <div>• <strong>Late picks:</strong> You pick twice at round turns - great for stacking positions</div>
          )}
          {userTeam > 3 && userTeam < totalTeams - 2 && (
            <div>• <strong>Middle picks:</strong> Balanced approach - avoid extreme reaches and steals</div>
          )}
          <div>• <strong>Next pick in {nextUserPick?.picksUntil || 0} selections</strong> - have backup plans ready</div>
        </div>
      </div>
    </div>
  );
}
