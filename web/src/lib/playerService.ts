import {
  EnhancedPlayer,
  Position,
  PlayerFilters,
  PlayerSort,
  DraftRecommendation,
  generateMockProjections,
  generateMockRankings,
  generateMockAnalytics,
  PlayerNews,
  PlayerMatchup
} from '@/types/player';
import { realPlayerService } from './realPlayerService';
import { UserWeights } from '@/components/PersonalWeightingSystem';

// Mock player database for MVP
const MOCK_PLAYERS: EnhancedPlayer[] = [
  // Elite QBs
  {
    id: 1,
    external_id: 'josh-allen',
    name: 'Josh Allen',
    position: 'QB',
    team: 'BUF',
    jersey_number: 17,
    injury_status: 'HEALTHY',
    is_available: true,
    ownership_percentage: 95.2,
    projections: { ...generateMockProjections('QB'), fantasy_points: 285, fantasy_points_ppr: 285 },
    rankings: { ...generateMockRankings('QB'), overall_rank: 8, position_rank: 1, tier: 'ELITE', adp: 12 },
    analytics: generateMockAnalytics(),
    recent_news: [],
    last_4_weeks_avg: 22.5,
    season_avg: 21.8,
    draft_recommendation: 'TARGET',
    draft_notes: 'Elite dual-threat QB with high ceiling',
    last_updated: new Date().toISOString(),
    created_at: new Date().toISOString(),
  },
  {
    id: 2,
    external_id: 'lamar-jackson',
    name: 'Lamar Jackson',
    position: 'QB',
    team: 'BAL',
    jersey_number: 8,
    injury_status: 'HEALTHY',
    is_available: true,
    ownership_percentage: 92.8,
    projections: { ...generateMockProjections('QB'), fantasy_points: 278, fantasy_points_ppr: 278 },
    rankings: { ...generateMockRankings('QB'), overall_rank: 10, position_rank: 2, tier: 'ELITE', adp: 15 },
    analytics: generateMockAnalytics(),
    recent_news: [],
    last_4_weeks_avg: 21.2,
    season_avg: 20.9,
    draft_recommendation: 'TARGET',
    last_updated: new Date().toISOString(),
    created_at: new Date().toISOString(),
  },
  // Elite RBs
  {
    id: 3,
    external_id: 'christian-mccaffrey',
    name: 'Christian McCaffrey',
    position: 'RB',
    team: 'SF',
    jersey_number: 23,
    injury_status: 'HEALTHY',
    is_available: true,
    ownership_percentage: 98.5,
    projections: { ...generateMockProjections('RB'), fantasy_points: 295, fantasy_points_ppr: 325 },
    rankings: { ...generateMockRankings('RB'), overall_rank: 1, position_rank: 1, tier: 'ELITE', adp: 2 },
    analytics: generateMockAnalytics(),
    recent_news: [],
    last_4_weeks_avg: 24.8,
    season_avg: 23.2,
    draft_recommendation: 'TARGET',
    draft_notes: 'Elite PPR back with massive upside',
    last_updated: new Date().toISOString(),
    created_at: new Date().toISOString(),
  },
  // Elite WRs
  {
    id: 4,
    external_id: 'cooper-kupp',
    name: 'Cooper Kupp',
    position: 'WR',
    team: 'LAR',
    jersey_number: 10,
    injury_status: 'QUESTIONABLE',
    injury_description: 'Ankle injury',
    is_available: true,
    ownership_percentage: 96.1,
    projections: { ...generateMockProjections('WR'), fantasy_points: 265, fantasy_points_ppr: 295 },
    rankings: { ...generateMockRankings('WR'), overall_rank: 5, position_rank: 1, tier: 'ELITE', adp: 8 },
    analytics: generateMockAnalytics(),
    recent_news: [
      {
        id: '1',
        headline: 'Cooper Kupp limited in practice with ankle injury',
        summary: 'Kupp was limited in Wednesday practice but expected to play',
        impact: 'NEUTRAL',
        severity: 'LOW',
        source: 'ESPN',
        published_at: new Date().toISOString(),
        fantasy_impact: 'Monitor practice reports, likely to play'
      }
    ],
    last_4_weeks_avg: 18.7,
    season_avg: 19.2,
    draft_recommendation: 'VALUE',
    last_updated: new Date().toISOString(),
    created_at: new Date().toISOString(),
  }
];

