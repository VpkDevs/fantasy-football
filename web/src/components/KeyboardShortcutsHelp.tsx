'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui';

interface KeyboardShortcutsHelpProps {
  className?: string;
}

const SHORTCUTS = [
  { key: 'Ctrl + F', description: 'Focus player search', category: 'Search' },
  { key: 'Ctrl + K', description: 'Quick command palette', category: 'Navigation' },
  { key: 'Space', description: 'Start/pause draft timer', category: 'Timer' },
  { key: 'Enter', description: 'Draft selected player', category: 'Draft' },
  { key: 'Escape', description: 'Close modals/clear selection', category: 'Navigation' },
  { key: '↑ ↓', description: 'Navigate player list', category: 'Navigation' },
  { key: 'Tab', description: 'Switch between tabs', category: 'Navigation' },
  { key: '1-5', description: 'Quick tab switching', category: 'Navigation' },
  { key: 'Ctrl + Z', description: 'Undo last pick', category: 'Draft' },
  { key: 'Ctrl + S', description: 'Save draft state', category: 'Draft' },
  { key: 'F', description: 'Toggle fullscreen mode', category: 'Display' },
  { key: 'D', description: 'Toggle dark mode', category: 'Display' },
  { key: 'H', description: 'Show/hide this help', category: 'Help' },
  { key: 'R', description: 'Refresh player data', category: 'Data' },
  { key: 'G', description: 'Go to draft grade', category: 'Navigation' },
  { key: 'S', description: 'Go to sleepers', category: 'Navigation' },
  { key: 'T', description: 'Go to stacking', category: 'Navigation' },
  { key: 'B', description: 'Go to backup plans', category: 'Navigation' }
];

export default function KeyboardShortcutsHelp({ className = '' }: KeyboardShortcutsHelpProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle help with 'H' key
      if (e.key === 'h' || e.key === 'H') {
        if (!e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault();
          setIsOpen(prev => !prev);
        }
      }
      
      // Close with Escape
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const categories = Array.from(new Set(SHORTCUTS.map(s => s.category)));

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-4 right-4 bg-blue-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700 transition-colors z-50 ${className}`}
        title="Keyboard Shortcuts (H)"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
        </svg>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900">⌨️ Keyboard Shortcuts</h2>
            <Button
              onClick={() => setIsOpen(false)}
              variant="outline"
              size="sm"
            >
              ✕ Close
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {categories.map(category => (
              <div key={category}>
                <h3 className="font-semibold text-gray-800 mb-3 text-sm uppercase tracking-wide">
                  {category}
                </h3>
                <div className="space-y-2">
                  {SHORTCUTS.filter(s => s.category === category).map((shortcut, index) => (
                    <div key={index} className="flex justify-between items-center py-2">
                      <span className="text-sm text-gray-700">{shortcut.description}</span>
                      <kbd className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-xs font-mono">
                        {shortcut.key}
                      </kbd>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-800 mb-2">💡 Pro Tips</h4>
            <div className="text-sm text-blue-700 space-y-1">
              <div>• Press <kbd className="px-1 bg-blue-200 rounded">H</kbd> anytime to toggle this help</div>
              <div>• Use <kbd className="px-1 bg-blue-200 rounded">Ctrl+F</kbd> for lightning-fast player search</div>
              <div>• Number keys <kbd className="px-1 bg-blue-200 rounded">1-5</kbd> switch tabs instantly</div>
              <div>• <kbd className="px-1 bg-blue-200 rounded">Space</kbd> controls the draft timer</div>
            </div>
          </div>

          <div className="mt-4 text-center">
            <button
              onClick={() => setIsOpen(false)}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Press <kbd className="px-1 bg-gray-200 rounded">Esc</kbd> or <kbd className="px-1 bg-gray-200 rounded">H</kbd> to close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
