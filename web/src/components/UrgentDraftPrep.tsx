'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui';

interface UrgentDraftPrepProps {
  className?: string;
}

export default function UrgentDraftPrep({ className = '' }: UrgentDraftPrepProps) {
  const [currentTime] = useState(new Date());
  const fivePM = new Date();
  fivePM.setHours(17, 0, 0, 0);
  
  const timeUntilDraft = Math.max(0, fivePM.getTime() - currentTime.getTime());
  const hoursUntil = Math.floor(timeUntilDraft / (1000 * 60 * 60));
  const minutesUntil = Math.floor((timeUntilDraft % (1000 * 60 * 60)) / (1000 * 60));

  const printAll = () => {
    window.print();
  };

  return (
    <div className={`bg-red-50 border-2 border-red-300 rounded-lg p-6 ${className}`}>
      {/* URGENT HEADER */}
      <div className="text-center mb-6">
        <div className="text-4xl mb-2">🚨</div>
        <h2 className="text-2xl font-bold text-red-800">URGENT: TWO DRAFTS TODAY!</h2>
        <div className="text-red-700 font-medium">
          FleaFlicker at 5 PM ({hoursUntil}h {minutesUntil}m away) • Keeper League Tonight
        </div>
        <Button onClick={printAll} className="mt-3 bg-red-600 hover:bg-red-700">
          🖨️ PRINT EVERYTHING NOW
        </Button>
      </div>

      {/* QUICK ACTION PLAN */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* FleaFlicker - 5 PM */}
        <div className="bg-blue-50 border border-blue-300 rounded-lg p-4">
          <h3 className="text-lg font-bold text-blue-800 mb-3">
            🎯 FleaFlicker (5 PM) - Pick #2
          </h3>
          <div className="space-y-2 text-sm">
            <div><strong>Round 1:</strong> Saquon Barkley or Tyreek Hill</div>
            <div><strong>Round 2:</strong> Best RB/WR available</div>
            <div><strong>Round 3:</strong> Travis Kelce if available, otherwise RB/WR</div>
            <div><strong>Round 4:</strong> Josh Allen/Lamar Jackson or continue skill</div>
            <div><strong>Strategy:</strong> RB-WR-TE/RB-QB build</div>
          </div>
        </div>

        {/* Keeper League - Tonight */}
        <div className="bg-green-50 border border-green-300 rounded-lg p-4">
          <h3 className="text-lg font-bold text-green-800 mb-3">
            🏆 Keeper League (Tonight) - TBD Position
          </h3>
          <div className="space-y-2 text-sm">
            <div><strong>Key:</strong> Ask about keepers when you arrive</div>
            <div><strong>If elite RBs kept:</strong> Go WR heavy early</div>
            <div><strong>If elite WRs kept:</strong> Target remaining RBs</div>
            <div><strong>If Kelce kept:</strong> Wait on TE or grab Andrews</div>
            <div><strong>Strategy:</strong> Adapt to what's kept</div>
          </div>
        </div>
      </div>

      {/* TIER 1 - MUST HAVE PLAYERS */}
      <div className="mb-6">
        <h3 className="text-lg font-bold text-gray-800 mb-3 bg-red-100 p-2 rounded">
          🔥 TIER 1 - MUST HAVE (Rounds 1-2)
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
          <div className="p-2 bg-green-100 rounded"><strong>Christian McCaffrey</strong><br/>RB, SF - Elite when healthy</div>
          <div className="p-2 bg-blue-100 rounded"><strong>Tyreek Hill</strong><br/>WR, MIA - Explosive upside</div>
          <div className="p-2 bg-green-100 rounded"><strong>Saquon Barkley</strong><br/>RB, PHI - Bounce-back candidate</div>
          <div className="p-2 bg-blue-100 rounded"><strong>Stefon Diggs</strong><br/>WR, BUF - Target monster</div>
        </div>
      </div>

      {/* TIER 2 - HIGH VALUE */}
      <div className="mb-6">
        <h3 className="text-lg font-bold text-gray-800 mb-3 bg-orange-100 p-2 rounded">
          💎 TIER 2 - HIGH VALUE (Rounds 2-4)
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
          <div className="p-2 bg-blue-100 rounded"><strong>Davante Adams</strong><br/>WR, LV - Elite route runner</div>
          <div className="p-2 bg-green-100 rounded"><strong>Josh Jacobs</strong><br/>RB, GB - Workhorse back</div>
          <div className="p-2 bg-yellow-100 rounded"><strong>Travis Kelce</strong><br/>TE, KC - TE advantage</div>
          <div className="p-2 bg-red-100 rounded"><strong>Josh Allen</strong><br/>QB, BUF - Elite dual-threat</div>
        </div>
      </div>

      {/* QUICK STRATEGY BY DRAFT POSITION */}
      <div className="mb-6">
        <h3 className="text-lg font-bold text-gray-800 mb-3">📍 Quick Strategy by Position</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="p-3 border rounded">
            <strong>Picks 1-3:</strong> Elite RB/WR, then best available
          </div>
          <div className="p-3 border rounded">
            <strong>Picks 4-6:</strong> Great value spot, stay flexible
          </div>
          <div className="p-3 border rounded">
            <strong>Picks 7-12:</strong> Target runs, consider QB early
          </div>
        </div>
      </div>

      {/* ROUND-BY-ROUND CHEAT SHEET */}
      <div className="mb-6">
        <h3 className="text-lg font-bold text-gray-800 mb-3">📋 Round-by-Round Guide</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
          <div className="p-2 border rounded">
            <strong>Round 1:</strong><br/>Elite RB/WR only
          </div>
          <div className="p-2 border rounded">
            <strong>Round 2:</strong><br/>Best available, consider Kelce
          </div>
          <div className="p-2 border rounded">
            <strong>Round 3:</strong><br/>Fill RB/WR or elite TE
          </div>
          <div className="p-2 border rounded">
            <strong>Round 4:</strong><br/>QB or continue skill
          </div>
          <div className="p-2 border rounded">
            <strong>Round 5:</strong><br/>QB if needed, depth
          </div>
          <div className="p-2 border rounded">
            <strong>Round 6:</strong><br/>Complete starting lineup
          </div>
          <div className="p-2 border rounded">
            <strong>Rounds 7-12:</strong><br/>Depth, handcuffs
          </div>
          <div className="p-2 border rounded">
            <strong>Rounds 13+:</strong><br/>DST, K, flyers
          </div>
        </div>
      </div>

      {/* POSITION RANKINGS - CONDENSED */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {/* QB */}
        <div>
          <h4 className="font-bold text-red-800 mb-2">QB Rankings</h4>
          <div className="text-xs space-y-1">
            <div>1. Josh Allen (BUF)</div>
            <div>2. Lamar Jackson (BAL)</div>
            <div>3. Jalen Hurts (PHI)</div>
            <div>4. Tua Tagovailoa (MIA)</div>
            <div>5. Geno Smith (SEA)</div>
          </div>
        </div>

        {/* RB */}
        <div>
          <h4 className="font-bold text-green-800 mb-2">RB Rankings</h4>
          <div className="text-xs space-y-1">
            <div>1. Christian McCaffrey (SF)</div>
            <div>2. Saquon Barkley (PHI)</div>
            <div>3. Josh Jacobs (GB)</div>
            <div>4. Tony Pollard (TEN)</div>
            <div>5. Rachaad White (TB)</div>
          </div>
        </div>

        {/* WR */}
        <div>
          <h4 className="font-bold text-blue-800 mb-2">WR Rankings</h4>
          <div className="text-xs space-y-1">
            <div>1. Tyreek Hill (MIA)</div>
            <div>2. Stefon Diggs (BUF)</div>
            <div>3. Davante Adams (LV)</div>
            <div>4. DeAndre Hopkins (TEN)</div>
            <div>5. Jaylen Waddle (MIA)</div>
          </div>
        </div>

        {/* TE */}
        <div>
          <h4 className="font-bold text-yellow-800 mb-2">TE Rankings</h4>
          <div className="text-xs space-y-1">
            <div>1. Travis Kelce (KC)</div>
            <div>2. Mark Andrews (BAL)</div>
            <div>3. George Kittle (SF)</div>
            <div>4. Dalton Kincaid (BUF)</div>
            <div>5. Stream late rounds</div>
          </div>
        </div>
      </div>

      {/* CRITICAL REMINDERS */}
      <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-4">
        <h3 className="text-lg font-bold text-yellow-800 mb-3">⚠️ CRITICAL REMINDERS</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <strong>FleaFlicker (5 PM):</strong>
            <ul className="mt-1 space-y-1">
              <li>• You're pick #2 - great spot!</li>
              <li>• Target Saquon or Tyreek in Round 1</li>
              <li>• Don't reach for QB before Round 4</li>
              <li>• Kelce in Round 2-3 if available</li>
            </ul>
          </div>
          <div>
            <strong>Keeper League (Tonight):</strong>
            <ul className="mt-1 space-y-1">
              <li>• Ask about keepers immediately</li>
              <li>• Adjust strategy based on who's kept</li>
              <li>• Stay flexible with your plan</li>
              <li>• Target depth at scarce positions</li>
            </ul>
          </div>
        </div>
      </div>

      {/* PRINT REMINDER */}
      <div className="mt-6 text-center p-4 bg-red-100 border border-red-300 rounded-lg">
        <div className="text-red-800 font-bold mb-2">📱 MOBILE BACKUP PLAN</div>
        <div className="text-sm text-red-700">
          Bookmark this page on your phone as backup reference during drafts!
        </div>
        <Button onClick={printAll} className="mt-2 bg-red-600 hover:bg-red-700">
          🖨️ PRINT THIS CHEAT SHEET NOW
        </Button>
      </div>

      {/* Print Styles */}
      <style jsx>{`
        @media print {
          body { font-size: 10px; }
          h1, h2 { font-size: 14px; }
          h3, h4 { font-size: 12px; }
          .print\\:hidden { display: none !important; }
        }
      `}</style>
    </div>
  );
}