// Generate additional mock players
const generateAdditionalPlayers = (): EnhancedPlayer[] => {
  const positions: Position[] = ['QB', 'RB', 'WR', 'TE', 'K', 'DST'];
  const teams = ['BUF', 'MIA', 'NE', 'NYJ', 'BAL', 'CIN', 'CLE', 'PIT', 'HOU', 'IND', 'JAX', 'TEN', 'DEN', 'KC', 'LV', 'LAC', 'DAL', 'NYG', 'PHI', 'WAS', 'CHI', 'DET', 'GB', 'MIN', 'ATL', 'CAR', 'NO', 'TB', 'ARI', 'LAR', 'SF', 'SEA'];
  const firstNames = ['Aaron', 'Baker', 'Calvin', 'Dak', 'Ezekiel', 'Frank', 'George', 'Henry', 'Isaiah', 'Jalen', 'Kyler', 'Lamar', 'Mac', 'Nick', 'Odell', 'Patrick', 'Quentin', 'Russell', 'Stefon', 'Tua', 'Tyreek', 'Von', 'Wes', 'Xavier', 'Younghoe', 'Zach'];
  const lastNames = ['Adams', 'Brown', 'Cook', 'Davis', 'Elliott', 'Freeman', 'Green', 'Hill', 'Jackson', 'Jones', 'Kelce', 'Lewis', 'Miller', 'Nelson', 'Owens', 'Peterson', 'Quinn', 'Robinson', 'Smith', 'Taylor', 'Uzomah', 'Vick', 'Williams', 'Young', 'Zeke'];

  const additionalPlayers: EnhancedPlayer[] = [];

  for (let i = 5; i <= 200; i++) {
    const position = positions[Math.floor(Math.random() * positions.length)];
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const name = `${firstName} ${lastName}`;
    const team = teams[Math.floor(Math.random() * teams.length)];

    additionalPlayers.push({
      id: i,
      external_id: name.toLowerCase().replace(' ', '-'),
      name,
      position,
      team,
      jersey_number: Math.floor(Math.random() * 99) + 1,
      injury_status: Math.random() > 0.8 ? 'QUESTIONABLE' : 'HEALTHY',
      is_available: Math.random() > 0.3,
      ownership_percentage: Math.random() * 100,
      projections: generateMockProjections(position),
      rankings: generateMockRankings(position),
      analytics: generateMockAnalytics(),
      recent_news: [],
      last_4_weeks_avg: Math.random() * 20 + 5,
      season_avg: Math.random() * 18 + 6,
      draft_recommendation: ['TARGET', 'VALUE', 'AVOID', 'REACH'][Math.floor(Math.random() * 4)] as any,
      last_updated: new Date().toISOString(),
      created_at: new Date().toISOString(),
    });
  }

  return additionalPlayers;
};

const ALL_PLAYERS = [...MOCK_PLAYERS, ...generateAdditionalPlayers()];

export class PlayerService {
  private players: EnhancedPlayer[] = [];
  private initialized = false;
  private initializationPromise: Promise<void> | null = null;

  async initialize(): Promise<void> {
    if (this.initialized) return;
    if (this.initializationPromise) return this.initializationPromise;

    this.initializationPromise = this.loadRealData();
    return this.initializationPromise;
  }

  private async loadRealData(): Promise<void> {
    try {
      console.log('🔄 Loading real NFL player data...');
      this.players = await realPlayerService.fetchAllRealPlayers();
      this.initialized = true;
      console.log(`✅ PlayerService initialized with ${this.players.length} real players`);
    } catch (error) {
      console.error('❌ Failed to load real data, falling back to mock data:', error);
      this.players = ALL_PLAYERS;
      this.initialized = true;
    }
  }

