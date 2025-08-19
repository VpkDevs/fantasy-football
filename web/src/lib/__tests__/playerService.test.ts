import { PlayerService } from '../playerService'
import { Position } from '@/types/player'

describe('PlayerService', () => {
  let playerService: PlayerService

  beforeEach(() => {
    playerService = new PlayerService()
  })

  describe('getPlayers', () => {
    it('should return all players without filters', async () => {
      const result = await playerService.getPlayers()
      
      expect(result.players).toBeDefined()
      expect(result.total).toBeGreaterThan(0)
      expect(result.players.length).toBeLessThanOrEqual(result.total)
    })

    it('should filter players by position', async () => {
      const result = await playerService.getPlayers({ positions: ['QB'] })
      
      expect(result.players.every(p => p.position === 'QB')).toBe(true)
      expect(result.total).toBeGreaterThan(0)
    })

    it('should filter players by multiple positions', async () => {
      const result = await playerService.getPlayers({ positions: ['QB', 'RB'] })
      
      expect(result.players.every(p => ['QB', 'RB'].includes(p.position))).toBe(true)
    })

    it('should filter players by team', async () => {
      const result = await playerService.getPlayers({ teams: ['BUF'] })
      
      expect(result.players.every(p => p.team === 'BUF')).toBe(true)
    })

    it('should filter players by availability', async () => {
      const result = await playerService.getPlayers({ availability: true })
      
      expect(result.players.every(p => p.is_available === true)).toBe(true)
    })

    it('should filter players by minimum projection', async () => {
      const minProjection = 100
      const result = await playerService.getPlayers({ min_projection: minProjection })
      
      expect(result.players.every(p => p.projections.fantasy_points >= minProjection)).toBe(true)
    })

    it('should filter players by maximum ADP', async () => {
      const maxADP = 50
      const result = await playerService.getPlayers({ max_adp: maxADP })
      
      expect(result.players.every(p => p.rankings.adp <= maxADP)).toBe(true)
    })

    it('should search players by name', async () => {
      const result = await playerService.getPlayers({ search_query: 'Josh' })
      
      expect(result.players.every(p => 
        p.name.toLowerCase().includes('josh') || p.team.toLowerCase().includes('josh')
      )).toBe(true)
    })

    it('should sort players by overall rank ascending', async () => {
      const result = await playerService.getPlayers(
        {},
        { field: 'overall_rank', direction: 'asc' },
        10
      )
      
      for (let i = 1; i < result.players.length; i++) {
        expect(result.players[i].rankings.overall_rank).toBeGreaterThanOrEqual(
          result.players[i - 1].rankings.overall_rank
        )
      }
    })

    it('should sort players by fantasy points descending', async () => {
      const result = await playerService.getPlayers(
        {},
        { field: 'fantasy_points', direction: 'desc' },
        10
      )
      
      for (let i = 1; i < result.players.length; i++) {
        expect(result.players[i].projections.fantasy_points).toBeLessThanOrEqual(
          result.players[i - 1].projections.fantasy_points
        )
      }
    })

    it('should apply pagination correctly', async () => {
      const limit = 5
      const offset = 10
      const result = await playerService.getPlayers({}, undefined, limit, offset)
      
      expect(result.players.length).toBeLessThanOrEqual(limit)
    })

    it('should combine multiple filters', async () => {
      const result = await playerService.getPlayers({
        positions: ['QB'],
        availability: true,
        min_projection: 50
      })
      
      expect(result.players.every(p => 
        p.position === 'QB' && 
        p.is_available === true && 
        p.projections.fantasy_points >= 50
      )).toBe(true)
    })
  })

  describe('getPlayer', () => {
    it('should return a specific player by ID', async () => {
      const player = await playerService.getPlayer(1)
      
      expect(player).toBeDefined()
      expect(player?.id).toBe(1)
    })

    it('should return null for non-existent player', async () => {
      const player = await playerService.getPlayer(99999)
      
      expect(player).toBeNull()
    })
  })

  describe('getDraftRecommendations', () => {
    it('should return draft recommendations', async () => {
      const recommendations = await playerService.getDraftRecommendations(
        1, // round
        1, // pick
        [], // no drafted players
        ['QB', 'RB'] // user needs
      )
      
      expect(recommendations).toBeDefined()
      expect(recommendations.length).toBeGreaterThan(0)
      expect(recommendations.length).toBeLessThanOrEqual(5)
      
      recommendations.forEach(rec => {
        expect(rec.player).toBeDefined()
        expect(rec.reason).toBeDefined()
        expect(rec.confidence).toBeGreaterThanOrEqual(0)
        expect(rec.confidence).toBeLessThanOrEqual(100)
        expect(rec.positional_need_score).toBeDefined()
        expect(rec.value_score).toBeDefined()
        expect(rec.risk_score).toBeDefined()
      })
    })

    it('should prioritize positional needs', async () => {
      const recommendations = await playerService.getDraftRecommendations(
        1, 1, [], ['QB']
      )
      
      // Should have higher need scores for QBs
      const qbRecs = recommendations.filter(r => r.player.position === 'QB')
      const nonQbRecs = recommendations.filter(r => r.player.position !== 'QB')
      
      if (qbRecs.length > 0 && nonQbRecs.length > 0) {
        expect(qbRecs[0].positional_need_score).toBeGreaterThan(nonQbRecs[0].positional_need_score)
      }
    })

    it('should exclude already drafted players', async () => {
      const draftedPlayerIds = [1, 2, 3]
      const recommendations = await playerService.getDraftRecommendations(
        1, 1, draftedPlayerIds, ['QB', 'RB']
      )
      
      recommendations.forEach(rec => {
        expect(draftedPlayerIds).not.toContain(rec.player.id)
      })
    })
  })

  describe('getTopPlayersByPosition', () => {
    it('should return top players for a position', async () => {
      const topQBs = await playerService.getTopPlayersByPosition('QB', 5)
      
      expect(topQBs).toBeDefined()
      expect(topQBs.length).toBeLessThanOrEqual(5)
      expect(topQBs.every(p => p.position === 'QB')).toBe(true)
      
      // Should be sorted by overall rank
      for (let i = 1; i < topQBs.length; i++) {
        expect(topQBs[i].rankings.overall_rank).toBeGreaterThanOrEqual(
          topQBs[i - 1].rankings.overall_rank
        )
      }
    })

    it('should handle different positions', async () => {
      const positions: Position[] = ['QB', 'RB', 'WR', 'TE']
      
      for (const position of positions) {
        const players = await playerService.getTopPlayersByPosition(position, 3)
        expect(players.every(p => p.position === position)).toBe(true)
      }
    })
  })

  describe('searchPlayers', () => {
    it('should search players by query', async () => {
      const results = await playerService.searchPlayers('Josh', 10)
      
      expect(results).toBeDefined()
      expect(results.length).toBeLessThanOrEqual(10)
      expect(results.every(p => 
        p.name.toLowerCase().includes('josh') || p.team.toLowerCase().includes('josh')
      )).toBe(true)
    })

    it('should return empty array for non-matching query', async () => {
      const results = await playerService.searchPlayers('XYZ123NONEXISTENT')
      
      expect(results).toBeDefined()
      expect(results.length).toBe(0)
    })

    it('should limit results correctly', async () => {
      const limit = 3
      const results = await playerService.searchPlayers('a', limit)
      
      expect(results.length).toBeLessThanOrEqual(limit)
    })
  })

  describe('data integrity', () => {
    it('should have valid player data structure', async () => {
      const result = await playerService.getPlayers({}, undefined, 5)
      
      result.players.forEach(player => {
        // Required fields
        expect(player.id).toBeDefined()
        expect(player.name).toBeDefined()
        expect(player.position).toBeDefined()
        expect(player.team).toBeDefined()
        
        // Projections
        expect(player.projections.fantasy_points).toBeGreaterThanOrEqual(0)
        expect(player.projections.fantasy_points_ppr).toBeGreaterThanOrEqual(0)
        
        // Rankings
        expect(player.rankings.overall_rank).toBeGreaterThan(0)
        expect(player.rankings.position_rank).toBeGreaterThan(0)
        expect(player.rankings.adp).toBeGreaterThan(0)
        
        // Analytics
        expect(player.analytics.consistency_score).toBeGreaterThanOrEqual(0)
        expect(player.analytics.consistency_score).toBeLessThanOrEqual(100)
        expect(player.analytics.ceiling_score).toBeGreaterThanOrEqual(0)
        expect(player.analytics.ceiling_score).toBeLessThanOrEqual(100)
        expect(player.analytics.floor_score).toBeGreaterThanOrEqual(0)
        expect(player.analytics.floor_score).toBeLessThanOrEqual(100)
      })
    })
  })
})
