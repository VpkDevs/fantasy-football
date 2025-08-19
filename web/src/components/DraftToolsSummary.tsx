'use client';

import React, { useState } from 'react';

interface ToolFeature {
  name: string;
  description: string;
  category: 'Essential' | 'Strategy' | 'Analytics' | 'Quick Win';
  icon: string;
  keyBenefit: string;
}

const DRAFT_TOOLS: ToolFeature[] = [
  // Essential Tools (8)
  { name: "Draft Timer", description: "Visual countdown with urgency alerts", category: "Essential", icon: "⏰", keyBenefit: "Never miss your pick" },
  { name: "Quick Player Search", description: "Ctrl+F instant player lookup", category: "Essential", icon: "🔍", keyBenefit: "Lightning-fast player finding" },
  { name: "ADP Comparison", description: "Real-time steals vs reaches analysis", category: "Essential", icon: "📊", keyBenefit: "Identify value opportunities" },
  { name: "Bye Week Analyzer", description: "Prevent roster conflicts", category: "Essential", icon: "📅", keyBenefit: "Avoid bye week disasters" },
  { name: "Draft History", description: "Track every pick with value analysis", category: "Essential", icon: "📝", keyBenefit: "See draft trends" },
  { name: "Keyboard Shortcuts", description: "18 shortcuts for power users", category: "Essential", icon: "⌨️", keyBenefit: "Draft at lightning speed" },
  { name: "Dark Mode", description: "Eye-friendly for long sessions", category: "Essential", icon: "🌙", keyBenefit: "Comfortable drafting" },
  { name: "Snake Draft Predictor", description: "Know exactly when you pick next", category: "Essential", icon: "🐍", keyBenefit: "Perfect timing strategy" },

  // Strategy Tools (8)
  { name: "Position Targets by Round", description: "Round-by-round strategy guide", category: "Strategy", icon: "🎯", keyBenefit: "Never reach or miss value" },
  { name: "Sleeper Picks Alerts", description: "5 categories of late-round gems", category: "Strategy", icon: "💎", keyBenefit: "Find league winners late" },
  { name: "Backup Plan Generator", description: "3-5 alternatives for every target", category: "Strategy", icon: "🔄", keyBenefit: "Always have Plan B ready" },
  { name: "Team Stacking Analyzer", description: "QB+WR correlation opportunities", category: "Strategy", icon: "🔗", keyBenefit: "Maximize weekly upside" },
  { name: "Real-Time Draft Grade", description: "Live A-F grading with feedback", category: "Strategy", icon: "📊", keyBenefit: "Know how you're doing" },
  { name: "Position Run Alerts", description: "Detect when positions get scarce", category: "Strategy", icon: "📈", keyBenefit: "Jump in or avoid runs" },
  { name: "Value & Reach Alerts", description: "Critical alerts for exceptional value", category: "Strategy", icon: "💰", keyBenefit: "Never miss a steal" },
  { name: "League #1 Custom Strategy", description: "Personalized strategy for your league", category: "Strategy", icon: "🎯", keyBenefit: "Tailored to your league" },

  // Analytics Tools (7)
  { name: "Personal Weighting System", description: "Customize rankings to your preferences", category: "Analytics", icon: "⚖️", keyBenefit: "Rankings match your style" },
  { name: "Dynamic VORP Calculator", description: "Value over replacement analysis", category: "Analytics", icon: "📈", keyBenefit: "True player value" },
  { name: "Positional Scarcity Model", description: "When positions get thin", category: "Analytics", icon: "📉", keyBenefit: "Time position runs perfectly" },
  { name: "Handcuff & Insurance", description: "Protect your investments", category: "Analytics", icon: "🔒", keyBenefit: "Injury-proof your team" },
  { name: "Waiver Wire Heatmap", description: "Post-draft pickup targets", category: "Analytics", icon: "🗺️", keyBenefit: "Plan ahead for waivers" },
  { name: "Player Comparison Tool", description: "Side-by-side stat analysis", category: "Analytics", icon: "⚖️", keyBenefit: "Make informed decisions" },
  { name: "Draft Recap Summary", description: "Complete draft analysis & export", category: "Analytics", icon: "📋", keyBenefit: "Learn from every draft" },

  // Quick Win Tools (2)
  { name: "Draft Notes & Comments", description: "Personal notes on any player", category: "Quick Win", icon: "📝", keyBenefit: "Remember your research" },
  { name: "League #1 Cheat Sheet", description: "Tier-based player rankings", category: "Quick Win", icon: "📋", keyBenefit: "Quick reference guide" }
];