  private async ensureInitialized(): Promise<void> {
    if (!this.initialized) {
      await this.initialize();
    }
  }

  // Get all players with filtering and sorting
  async getPlayers(
    filters?: PlayerFilters,
    sort?: PlayerSort,
    limit?: number,
    offset?: number
  ): Promise<{ players: EnhancedPlayer[]; total: number }> {
    // Ensure real data is loaded
    await this.ensureInitialized();

    // Simulate API delay (reduced since we're fetching real data)
    await new Promise(resolve => setTimeout(resolve, 100));

    let filteredPlayers = [...this.players];

    // Apply filters
    if (filters) {
      if (filters.positions?.length) {
        filteredPlayers = filteredPlayers.filter(p => filters.positions!.includes(p.position));
      }
      if (filters.teams?.length) {
        filteredPlayers = filteredPlayers.filter(p => filters.teams!.includes(p.team));
      }
      if (filters.injury_status?.length) {
        filteredPlayers = filteredPlayers.filter(p => filters.injury_status!.includes(p.injury_status));
      }
      if (filters.availability !== undefined) {
        filteredPlayers = filteredPlayers.filter(p => p.is_available === filters.availability);
      }
      if (filters.tier?.length) {
        filteredPlayers = filteredPlayers.filter(p => filters.tier!.includes(p.rankings.tier));
      }
      if (filters.min_projection) {
        filteredPlayers = filteredPlayers.filter(p => p.projections.fantasy_points >= filters.min_projection!);
      }
      if (filters.max_adp) {
        filteredPlayers = filteredPlayers.filter(p => p.rankings.adp <= filters.max_adp!);
      }
      if (filters.search_query) {
        const query = filters.search_query.toLowerCase();
        filteredPlayers = filteredPlayers.filter(p => 
          p.name.toLowerCase().includes(query) || 
          p.team.toLowerCase().includes(query)
        );
      }
    }

    // Apply sorting
    if (sort) {
      filteredPlayers.sort((a, b) => {
        let aVal: any, bVal: any;
        
        switch (sort.field) {
          case 'name':
            aVal = a.name;
            bVal = b.name;
            break;
          case 'position':
            aVal = a.position;
            bVal = b.position;
            break;
          case 'team':
            aVal = a.team;
            bVal = b.team;
            break;
          case 'fantasy_points':
            aVal = a.projections.fantasy_points;
            bVal = b.projections.fantasy_points;
            break;
          case 'adp':
            aVal = a.rankings.adp;
            bVal = b.rankings.adp;
            break;
          case 'overall_rank':
            aVal = a.rankings.overall_rank;
            bVal = b.rankings.overall_rank;
            break;
          case 'tier':
            const tierOrder = { 'ELITE': 1, 'GREAT': 2, 'GOOD': 3, 'AVERAGE': 4, 'BELOW_AVERAGE': 5, 'WAIVER': 6 };
            aVal = tierOrder[a.rankings.tier];
            bVal = tierOrder[b.rankings.tier];
            break;
          default:
            aVal = a.name;
            bVal = b.name;
        }

        if (typeof aVal === 'string') {
          return sort.direction === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
        } else {
          return sort.direction === 'asc' ? aVal - bVal : bVal - aVal;
        }
      });
    }

    const total = filteredPlayers.length;
    
    // Apply pagination
    if (limit !== undefined) {
      const start = offset || 0;
      filteredPlayers = filteredPlayers.slice(start, start + limit);
    }

    return { players: filteredPlayers, total };
  }

  // Get player by ID
  async getPlayer(id: number): Promise<EnhancedPlayer | null> {
    await this.ensureInitialized();
    await new Promise(resolve => setTimeout(resolve, 50));
    return this.players.find(p => p.id === id) || null;
  }

