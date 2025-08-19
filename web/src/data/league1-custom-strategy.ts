// Custom Draft Strategy for League #1
// Based on visible player pool and standard scoring

export interface CustomDraftStrategy {
  leagueId: string;
  leagueName: string;
  draftPosition?: number;
  totalTeams: number;
  scoringFormat: 'standard' | 'ppr' | 'half-ppr';
  customRankings: CustomPlayerRanking[];
  roundStrategy: RoundStrategy[];
  targetPlayers: TargetPlayer[];
  avoidPlayers: AvoidPlayer[];
}

export interface CustomPlayerRanking {
  playerName: string;
  position: string;
  team: string;
  customRank: number;
  reasoning: string;
  targetRounds: number[];
}

export interface RoundStrategy {
  round: number;
  strategy: string;
  primaryTargets: string[];
  fallbackOptions: string[];
  notes: string;
}

export interface TargetPlayer {
  playerName: string;
  position: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  targetRounds: number[];
  reasoning: string;
}

export interface AvoidPlayer {
  playerName: string;
  position: string;
  reasoning: string;
  alternativeOptions: string[];
}

export const LEAGUE_1_STRATEGY: CustomDraftStrategy = {
  leagueId: "league-1",
  leagueName: "League #1",
  totalTeams: 12,
  scoringFormat: "standard", // Based on typical ESPN league
  
  // Custom rankings based on visible players
  customRankings: [
    // Elite Tier (Rounds 1-2)
    { playerName: "Christian McCaffrey", position: "RB", team: "SF", customRank: 1, reasoning: "Elite RB1 with massive ceiling", targetRounds: [1] },
    { playerName: "Tyreek Hill", position: "WR", team: "MIA", customRank: 2, reasoning: "WR1 with explosive upside", targetRounds: [1] },
    { playerName: "Josh Allen", position: "QB", team: "BUF", customRank: 3, reasoning: "Elite dual-threat QB", targetRounds: [1, 2] },
    { playerName: "Saquon Barkley", position: "RB", team: "PHI", customRank: 4, reasoning: "Bounce-back candidate in great offense", targetRounds: [1, 2] },
    { playerName: "Stefon Diggs", position: "WR", team: "BUF", customRank: 5, reasoning: "Consistent WR1 production", targetRounds: [1, 2] },
    
    // High Value Tier (Rounds 2-4)
    { playerName: "Travis Kelce", position: "TE", team: "KC", customRank: 15, reasoning: "Elite TE advantage", targetRounds: [2, 3] },
    { playerName: "Davante Adams", position: "WR", team: "LV", customRank: 18, reasoning: "Elite route runner", targetRounds: [2, 3] },
    { playerName: "Josh Jacobs", position: "RB", team: "GB", customRank: 20, reasoning: "Workhorse back in new system", targetRounds: [2, 3] },
    { playerName: "Lamar Jackson", position: "QB", team: "BAL", customRank: 25, reasoning: "Rushing upside QB1", targetRounds: [3, 4] },
    
    // Solid Value Tier (Rounds 4-6)
    { playerName: "Mark Andrews", position: "TE", team: "BAL", customRank: 35, reasoning: "Top-3 TE when healthy", targetRounds: [4, 5] },
    { playerName: "Jalen Hurts", position: "QB", team: "PHI", customRank: 40, reasoning: "Rushing floor QB", targetRounds: [4, 5, 6] }
  ],

  // Round-by-round strategy
  roundStrategy: [
    {
      round: 1,
      strategy: "Elite RB or WR only",
      primaryTargets: ["Christian McCaffrey", "Tyreek Hill", "Saquon Barkley"],
      fallbackOptions: ["Stefon Diggs", "Any elite RB/WR"],
      notes: "Avoid QB/TE in Round 1 unless exceptional value"
    },
    {
      round: 2,
      strategy: "Best player available - RB/WR preferred",
      primaryTargets: ["Josh Jacobs", "Davante Adams", "Elite RB/WR"],
      fallbackOptions: ["Travis Kelce if available"],
      notes: "Consider Kelce if he falls, otherwise stick to RB/WR"
    },
    {
      round: 3,
      strategy: "Fill RB/WR or take elite TE",
      primaryTargets: ["Travis Kelce", "Top remaining RB/WR"],
      fallbackOptions: ["Josh Allen if he falls"],
      notes: "Last chance at elite TE advantage"
    },
    {
      round: 4,
      strategy: "Address QB or continue skill positions",
      primaryTargets: ["Lamar Jackson", "Jalen Hurts", "Mark Andrews"],
      fallbackOptions: ["Best available RB/WR"],
      notes: "Start considering QB if elite options available"
    },
    {
      round: 5,
      strategy: "QB if not taken, otherwise depth",
      primaryTargets: ["Any QB1", "RB/WR depth"],
      fallbackOptions: ["Best available skill position"],
      notes: "Must have QB by end of Round 6"
    },
    {
      round: 6,
      strategy: "Complete starting lineup",
      primaryTargets: ["QB if needed", "TE if needed", "RB/WR depth"],
      fallbackOptions: ["Best available"],
      notes: "Ensure all starting positions filled"
    }
  ],

  // High-priority targets
  targetPlayers: [
    {
      playerName: "Christian McCaffrey",
      position: "RB",
      priority: "HIGH",
      targetRounds: [1],
      reasoning: "Elite RB1 with league-winning upside when healthy"
    },
    {
      playerName: "Travis Kelce",
      position: "TE",
      priority: "HIGH",
      targetRounds: [2, 3],
      reasoning: "Massive positional advantage - worth reaching for"
    },
    {
      playerName: "Josh Allen",
      position: "QB",
      priority: "MEDIUM",
      targetRounds: [2, 3, 4],
      reasoning: "Elite QB with rushing floor - game-changer"
    },
    {
      playerName: "Saquon Barkley",
      position: "RB",
      priority: "HIGH",
      targetRounds: [1, 2],
      reasoning: "Bounce-back candidate in explosive Eagles offense"
    }
  ],

  // Players to avoid or be cautious with
  avoidPlayers: [
    {
      playerName: "Any Kicker",
      position: "K",
      reasoning: "Never draft before Round 15 - minimal impact",
      alternativeOptions: ["Any skill position player"]
    },
    {
      playerName: "Any Defense",
      position: "DST",
      reasoning: "Never draft before Round 13 - too unpredictable early",
      alternativeOptions: ["Any skill position player"]
    }
  ]
};

