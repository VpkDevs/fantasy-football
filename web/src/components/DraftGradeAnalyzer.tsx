'use client';

import React, { useState, useEffect } from 'react';
import { EnhancedPlayer, Position } from '@/types/player';

interface DraftGrade {
  overallGrade: 'A+' | 'A' | 'A-' | 'B+' | 'B' | 'B-' | 'C+' | 'C' | 'C-' | 'D+' | 'D' | 'F';
  overallScore: number;
  positionGrades: Record<Position, { grade: string; score: number; analysis: string }>;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  draftStrategy: string;
  projectedFinish: string;
}

interface DraftGradeAnalyzerProps {
  userRoster: EnhancedPlayer[];
  currentRound: number;
  totalRounds?: number;
  className?: string;
}

export default function DraftGradeAnalyzer({ 
  userRoster, 
  currentRound, 
  totalRounds = 16,
  className = '' 
}: DraftGradeAnalyzerProps) {
  const [draftGrade, setDraftGrade] = useState<DraftGrade | null>(null);

  useEffect(() => {
    if (userRoster.length > 0) {
      calculateDraftGrade();
    }
  }, [userRoster, currentRound]);

  const calculateDraftGrade = () => {
    const grade = analyzeDraft();
    setDraftGrade(grade);
  };

  const analyzeDraft = (): DraftGrade => {
    let totalScore = 0;
    const positionGrades: Record<Position, { grade: string; score: number; analysis: string }> = {} as Record<Position, { grade: string; score: number; analysis: string }>;
    const strengths: string[] = [];
    const weaknesses: string[] = [];
    const recommendations: string[] = [];

    // Analyze each position
    const positions: Position[] = ['QB', 'RB', 'WR', 'TE', 'K', 'DST'];
    positions.forEach(position => {
      const positionAnalysis = analyzePosition(position);
      positionGrades[position] = positionAnalysis;
      totalScore += positionAnalysis.score;
    });

    // Calculate overall score (out of 100)
    const overallScore = Math.round(totalScore / positions.length);
    const overallGrade = getLetterGrade(overallScore);

    // Identify strengths and weaknesses
    Object.entries(positionGrades).forEach(([pos, analysis]) => {
      if (analysis.score >= 85) {
        strengths.push(`Strong ${pos} corps`);
      } else if (analysis.score <= 60) {
        weaknesses.push(`Weak ${pos} depth`);
      }
    });

    // Generate recommendations
    generateRecommendations(positionGrades, currentRound, recommendations);

    // Determine draft strategy
    const draftStrategy = identifyDraftStrategy();

    // Project finish
    const projectedFinish = projectFinish(overallScore);

    return {
      overallGrade,
      overallScore,
      positionGrades,
      strengths,
      weaknesses,
      recommendations,
      draftStrategy,
      projectedFinish
    };
  };

  const analyzePosition = (position: Position): { grade: string; score: number; analysis: string } => {
    const positionPlayers = userRoster.filter(p => p.position === position);
    let score = 0;
    let analysis = '';

    if (positionPlayers.length === 0) {
      // No players at position
      if (position === 'K' && currentRound < 15) {
        score = 70; // OK to not have kicker yet
        analysis = 'No kicker drafted yet - appropriate timing';
      } else if (position === 'DST' && currentRound < 13) {
        score = 70; // OK to not have defense yet
        analysis = 'No defense drafted yet - appropriate timing';
      } else {
        score = 30;
        analysis = `No ${position} drafted - major need`;
      }
    } else {
      // Analyze drafted players at position
      const avgRank = positionPlayers.reduce((sum, p) => sum + p.rankings.position_rank, 0) / positionPlayers.length;
      const totalProjection = positionPlayers.reduce((sum, p) => sum + p.projections.fantasy_points, 0);
      
      // Position-specific analysis
      switch (position) {
        case 'QB':
          score = analyzeQBPosition(positionPlayers, avgRank);
          analysis = `${positionPlayers.length} QB(s), avg rank: ${avgRank.toFixed(1)}`;
          break;
        case 'RB':
          score = analyzeRBPosition(positionPlayers, avgRank);
          analysis = `${positionPlayers.length} RB(s), avg rank: ${avgRank.toFixed(1)}`;
          break;
        case 'WR':
          score = analyzeWRPosition(positionPlayers, avgRank);
          analysis = `${positionPlayers.length} WR(s), avg rank: ${avgRank.toFixed(1)}`;
          break;
        case 'TE':
          score = analyzeTEPosition(positionPlayers, avgRank);
          analysis = `${positionPlayers.length} TE(s), avg rank: ${avgRank.toFixed(1)}`;
          break;
        case 'K':
          score = positionPlayers.length > 0 ? 75 : 50;
          analysis = positionPlayers.length > 0 ? 'Kicker drafted' : 'No kicker';
          break;
        case 'DST':
          score = positionPlayers.length > 0 ? 75 : 50;
          analysis = positionPlayers.length > 0 ? 'Defense drafted' : 'No defense';
          break;
      }
    }

    return {
      grade: getLetterGrade(score),
      score,
      analysis
    };
  };

  const analyzeQBPosition = (qbs: EnhancedPlayer[], avgRank: number): number => {
    if (qbs.length === 0) return 30;
    if (qbs.length === 1) {
      if (avgRank <= 5) return 95; // Elite QB
      if (avgRank <= 12) return 85; // Solid QB1
      if (avgRank <= 20) return 70; // Streaming option
      return 50; // Weak QB
    }
    if (qbs.length === 2) {
      if (avgRank <= 8) return 90; // Great QB depth
      if (avgRank <= 15) return 80; // Good depth
      return 70; // Adequate depth
    }
    return 60; // Too many QBs
  };

  const analyzeRBPosition = (rbs: EnhancedPlayer[], avgRank: number): number => {
    if (rbs.length < 2) return 40; // Need at least 2 RBs
    if (rbs.length === 2) {
      if (avgRank <= 12) return 95; // Two RB1s
      if (avgRank <= 20) return 85; // RB1 + RB2
      if (avgRank <= 30) return 75; // Two RB2s
      return 60; // Weak RB corps
    }
    if (rbs.length <= 4) {
      if (avgRank <= 15) return 90; // Great depth
      if (avgRank <= 25) return 80; // Good depth
      return 70; // Adequate depth
    }
    return 75; // Good depth but maybe too many
  };

  const analyzeWRPosition = (wrs: EnhancedPlayer[], avgRank: number): number => {
    if (wrs.length < 2) return 40; // Need at least 2 WRs
    if (wrs.length <= 3) {
      if (avgRank <= 12) return 95; // Elite WR corps
      if (avgRank <= 24) return 85; // Strong WR corps
      if (avgRank <= 36) return 75; // Solid WR corps
      return 60; // Weak WR corps
    }
    if (wrs.length <= 5) {
      if (avgRank <= 20) return 90; // Great WR depth
      if (avgRank <= 30) return 80; // Good depth
      return 70; // Adequate depth
    }
    return 75; // Good depth
  };

  const analyzeTEPosition = (tes: EnhancedPlayer[], avgRank: number): number => {
    if (tes.length === 0) return 30;
    if (tes.length === 1) {
      if (avgRank <= 3) return 95; // Elite TE
      if (avgRank <= 8) return 85; // Top TE1
      if (avgRank <= 12) return 75; // Solid TE1
      return 60; // Streaming TE
    }
    if (tes.length === 2) {
      if (avgRank <= 6) return 90; // Great TE depth
      return 75; // Good depth
    }
    return 70; // Too many TEs
  };

  const generateRecommendations = (
    positionGrades: Record<Position, { grade: string; score: number; analysis: string }>,
    round: number,
    recommendations: string[]
  ) => {
    // Position-specific recommendations
    if (positionGrades.QB.score < 70 && round <= 8) {
      recommendations.push('Target a QB in next few rounds');
    }
    if (positionGrades.RB.score < 70) {
      recommendations.push('Need more RB depth - prioritize handcuffs');
    }
    if (positionGrades.WR.score < 70) {
      recommendations.push('WR corps needs improvement - target upside plays');
    }
    if (positionGrades.TE.score < 70 && round <= 10) {
      recommendations.push('Consider upgrading TE position');
    }
    if (round >= 13 && positionGrades.DST.score < 70) {
      recommendations.push('Time to draft a defense');
    }
    if (round >= 15 && positionGrades.K.score < 70) {
      recommendations.push('Draft a kicker in final rounds');
    }

    // General recommendations
    if (recommendations.length === 0) {
      recommendations.push('Solid draft so far - focus on best player available');
    }
  };

  const identifyDraftStrategy = (): string => {
    const rbCount = userRoster.filter(p => p.position === 'RB').length;
    const wrCount = userRoster.filter(p => p.position === 'WR').length;
    const qbCount = userRoster.filter(p => p.position === 'QB').length;
    const teCount = userRoster.filter(p => p.position === 'TE').length;

    if (rbCount >= wrCount + 2) return 'RB Heavy Strategy';
    if (wrCount >= rbCount + 2) return 'WR Heavy Strategy';
    if (qbCount >= 2 && currentRound <= 8) return 'Early QB Strategy';
    if (teCount >= 1 && userRoster.find(p => p.position === 'TE')?.rankings.position_rank <= 3) {
      return 'Elite TE Strategy';
    }
    return 'Balanced Strategy';
  };

  const projectFinish = (score: number): string => {
    if (score >= 90) return '1st-3rd place (Championship contender)';
    if (score >= 80) return '2nd-5th place (Playoff team)';
    if (score >= 70) return '4th-8th place (Bubble team)';
    if (score >= 60) return '6th-10th place (Middle of pack)';
    return '8th-12th place (Needs work)';
  };

  const getLetterGrade = (score: number): string => {
    if (score >= 97) return 'A+';
    if (score >= 93) return 'A';
    if (score >= 90) return 'A-';
    if (score >= 87) return 'B+';
    if (score >= 83) return 'B';
    if (score >= 80) return 'B-';
    if (score >= 77) return 'C+';
    if (score >= 73) return 'C';
    if (score >= 70) return 'C-';
    if (score >= 67) return 'D+';
    if (score >= 60) return 'D';
    return 'F';
  };

  const getGradeColor = (grade: string): string => {
    if (grade.startsWith('A')) return 'text-green-600';
    if (grade.startsWith('B')) return 'text-blue-600';
    if (grade.startsWith('C')) return 'text-yellow-600';
    if (grade.startsWith('D')) return 'text-orange-600';
    return 'text-red-600';
  };

  if (!draftGrade || userRoster.length === 0) {
    return (
      <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          📊 Draft Grade Analysis
        </h3>
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-2">📋</div>
          <p>Draft some players to see your grade!</p>
          <p className="text-sm mt-1">Analysis will appear after your first few picks.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          📊 Draft Grade Analysis
        </h3>
        <div className="text-right">
          <div className={`text-3xl font-bold ${getGradeColor(draftGrade.overallGrade)}`}>
            {draftGrade.overallGrade}
          </div>
          <div className="text-sm text-gray-600">
            {draftGrade.overallScore}/100
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {/* Overall Summary */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium text-gray-800 mb-2">Draft Strategy</h4>
              <p className="text-sm text-gray-700">{draftGrade.draftStrategy}</p>
            </div>
            <div>
              <h4 className="font-medium text-gray-800 mb-2">Projected Finish</h4>
              <p className="text-sm text-gray-700">{draftGrade.projectedFinish}</p>
            </div>
          </div>
        </div>

        {/* Position Grades */}
        <div>
          <h4 className="font-medium text-gray-800 mb-4">Position Grades</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {Object.entries(draftGrade.positionGrades).map(([position, analysis]) => (
              <div key={position} className="p-3 border rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium">{position}</span>
                  <span className={`font-bold ${getGradeColor(analysis.grade)}`}>
                    {analysis.grade}
                  </span>
                </div>
                <div className="text-xs text-gray-600">
                  {analysis.analysis}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Strengths and Weaknesses */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Strengths */}
          <div>
            <h4 className="font-medium text-gray-800 mb-3">💪 Strengths</h4>
            {draftGrade.strengths.length > 0 ? (
              <div className="space-y-2">
                {draftGrade.strengths.map((strength, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <span className="text-green-600">✅</span>
                    <span className="text-sm text-gray-700">{strength}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-gray-500 italic">
                No major strengths identified yet
              </div>
            )}
          </div>

          {/* Weaknesses */}
          <div>
            <h4 className="font-medium text-gray-800 mb-3">⚠️ Weaknesses</h4>
            {draftGrade.weaknesses.length > 0 ? (
              <div className="space-y-2">
                {draftGrade.weaknesses.map((weakness, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <span className="text-red-600">❌</span>
                    <span className="text-sm text-gray-700">{weakness}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-gray-500 italic">
                No major weaknesses identified
              </div>
            )}
          </div>
        </div>

        {/* Recommendations */}
        <div>
          <h4 className="font-medium text-gray-800 mb-3">🎯 Recommendations</h4>
          <div className="space-y-2">
            {draftGrade.recommendations.map((rec, index) => (
              <div key={index} className="flex items-start space-x-2">
                <span className="text-blue-600 mt-0.5">💡</span>
                <span className="text-sm text-gray-700">{rec}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Progress Bar */}
        <div>
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Draft Progress</span>
            <span>Round {currentRound} of {totalRounds}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(currentRound / totalRounds) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}