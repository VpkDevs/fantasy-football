'use client';

import React, { useState, useEffect } from 'react';
import { EnhancedPlayer } from '@/types/player';
import { Button } from '@/components/ui';

interface PlayerNote {
  playerId: number;
  note: string;
  timestamp: Date;
  category: 'TARGET' | 'AVOID' | 'SLEEPER' | 'HANDCUFF' | 'GENERAL';
}

interface DraftNotesProps {
  players: EnhancedPlayer[];
  className?: string;
}

export default function DraftNotes({ players, className = '' }: DraftNotesProps) {
  const [notes, setNotes] = useState<PlayerNote[]>([]);
  const [selectedPlayer, setSelectedPlayer] = useState<EnhancedPlayer | null>(null);
  const [newNote, setNewNote] = useState('');
  const [noteCategory, setNoteCategory] = useState<PlayerNote['category']>('GENERAL');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    // Load notes from localStorage
    const savedNotes = localStorage.getItem('fantasy_draft_notes');
    if (savedNotes) {
      try {
        const parsed = JSON.parse(savedNotes);
        setNotes(parsed.map((note: any) => ({
          ...note,
          timestamp: new Date(note.timestamp)
        })));
      } catch (error) {
        console.error('Failed to load draft notes:', error);
      }
    }
  }, []);

  useEffect(() => {
    // Save notes to localStorage
    localStorage.setItem('fantasy_draft_notes', JSON.stringify(notes));
  }, [notes]);

  const addNote = () => {
    if (!selectedPlayer || !newNote.trim()) return;

    const note: PlayerNote = {
      playerId: selectedPlayer.id,
      note: newNote.trim(),
      timestamp: new Date(),
      category: noteCategory
    };

    setNotes(prev => [...prev, note]);
    setNewNote('');
  };

  const deleteNote = (index: number) => {
    setNotes(prev => prev.filter((_, i) => i !== index));
  };

  const getPlayerNotes = (playerId: number): PlayerNote[] => {
    return notes.filter(note => note.playerId === playerId);
  };

  const getNotesForPlayer = (player: EnhancedPlayer): PlayerNote[] => {
    return notes.filter(note => note.playerId === player.id);
  };

  const filteredPlayers = players.filter(player =>
    player.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    player.team.toLowerCase().includes(searchQuery.toLowerCase()) ||
    getNotesForPlayer(player).some(note => 
      note.note.toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  const getCategoryColor = (category: PlayerNote['category']): string => {
    switch (category) {
      case 'TARGET': return 'bg-green-100 text-green-800';
      case 'AVOID': return 'bg-red-100 text-red-800';
      case 'SLEEPER': return 'bg-purple-100 text-purple-800';
      case 'HANDCUFF': return 'bg-orange-100 text-orange-800';
      case 'GENERAL': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category: PlayerNote['category']): string => {
    switch (category) {
      case 'TARGET': return '🎯';
      case 'AVOID': return '❌';
      case 'SLEEPER': return '💎';
      case 'HANDCUFF': return '🔒';
      case 'GENERAL': return '📝';
      default: return '📝';
    }
  };

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          📝 Draft Notes ({notes.length})
        </h3>
        <div className="text-sm text-gray-600">
          {notes.filter(n => n.category === 'TARGET').length} targets • 
          {notes.filter(n => n.category === 'AVOID').length} avoid • 
          {notes.filter(n => n.category === 'SLEEPER').length} sleepers
        </div>
      </div>

      {/* Add Note Section */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-medium text-gray-800 mb-3">Add Note</h4>
        
        {/* Player Search */}
        <div className="mb-3">
          <input
            type="text"
            placeholder="Search for player..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          />
        </div>

        {/* Player Selection */}
        {searchQuery && (
          <div className="mb-3 max-h-32 overflow-y-auto border border-gray-200 rounded">
            {filteredPlayers.slice(0, 5).map(player => (
              <button
                key={player.id}
                onClick={() => {
                  setSelectedPlayer(player);
                  setSearchQuery('');
                }}
                className={`w-full text-left px-3 py-2 hover:bg-gray-100 border-b border-gray-100 last:border-b-0 ${
                  selectedPlayer?.id === player.id ? 'bg-blue-50' : ''
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="font-medium">{player.name}</span>
                  <span className="text-sm text-gray-500">{player.position} • {player.team}</span>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Selected Player */}
        {selectedPlayer && (
          <div className="mb-3 p-2 bg-blue-50 rounded border">
            <div className="flex justify-between items-center">
              <span className="font-medium text-blue-800">
                {selectedPlayer.name} ({selectedPlayer.position}, {selectedPlayer.team})
              </span>
              <button
                onClick={() => setSelectedPlayer(null)}
                className="text-blue-600 hover:text-blue-800"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Note Input */}
        <div className="flex space-x-2 mb-3">
          <select
            value={noteCategory}
            onChange={(e) => setNoteCategory(e.target.value as PlayerNote['category'])}
            className="px-3 py-2 border border-gray-300 rounded text-sm"
          >
            <option value="GENERAL">📝 General</option>
            <option value="TARGET">🎯 Target</option>
            <option value="AVOID">❌ Avoid</option>
            <option value="SLEEPER">💎 Sleeper</option>
            <option value="HANDCUFF">🔒 Handcuff</option>
          </select>
          <input
            type="text"
            placeholder="Add your note..."
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addNote()}
            className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm"
          />
          <Button
            onClick={addNote}
            disabled={!selectedPlayer || !newNote.trim()}
            size="sm"
          >
            Add
          </Button>
        </div>
      </div>

      {/* Notes List */}
      <div className="space-y-4">
        <h4 className="font-medium text-gray-800">All Notes</h4>
        
        {notes.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <div className="text-4xl mb-2">📝</div>
            <p>No notes yet. Add some player notes above!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notes
              .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
              .map((note, index) => {
                const player = players.find(p => p.id === note.playerId);
                if (!player) return null;

                return (
                  <div key={index} className="border border-gray-200 rounded-lg p-3">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(note.category)}`}>
                          {getCategoryIcon(note.category)} {note.category}
                        </span>
                        <span className="font-medium">{player.name}</span>
                        <span className="text-sm text-gray-500">
                          {player.position} • {player.team}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-gray-500">
                          {note.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <button
                          onClick={() => deleteNote(index)}
                          className="text-red-500 hover:text-red-700 text-sm"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                    <div className="text-sm text-gray-700 pl-2 border-l-2 border-gray-200">
                      {note.note}
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="mt-6 flex justify-between items-center">
        <div className="flex space-x-2">
          <Button variant="outline" size="sm">
            📤 Export Notes
          </Button>
          <Button variant="outline" size="sm">
            📥 Import Notes
          </Button>
        </div>
        <Button
          onClick={() => {
            if (confirm('Clear all notes? This cannot be undone.')) {
              setNotes([]);
            }
          }}
          variant="danger"
          size="sm"
        >
          🗑️ Clear All
        </Button>
      </div>
    </div>
  );
}
