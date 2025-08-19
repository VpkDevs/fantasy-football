'use client';

import { useState } from 'react';
import { Button, Input, Select, LoadingSpinner, Alert, PlayerCard, Modal } from '@/components/ui';

export default function TestComponents() {
  const [showModal, setShowModal] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [selectValue, setSelectValue] = useState('option1');

  const samplePlayer = {
    id: 1,
    name: 'Josh Allen',
    team: 'BUF',
    position: 'QB',
    bye_week: 12,
    adp: 15.5,
    season_projection: 285.7,
    ownership_percentage: 95.2,
    is_available: true,
    injury_status: 'healthy'
  };

  const selectOptions = [
    { value: 'option1', label: 'Option 1' },
    { value: 'option2', label: 'Option 2' },
    { value: 'option3', label: 'Option 3' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <h1 className="text-3xl font-bold text-gray-900">UI Components Test</h1>
        
        {/* Buttons */}
        <section className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Buttons</h2>
          <div className="flex flex-wrap gap-4">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button loading>Loading</Button>
            <Button size="sm">Small</Button>
            <Button size="lg">Large</Button>
          </div>
        </section>

        {/* Inputs */}
        <section className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Inputs</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Regular Input"
              placeholder="Enter text..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
            />
            <Input
              label="Input with Error"
              placeholder="Enter text..."
              error="This field is required"
            />
            <Input
              label="Input with Helper Text"
              placeholder="Enter text..."
              helperText="This is some helpful information"
            />
            <Select
              label="Select Dropdown"
              options={selectOptions}
              value={selectValue}
              onChange={(e) => setSelectValue(e.target.value)}
            />
          </div>
        </section>

        {/* Alerts */}
        <section className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Alerts</h2>
          <div className="space-y-4">
            <Alert variant="success" title="Success">
              This is a success message!
            </Alert>
            <Alert variant="error" title="Error">
              This is an error message!
            </Alert>
            <Alert variant="warning" title="Warning">
              This is a warning message!
            </Alert>
            <Alert variant="info">
              This is an info message without a title.
            </Alert>
          </div>
        </section>

        {/* Loading Spinner */}
        <section className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Loading Spinners</h2>
          <div className="flex items-center gap-8">
            <LoadingSpinner size="sm" />
            <LoadingSpinner size="md" />
            <LoadingSpinner size="lg" />
            <LoadingSpinner text="Loading data..." />
          </div>
        </section>

        {/* Player Card */}
        <section className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Player Card</h2>
          <div className="max-w-md">
            <PlayerCard
              player={samplePlayer}
              onClick={(player) => alert(`Clicked on ${player.name}`)}
            />
          </div>
        </section>

        {/* Modal */}
        <section className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Modal</h2>
          <Button onClick={() => setShowModal(true)}>
            Open Modal
          </Button>
          
          <Modal
            isOpen={showModal}
            onClose={() => setShowModal(false)}
            title="Test Modal"
          >
            <p className="mb-4">This is a test modal with some content.</p>
            <div className="flex gap-2">
              <Button onClick={() => setShowModal(false)}>
                Close
              </Button>
              <Button variant="outline" onClick={() => setShowModal(false)}>
                Cancel
              </Button>
            </div>
          </Modal>
        </section>
      </div>
    </div>
  );
}
