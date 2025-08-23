'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button, Alert, Modal } from '@/components/ui';
import { api } from '@/lib/api';
import LeagueConnection from './LeagueConnection';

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
}

interface LeagueManagementProps {
  onLeagueSelected?: (league: League) => void;
}

export default function LeagueManagement({ onLeagueSelected }: LeagueManagementProps) {
  const { user } = useAuth();
  const [leagues, setLeagues] = useState<League[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddLeague, setShowAddLeague] = useState(false);
  const [selectedLeague, setSelectedLeague] = useState<League | null>(null);

  useEffect(() => {
    if (user) {
      fetchUserLeagues();
    }
  }, [user]);

  const fetchUserLeagues = async () => {
    try {
      setLoading(true);
      setError('');
      
      if (!user?.email) {
        setError('User not authenticated');
        return;
      }
      
      const leaguesData = await api<League[]>(`/league/user/${encodeURIComponent(user.email)}`);
      setLeagues(leaguesData);
    } catch (err: unknown) {
      console.error('Failed to fetch leagues:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch leagues');
    } finally {
      setLoading(false);
    }
  };

  const handleLeagueConnected = async (newLeague: Record<string, unknown>) => {
    try {
      setLoading(true);
      
      // Refresh leagues list after connection
      await fetchUserLeagues();
      setShowAddLeague(false);
      
      // Find and select the newly connected league
      const connectedLeague = leagues.find(l => l.external_id === newLeague.external_id);
      if (connectedLeague) {
        setSelectedLeague(connectedLeague);
        onLeagueSelected?.(connectedLeague);
      }
    } catch (err) {
      console.error('Failed to handle league connection:', err);
      setError('Failed to connect league. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectLeague = (league: League) => {
    setSelectedLeague(league);
    onLeagueSelected?.(league);
  };

  const handleSyncLeague = async (leagueId: number) => {
    try {
      setLoading(true);
      await api(`/league/${leagueId}/sync`, { method: 'POST' });
      await fetchUserLeagues(); // Refresh data after sync
    } catch (err: unknown) {
      console.error('Failed to sync league:', err);
      setError(err instanceof Error ? err.message : 'Failed to sync league');
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnectLeague = async (leagueId: number) => {
    if (!confirm('Are you sure you want to disconnect this league?')) {
      return;
    }
    
    try {
      setLoading(true);
      await api(`/league/${leagueId}`, { method: 'DELETE' });
      setLeagues(prev => prev.filter(league => league.id !== leagueId));
      
      if (selectedLeague?.id === leagueId) {
        setSelectedLeague(null);
        onLeagueSelected?.(null);
      }
    } catch (err: unknown) {
      console.error('Failed to disconnect league:', err);
      setError(err instanceof Error ? err.message : 'Failed to disconnect league');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'espn': return '🏈';
      case 'yahoo': return '🟣';
      case 'sleeper': return '😴';
      default: return '⚽';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'inactive': return 'text-gray-600 bg-gray-100';
      case 'error': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-plasma"></div>
        <span className="ml-3 text-gray-400">Loading your leagues from the void...</span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl glitch-effect">
          My Fantasy Leagues
        </h2>
        <Button
          onClick={() => setShowAddLeague(true)}
          className="flex items-center space-x-2 clickable"
        >
          <span>+</span>
          <span>Connect League</span>
        </Button>
      </div>

      {error && (
        <Alert variant="error" className="mb-6">
          {error}
        </Alert>
      )}

      {leagues.length === 0 ? (
        <div className="text-center py-12 bg-opacity-10 bg-white rounded-lg shadow-lg border border-gray-700">
          <div className="text-6xl mb-4">🏈</div>
          <h3 className="text-2xl glitch-effect mb-2">
            No leagues have been summoned
          </h3>
          <p className="text-gray-400 mb-6">
            Connect your first fantasy league to begin your ascent.
          </p>
          <Button
            onClick={() => setShowAddLeague(true)}
            size="lg"
            className="clickable"
          >
            Connect Your First League
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {leagues.map((league) => (
            <div
              key={league.id}
              className={`bg-opacity-10 bg-white rounded-lg shadow-lg p-6 border-2 transition-colors cursor-pointer clickable scroll-effect ${
                selectedLeague?.id === league.id
                  ? 'border-supernova bg-opacity-20'
                  : 'border-gray-700 hover:border-gray-500'
              }`}
              onClick={() => handleSelectLeague(league)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{getPlatformIcon(league.platform)}</span>
                  <div>
                    <h3 className="font-semibold text-white">{league.name}</h3>
                    <p className="text-sm text-gray-400 capitalize">
                      {league.platform} • {league.team_count} teams
                    </p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(league.status)}`}>
                  {league.status}
                </span>
              </div>

              <div className="space-y-2 text-sm text-gray-400 mb-4">
                <div className="flex justify-between">
                  <span>Season:</span>
                  <span>{league.season}</span>
                </div>
                <div className="flex justify-between">
                  <span>Connected:</span>
                  <span>{formatDate(league.connected_at)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Last Sync:</span>
                  <span>{formatDate(league.last_sync)}</span>
                </div>
              </div>

              <div className="flex space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSyncLeague(league.id);
                  }}
                  className="flex-1 clickable"
                >
                  Sync
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDisconnectLeague(league.id);
                  }}
                  className="clickable"
                >
                  ×
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={showAddLeague}
        onClose={() => setShowAddLeague(false)}
        size="lg"
      >
        <LeagueConnection onLeagueConnected={handleLeagueConnected} />
      </Modal>
    </div>
  );
}