interface DraftToolsSummaryProps {
  className?: string;
}

export default function DraftToolsSummary({ className = '' }: DraftToolsSummaryProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | 'all'>('all');

  const categories = ['Essential', 'Strategy', 'Analytics', 'Quick Win'];
  const filteredTools = selectedCategory === 'all' 
    ? DRAFT_TOOLS 
    : DRAFT_TOOLS.filter(tool => tool.category === selectedCategory);

  const getCategoryColor = (category: string): string => {
    switch (category) {
      case 'Essential': return 'bg-red-100 text-red-800 border-red-300';
      case 'Strategy': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'Analytics': return 'bg-green-100 text-green-800 border-green-300';
      case 'Quick Win': return 'bg-purple-100 text-purple-800 border-purple-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getCategoryStats = () => {
    return categories.map(category => ({
      name: category,
      count: DRAFT_TOOLS.filter(tool => tool.category === category).length,
      color: getCategoryColor(category)
    }));
  };

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          🚀 Complete Draft Tools Suite
        </h3>
        <div className="text-sm text-gray-600">
          {DRAFT_TOOLS.length} Professional Tools
        </div>
      </div>

      {/* Category Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {getCategoryStats().map(stat => (
          <div key={stat.name} className={`p-3 rounded-lg border ${stat.color}`}>
            <div className="text-center">
              <div className="text-2xl font-bold">{stat.count}</div>
              <div className="text-sm font-medium">{stat.name}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
            selectedCategory === 'all'
              ? 'bg-gray-800 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          All Tools ({DRAFT_TOOLS.length})
        </button>
        {categories.map(category => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
              selectedCategory === category
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {category} ({DRAFT_TOOLS.filter(t => t.category === category).length})
          </button>
        ))}
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {filteredTools.map((tool, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="flex items-start space-x-3">
              <div className="text-2xl">{tool.icon}</div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900">{tool.name}</h4>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(tool.category)}`}>
                    {tool.category}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-2">{tool.description}</p>
                <div className="text-xs text-blue-600 font-medium">
                  💡 {tool.keyBenefit}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary Stats */}
      <div className="p-4 bg-gradient-to-r from-blue-50 to-green-50 rounded-lg">
        <h4 className="font-medium text-gray-900 mb-3">🏆 What You've Built</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{DRAFT_TOOLS.length}</div>
            <div className="text-gray-700">Professional Tools</div>
            <div className="text-xs text-gray-500">Rivals $100+ paid platforms</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">6</div>
            <div className="text-gray-700">Comprehensive Tabs</div>
            <div className="text-xs text-gray-500">Draft • Strategy • Sleepers • Stacking • Grade • Tools</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">18</div>
            <div className="text-gray-700">Keyboard Shortcuts</div>
            <div className="text-xs text-gray-500">Lightning-fast navigation</div>
          </div>
        </div>
      </div>

      {/* Key Advantages */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h5 className="text-sm font-medium text-gray-900 mb-2">🎯 Competitive Advantages</h5>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-700">
          <div>✅ Real NFL data from ESPN/Sleeper APIs</div>
          <div>✅ Advanced analytics beyond basic tools</div>
          <div>✅ Custom strategy for League #1</div>
          <div>✅ Real-time value alerts and position runs</div>
          <div>✅ Professional-grade draft analysis</div>
          <div>✅ Mobile-optimized for any device</div>
          <div>✅ Dark mode for comfortable sessions</div>
          <div>✅ Complete draft tracking and export</div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="mt-6 text-center p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h4 className="font-medium text-blue-800 mb-2">🚀 Ready to Dominate Your Draft!</h4>
        <p className="text-sm text-blue-700 mb-3">
          You now have a complete fantasy football draft suite with {DRAFT_TOOLS.length} professional tools.
          Your cousin will draft like a seasoned expert with advantages most managers don't have.
        </p>
        <div className="text-xs text-blue-600">
          Press <kbd className="px-1 bg-blue-200 rounded">H</kbd> for keyboard shortcuts • 
          Use <kbd className="px-1 bg-blue-200 rounded">Ctrl+F</kbd> for quick search • 
          Press <kbd className="px-1 bg-blue-200 rounded">D</kbd> for dark mode
        </div>
      </div>
    </div>
  );
}
