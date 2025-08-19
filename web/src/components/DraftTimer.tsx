'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui';

interface DraftTimerProps {
  timeLimit: number; // seconds per pick
  isActive: boolean;
  onTimeExpired?: () => void;
  onTimerToggle?: (active: boolean) => void;
  className?: string;
}

export default function DraftTimer({ 
  timeLimit = 90, 
  isActive = false, 
  onTimeExpired,
  onTimerToggle,
  className = '' 
}: DraftTimerProps) {
  const [timeRemaining, setTimeRemaining] = useState(timeLimit);
  const [isRunning, setIsRunning] = useState(isActive);
  const [hasExpired, setHasExpired] = useState(false);

  // Reset timer when timeLimit changes or when manually reset
  const resetTimer = useCallback(() => {
    setTimeRemaining(timeLimit);
    setHasExpired(false);
    setIsRunning(false);
  }, [timeLimit]);

  // Start/stop timer
  const toggleTimer = useCallback(() => {
    const newState = !isRunning;
    setIsRunning(newState);
    onTimerToggle?.(newState);
    
    if (hasExpired && newState) {
      resetTimer();
      setIsRunning(true);
    }
  }, [isRunning, hasExpired, resetTimer, onTimerToggle]);

  // Timer countdown effect
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isRunning && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            setIsRunning(false);
            setHasExpired(true);
            onTimeExpired?.();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, timeRemaining, onTimeExpired]);

  // Format time as MM:SS
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Get color based on time remaining
  const getTimerColor = (): string => {
    if (hasExpired) return 'text-red-600';
    if (timeRemaining <= 15) return 'text-red-500';
    if (timeRemaining <= 30) return 'text-orange-500';
    if (timeRemaining <= 60) return 'text-yellow-500';
    return 'text-green-600';
  };

  // Get background color for progress bar
  const getProgressColor = (): string => {
    if (hasExpired) return 'bg-red-500';
    if (timeRemaining <= 15) return 'bg-red-400';
    if (timeRemaining <= 30) return 'bg-orange-400';
    if (timeRemaining <= 60) return 'bg-yellow-400';
    return 'bg-green-500';
  };

  // Calculate progress percentage
  const progressPercentage = ((timeLimit - timeRemaining) / timeLimit) * 100;

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <div className="text-center">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          ⏰ Draft Timer
        </h3>

        {/* Main Timer Display */}
        <div className={`text-6xl font-bold mb-4 ${getTimerColor()}`}>
          {formatTime(timeRemaining)}
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-4 mb-4">
          <div
            className={`h-4 rounded-full transition-all duration-1000 ${getProgressColor()}`}
            style={{ width: `${progressPercentage}%` }}
          />
        </div>

        {/* Status Messages */}
        <div className="mb-4 h-6">
          {hasExpired && (
            <div className="text-red-600 font-semibold animate-pulse">
              ⚠️ TIME EXPIRED!
            </div>
          )}
          {isRunning && !hasExpired && timeRemaining <= 15 && (
            <div className="text-red-500 font-semibold animate-pulse">
              🚨 HURRY UP!
            </div>
          )}
          {isRunning && !hasExpired && timeRemaining <= 30 && timeRemaining > 15 && (
            <div className="text-orange-500 font-medium">
              ⚡ Time running low...
            </div>
          )}
          {!isRunning && !hasExpired && (
            <div className="text-gray-500">
              Timer paused
            </div>
          )}
        </div>

        {/* Control Buttons */}
        <div className="flex justify-center space-x-3">
          <Button
            onClick={toggleTimer}
            variant={isRunning ? "danger" : "primary"}
            size="sm"
          >
            {isRunning ? '⏸️ Pause' : hasExpired ? '🔄 Restart' : '▶️ Start'}
          </Button>
          
          <Button
            onClick={resetTimer}
            variant="outline"
            size="sm"
          >
            🔄 Reset
          </Button>
        </div>

        {/* Timer Settings */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="text-sm text-gray-600 mb-2">Pick Time Limit</div>
          <div className="flex justify-center space-x-2">
            {[60, 90, 120, 180].map(seconds => (
              <button
                key={seconds}
                onClick={() => {
                  setTimeRemaining(seconds);
                  setHasExpired(false);
                  setIsRunning(false);
                }}
                className={`px-3 py-1 text-xs rounded ${
                  timeLimit === seconds
                    ? 'bg-blue-100 text-blue-800 border border-blue-300'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {seconds < 60 ? `${seconds}s` : `${seconds/60}m`}
              </button>
            ))}
          </div>
        </div>

        {/* Draft Tips */}
        <div className="mt-4 pt-4 border-t border-gray-200 text-left">
          <div className="text-sm font-medium text-gray-700 mb-2">⚡ Quick Draft Tips:</div>
          <div className="text-xs text-gray-600 space-y-1">
            <div>• Have 3-4 backup options ready</div>
            <div>• Use search hotkey (Ctrl+F) for quick lookup</div>
            <div>• Check bye weeks before confirming</div>
            <div>• Trust your pre-draft rankings</div>
          </div>
        </div>
      </div>
    </div>
  );
}
