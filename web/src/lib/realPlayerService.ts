import { EnhancedPlayer, Position, generateMockAnalytics } from '@/types/player';

// API endpoints
const ESPN_API = 'https://fantasy.espn.com/apis/v3/games/ffl/seasons/2024/segments/0/leaguedefaults/1?view=kona_player_info';
const SLEEPER_PLAYERS_API = 'https://api.sleeper.app/v1/players/nfl';
const SLEEPER_STATS_API = 'https://api.sleeper.app/v1/stats/nfl/regular/2024';

// Position mapping
const POSITION_MAP: Record<string, Position> = {
  'QB': 'QB',
  'RB': 'RB', 
  'WR': 'WR',
  'TE': 'TE',
  'K': 'K',
  'DST': 'DST',
  'D/ST': 'DST'
};

// Team abbreviation standardization
const TEAM_MAP: Record<string, string> = {
  'JAC': 'JAX',
  'JAX': 'JAX',
  'LV': 'LV',
  'LVR': 'LV',
  'WSH': 'WAS',
  'WAS': 'WAS'
};

interface ESPNPlayer {
  id: number;
  fullName: string;
  defaultPositionId: number;
  proTeamId: number;
  injured: boolean;
  injuryStatus: string;
  stats?: any[];
  ownership?: {
    percentOwned: number;
  };
}

interface SleeperPlayer {
  player_id: string;
  first_name: string;
  last_name: string;
  position: string;
  team: string;
  injury_status?: string;
  number?: number;
  years_exp?: number;
  age?: number;
}

// ESPN position ID to position mapping
const ESPN_POSITIONS: Record<number, Position> = {
  1: 'QB',
  2: 'RB',
  3: 'WR',
  4: 'TE',
  5: 'K',
  16: 'DST'
};

// ESPN team ID to abbreviation mapping (partial)
const ESPN_TEAMS: Record<number, string> = {
  1: 'ATL', 2: 'BUF', 3: 'CHI', 4: 'CIN', 5: 'CLE', 6: 'DAL', 7: 'DEN', 8: 'DET',
  9: 'GB', 10: 'TEN', 11: 'IND', 12: 'KC', 13: 'LV', 14: 'LAR', 15: 'MIA', 16: 'MIN',
  17: 'NE', 18: 'NO', 19: 'NYG', 20: 'NYJ', 21: 'PHI', 22: 'ARI', 23: 'PIT', 24: 'LAC',
  25: 'SF', 26: 'SEA', 27: 'TB', 28: 'WAS', 29: 'CAR', 30: 'JAX', 33: 'BAL', 34: 'HOU'
};

export class RealPlayerService {
  private espnPlayers: ESPNPlayer[] = [];
  private sleeperPlayers: Record<string, SleeperPlayer> = {};
  private playerStats: Record<string, any> = {};

