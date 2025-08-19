'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { Button, LoadingSpinner, Alert, PlayerCard, Select } from '@/components/ui';

interface League {
  id: number;
  external_id: string;
  name: string;
  platform: string;
  season: number;
  team_count: number;
  connected_at: string;
  last_sync: string;
  status: 'active' | 'inactive' | 'error';
  scoring_type: string;
  current_week: number;
}

interface DashboardProps {
  league: League;
}

interface Player {
  id: number;
  external_id: string;
  name: string;
  team: string;
  position: string;
  bye_week?: number;
  adp?: number;
  season_projection?: number;
  ownership_percentage?: number;
  is_available: boolean;
}

export default function Dashboard({ league }: DashboardProps) {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedPosition, setSelectedPosition] = useState('all');

  const positionOptions = [
    { value: 'all', label: 'All Positions' },
    { value: 'QB', label: 'QB' },
    { value: 'RB', label: 'RB' },
    { value: 'WR', label: 'WR' },
    { value: 'TE', label: 'TE' },
    { value: 'K', label: 'K' },
    { value: 'DST', label: 'DST' },
  ];

  useEffect(() => {
    loadPlayers();
  }, [league.id, selectedPosition]);

  const loadPlayers = async () => {
    setLoading(true);
    try {
      const positionParam = selectedPosition !== 'all' ? `?position=${selectedPosition}` : '';
      const playersData = await api<Player[]>(`/players/league/${league.id}${positionParam}`);
      setPlayers(playersData);
    } catch (error) {
      console.error('Failed to load players:', error);
    } finally {
      setLoading(false);
    }
  };

  const syncPlayers = async () => {
    setLoading(true);
    try {
      await api(`/players/league/${league.id}/sync`, { method: 'POST' });
      await loadPlayers();
    } catch (error) {
      console.error('Failed to sync players:', error);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'overview', name: 'Overview', icon: '📊' },
    { id: 'draft', name: 'Draft Assistant', icon: '🎯' },
    { id: 'lineup', name: 'Lineup Optimizer', icon: '⚡' },
    { id: 'waiver', name: 'Waiver Wire', icon: '🔄' },
  ];

  return (
    <div className="space-y-6">
      {/* League Header */}
      <div className="bg-opacity-10 bg-white rounded-lg shadow-lg border border-gray-700 p-6">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-3xl glitch-effect">{league.name}</h2>
            <div className="mt-2 flex flex-wrap gap-4 text-sm text-gray-400">
              <span>📅 {league.season} Season</span>
              <span>👥 {league.team_count} Teams</span>
              <span>📈 {league.scoring_type.toUpperCase()}</span>
              <span>🏈 Week {league.current_week}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={syncPlayers}
              loading={loading}
              className="clickable"
            >
              Sync Data
            </Button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-opacity-10 bg-white rounded-lg shadow-lg border border-gray-700">
        <div className="border-b border-gray-700">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm clickable ${
                  activeTab === tab.id
                    ? 'border-supernova text-supernova'
                    : 'border-transparent text-gray-400 hover:text-white hover:border-gray-500'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-opacity-10 bg-blue-500 rounded-lg p-4 clickable scroll-effect">
                  <h3 className="text-2xl text-plasma">Draft Oracle</h3>
                  <p className="text-gray-400 mt-2">Peer into the future with AI-powered draft recommendations.</p>
                  <button
                    onClick={() => setActiveTab('draft')}
                    className="mt-3 text-plasma hover:text-white font-medium"
                  >
                    Begin the Ritual →
                  </button>
                </div>
                
                <div className="bg-opacity-10 bg-green-500 rounded-lg p-4 clickable scroll-effect">
                  <h3 className="text-2xl text-ectoplasm">Lineup Alchemist</h3>
                  <p className="text-gray-400 mt-2">Transmute your weekly lineup into a vessel of maximum point potential.</p>
                  <button
                    onClick={() => setActiveTab('lineup')}
                    className="mt-3 text-ectoplasm hover:text-white font-medium"
                  >
                    Optimize Your Destiny →
                  </button>
                </div>
                
                <div className="bg-opacity-10 bg-purple-500 rounded-lg p-4 clickable scroll-effect">
                  <h3 className="text-2xl text-supernova">Waiver Wire Phantom</h3>
                  <p className="text-gray-400 mt-2">Uncover the spectral sleepers and phantom picks lurking on the waiver wire.</p>
                  <button
                    onClick={() => setActiveTab('waiver')}
                    className="mt-3 text-supernova hover:text-white font-medium"
                  >
                    Scry the Wires →
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'draft' && (
            <div>
              <h3 className="text-3xl glitch-effect mb-4">Draft Oracle</h3>
              <Alert variant="warning" title="Coming Soon">
                🚧 The Draft Oracle is awakening. Soon, you will receive cryptic prophecies to guide your draft.
              </Alert>
            </div>
          )}

          {activeTab === 'lineup' && (
            <div>
              <h3 className="text-3xl glitch-effect mb-4">Lineup Alchemist</h3>
              <Alert variant="warning" title="Coming Soon">
                🚧 The Lineup Alchemist is brewing potent combinations. Return soon to optimize your lineup for otherworldly victory.
              </Alert>
            </div>
          )}

          {activeTab === 'waiver' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-3xl glitch-effect">Available Phantoms</h3>
                <div className="w-48">
                  <Select
                    value={selectedPosition}
                    onChange={(e) => setSelectedPosition(e.target.value)}
                    options={positionOptions}
                  />
                </div>
              </div>

              {loading ? (
                <div className="py-8">
                  <LoadingSpinner text="Summoning players from the ether..." />
                </div>
              ) : players.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {players.map((player) => (
                    <PlayerCard
                      key={player.id}
                      player={player}
                      onClick={(player) => console.log('Player clicked:', player)}
                      className="clickable scroll-effect"
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-400">The ether is empty. Try re-syncing your league's connection to the void.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
