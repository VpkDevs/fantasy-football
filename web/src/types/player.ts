// Enhanced player data types for Fantasy Football Assistant

export type Position = 'QB' | 'RB' | 'WR' | 'TE' | 'K' | 'DST';
export type InjuryStatus = 'HEALTHY' | 'QUESTIONABLE' | 'DOUBTFUL' | 'OUT' | 'IR' | 'PUP';
export type PlayerTier = 'ELITE' | 'GREAT' | 'GOOD' | 'AVERAGE' | 'BELOW_AVERAGE' | 'WAIVER';

export interface PlayerProjections {
  // Passing stats
  passing_yards?: number;
  passing_tds?: number;
  interceptions?: number;
  
  // Rushing stats
  rushing_yards?: number;
  rushing_tds?: number;
  
  // Receiving stats
  receptions?: number;
  receiving_yards?: number;
  receiving_tds?: number;
  
  // Kicking stats
  field_goals?: number;
  extra_points?: number;
  
  // Defense stats
  sacks?: number;
  interceptions_def?: number;
  fumble_recoveries?: number;
  defensive_tds?: number;
  points_allowed?: number;
  
  // Fantasy points
  fantasy_points: number;
  fantasy_points_ppr: number;
}

export interface PlayerRankings {
  overall_rank: number;
  position_rank: number;
  tier: PlayerTier;
  adp: number; // Average Draft Position
  adp_trend: 'UP' | 'DOWN' | 'STABLE';
  expert_consensus_rank: number;
  value_based_drafting_rank: number;
}

export interface PlayerAnalytics {
  target_share?: number;
  red_zone_targets?: number;
  snap_percentage?: number;
  touches_per_game?: number;
  yards_after_contact?: number;
  air_yards?: number;
  strength_of_schedule: number; // 1-10 scale
  playoff_schedule: number; // 1-10 scale for weeks 15-17
  consistency_score: number; // 1-100 scale
  ceiling_score: number; // Upside potential
  floor_score: number; // Safe floor
}

export interface PlayerNews {
  id: string;
  headline: string;
  summary: string;
  impact: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  source: string;
  published_at: string;
  fantasy_impact: string;
}

export interface PlayerMatchup {
  opponent: string;
  opponent_rank_vs_position: number; // 1-32 ranking
  projected_game_script: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
  weather_impact?: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
  home_away: 'HOME' | 'AWAY';
  implied_total: number;
  spread: number;
}

export interface EnhancedPlayer {
  // Basic info
  id: number;
  external_id: string;
  name: string;
  position: Position;
  team: string;
  jersey_number?: number;
  
  // Status
  injury_status: InjuryStatus;
  injury_description?: string;
  is_available: boolean;
  ownership_percentage: number;
  
  // Enhanced data
  projections: PlayerProjections;
  rankings: PlayerRankings;
  analytics: PlayerAnalytics;
  recent_news: PlayerNews[];
  current_matchup?: PlayerMatchup;
  
  // Historical performance
  last_4_weeks_avg: number;
  season_avg: number;
  career_avg?: number;
  
  // Draft specific
  draft_recommendation: 'REACH' | 'VALUE' | 'AVOID' | 'TARGET';
  draft_notes?: string;
  
  // Timestamps
  last_updated: string;
  created_at: string;
}

export interface DraftRecommendation {
  player: EnhancedPlayer;
  reason: string;
  confidence: number; // 1-100
  alternative_picks?: EnhancedPlayer[];
  positional_need_score: number;
  value_score: number;
  risk_score: number;
}

export interface DraftBoard {
  round: number;
  pick: number;
  overall_pick: number;
  recommendations: DraftRecommendation[];
  user_needs: Position[];
  available_players: EnhancedPlayer[];
  drafted_players: EnhancedPlayer[];
}

export interface PlayerFilters {
  positions?: Position[];
  teams?: string[];
  injury_status?: InjuryStatus[];
  availability?: boolean;
  tier?: PlayerTier[];
  min_projection?: number;
  max_adp?: number;
  search_query?: string;
}

export interface PlayerSort {
  field: 'name' | 'position' | 'team' | 'fantasy_points' | 'adp' | 'overall_rank' | 'tier';
  direction: 'asc' | 'desc';
}

// Mock data generators for MVP
export const generateMockProjections = (position: Position): PlayerProjections => {
  const base = {
    fantasy_points: Math.floor(Math.random() * 200) + 50,
    fantasy_points_ppr: Math.floor(Math.random() * 220) + 60,
  };

  switch (position) {
    case 'QB':
      return {
        ...base,
        passing_yards: Math.floor(Math.random() * 2000) + 3000,
        passing_tds: Math.floor(Math.random() * 15) + 20,
        interceptions: Math.floor(Math.random() * 8) + 5,
        rushing_yards: Math.floor(Math.random() * 400) + 100,
        rushing_tds: Math.floor(Math.random() * 5) + 2,
      };
    case 'RB':
      return {
        ...base,
        rushing_yards: Math.floor(Math.random() * 800) + 600,
        rushing_tds: Math.floor(Math.random() * 8) + 4,
        receptions: Math.floor(Math.random() * 40) + 20,
        receiving_yards: Math.floor(Math.random() * 300) + 200,
        receiving_tds: Math.floor(Math.random() * 3) + 1,
      };
    case 'WR':
    case 'TE':
      return {
        ...base,
        receptions: Math.floor(Math.random() * 60) + 40,
        receiving_yards: Math.floor(Math.random() * 800) + 600,
        receiving_tds: Math.floor(Math.random() * 8) + 4,
        rushing_yards: Math.floor(Math.random() * 50),
        rushing_tds: Math.floor(Math.random() * 2),
      };
    default:
      return base;
  }
};

export const generateMockRankings = (position: Position): PlayerRankings => {
  const positionCounts = { QB: 32, RB: 60, WR: 80, TE: 24, K: 32, DST: 32 };
  const maxRank = positionCounts[position] || 32;
  
  return {
    overall_rank: Math.floor(Math.random() * 200) + 1,
    position_rank: Math.floor(Math.random() * maxRank) + 1,
    tier: ['ELITE', 'GREAT', 'GOOD', 'AVERAGE', 'BELOW_AVERAGE'][Math.floor(Math.random() * 5)] as PlayerTier,
    adp: Math.floor(Math.random() * 180) + 1,
    adp_trend: ['UP', 'DOWN', 'STABLE'][Math.floor(Math.random() * 3)] as 'UP' | 'DOWN' | 'STABLE',
    expert_consensus_rank: Math.floor(Math.random() * 200) + 1,
    value_based_drafting_rank: Math.floor(Math.random() * 200) + 1,
  };
};

export const generateMockAnalytics = (): PlayerAnalytics => ({
  target_share: Math.random() * 0.3 + 0.1,
  red_zone_targets: Math.floor(Math.random() * 20) + 5,
  snap_percentage: Math.random() * 0.4 + 0.6,
  touches_per_game: Math.floor(Math.random() * 15) + 5,
  yards_after_contact: Math.random() * 3 + 2,
  air_yards: Math.floor(Math.random() * 8) + 5,
  strength_of_schedule: Math.floor(Math.random() * 10) + 1,
  playoff_schedule: Math.floor(Math.random() * 10) + 1,
  consistency_score: Math.floor(Math.random() * 40) + 60,
  ceiling_score: Math.floor(Math.random() * 30) + 70,
  floor_score: Math.floor(Math.random() * 20) + 40,
});
