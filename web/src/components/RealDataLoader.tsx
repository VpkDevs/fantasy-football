'use client';

import React, { useState, useEffect } from 'react';
import { playerService } from '@/lib/playerService';
import { LoadingSpinner, Alert, Button } from '@/components/ui';

interface RealDataLoaderProps {
  children: React.ReactNode;
}

export default function RealDataLoader({ children }: RealDataLoaderProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [playerCount, setPlayerCount] = useState(0);
  const [retryCount, setRetryCount] = useState(0);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🚀 Initializing player service with real data...');
      await playerService.initialize();
      
      const count = await playerService.getTotalPlayerCount();
      setPlayerCount(count);
      
      console.log(`✅ Successfully loaded ${count} real NFL players`);
      setLoading(false);
    } catch (err: unknown) {
      console.error('❌ Failed to load real player data:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to load player data';
      setError(errorMessage);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [retryCount]);

  const handleRetry = () => {
    setRetryCount(prev => prev + 1);
  };

  const handleRefresh = async () => {
    try {
      setLoading(true);
      await playerService.refreshData();
      const count = await playerService.getTotalPlayerCount();
      setPlayerCount(count);
      setLoading(false);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to refresh data';
      setError(errorMessage);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md mx-auto p-6">
          <LoadingSpinner size="lg" />
          <h2 className="text-xl font-semibold text-gray-900 mt-4 mb-2">
            Loading Real NFL Data
          </h2>
          <p className="text-gray-600 mb-4">
            Fetching current player information from ESPN and Sleeper APIs...
          </p>
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="text-sm text-blue-800">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <span className="animate-pulse">🏈</span>
                <span>Connecting to ESPN Fantasy API</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <span className="animate-pulse">😴</span>
                <span>Fetching from Sleeper API</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-4">
            This may take 10-30 seconds for the first load
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            Data Loading Failed
          </h2>
          
          <Alert variant="error" className="mb-6">
            {error}
          </Alert>
          
          <div className="space-y-3">
            <Button onClick={handleRetry} className="w-full">
              Try Again
            </Button>
            
            <div className="text-sm text-gray-600">
              <p className="mb-2">If this continues to fail:</p>
              <ul className="text-left space-y-1">
                <li>• Check your internet connection</li>
                <li>• ESPN/Sleeper APIs may be temporarily down</li>
                <li>• The app will fall back to demo data</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Success notification */}
      <div className="bg-green-50 border-l-4 border-green-400 p-4 mb-4">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <p className="text-sm text-green-700">
              <strong>Real NFL Data Loaded!</strong> Using current data for {playerCount} players from ESPN and Sleeper APIs.
              <button 
                onClick={handleRefresh}
                className="ml-2 text-green-600 hover:text-green-800 underline"
              >
                Refresh Data
              </button>
            </p>
          </div>
        </div>
      </div>
      
      {children}
    </div>
  );
}