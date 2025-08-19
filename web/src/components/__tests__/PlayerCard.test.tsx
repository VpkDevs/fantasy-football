import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import PlayerCard from '../PlayerCard'
import { EnhancedPlayer } from '@/types/player'

const mockPlayer: EnhancedPlayer = {
  id: 1,
  external_id: 'josh-allen',
  name: 'Josh Allen',
  position: 'QB',
  team: 'BUF',
  jersey_number: 17,
  injury_status: 'HEALTHY',
  is_available: true,
  ownership_percentage: 95.2,
  projections: {
    fantasy_points: 285,
    fantasy_points_ppr: 285,
    passing_yards: 4500,
    passing_tds: 35,
    interceptions: 12,
    rushing_yards: 650,
    rushing_tds: 8
  },
  rankings: {
    overall_rank: 8,
    position_rank: 1,
    tier: 'ELITE',
    adp: 12,
    adp_trend: 'UP',
    expert_consensus_rank: 10,
    value_based_drafting_rank: 8
  },
  analytics: {
    consistency_score: 85,
    ceiling_score: 95,
    floor_score: 75,
    strength_of_schedule: 7,
    playoff_schedule: 8,
    target_share: 0.25,
    snap_percentage: 0.95
  },
  recent_news: [
    {
      id: '1',
      headline: 'Josh Allen practices in full',
      summary: 'Allen participated fully in practice',
      impact: 'POSITIVE',
      severity: 'LOW',
      source: 'ESPN',
      published_at: '2024-01-01T00:00:00Z',
      fantasy_impact: 'No impact expected'
    }
  ],
  last_4_weeks_avg: 22.5,
  season_avg: 21.8,
  draft_recommendation: 'TARGET',
  draft_notes: 'Elite dual-threat QB with high ceiling',
  last_updated: '2024-01-01T00:00:00Z',
  created_at: '2024-01-01T00:00:00Z'
}

