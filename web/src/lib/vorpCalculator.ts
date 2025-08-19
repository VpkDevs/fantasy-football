import { EnhancedPlayer, Position } from '@/types/player';

export interface VORPData {
  vorp: number;
  replacementLevel: number;
  positionRank: number;
  tierDropoff: number;
  scarcityScore: number;
}

export interface DraftState {
  draftedPlayers: number[];
  currentRound: number;
  currentPick: number;
  totalTeams: number;
  totalRounds: number;
}

export class VORPCalculator {
  private replacementLevels: Record<Position, number> = {
    QB: 12,  // QB12 is replacement level in 12-team league
    RB: 24,  // RB24 (2 per team)
    WR: 24,  // WR24 (2 per team)
    TE: 12,  // TE12 (1 per team)
    K: 12,   // K12 (1 per team)
    DST: 12  // DST12 (1 per team)
  };

  updateReplacementLevels(totalTeams: number, rosterRequirements: Record<Position, number>) {
    Object.keys(this.replacementLevels).forEach(pos => {
      const position = pos as Position;
      const requiredStarters = rosterRequirements[position] || 1;
      this.replacementLevels[position] = totalTeams * requiredStarters;
    });
  }

  calculateVORP(player: EnhancedPlayer, availablePlayers: EnhancedPlayer[]): VORPData {
    const positionPlayers = availablePlayers
      .filter(p => p.position === player.position)
      .sort((a, b) => b.projections.fantasy_points - a.projections.fantasy_points);

    const playerRank = positionPlayers.findIndex(p => p.id === player.id) + 1;
    const replacementLevel = this.replacementLevels[player.position];
    
    // Get replacement player's projected points
    const replacementPlayer = positionPlayers[replacementLevel - 1];
    const replacementPoints = replacementPlayer?.projections.fantasy_points || 0;
    
    // Calculate VORP
    const vorp = Math.max(0, player.projections.fantasy_points - replacementPoints);
    
    // Calculate tier dropoff (how much worse is the next player?)
    const nextPlayer = positionPlayers[playerRank];
    const tierDropoff = nextPlayer 
      ? player.projections.fantasy_points - nextPlayer.projections.fantasy_points
      : 0;

    // Calculate scarcity score (how many quality players left at position?)
    const qualityPlayersRemaining = positionPlayers
      .slice(playerRank)
      .filter(p => p.projections.fantasy_points > replacementPoints).length;
    
    const scarcityScore = Math.max(0, 100 - (qualityPlayersRemaining * 10));

    return {
      vorp,
      replacementLevel: replacementPoints,
      positionRank: playerRank,
      tierDropoff,
      scarcityScore
    };
  }

  calculateDynamicVORP(
    availablePlayers: EnhancedPlayer[], 
    draftState: DraftState,
    rosterRequirements?: Record<Position, number>
  ): EnhancedPlayer[] {
    // Update replacement levels based on league size
    if (rosterRequirements) {
      this.updateReplacementLevels(draftState.totalTeams, rosterRequirements);
    }

    // Filter out drafted players
    const available = availablePlayers.filter(p => !draftState.draftedPlayers.includes(p.id));

    // Calculate VORP for each available player
    return available.map(player => {
      const vorpData = this.calculateVORP(player, available);
      
      return {
        ...player,
        vorp_data: vorpData,
        rankings: {
          ...player.rankings,
          vorp_rank: this.calculateVORPRank(player, available, vorpData)
        }
      };
    }).sort((a, b) => (b.vorp_data?.vorp || 0) - (a.vorp_data?.vorp || 0));
  }

  private calculateVORPRank(
    player: EnhancedPlayer, 
    availablePlayers: EnhancedPlayer[], 
    vorpData: VORPData
  ): number {
    const allVORPs = availablePlayers.map(p => {
      if (p.id === player.id) return vorpData.vorp;
      return this.calculateVORP(p, availablePlayers).vorp;
    }).sort((a, b) => b - a);

    return allVORPs.findIndex(vorp => vorp === vorpData.vorp) + 1;
  }