// Position-specific advice for League #1
export const LEAGUE_1_POSITION_ADVICE = {
  QB: {
    strategy: "Wait for value or go elite early",
    targets: ["Josh Allen", "Lamar Jackson", "Jalen Hurts"],
    rounds: "Rounds 3-6",
    notes: "Don't reach for mid-tier QBs - either go elite or wait for value"
  },
  
  RB: {
    strategy: "Prioritize early - position gets thin fast",
    targets: ["McCaffrey", "Barkley", "Jacobs"],
    rounds: "Rounds 1-3 for starters",
    notes: "Get 2-3 RBs in first 6 rounds, then handcuffs later"
  },
  
  WR: {
    strategy: "Balanced approach - good depth available",
    targets: ["Hill", "Diggs", "Adams"],
    rounds: "Rounds 1-4 for WR1/WR2",
    notes: "Plenty of WR depth - don't panic if you miss early ones"
  },
  
  TE: {
    strategy: "Elite early or stream late",
    targets: ["Kelce", "Andrews"],
    rounds: "Round 2-3 for elite, Round 10+ for streamers",
    notes: "Big gap between elite TEs and the rest - choose your strategy"
  }
};

// Draft day checklist for League #1
export const LEAGUE_1_CHECKLIST = [
  "✅ Identify your draft position",
  "✅ Have 3-4 backup options for each pick",
  "✅ Don't draft K/DST before Round 13",
  "✅ Get at least 2 RBs in first 6 rounds",
  "✅ Target Travis Kelce if he falls to Round 2-3",
  "✅ Have QB by Round 6 at latest",
  "✅ Focus on upside in later rounds",
  "✅ Handcuff your RBs in Rounds 10-12"
];