  // Get draft recommendations
  async getDraftRecommendations(
    round: number,
    pick: number,
    draftedPlayerIds: number[],
    userNeeds: Position[]
  ): Promise<DraftRecommendation[]> {
    await this.ensureInitialized();
    await new Promise(resolve => setTimeout(resolve, 300));

    const availablePlayers = this.players.filter(p => 
      !draftedPlayerIds.includes(p.id) && p.is_available
    );

    // Sort by value and need
    const recommendations = availablePlayers
      .slice(0, 10)
      .map(player => ({
        player,
        reason: this.generateRecommendationReason(player, userNeeds),
        confidence: Math.floor(Math.random() * 30) + 70,
        positional_need_score: userNeeds.includes(player.position) ? 8 : 5,
        value_score: Math.max(1, 10 - Math.floor(player.rankings.adp / 20)),
        risk_score: player.injury_status === 'HEALTHY' ? 2 : 6,
      }))
      .sort((a, b) => {
        const aScore = a.positional_need_score + a.value_score - a.risk_score;
        const bScore = b.positional_need_score + b.value_score - b.risk_score;
        return bScore - aScore;
      })
      .slice(0, 5);

    return recommendations;
  }

  private generateRecommendationReason(player: EnhancedPlayer, userNeeds: Position[]): string {
    const reasons = [];
    
    if (userNeeds.includes(player.position)) {
      reasons.push(`Fills ${player.position} need`);
    }
    
    if (player.rankings.tier === 'ELITE') {
      reasons.push('Elite tier player');
    }
    
    if (player.rankings.adp > (player.rankings.overall_rank + 10)) {
      reasons.push('Great value pick');
    }
    
    if (player.analytics.consistency_score > 80) {
      reasons.push('High consistency');
    }

    return reasons.join(', ') || 'Solid pick at this position';
  }

  // Get top players by position
  async getTopPlayersByPosition(position: Position, limit: number = 10): Promise<EnhancedPlayer[]> {
    await this.ensureInitialized();
    const { players } = await this.getPlayers(
      { positions: [position] },
      { field: 'overall_rank', direction: 'asc' },
      limit
    );
    return players;
  }

  // Search players
  async searchPlayers(query: string, limit: number = 20): Promise<EnhancedPlayer[]> {
    await this.ensureInitialized();
    const { players } = await this.getPlayers(
      { search_query: query },
      { field: 'overall_rank', direction: 'asc' },
      limit
    );
    return players;
  }

  // Get total player count
  async getTotalPlayerCount(): Promise<number> {
    await this.ensureInitialized();
    return this.players.length;
  }

  // Force refresh data
  async refreshData(): Promise<void> {
    this.initialized = false;
    this.initializationPromise = null;
    await this.initialize();
  }

  // Apply user weights to player rankings
  applyUserWeights(players: EnhancedPlayer[], weights?: UserWeights): EnhancedPlayer[] {
    if (!weights) {
      // Try to get weights from localStorage
      const savedWeights = localStorage.getItem('fantasy_user_weights');
      if (savedWeights) {
        try {
          weights = JSON.parse(savedWeights);
        } catch (error) {
          console.warn('Failed to parse user weights, using defaults');
        }
      }
    }

    if (!weights) return players;

    return players.map(player => {
      // Calculate weighted ranking score
      const espnScore = (100 - player.rankings.overall_rank) * (weights!.espn / 100);
      const sleeperScore = (100 - player.rankings.adp) * (weights!.sleeper / 100);
      const consistencyScore = player.analytics.consistency_score * (weights!.consistency / 100);
      const upsideScore = player.analytics.ceiling_score * (weights!.upside / 100);
      const safetyScore = player.analytics.floor_score * (weights!.safety / 100);

      const weightedScore = espnScore + sleeperScore + consistencyScore + upsideScore + safetyScore;

      return {
        ...player,
        rankings: {
          ...player.rankings,
          weighted_score: weightedScore,
          user_adjusted_rank: Math.max(1, Math.round(200 - weightedScore))
        }
      };
    }).sort((a, b) => (b.rankings.weighted_score || 0) - (a.rankings.weighted_score || 0));
  }
}

// Export singleton instance
export const playerService = new PlayerService();