  getPositionalScarcity(position: Position, availablePlayers: EnhancedPlayer[]): {
    scarcityLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    qualityPlayersRemaining: number;
    recommendedAction: string;
    nextTierDropoff: number;
  } {
    const positionPlayers = availablePlayers
      .filter(p => p.position === position)
      .sort((a, b) => b.projections.fantasy_points - a.projections.fantasy_points);

    const replacementLevel = this.replacementLevels[position];
    const replacementPoints = positionPlayers[replacementLevel - 1]?.projections.fantasy_points || 0;
    
    const qualityPlayersRemaining = positionPlayers
      .filter(p => p.projections.fantasy_points > replacementPoints).length;

    // Calculate next tier dropoff
    const tiers = this.groupIntoTiers(positionPlayers);
    const nextTierDropoff = tiers.length > 1 ? 
      tiers[0].avgPoints - tiers[1].avgPoints : 0;

    let scarcityLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    let recommendedAction: string;

    if (qualityPlayersRemaining <= 2) {
      scarcityLevel = 'CRITICAL';
      recommendedAction = `DRAFT NOW - Only ${qualityPlayersRemaining} quality ${position}s left!`;
    } else if (qualityPlayersRemaining <= 5) {
      scarcityLevel = 'HIGH';
      recommendedAction = `Consider drafting soon - ${position} getting scarce`;
    } else if (qualityPlayersRemaining <= 10) {
      scarcityLevel = 'MEDIUM';
      recommendedAction = `Monitor closely - ${position} depth declining`;
    } else {
      scarcityLevel = 'LOW';
      recommendedAction = `Can wait - plenty of ${position} depth remaining`;
    }

    return {
      scarcityLevel,
      qualityPlayersRemaining,
      recommendedAction,
      nextTierDropoff
    };
  }

  private groupIntoTiers(players: EnhancedPlayer[]): Array<{
    tier: number;
    players: EnhancedPlayer[];
    avgPoints: number;
    dropoff: number;
  }> {
    if (players.length === 0) return [];

    const tiers: Array<{
      tier: number;
      players: EnhancedPlayer[];
      avgPoints: number;
      dropoff: number;
    }> = [];

    let currentTier = 1;
    let tierStart = 0;

    for (let i = 1; i < players.length; i++) {
      const dropoff = players[i - 1].projections.fantasy_points - players[i].projections.fantasy_points;
      
      // Significant dropoff indicates new tier (more than 10% drop or 5+ points)
      const significantDropoff = dropoff > 5 || 
        dropoff > (players[i - 1].projections.fantasy_points * 0.1);

      if (significantDropoff || i === players.length - 1) {
        const tierPlayers = players.slice(tierStart, i);
        const avgPoints = tierPlayers.reduce((sum, p) => sum + p.projections.fantasy_points, 0) / tierPlayers.length;
        
        tiers.push({
          tier: currentTier,
          players: tierPlayers,
          avgPoints,
          dropoff
        });

        currentTier++;
        tierStart = i;
      }
    }

    return tiers;
  }

  getDraftRecommendationWithVORP(
    availablePlayers: EnhancedPlayer[],
    draftState: DraftState,
    userNeeds: Position[]
  ): {
    topRecommendations: EnhancedPlayer[];
    scarcityAlerts: Array<{
      position: Position;
      alert: string;
      urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    }>;
    valueOpportunities: EnhancedPlayer[];
  } {
    const playersWithVORP = this.calculateDynamicVORP(availablePlayers, draftState);
    
    // Get top 5 by VORP
    const topRecommendations = playersWithVORP.slice(0, 5);

    // Check scarcity for user's needed positions
    const scarcityAlerts = userNeeds.map(position => {
      const scarcity = this.getPositionalScarcity(position, availablePlayers);
      return {
        position,
        alert: scarcity.recommendedAction,
        urgency: scarcity.scarcityLevel
      };
    });

    // Find value opportunities (high VORP, low ADP)
    const valueOpportunities = playersWithVORP
      .filter(p => {
        const vorp = p.vorp_data?.vorp || 0;
        const adp = p.rankings.adp;
        const expectedPick = draftState.currentPick;
        
        // Value = high VORP but available later than expected
        return vorp > 20 && adp > expectedPick + 12; // Available a full round later
      })
      .slice(0, 3);

    return {
      topRecommendations,
      scarcityAlerts,
      valueOpportunities
    };
  }
}

// Export singleton instance
export const vorpCalculator = new VORPCalculator();