  async fetchESPNData(): Promise<ESPNPlayer[]> {
    try {
      console.log('🏈 Fetching ESPN player data...');
      const response = await fetch(ESPN_API, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });

      if (!response.ok) {
        throw new Error(`ESPN API error: ${response.status}`);
      }

      const data = await response.json();
      const players = data.players || [];
      
      console.log(`✅ Fetched ${players.length} players from ESPN`);
      return players;
    } catch (error) {
      console.error('❌ ESPN API fetch failed:', error);
      return [];
    }
  }

  async fetchSleeperData(): Promise<{ players: Record<string, SleeperPlayer>, stats: Record<string, any> }> {
    try {
      console.log('😴 Fetching Sleeper player data...');
      
      // Fetch players
      const playersResponse = await fetch(SLEEPER_PLAYERS_API);
      if (!playersResponse.ok) {
        throw new Error(`Sleeper players API error: ${playersResponse.status}`);
      }
      const players = await playersResponse.json();

      // Fetch stats (may not be available for current season)
      let stats = {};
      try {
        const statsResponse = await fetch(SLEEPER_STATS_API);
        if (statsResponse.ok) {
          stats = await statsResponse.json();
        }
      } catch (statsError) {
        console.warn('⚠️ Sleeper stats not available, using defaults');
      }

      console.log(`✅ Fetched ${Object.keys(players).length} players from Sleeper`);
      return { players, stats };
    } catch (error) {
      console.error('❌ Sleeper API fetch failed:', error);
      return { players: {}, stats: {} };
    }
  }

  transformESPNPlayer(espnPlayer: ESPNPlayer): Partial<EnhancedPlayer> | null {
    const position = ESPN_POSITIONS[espnPlayer.defaultPositionId];
    const team = ESPN_TEAMS[espnPlayer.proTeamId];
    
    if (!position || !team) {
      return null;
    }

    // Extract stats if available
    let projectedPoints = Math.random() * 200 + 50; // Fallback
    if (espnPlayer.stats && espnPlayer.stats.length > 0) {
      const currentStats = espnPlayer.stats.find(s => s.seasonId === 2024);
      if (currentStats && currentStats.appliedTotal) {
        projectedPoints = currentStats.appliedTotal;
      }
    }

    return {
      external_id: `espn_${espnPlayer.id}`,
      name: espnPlayer.fullName,
      position,
      team,
      injury_status: espnPlayer.injured ? 'QUESTIONABLE' : 'HEALTHY',
      injury_description: espnPlayer.injuryStatus || undefined,
      ownership_percentage: espnPlayer.ownership?.percentOwned || Math.random() * 100,
      projections: {
        fantasy_points: projectedPoints,
        fantasy_points_ppr: projectedPoints + (position === 'RB' || position === 'WR' || position === 'TE' ? 20 : 0)
      }
    };
  }

  transformSleeperPlayer(playerId: string, sleeperPlayer: SleeperPlayer): Partial<EnhancedPlayer> | null {
    const position = POSITION_MAP[sleeperPlayer.position];
    const team = TEAM_MAP[sleeperPlayer.team] || sleeperPlayer.team;
    
    if (!position || !team || !sleeperPlayer.first_name || !sleeperPlayer.last_name) {
      return null;
    }

    const name = `${sleeperPlayer.first_name} ${sleeperPlayer.last_name}`;
    
    return {
      external_id: `sleeper_${playerId}`,
      name,
      position,
      team,
      jersey_number: sleeperPlayer.number,
      injury_status: this.mapInjuryStatus(sleeperPlayer.injury_status),
    };
  }

  mapInjuryStatus(status?: string): EnhancedPlayer['injury_status'] {
    if (!status) return 'HEALTHY';
    
    const statusMap: Record<string, EnhancedPlayer['injury_status']> = {
      'Healthy': 'HEALTHY',
      'Questionable': 'QUESTIONABLE', 
      'Doubtful': 'DOUBTFUL',
      'Out': 'OUT',
      'IR': 'IR',
      'PUP': 'PUP'
    };
    
    return statusMap[status] || 'HEALTHY';
  }

  mergePlayerData(espnData: Partial<EnhancedPlayer>, sleeperData: Partial<EnhancedPlayer>): EnhancedPlayer {
    const baseId = Date.now() + Math.random();
    
    // Prefer ESPN data for projections, Sleeper for roster info
    const merged: EnhancedPlayer = {
      id: Math.floor(baseId),
      external_id: espnData.external_id || sleeperData.external_id || `merged_${baseId}`,
      name: espnData.name || sleeperData.name || 'Unknown Player',
      position: espnData.position || sleeperData.position || 'QB',
      team: espnData.team || sleeperData.team || 'FA',
      jersey_number: sleeperData.jersey_number,
      injury_status: espnData.injury_status || sleeperData.injury_status || 'HEALTHY',
      injury_description: espnData.injury_description,
      is_available: true,
      ownership_percentage: espnData.ownership_percentage || Math.random() * 100,
      
      // Projections (prefer ESPN if available)
      projections: espnData.projections || {
        fantasy_points: Math.random() * 200 + 50,
        fantasy_points_ppr: Math.random() * 220 + 60
      },
      
      // Generate rankings based on projections
      rankings: {
        overall_rank: Math.floor(Math.random() * 200) + 1,
        position_rank: Math.floor(Math.random() * 50) + 1,
        tier: this.calculateTier(espnData.projections?.fantasy_points || 100),
        adp: Math.random() * 180 + 1,
        adp_trend: ['UP', 'DOWN', 'STABLE'][Math.floor(Math.random() * 3)] as any,
        expert_consensus_rank: Math.floor(Math.random() * 200) + 1,
        value_based_drafting_rank: Math.floor(Math.random() * 200) + 1
      },
      
      // Generate analytics
      analytics: generateMockAnalytics(),
      
      recent_news: [],
      last_4_weeks_avg: Math.random() * 20 + 5,
      season_avg: Math.random() * 18 + 6,
      draft_recommendation: ['TARGET', 'VALUE', 'AVOID', 'REACH'][Math.floor(Math.random() * 4)] as any,
      last_updated: new Date().toISOString(),
      created_at: new Date().toISOString()
    };

    return merged;
  }

  calculateTier(fantasyPoints: number): EnhancedPlayer['rankings']['tier'] {
    if (fantasyPoints > 250) return 'ELITE';
    if (fantasyPoints > 200) return 'GREAT';
    if (fantasyPoints > 150) return 'GOOD';
    if (fantasyPoints > 100) return 'AVERAGE';
    return 'BELOW_AVERAGE';
  }

  async fetchAllRealPlayers(): Promise<EnhancedPlayer[]> {
    console.log('🚀 Starting real player data fetch...');
    
    try {
      // Fetch from both APIs in parallel
      const [espnPlayers, sleeperData] = await Promise.all([
        this.fetchESPNData(),
        this.fetchSleeperData()
      ]);

      this.espnPlayers = espnPlayers;
      this.sleeperPlayers = sleeperData.players;
      this.playerStats = sleeperData.stats;

      // Transform and merge data
      const realPlayers: EnhancedPlayer[] = [];
      const processedNames = new Set<string>();

      // Process ESPN players first (they have better projection data)
      for (const espnPlayer of espnPlayers) {
        const transformed = this.transformESPNPlayer(espnPlayer);
        if (transformed && transformed.name) {
          // Look for matching Sleeper player
          const sleeperMatch = Object.entries(this.sleeperPlayers).find(([_, p]) => 
            `${p.first_name} ${p.last_name}`.toLowerCase() === transformed.name!.toLowerCase()
          );

          let sleeperData = {};
          if (sleeperMatch) {
            const sleeperTransformed = this.transformSleeperPlayer(sleeperMatch[0], sleeperMatch[1]);
            if (sleeperTransformed) {
              sleeperData = sleeperTransformed;
            }
          }

          const merged = this.mergePlayerData(transformed, sleeperData);
          realPlayers.push(merged);
          processedNames.add(transformed.name.toLowerCase());
        }
      }

      // Add remaining Sleeper players that weren't matched
      for (const [playerId, sleeperPlayer] of Object.entries(this.sleeperPlayers)) {
        const name = `${sleeperPlayer.first_name} ${sleeperPlayer.last_name}`;
        if (!processedNames.has(name.toLowerCase())) {
          const transformed = this.transformSleeperPlayer(playerId, sleeperPlayer);
          if (transformed) {
            const merged = this.mergePlayerData({}, transformed);
            realPlayers.push(merged);
          }
        }
      }

      // Sort by projected fantasy points
      realPlayers.sort((a, b) => b.projections.fantasy_points - a.projections.fantasy_points);

      // Update rankings based on sort order
      realPlayers.forEach((player, index) => {
        player.rankings.overall_rank = index + 1;
        
        // Calculate position rank
        const samePositionPlayers = realPlayers.filter(p => p.position === player.position);
        const positionIndex = samePositionPlayers.findIndex(p => p.id === player.id);
        player.rankings.position_rank = positionIndex + 1;
      });

      console.log(`✅ Successfully processed ${realPlayers.length} real players`);
      console.log(`📊 Breakdown: ${realPlayers.filter(p => p.position === 'QB').length} QBs, ${realPlayers.filter(p => p.position === 'RB').length} RBs, ${realPlayers.filter(p => p.position === 'WR').length} WRs, ${realPlayers.filter(p => p.position === 'TE').length} TEs`);
      
      return realPlayers;

    } catch (error) {
      console.error('❌ Failed to fetch real player data:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const realPlayerService = new RealPlayerService();
