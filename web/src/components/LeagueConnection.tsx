'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { Button, Input, Alert, Select } from '@/components/ui';

interface LeagueConnectionProps {
  onLeagueConnected: (league: Record<string, unknown>) => void;
}

export default function LeagueConnection({ onLeagueConnected }: LeagueConnectionProps) {
  const { user } = useAuth();
  const [connectionMethod, setConnectionMethod] = useState<'manual' | 'oauth'>('manual');
  const [formData, setFormData] = useState({
    external_id: '',
    user_email: user?.email || '',
    user_name: user?.name || '',
    season: 2024,
    platform: 'espn'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Update form data when user changes
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        user_email: user.email,
        user_name: user.name
      }));
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const league = await api('/league/connect', {
        method: 'POST',
        body: JSON.stringify({
          ...formData
        })
      });

      setSuccess('League connected successfully!');
      setTimeout(() => {
        onLeagueConnected(league as Record<string, unknown>);
      }, 1000);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to connect to league';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthConnect = async (platform: 'espn' | 'yahoo') => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // For MVP, simulate OAuth flow
      setSuccess(`Redirecting to ${platform.toUpperCase()} for authentication...`);

      // In a real implementation, this would redirect to OAuth provider
      setTimeout(() => {
        setError('OAuth integration coming soon! Please use manual connection for now.');
        setConnectionMethod('manual');
      }, 2000);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : `Failed to connect to ${platform}`;
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'season' ? parseInt(value) : value
    }));
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
          Connect Your Fantasy League
        </h2>

        {/* Connection Method Selection */}
        <div className="mb-6">
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              type="button"
              onClick={() => setConnectionMethod('oauth')}
              className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
                connectionMethod === 'oauth'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              🔗 Quick Connect (OAuth)
            </button>
            <button
              type="button"
              onClick={() => setConnectionMethod('manual')}
              className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
                connectionMethod === 'manual'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              📝 Manual Entry
            </button>
          </div>
        </div>

        {connectionMethod === 'oauth' ? (
          /* OAuth Connection Options */
          <div className="space-y-4">
            <p className="text-gray-600 text-center mb-6">
              Connect directly through your fantasy platform for seamless integration
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                onClick={() => handleOAuthConnect('espn')}
                disabled={loading}
                className="flex items-center justify-center space-x-3 p-4 border-2 border-red-200 rounded-lg hover:border-red-300 hover:bg-red-50 transition-colors disabled:opacity-50"
              >
                <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center text-white font-bold">
                  E
                </div>
                <div className="text-left">
                  <div className="font-medium text-gray-900">ESPN Fantasy</div>
                  <div className="text-sm text-gray-600">Connect with ESPN</div>
                </div>
              </button>

              <button
                onClick={() => handleOAuthConnect('yahoo')}
                disabled={loading}
                className="flex items-center justify-center space-x-3 p-4 border-2 border-purple-200 rounded-lg hover:border-purple-300 hover:bg-purple-50 transition-colors disabled:opacity-50"
              >
                <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                  Y
                </div>
                <div className="text-left">
                  <div className="font-medium text-gray-900">Yahoo Fantasy</div>
                  <div className="text-sm text-gray-600">Connect with Yahoo</div>
                </div>
              </button>
            </div>
          </div>
        ) : (
          /* Manual Connection Form */
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select
                label="Platform"
                name="platform"
                value={formData.platform}
                onChange={handleInputChange}
                required
              >
                <option value="espn">ESPN Fantasy</option>
                <option value="yahoo">Yahoo Fantasy</option>
                <option value="sleeper">Sleeper</option>
              </Select>

              <Input
                label="Season"
                type="number"
                name="season"
                value={formData.season}
                onChange={handleInputChange}
                min="2020"
                max="2030"
                required
              />
            </div>

            <Input
              label="League ID"
              name="external_id"
              value={formData.external_id}
              onChange={handleInputChange}
              placeholder="Enter your League ID"
              helperText="Find this in your league URL or settings"
              required
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Your Email"
                type="email"
                name="user_email"
                value={formData.user_email}
                onChange={handleInputChange}
                placeholder="your@email.com"
                disabled={!!user}
                required
              />

              <Input
                label="Your Name"
                name="user_name"
                value={formData.user_name}
                onChange={handleInputChange}
                placeholder="Your display name"
                disabled={!!user}
                required
              />
            </div>

            {success && (
              <Alert variant="success">
                {success}
              </Alert>
            )}

            {error && (
              <Alert variant="error">
                {error}
              </Alert>
            )}

            <Button
              type="submit"
              loading={loading}
              className="w-full"
            >
              Connect League
            </Button>
          </form>
        )}

        <div className="mt-6 p-4 bg-blue-50 rounded-md">
          <h3 className="text-sm font-medium text-blue-900 mb-2">How to find your ESPN League ID:</h3>
          <ol className="text-xs text-blue-800 space-y-1">
            <li>1. Go to your ESPN Fantasy Football league</li>
            <li>2. Look at the URL in your browser</li>
            <li>3. Find the number after "leagueId=" in the URL</li>
            <li>4. Copy that number and paste it above</li>
          </ol>
        </div>
      </div>
    </div>
  );
}