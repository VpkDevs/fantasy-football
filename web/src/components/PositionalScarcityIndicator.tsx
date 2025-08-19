'use client';

import React from 'react';
import { Position } from '@/types/player';

interface ScarcityData {
  position: Position;
  scarcityLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  qualityPlayersRemaining: number;
  recommendedAction: string;
  nextTierDropoff: number;
}

interface PositionalScarcityIndicatorProps {
  scarcityData: ScarcityData[];
  className?: string;
}

const POSITION_COLORS: Record<Position, string> = {
  QB: 'red',
  RB: 'green', 
  WR: 'blue',
  TE: 'yellow',
  K: 'gray',
  DST: 'purple'
};

const SCARCITY_COLORS = {
  LOW: 'bg-green-100 text-green-800 border-green-200',
  MEDIUM: 'bg-yellow-100 text-yellow-800 border-yellow-200', 
  HIGH: 'bg-orange-100 text-orange-800 border-orange-200',
  CRITICAL: 'bg-red-100 text-red-800 border-red-200'
};

const SCARCITY_ICONS = {
  LOW: '✅',
  MEDIUM: '⚠️',
  HIGH: '🔥',
  CRITICAL: '🚨'
};

export default function PositionalScarcityIndicator({ 
  scarcityData, 
  className = '' 
}: PositionalScarcityIndicatorProps) {
  const sortedData = scarcityData.sort((a, b) => {
    const scarcityOrder = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
    return scarcityOrder[b.scarcityLevel] - scarcityOrder[a.scarcityLevel];
  });

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Positional Scarcity Analysis
      </h3>
      
      <div className="space-y-4">
        {sortedData.map((data) => (
          <div
            key={data.position}
            className={`border rounded-lg p-4 ${SCARCITY_COLORS[data.scarcityLevel]}`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <span className="text-lg">{SCARCITY_ICONS[data.scarcityLevel]}</span>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${POSITION_COLORS[data.position]}-100 text-${POSITION_COLORS[data.position]}-800`}>
                  {data.position}
                </span>
                <span className="font-semibold">{data.scarcityLevel} Scarcity</span>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium">
                  {data.qualityPlayersRemaining} quality players left
                </div>
                {data.nextTierDropoff > 0 && (
                  <div className="text-xs text-gray-600">
                    Next tier: -{data.nextTierDropoff.toFixed(1)} pts
                  </div>
                )}
              </div>
            </div>
            
            <div className="text-sm">
              <strong>Recommendation:</strong> {data.recommendedAction}
            </div>
            
            {/* Visual scarcity bar */}
            <div className="mt-3">
              <div className="flex justify-between text-xs text-gray-600 mb-1">
                <span>Scarcity Level</span>
                <span>{data.scarcityLevel}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    data.scarcityLevel === 'CRITICAL' ? 'bg-red-500' :
                    data.scarcityLevel === 'HIGH' ? 'bg-orange-500' :
                    data.scarcityLevel === 'MEDIUM' ? 'bg-yellow-500' :
                    'bg-green-500'
                  }`}
                  style={{
                    width: `${
                      data.scarcityLevel === 'CRITICAL' ? 90 :
                      data.scarcityLevel === 'HIGH' ? 70 :
                      data.scarcityLevel === 'MEDIUM' ? 50 :
                      25
                    }%`
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Summary */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="text-sm font-medium text-gray-900 mb-2">Draft Strategy Summary</h4>
        <div className="text-sm text-gray-700 space-y-1">
          {sortedData.filter(d => d.scarcityLevel === 'CRITICAL').length > 0 && (
            <div className="text-red-700">
              🚨 <strong>URGENT:</strong> {sortedData.filter(d => d.scarcityLevel === 'CRITICAL').map(d => d.position).join(', ')} positions are critically scarce!
            </div>
          )}
          {sortedData.filter(d => d.scarcityLevel === 'HIGH').length > 0 && (
            <div className="text-orange-700">
              🔥 <strong>SOON:</strong> Consider drafting {sortedData.filter(d => d.scarcityLevel === 'HIGH').map(d => d.position).join(', ')} in next few rounds
            </div>
          )}
          {sortedData.filter(d => d.scarcityLevel === 'LOW').length > 0 && (
            <div className="text-green-700">
              ✅ <strong>SAFE:</strong> {sortedData.filter(d => d.scarcityLevel === 'LOW').map(d => d.position).join(', ')} have good depth remaining
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
