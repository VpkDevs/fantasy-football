'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { UserMenu, AuthModal } from '@/components/auth';
import { Button, Alert } from '@/components/ui';
import LeagueConnection from '@/components/LeagueConnection';
import LeagueManagement from '@/components/LeagueManagement';
import Dashboard from '@/components/Dashboard';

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

export default function Home() {
  const { user, isAuthenticated, loading } = useAuth();
  const [connectedLeague, setConnectedLeague] = useState<League | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showOAuthSuccess, setShowOAuthSuccess] = useState(false);
  const [currentView, setCurrentView] = useState<'leagues' | 'dashboard'>('leagues');

  // Check for OAuth success parameter
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('oauth_success') === 'true') {
      setShowOAuthSuccess(true);
      // Clean up URL
      window.history.replaceState({}, '', '/');
    }
  }, []);

  return (
    <div className="min-h-screen text-white">
      <header className="bg-opacity-10 bg-white backdrop-blur-md shadow-lg border-b border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <h1 className="text-4xl glitch-effect">
                Fantasy Football Assistant
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-400">
                v0.2.0
              </div>
              {isAuthenticated ? (
                <UserMenu />
              ) : (
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAuthModal(true)}
                    className="clickable"
                  >
                    Sign In
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => setShowAuthModal(true)}
                    className="clickable"
                  >
                    Sign Up
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!isAuthenticated ? (
          <div className="text-center py-12">
            <h2 className="text-5xl mb-4 glitch-effect">
              Welcome to the Void
            </h2>
            <p className="text-gray-400 mb-8 max-w-2xl mx-auto">
              Harness the spectral energies of AI to dominate your fantasy football league. Connect your ESPN league, receive cryptic draft prophecies, and optimize your lineup for otherworldly victory.
            </p>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
                <div className="bg-opacity-10 bg-white p-6 rounded-lg shadow-lg border border-gray-700 clickable scroll-effect">
                  <div className="text-4xl mb-3">🎯</div>
                  <h3 className="text-2xl mb-2">Draft Oracle</h3>
                  <p className="text-gray-400 text-sm">Peer into the future with AI-powered draft recommendations tailored to your league's destiny.</p>
                </div>
                <div className="bg-opacity-10 bg-white p-6 rounded-lg shadow-lg border border-gray-700 clickable scroll-effect">
                  <div className="text-4xl mb-3">⚡</div>
                  <h3 className="text-2xl mb-2">Lineup Alchemist</h3>
                  <p className="text-gray-400 text-sm">Transmute your weekly lineup into a vessel of maximum point potential.</p>
                </div>
                <div className="bg-opacity-10 bg-white p-6 rounded-lg shadow-lg border border-gray-700 clickable scroll-effect">
                  <div className="text-4xl mb-3">🔄</div>
                  <h3 className="text-2xl mb-2">Waiver Wire Phantom</h3>
                  <p className="text-gray-400 text-sm">Uncover the spectral sleepers and phantom picks lurking on the waiver wire.</p>
                </div>
              </div>
              <Button
                size="lg"
                onClick={() => setShowAuthModal(true)}
                className="mt-8 clickable"
              >
                Begin Your Ascent
              </Button>
            </div>
          </div>
        ) : (
          <div>
            {showOAuthSuccess && (
              <Alert variant="success" className="mb-6">
                <strong>OAuth Connection Successful!</strong> Your account has been connected. You can now manage your leagues below.
              </Alert>
            )}

            {/* Navigation Tabs */}
            <div className="flex flex-wrap gap-2 mb-6">
              <div className="flex space-x-1 bg-opacity-10 bg-white rounded-lg p-1 border border-gray-700">
                <button
                  onClick={() => setCurrentView('leagues')}
                  className={`py-2 px-4 text-sm font-medium rounded-md transition-colors clickable ${
                    currentView === 'leagues'
                      ? 'bg-opacity-20 bg-white text-white shadow-lg'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  My Leagues
                </button>
                <button
                  onClick={() => setCurrentView('dashboard')}
                  disabled={!connectedLeague}
                  className={`py-2 px-4 text-sm font-medium rounded-md transition-colors clickable ${
                    currentView === 'dashboard' && connectedLeague
                      ? 'bg-opacity-20 bg-white text-white shadow-lg'
                      : 'text-gray-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed'
                  }`}
                >
                  Dashboard
                </button>
              </div>

              <div className="flex space-x-2">
                <Button
                  onClick={() => window.location.href = '/draft-prep'}
                  variant="primary"
                  size="sm"
                  className="clickable"
                >
                  📋 Draft Prep
                </Button>
                <Button
                  onClick={() => window.location.href = '/live-draft'}
                  variant="outline"
                  size="sm"
                  className="clickable"
                >
                  🔴 Live Draft
                </Button>
                <Button
                  onClick={() => window.location.href = '/players'}
                  variant="outline"
                  size="sm"
                  className="clickable"
                >
                  🔍 Players
                </Button>
              </div>
            </div>

            {currentView === 'leagues' ? (
              <LeagueManagement onLeagueSelected={(league) => {
                setConnectedLeague(league);
                setCurrentView('dashboard');
              }} />
            ) : connectedLeague ? (
              <Dashboard league={connectedLeague} />
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-400">Please select a league to view the dashboard.</p>
              </div>
            )}
          </div>
        )}
      </main>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        defaultMode="register"
      />
    </div>
  );
}