describe('PlayerCard', () => {
  it('renders player basic information', () => {
    render(<PlayerCard player={mockPlayer} />)
    
    expect(screen.getByText('Josh Allen')).toBeInTheDocument()
    expect(screen.getByText('#17')).toBeInTheDocument()
    expect(screen.getByText('QB')).toBeInTheDocument()
    expect(screen.getByText('BUF')).toBeInTheDocument()
    expect(screen.getByText('285.0')).toBeInTheDocument() // Projected points
  })

  it('displays rankings correctly', () => {
    render(<PlayerCard player={mockPlayer} />)
    
    expect(screen.getByText('#8')).toBeInTheDocument() // Overall rank
    expect(screen.getByText('#1')).toBeInTheDocument() // Position rank
    expect(screen.getByText('12')).toBeInTheDocument() // ADP
    expect(screen.getByText('↗️')).toBeInTheDocument() // ADP trend up
  })

  it('shows tier classification', () => {
    render(<PlayerCard player={mockPlayer} />)
    
    expect(screen.getByText('ELITE')).toBeInTheDocument()
  })

  it('handles click events', () => {
    const handleClick = jest.fn()
    render(<PlayerCard player={mockPlayer} onClick={handleClick} />)
    
    fireEvent.click(screen.getByText('Josh Allen').closest('div')!)
    expect(handleClick).toHaveBeenCalledWith(mockPlayer)
  })

  it('shows draft information when enabled', () => {
    render(<PlayerCard player={mockPlayer} showDraftInfo />)
    
    expect(screen.getByText('TARGET')).toBeInTheDocument()
    expect(screen.getByText('Elite dual-threat QB with high ceiling')).toBeInTheDocument()
  })

  it('shows detailed stats when enabled', () => {
    render(<PlayerCard player={mockPlayer} showDetails />)
    
    expect(screen.getByText('22.5')).toBeInTheDocument() // Last 4 weeks avg
    expect(screen.getByText('21.8')).toBeInTheDocument() // Season avg
    expect(screen.getByText('95.2%')).toBeInTheDocument() // Ownership
    expect(screen.getByText('85')).toBeInTheDocument() // Consistency
  })

  it('displays analytics when details are shown', () => {
    render(<PlayerCard player={mockPlayer} showDetails />)
    
    expect(screen.getByText('75')).toBeInTheDocument() // Floor
    expect(screen.getByText('95')).toBeInTheDocument() // Ceiling
    expect(screen.getByText('7/10')).toBeInTheDocument() // SOS
  })

  it('shows recent news when available', () => {
    render(<PlayerCard player={mockPlayer} showDetails />)
    
    expect(screen.getByText('Josh Allen practices in full')).toBeInTheDocument()
  })

  it('displays injury status for injured players', () => {
    const injuredPlayer = {
      ...mockPlayer,
      injury_status: 'QUESTIONABLE' as const,
      injury_description: 'Ankle injury'
    }
    
    render(<PlayerCard player={injuredPlayer} />)
    
    expect(screen.getByText('QUESTIONABLE')).toBeInTheDocument()
  })

  it('shows availability status', () => {
    render(<PlayerCard player={mockPlayer} />)
    
    expect(screen.getByText('Available')).toBeInTheDocument()
  })

  it('handles unavailable players', () => {
    const unavailablePlayer = {
      ...mockPlayer,
      is_available: false
    }
    
    render(<PlayerCard player={unavailablePlayer} />)
    
    expect(screen.getByText('Taken')).toBeInTheDocument()
  })

  it('applies correct position colors', () => {
    const { rerender } = render(<PlayerCard player={mockPlayer} />)
    
    // QB should have red styling
    expect(screen.getByText('QB')).toHaveClass('bg-red-100', 'text-red-800')
    
    // Test RB
    const rbPlayer = { ...mockPlayer, position: 'RB' as const }
    rerender(<PlayerCard player={rbPlayer} />)
    expect(screen.getByText('RB')).toHaveClass('bg-green-100', 'text-green-800')
    
    // Test WR
    const wrPlayer = { ...mockPlayer, position: 'WR' as const }
    rerender(<PlayerCard player={wrPlayer} />)
    expect(screen.getByText('WR')).toHaveClass('bg-blue-100', 'text-blue-800')
  })

  it('renders different sizes correctly', () => {
    const { rerender } = render(<PlayerCard player={mockPlayer} size="sm" />)
    
    let card = screen.getByText('Josh Allen').closest('div')!
    expect(card).toHaveClass('p-3')
    
    rerender(<PlayerCard player={mockPlayer} size="md" />)
    card = screen.getByText('Josh Allen').closest('div')!
    expect(card).toHaveClass('p-4')
    
    rerender(<PlayerCard player={mockPlayer} size="lg" />)
    card = screen.getByText('Josh Allen').closest('div')!
    expect(card).toHaveClass('p-6')
  })

  it('applies custom className', () => {
    render(<PlayerCard player={mockPlayer} className="custom-class" />)
    
    const card = screen.getByText('Josh Allen').closest('div')!
    expect(card).toHaveClass('custom-class')
  })

  it('shows last updated date', () => {
    render(<PlayerCard player={mockPlayer} />)
    
    expect(screen.getByText(/Updated/)).toBeInTheDocument()
  })

  it('handles players without jersey numbers', () => {
    const playerWithoutJersey = {
      ...mockPlayer,
      jersey_number: undefined
    }
    
    render(<PlayerCard player={playerWithoutJersey} />)
    
    expect(screen.queryByText('#17')).not.toBeInTheDocument()
    expect(screen.getByText('Josh Allen')).toBeInTheDocument()
  })

  it('handles players without draft notes', () => {
    const playerWithoutNotes = {
      ...mockPlayer,
      draft_notes: undefined
    }
    
    render(<PlayerCard player={playerWithoutNotes} showDraftInfo />)
    
    expect(screen.getByText('TARGET')).toBeInTheDocument()
    expect(screen.queryByText('Elite dual-threat QB with high ceiling')).not.toBeInTheDocument()
  })

  it('handles players without recent news', () => {
    const playerWithoutNews = {
      ...mockPlayer,
      recent_news: []
    }
    
    render(<PlayerCard player={playerWithoutNews} showDetails />)
    
    expect(screen.queryByText('Latest News')).not.toBeInTheDocument()
  })
})
