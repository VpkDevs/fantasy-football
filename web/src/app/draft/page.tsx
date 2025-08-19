'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/auth';
import { Button, Alert, Modal } from '@/components/ui';
import { EnhancedPlayer } from '@/types/player';
import DraftAssistant from '@/components/DraftAssistant';

export default function DraftPage() {
  const { user } = useAuth();
  const [draftStarted, setDraftStarted] = useState(false);
  const [draftComplete, setDraftComplete] = useState(false);
  const [finalRoster, setFinalRoster] = useState<EnhancedPlayer[]>([]);
  const [showDraftSetup, setShowDraftSetup] = useState(false);

  const handleDraftComplete = (draftedPlayers: EnhancedPlayer[]) => {
    setFinalRoster(draftedPlayers);
    setDraftComplete(true);
  };

  const startNewDraft = () => {
    setDraftStarted(true);
    setDraftComplete(false);
    setFinalRoster([]);
  };

  const resetDraft = () => {
    setDraftStarted(false);
    setDraftComplete(false);
    setFinalRoster([]);
  };

  if (draftComplete) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="text-center mb-8">
              <div className="text-6xl mb-4">🏆</div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Draft Complete!
              </h1>
              <p className="text-gray-600">
                Congratulations on completing your draft. Here's your final roster:
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Your Final Roster ({finalRoster.length} players)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {finalRoster.map((player, index) => (
                  <div key={player.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-medium text-gray-900">{player.name}</div>
                      <div className="text-sm text-gray-600">
                        {player.position} • {player.team} • Proj: {player.projections.fantasy_points.toFixed(1)}
                      </div>
                    </div>
                    <div className="text-sm text-gray-500">
                      Round {Math.floor(index / 12) + 1}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-center space-y-4">
              <Button onClick={resetDraft} size="lg">
                Start New Draft
              </Button>
              <div>
                <Button
                  onClick={() => window.location.href = '/'}
                  variant="outline"
                >
                  Back to Home
                </Button>
              </div>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  if (draftStarted) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50">
          <div className="px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl font-bold text-gray-900">Live Draft</h1>
              <div className="flex space-x-3">
                <Button
                  onClick={resetDraft}
                  variant="outline"
                  size="sm"
                >
                  Reset Draft
                </Button>
                <Button
                  onClick={() => window.location.href = '/'}
                  variant="outline"
                  size="sm"
                >
                  Exit Draft
                </Button>
              </div>
            </div>
            
            <DraftAssistant onDraftComplete={handleDraftComplete} />
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              AI-Powered Draft Assistant
            </h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Get intelligent draft recommendations, track your roster needs, and make 
              data-driven decisions with our advanced draft assistant.
            </p>
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <span className="text-blue-600 text-2xl">🎯</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Smart Recommendations</h3>
              <p className="text-gray-600 text-sm">
                AI-powered player recommendations based on your roster needs, league settings, and value analysis
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <span className="text-green-600 text-2xl">📊</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Real-Time Analytics</h3>
              <p className="text-gray-600 text-sm">
                Live ADP tracking, tier-based rankings, and advanced player analytics to inform your decisions
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <span className="text-purple-600 text-2xl">⚡</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Interactive Draft Board</h3>
              <p className="text-gray-600 text-sm">
                Full draft simulation with AI opponents, roster tracking, and positional need analysis
              </p>
            </div>
          </div>

          {/* Draft Setup */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Draft Settings</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900">12</div>
                <div className="text-sm text-gray-600">Teams</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900">16</div>
                <div className="text-sm text-gray-600">Rounds</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900">PPR</div>
                <div className="text-sm text-gray-600">Scoring</div>
              </div>
            </div>

            <div className="bg-blue-50 rounded-lg p-4 mb-6">
              <h3 className="font-medium text-blue-900 mb-2">Roster Requirements:</h3>
              <div className="grid grid-cols-3 md:grid-cols-6 gap-2 text-sm text-blue-800">
                <div>QB: 1</div>
                <div>RB: 2</div>
                <div>WR: 2</div>
                <div>TE: 1</div>
                <div>K: 1</div>
                <div>DST: 1</div>
              </div>
              <p className="text-xs text-blue-700 mt-2">
                Plus 8 bench spots for a total of 16 players
              </p>
            </div>

            <div className="text-center">
              <Button
                onClick={startNewDraft}
                size="lg"
                className="px-8"
              >
                Start Mock Draft
              </Button>
            </div>
          </div>

          {/* How It Works */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">How It Works</h2>
            
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                  1
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">AI Analyzes Your Needs</h3>
                  <p className="text-gray-600 text-sm">
                    The assistant tracks your roster composition and identifies positional needs
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                  2
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Smart Recommendations</h3>
                  <p className="text-gray-600 text-sm">
                    Get top 3-5 player recommendations with confidence scores and reasoning
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                  3
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Make Informed Decisions</h3>
                  <p className="text-gray-600 text-sm">
                    Draft with confidence using advanced analytics and value-based insights
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="text-center space-y-4">
            <div className="flex justify-center space-x-4">
              <Button
                onClick={() => window.location.href = '/players'}
                variant="outline"
              >
                Browse Players
              </Button>
              <Button
                onClick={() => window.location.href = '/'}
                variant="outline"
              >
                Back to Home
              </Button>
            </div>
          </div>

          {/* Demo Notice */}
          <div className="mt-8">
            <Alert variant="info">
              <strong>Demo Mode:</strong> This is a mock draft simulation with AI opponents. 
              All player data and recommendations are based on enhanced analytics and projections. 
              Perfect for practicing your draft strategy!
            </Alert>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
