'use client';

import React from 'react';

export default function QuickRefPage() {
  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
      {/* URGENT HEADER */}
      <div className="text-center mb-6">
        <div className="text-4xl mb-2">🚨</div>
        <h1 className="text-2xl font-bold text-red-400">DRAFT DAY QUICK REF</h1>
        <div className="text-yellow-400 font-medium">
          FleaFlicker 5 PM (Pick #2) • Keeper League Tonight
        </div>
      </div>

      {/* FLEAFLICKER STRATEGY */}
      <div className="mb-6 p-4 bg-blue-900 rounded-lg">
        <h2 className="text-lg font-bold text-blue-300 mb-3">🎯 FleaFlicker (5 PM) - Pick #2</h2>
        <div className="space-y-2 text-sm">
          <div><strong className="text-blue-200">R1:</strong> Saquon Barkley or Tyreek Hill</div>
          <div><strong className="text-blue-200">R2:</strong> Best RB/WR available</div>
          <div><strong className="text-blue-200">R3:</strong> Travis Kelce if there, else RB/WR</div>
          <div><strong className="text-blue-200">R4:</strong> Josh Allen/Lamar or continue skill</div>
        </div>
      </div>

      {/* KEEPER LEAGUE STRATEGY */}
      <div className="mb-6 p-4 bg-green-900 rounded-lg">
        <h2 className="text-lg font-bold text-green-300 mb-3">🏆 Keeper League (Tonight)</h2>
        <div className="space-y-2 text-sm">
          <div><strong className="text-green-200">Ask about keepers first!</strong></div>
          <div>Elite RBs kept → Go WR heavy</div>
          <div>Elite WRs kept → Target RBs</div>
          <div>Kelce kept → Wait on TE</div>
        </div>
      </div>

      {/* TOP TARGETS */}
      <div className="mb-6">
        <h2 className="text-lg font-bold text-yellow-400 mb-3">🔥 TOP TARGETS</h2>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2 bg-red-800 rounded">
            <strong>McCaffrey</strong><br/>RB, SF - Elite
          </div>
          <div className="p-2 bg-blue-800 rounded">
            <strong>Tyreek Hill</strong><br/>WR, MIA - Explosive
          </div>
          <div className="p-2 bg-red-800 rounded">
            <strong>Saquon</strong><br/>RB, PHI - Bounce back
          </div>
          <div className="p-2 bg-blue-800 rounded">
            <strong>Stefon Diggs</strong><br/>WR, BUF - Targets
          </div>
          <div className="p-2 bg-blue-800 rounded">
            <strong>Davante Adams</strong><br/>WR, LV - Elite routes
          </div>
          <div className="p-2 bg-red-800 rounded">
            <strong>Josh Jacobs</strong><br/>RB, GB - Workhorse
          </div>
          <div className="p-2 bg-yellow-800 rounded">
            <strong>Travis Kelce</strong><br/>TE, KC - Advantage
          </div>
          <div className="p-2 bg-purple-800 rounded">
            <strong>Josh Allen</strong><br/>QB, BUF - Elite
          </div>
        </div>
      </div>

      {/* QUICK RANKINGS */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <h3 className="font-bold text-red-400 mb-2">🏃 RB</h3>
          <div className="text-xs space-y-1">
            <div>1. McCaffrey</div>
            <div>2. Saquon</div>
            <div>3. Jacobs</div>
            <div>4. Pollard</div>
            <div>5. R. White</div>
          </div>
        </div>
        <div>
          <h3 className="font-bold text-blue-400 mb-2">🎯 WR</h3>
          <div className="text-xs space-y-1">
            <div>1. Tyreek</div>
            <div>2. Diggs</div>
            <div>3. Adams</div>
            <div>4. Hopkins</div>
            <div>5. Waddle</div>
          </div>
        </div>
        <div>
          <h3 className="font-bold text-purple-400 mb-2">🎯 QB</h3>
          <div className="text-xs space-y-1">
            <div>1. Allen</div>
            <div>2. Lamar</div>
            <div>3. Hurts</div>
            <div>4. Tua</div>
            <div>5. Geno</div>
          </div>
        </div>
        <div>
          <h3 className="font-bold text-yellow-400 mb-2">🎯 TE</h3>
          <div className="text-xs space-y-1">
            <div>1. Kelce</div>
            <div>2. Andrews</div>
            <div>3. Kittle</div>
            <div>4. Kincaid</div>
            <div>5. Stream</div>
          </div>
        </div>
      </div>

      {/* ROUND STRATEGY */}
      <div className="mb-6">
        <h2 className="text-lg font-bold text-yellow-400 mb-3">📋 ROUND GUIDE</h2>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2 bg-gray-800 rounded">R1: Elite RB/WR</div>
          <div className="p-2 bg-gray-800 rounded">R2: Best available</div>
          <div className="p-2 bg-gray-800 rounded">R3: Kelce or RB/WR</div>
          <div className="p-2 bg-gray-800 rounded">R4: QB or skill</div>
          <div className="p-2 bg-gray-800 rounded">R5-6: Fill lineup</div>
          <div className="p-2 bg-gray-800 rounded">R7+: Depth</div>
        </div>
      </div>

      {/* CRITICAL REMINDERS */}
      <div className="p-4 bg-red-900 rounded-lg">
        <h2 className="text-lg font-bold text-red-300 mb-3">⚠️ DON'T FORGET</h2>
        <div className="text-sm space-y-1">
          <div>• Pick #2 = Great spot for FleaFlicker</div>
          <div>• Ask about keepers in keeper league</div>
          <div>• Don't reach for QB before R4</div>
          <div>• Kelce worth slight reach in R2-3</div>
          <div>• Have backup plans ready</div>
        </div>
      </div>

      {/* BOOKMARK REMINDER */}
      <div className="mt-6 text-center p-4 bg-yellow-900 rounded-lg">
        <div className="text-yellow-300 font-bold mb-2">📱 BOOKMARK THIS PAGE</div>
        <div className="text-xs text-yellow-200">
          Save this URL for quick reference during both drafts!
        </div>
      </div>
    </div>
  );
}
