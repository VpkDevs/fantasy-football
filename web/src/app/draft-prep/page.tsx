'use client';

import React, { useState } from 'react';
import KeeperLeaguePrep from '@/components/KeeperLeaguePrep';
import PrintableDraftSheet from '@/components/PrintableDraftSheet';
import League1CheatSheet from '@/components/League1CheatSheet';
import League1CustomStrategy from '@/components/League1CustomStrategy';
import UrgentDraftPrep from '@/components/UrgentDraftPrep';
import { Button } from '@/components/ui';

export default function DraftPrepPage() {
  const [activeLeague, setActiveLeague] = useState<'league1' | 'league2'>('league2');
  const [league1Position] = useState(2); // FleaFlicker position #2
  const [league2Position, setLeague2Position] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                📋 Draft Preparation Center
              </h1>
              <p className="text-gray-600 mt-1">
                Get ready for your drafts with custom strategies and printable cheat sheets
              </p>
            </div>
            <Button
              onClick={() => window.location.href = '/'}
              variant="outline"
            >
              ← Back to Home
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* URGENT ALERT */}
        <UrgentDraftPrep className="mb-8" />

        {/* League Selector */}
        <div className="bg-white rounded-lg shadow-md mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 px-6">
              <button
                onClick={() => setActiveLeague('league2')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeLeague === 'league2'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="mr-2">🏆</span>
                League #2 (TONIGHT - Keeper League)
              </button>
              <button
                onClick={() => setActiveLeague('league1')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeLeague === 'league1'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="mr-2">🎯</span>
                League #1 (FleaFlicker - 5 PM TODAY - Pick #2)
              </button>
            </nav>
          </div>
        </div>

        {/* League #2 - Tonight's Keeper League */}
        {activeLeague === 'league2' && (
          <div className="space-y-8">
            {/* Priority Alert */}
            <div className="bg-red-50 border border-red-200 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <span className="text-2xl mr-3">🚨</span>
                <h2 className="text-xl font-bold text-red-800">Tonight's Draft Priority</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <div className="font-medium text-red-700">League Type:</div>
                  <div className="text-red-600">Keeper League (1 player kept)</div>
                </div>
                <div>
                  <div className="font-medium text-red-700">Draft Position:</div>
                  <div className="text-red-600">
                    {league2Position ? `#${league2Position}` : 'TBD (find out when you arrive)'}
                  </div>
                </div>
                <div>
                  <div className="font-medium text-red-700">Key Challenge:</div>
                  <div className="text-red-600">Won't know keepers until draft starts</div>
                </div>
              </div>
            </div>

            {/* Draft Position Selector */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                📍 Update Your Draft Position
              </h3>
              <div className="flex items-center space-x-4">
                <label className="text-sm font-medium text-gray-700">
                  When you find out your position tonight:
                </label>
                <select
                  value={league2Position || ''}
                  onChange={(e) => setLeague2Position(e.target.value ? parseInt(e.target.value) : null)}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                >
                  <option value="">Select position...</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(pos => (
                    <option key={pos} value={pos}>Pick #{pos}</option>
                  ))}
                </select>
                <span className="text-sm text-gray-500">
                  (This will update your strategy below)
                </span>
              </div>
            </div>

            {/* Keeper League Prep */}
            <KeeperLeaguePrep />

            {/* Printable Cheat Sheet */}
            <PrintableDraftSheet draftPosition={league2Position || 6} />
          </div>
        )}

        {/* League #1 - FleaFlicker */}
        {activeLeague === 'league1' && (
          <div className="space-y-8">
            {/* League Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <span className="text-2xl mr-3">🎯</span>
                <h2 className="text-xl font-bold text-blue-800">FleaFlicker League Strategy</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <div className="font-medium text-blue-700">Platform:</div>
                  <div className="text-blue-600">FleaFlicker</div>
                </div>
                <div>
                  <div className="font-medium text-blue-700">Draft Position:</div>
                  <div className="text-blue-600">Pick #{league1Position}</div>
                </div>
                <div>
                  <div className="font-medium text-blue-700">League Type:</div>
                  <div className="text-blue-600">Standard League</div>
                </div>
              </div>
            </div>

            {/* Custom Strategy */}
            <League1CustomStrategy 
              currentRound={1} 
              draftPosition={league1Position}
            />

            {/* Cheat Sheet */}
            <League1CheatSheet currentRound={1} />

            {/* Printable Version */}
            <PrintableDraftSheet draftPosition={league1Position} />
          </div>
        )}

        {/* General Tips */}
        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            💡 General Draft Preparation Tips
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-800 mb-2">Before the Draft:</h4>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>✅ Print your cheat sheet</li>
                <li>✅ Know your league settings</li>
                <li>✅ Have backup plans for each round</li>
                <li>✅ Research injury reports</li>
                <li>✅ Check for any last-minute news</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-800 mb-2">During the Draft:</h4>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>✅ Stay flexible with your strategy</li>
                <li>✅ Don't reach more than 1 round early</li>
                <li>✅ Target handcuffs in late rounds</li>
                <li>✅ Avoid kickers until Round 15+</li>
                <li>✅ Trust your preparation</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Export Options */}
        <div className="mt-8 bg-gray-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            📤 Export Your Prep Materials
          </h3>
          <div className="flex flex-wrap gap-4">
            <Button variant="outline">
              🖨️ Print Current Cheat Sheet
            </Button>
            <Button variant="outline">
              📱 Export for Mobile
            </Button>
            <Button variant="outline">
              📧 Email to Yourself
            </Button>
            <Button variant="outline">
              💾 Save as PDF
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
