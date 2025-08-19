'use client';

import React, { useState, useEffect } from 'react';
import { EnhancedPlayer } from '@/types/player';

interface ValueAlert {
  type: 'VALUE' | 'STEAL' | 'REACH' | 'MAJOR_REACH';
  player: EnhancedPlayer;
  currentPick: number;
  adpDifference: number;
  message: string;
  urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

interface ValueReachAlertsProps {
  availablePlayers: EnhancedPlayer[];
  currentPick: number;
  className?: string;
}

export default function ValueReachAlerts({ 
  availablePlayers, 
  currentPick, 
  className = '' 
}: ValueReachAlertsProps) {
  const [valueAlerts, setValueAlerts] = useState<ValueAlert[]>([]);

  useEffect(() => {
    analyzeValueOpportunities();
  }, [availablePlayers, currentPick]);

  const analyzeValueOpportunities = () => {
    const alerts: ValueAlert[] = [];
    
    // Analyze top available players for value/reach opportunities
    const topPlayers = availablePlayers.slice(0, 20);
    
    topPlayers.forEach(player => {
      const adpDifference = currentPick - player.rankings.adp;
      const alert = createValueAlert(player, currentPick, adpDifference);
      
      if (alert) {
        alerts.push(alert);
      }
    });

    // Sort by urgency and ADP difference
    alerts.sort((a, b) => {
      const urgencyOrder = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
      if (urgencyOrder[a.urgency] !== urgencyOrder[b.urgency]) {
        return urgencyOrder[b.urgency] - urgencyOrder[a.urgency];
      }
      return Math.abs(b.adpDifference) - Math.abs(a.adpDifference);
    });

    setValueAlerts(alerts.slice(0, 10)); // Top 10 alerts
  };

  const createValueAlert = (
    player: EnhancedPlayer, 
    pick: number, 
    adpDiff: number
  ): ValueAlert | null => {
    let type: ValueAlert['type'];
    let message: string;
    let urgency: ValueAlert['urgency'];

    if (adpDiff <= -24) {
      type = 'STEAL';
      message = `🔥 STEAL ALERT! ${player.name} available ${Math.abs(adpDiff).toFixed(0)} picks later than ADP`;
      urgency = 'CRITICAL';
    } else if (adpDiff <= -12) {
      type = 'VALUE';
      message = `💎 VALUE! ${player.name} falling ${Math.abs(adpDiff).toFixed(0)} picks past ADP`;
      urgency = 'HIGH';
    } else if (adpDiff >= 24) {
      type = 'MAJOR_REACH';
      message = `🚨 MAJOR REACH! ${player.name} going ${adpDiff.toFixed(0)} picks before ADP`;
      urgency = 'HIGH';
    } else if (adpDiff >= 12) {
      type = 'REACH';
      message = `⚠️ REACH ALERT! ${player.name} going ${adpDiff.toFixed(0)} picks early`;
      urgency = 'MEDIUM';
    } else {
      // Not significant enough for an alert
      return null;
    }

    return {
      type,
      player,
      currentPick: pick,
      adpDifference: adpDiff,
      message,
      urgency
    };
  };

  const getAlertColor = (type: ValueAlert['type']): string => {
    switch (type) {
      case 'STEAL': return 'bg-green-100 border-green-300 text-green-800';
      case 'VALUE': return 'bg-blue-100 border-blue-300 text-blue-800';
      case 'REACH': return 'bg-orange-100 border-orange-300 text-orange-800';
      case 'MAJOR_REACH': return 'bg-red-100 border-red-300 text-red-800';
      default: return 'bg-gray-100 border-gray-300 text-gray-800';
    }
  };

  const getUrgencyIcon = (urgency: ValueAlert['urgency']): string => {
    switch (urgency) {
      case 'CRITICAL': return '🚨';
      case 'HIGH': return '🔥';
      case 'MEDIUM': return '⚠️';
      case 'LOW': return 'ℹ️';
      default: return '📊';
    }
  };

  const getRecommendation = (alert: ValueAlert): string => {
    switch (alert.type) {
      case 'STEAL':
        return 'DRAFT IMMEDIATELY - Exceptional value that rarely happens';
      case 'VALUE':
        return 'Strong consideration - Great value if he fits your needs';
      case 'REACH':
        return 'Proceed with caution - Player typically goes later';
      case 'MAJOR_REACH':
        return 'AVOID - Significant reach, better value available';
      default:
        return 'Monitor situation';
    }
  };

  const valueAlertsByType = {
    steals: valueAlerts.filter(a => a.type === 'STEAL'),
    values: valueAlerts.filter(a => a.type === 'VALUE'),
    reaches: valueAlerts.filter(a => a.type === 'REACH' || a.type === 'MAJOR_REACH')
  };

  if (valueAlerts.length === 0) {
    return (
      <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          💎 Value & Reach Alerts
        </h3>
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-2">📊</div>
          <p>No significant value or reach alerts</p>
          <p className="text-sm mt-1">All available players are close to their ADP</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          💎 Value & Reach Alerts
        </h3>
        <div className="text-sm text-gray-600">
          Pick {currentPick} • {valueAlerts.length} alerts
        </div>
      </div>

      {/* Critical Alerts */}
      {valueAlerts.filter(a => a.urgency === 'CRITICAL').length > 0 && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <h4 className="font-medium text-red-800 mb-3">🚨 CRITICAL ALERTS</h4>
          <div className="space-y-2">
            {valueAlerts.filter(a => a.urgency === 'CRITICAL').map((alert, index) => (
              <div key={index} className="text-red-700 font-medium">
                {alert.message}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Alerts */}
      <div className="space-y-4">
        {valueAlerts.map((alert, index) => (
          <div
            key={index}
            className={`border rounded-lg p-4 ${getAlertColor(alert.type)}`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <span className="text-lg">{getUrgencyIcon(alert.urgency)}</span>
                <div>
                  <div className="font-semibold">{alert.player.name}</div>
                  <div className="text-sm opacity-75">
                    {alert.player.position} • {alert.player.team} • #{alert.player.rankings.overall_rank}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-semibold">
                  {alert.adpDifference > 0 ? '+' : ''}{alert.adpDifference.toFixed(1)}
                </div>
                <div className="text-xs opacity-75">vs ADP</div>
              </div>
            </div>

            <div className="mb-3">
              <div className="text-sm font-medium mb-1">{alert.message}</div>
              <div className="text-sm">
                <strong>ADP:</strong> {alert.player.rankings.adp.toFixed(1)} • 
                <strong> Current Pick:</strong> {alert.currentPick} • 
                <strong> Projected:</strong> {alert.player.projections.fantasy_points.toFixed(1)} pts
              </div>
            </div>

            <div className="p-2 bg-white bg-opacity-50 rounded text-sm">
              <strong>Recommendation:</strong> {getRecommendation(alert)}
            </div>

            {/* Quick Stats */}
            <div className="mt-3 grid grid-cols-3 gap-4 text-xs">
              <div className="text-center">
                <div className="font-medium">{alert.player.rankings.position_rank}</div>
                <div className="opacity-75">Pos Rank</div>
              </div>
              <div className="text-center">
                <div className="font-medium">{alert.player.ownership_percentage.toFixed(1)}%</div>
                <div className="opacity-75">Owned</div>
              </div>
              <div className="text-center">
                <div className="font-medium">{alert.player.analytics.consistency_score.toFixed(0)}</div>
                <div className="opacity-75">Consistency</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary Stats */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h5 className="text-sm font-medium text-gray-900 mb-2">📊 Alert Summary</h5>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div className="text-center">
            <div className="text-lg font-bold text-green-600">
              {valueAlertsByType.steals.length + valueAlertsByType.values.length}
            </div>
            <div className="text-gray-600">Value Opportunities</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-red-600">
              {valueAlertsByType.reaches.length}
            </div>
            <div className="text-gray-600">Reach Warnings</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-blue-600">
              {valueAlerts.filter(a => a.urgency === 'CRITICAL' || a.urgency === 'HIGH').length}
            </div>
            <div className="text-gray-600">High Priority</div>
          </div>
        </div>
      </div>

      {/* Strategy Tips */}
      <div className="mt-4 p-4 bg-gray-50 rounded-lg">
        <h5 className="text-sm font-medium text-gray-900 mb-2">💡 Value Strategy Tips</h5>
        <div className="text-sm text-gray-700 space-y-1">
          <div>• <strong>Steals (20+ picks late):</strong> Draft immediately - rare opportunities</div>
          <div>• <strong>Values (12+ picks late):</strong> Strong consideration if fits needs</div>
          <div>• <strong>Reaches (12+ picks early):</strong> Usually better value elsewhere</div>
          <div>• <strong>Trust the data:</strong> ADP reflects thousands of drafts</div>
        </div>
      </div>
    </div>
  );
}
