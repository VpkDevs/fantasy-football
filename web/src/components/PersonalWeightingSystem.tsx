'use client';

import React, { useState, useEffect } from 'react';
import { Button, Alert } from '@/components/ui';

export interface UserWeights {
  espn: number;
  sleeper: number;
  fantasyPros: number;
  custom: number;
  consistency: number;
  upside: number;
  safety: number;
}

interface PersonalWeightingSystemProps {
  onWeightsChange: (weights: UserWeights) => void;
  className?: string;
}

const DEFAULT_WEIGHTS: UserWeights = {
  espn: 40,
  sleeper: 30,
  fantasyPros: 20,
  custom: 10,
  consistency: 50,
  upside: 30,
  safety: 20
};

export default function PersonalWeightingSystem({ onWeightsChange, className }: PersonalWeightingSystemProps) {
  const [weights, setWeights] = useState<UserWeights>(DEFAULT_WEIGHTS);
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    // Load saved weights from localStorage
    const savedWeights = localStorage.getItem('fantasy_user_weights');
    if (savedWeights) {
      try {
        const parsed = JSON.parse(savedWeights);
        setWeights({ ...DEFAULT_WEIGHTS, ...parsed });
      } catch (error) {
        console.error('Failed to parse saved weights:', error);
      }
    }
  }, []);

  useEffect(() => {
    // Save weights to localStorage and notify parent
    localStorage.setItem('fantasy_user_weights', JSON.stringify(weights));
    onWeightsChange(weights);
  }, [weights, onWeightsChange]);

  const handleWeightChange = (key: keyof UserWeights, value: number) => {
    setWeights(prev => ({ ...prev, [key]: value }));
  };

  const resetToDefaults = () => {
    setWeights(DEFAULT_WEIGHTS);
  };

  const normalizeDataSourceWeights = () => {
    const total = weights.espn + weights.sleeper + weights.fantasyPros + weights.custom;
    if (total === 0) return;

    setWeights(prev => ({
      ...prev,
      espn: Math.round((prev.espn / total) * 100),
      sleeper: Math.round((prev.sleeper / total) * 100),
      fantasyPros: Math.round((prev.fantasyPros / total) * 100),
      custom: Math.round((prev.custom / total) * 100)
    }));
  };

  const normalizeStrategyWeights = () => {
    const total = weights.consistency + weights.upside + weights.safety;
    if (total === 0) return;

    setWeights(prev => ({
      ...prev,
      consistency: Math.round((prev.consistency / total) * 100),
      upside: Math.round((prev.upside / total) * 100),
      safety: Math.round((prev.safety / total) * 100)
    }));
  };

  const WeightSlider = ({ 
    label, 
    value, 
    onChange, 
    description,
    color = "blue" 
  }: { 
    label: string; 
    value: number; 
    onChange: (value: number) => void;
    description: string;
    color?: string;
  }) => (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <label className="text-sm font-medium text-gray-700">{label}</label>
        <span className={`text-sm font-semibold text-${color}-600`}>{value}%</span>
      </div>
      <input
        type="range"
        min="0"
        max="100"
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className={`w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-${color}`}
      />
      <p className="text-xs text-gray-500">{description}</p>
    </div>
  );

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Personal Ranking Weights</h3>
        <div className="space-x-2">
          <Button
            onClick={() => setShowAdvanced(!showAdvanced)}
            variant="outline"
            size="sm"
          >
            {showAdvanced ? 'Simple' : 'Advanced'}
          </Button>
          <Button
            onClick={resetToDefaults}
            variant="outline"
            size="sm"
          >
            Reset
          </Button>
        </div>
      </div>

      <Alert variant="info" className="mb-6">
        <strong>Customize Your Rankings:</strong> Adjust these weights to match your draft strategy. 
        Higher weights mean more influence on final player rankings.
      </Alert>

      {/* Data Source Weights */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h4 className="text-md font-medium text-gray-800">Data Source Weights</h4>
          <Button
            onClick={normalizeDataSourceWeights}
            variant="outline"
            size="sm"
          >
            Normalize to 100%
          </Button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <WeightSlider
            label="ESPN Rankings"
            value={weights.espn}
            onChange={(value) => handleWeightChange('espn', value)}
            description="ESPN expert rankings and projections"
            color="red"
          />
          
          <WeightSlider
            label="Sleeper Data"
            value={weights.sleeper}
            onChange={(value) => handleWeightChange('sleeper', value)}
            description="Sleeper community rankings and ADP"
            color="purple"
          />
          
          <WeightSlider
            label="FantasyPros (Coming Soon)"
            value={weights.fantasyPros}
            onChange={(value) => handleWeightChange('fantasyPros', value)}
            description="FantasyPros consensus expert rankings"
            color="green"
          />
          
          <WeightSlider
            label="Custom Rankings"
            value={weights.custom}
            onChange={(value) => handleWeightChange('custom', value)}
            description="Your personal rankings and adjustments"
            color="yellow"
          />
        </div>
      </div>

      {/* Strategy Weights */}
      {showAdvanced && (
        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-md font-medium text-gray-800">Draft Strategy Weights</h4>
            <Button
              onClick={normalizeStrategyWeights}
              variant="outline"
              size="sm"
            >
              Normalize to 100%
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <WeightSlider
              label="Consistency"
              value={weights.consistency}
              onChange={(value) => handleWeightChange('consistency', value)}
              description="Favor reliable, steady performers"
              color="blue"
            />
            
            <WeightSlider
              label="Upside"
              value={weights.upside}
              onChange={(value) => handleWeightChange('upside', value)}
              description="Favor high-ceiling, boom potential"
              color="green"
            />
            
            <WeightSlider
              label="Safety"
              value={weights.safety}
              onChange={(value) => handleWeightChange('safety', value)}
              description="Favor high-floor, low-bust risk"
              color="yellow"
            />
          </div>
        </div>
      )}

      {/* Weight Summary */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h5 className="text-sm font-medium text-gray-700 mb-2">Current Strategy Profile:</h5>
        <div className="text-sm text-gray-600">
          {weights.consistency > 50 && <span className="inline-block bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs mr-2">Consistency-Focused</span>}
          {weights.upside > 40 && <span className="inline-block bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs mr-2">Upside-Seeking</span>}
          {weights.safety > 40 && <span className="inline-block bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs mr-2">Risk-Averse</span>}
          {weights.espn > 40 && <span className="inline-block bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs mr-2">ESPN-Heavy</span>}
        </div>
      </div>
    </div>
  );
}
