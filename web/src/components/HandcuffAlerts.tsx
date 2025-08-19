'use client';

import React from 'react';
import { HandcuffAlert } from '@/lib/handcuffService';
import PlayerCard from './PlayerCard';
import { Alert } from '@/components/ui';

interface HandcuffAlertsProps {
  alerts: HandcuffAlert[];
  insuranceOpportunities: HandcuffAlert[];
  className?: string;
}

const PRIORITY_COLORS = {
  HIGH: 'bg-red-50 border-red-200 text-red-800',
  MEDIUM: 'bg-yellow-50 border-yellow-200 text-yellow-800',
  LOW: 'bg-blue-50 border-blue-200 text-blue-800'
};

const PRIORITY_ICONS = {
  HIGH: '🚨',
  MEDIUM: '⚠️',
  LOW: 'ℹ️'
};

export default function HandcuffAlerts({ 
  alerts, 
  insuranceOpportunities, 
  className = '' 
}: HandcuffAlertsProps) {
  if (alerts.length === 0 && insuranceOpportunities.length === 0) {
    return (
      <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Handcuff & Insurance Alerts
        </h3>
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-2">🔒</div>
          <p>No handcuff alerts at this time.</p>
          <p className="text-sm mt-1">Alerts will appear when you draft players with valuable handcuffs.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        🔒 Handcuff & Insurance Alerts
      </h3>

      {/* Your Handcuff Alerts */}
      {alerts.length > 0 && (
        <div className="mb-8">
          <h4 className="text-md font-medium text-gray-800 mb-4">
            Handcuffs for Your Players
          </h4>
          
          <div className="space-y-4">
            {alerts.map((alert, index) => (
              <div
                key={`${alert.starter.id}-${alert.handcuff.id}`}
                className={`border rounded-lg p-4 ${PRIORITY_COLORS[alert.priority]}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">{PRIORITY_ICONS[alert.priority]}</span>
                    <div>
                      <div className="font-semibold">
                        {alert.handcuff.name} ({alert.handcuff.team})
                      </div>
                      <div className="text-sm opacity-75">
                        Handcuff for {alert.starter.name}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      alert.priority === 'HIGH' ? 'bg-red-100 text-red-800' :
                      alert.priority === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {alert.priority} Priority
                    </div>
                    <div className="text-sm font-medium mt-1">
                      Value: {alert.valueScore}
                    </div>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="text-sm">
                    <strong>Why:</strong> {alert.reasoning}
                  </div>
                  <div className="text-sm mt-1">
                    <strong>Action:</strong> {alert.recommendedAction}
                  </div>
                </div>

                {/* Player comparison */}
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="bg-white bg-opacity-50 rounded p-3">
                    <div className="text-xs font-medium text-gray-600 mb-1">YOUR STARTER</div>
                    <div className="font-medium">{alert.starter.name}</div>
                    <div className="text-sm text-gray-600">
                      {alert.starter.projections.fantasy_points.toFixed(1)} proj pts
                    </div>
                    <div className="text-xs text-gray-500">
                      {alert.starter.injury_status}
                    </div>
                  </div>
                  <div className="bg-white bg-opacity-50 rounded p-3">
                    <div className="text-xs font-medium text-gray-600 mb-1">HANDCUFF</div>
                    <div className="font-medium">{alert.handcuff.name}</div>
                    <div className="text-sm text-gray-600">
                      {alert.handcuff.projections.fantasy_points.toFixed(1)} proj pts
                    </div>
                    <div className="text-xs text-gray-500">
                      ADP: {alert.handcuff.rankings.adp.toFixed(1)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Insurance Opportunities */}
      {insuranceOpportunities.length > 0 && (
        <div>
          <h4 className="text-md font-medium text-gray-800 mb-4">
            Insurance Opportunities
          </h4>
          
          <Alert variant="info" className="mb-4">
            <strong>Lottery Tickets:</strong> These are handcuffs for other teams' players. 
            High upside if the starter gets injured, but lower priority than your own handcuffs.
          </Alert>

          <div className="space-y-3">
            {insuranceOpportunities.map((opportunity, index) => (
              <div
                key={`insurance-${opportunity.handcuff.id}`}
                className="border border-gray-200 rounded-lg p-4 bg-gray-50"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm">🎰</span>
                    <div>
                      <div className="font-medium text-sm">
                        {opportunity.handcuff.name} ({opportunity.handcuff.team})
                      </div>
                      <div className="text-xs text-gray-600">
                        Handcuff for {opportunity.starter.name}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">
                      Value: {opportunity.valueScore}
                    </div>
                    <div className="text-xs text-gray-500">
                      ADP: {opportunity.handcuff.rankings.adp.toFixed(1)}
                    </div>
                  </div>
                </div>
                
                <div className="text-xs text-gray-600">
                  {opportunity.recommendedAction}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Strategy Tips */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h5 className="text-sm font-medium text-gray-900 mb-2">Handcuff Strategy Tips</h5>
        <div className="text-sm text-gray-700 space-y-1">
          <div>• <strong>High Priority:</strong> Draft within 2-3 rounds of your starter</div>
          <div>• <strong>Medium Priority:</strong> Good value picks in middle rounds</div>
          <div>• <strong>Insurance:</strong> Late round lottery tickets with huge upside</div>
          <div>• <strong>Timing:</strong> Draft handcuffs after filling starting lineup</div>
        </div>
      </div>
    </div>
  );
}
