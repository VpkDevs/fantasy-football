import { EnhancedPlayer, Position } from '@/types/player';

export interface HandcuffRelationship {
  starter: string; // Player name
  handcuffs: string[]; // Backup player names
  team: string;
  position: Position;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  reasoning: string;
}

export interface HandcuffAlert {
  handcuff: EnhancedPlayer;
  starter: EnhancedPlayer;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  reasoning: string;
  valueScore: number;
  recommendedAction: string;
}

// Comprehensive handcuff relationships for 2024 season
const HANDCUFF_RELATIONSHIPS: HandcuffRelationship[] = [
  // High-Priority RB Handcuffs
  { starter: 'Christian McCaffrey', handcuffs: ['Jordan Mason', 'Elijah Mitchell'], team: 'SF', position: 'RB', priority: 'HIGH', reasoning: 'Injury history, clear backup hierarchy' },
  { starter: 'Saquon Barkley', handcuffs: ['Kenneth Gainwell', 'Boston Scott'], team: 'PHI', position: 'RB', priority: 'HIGH', reasoning: 'Heavy workload, proven backup production' },
  { starter: 'Derrick Henry', handcuffs: ['Tony Pollard'], team: 'TEN', position: 'RB', priority: 'HIGH', reasoning: 'Age concerns, clear backup' },
  { starter: 'Josh Jacobs', handcuffs: ['Alexander Mattison'], team: 'GB', position: 'RB', priority: 'HIGH', reasoning: 'New team, proven backup' },
  { starter: 'Jonathan Taylor', handcuffs: ['Trey Sermon', 'Deon Jackson'], team: 'IND', position: 'RB', priority: 'HIGH', reasoning: 'Injury history, committee potential' },
  
  // Medium-Priority RB Handcuffs
  { starter: 'Alvin Kamara', handcuffs: ['Jamaal Williams'], team: 'NO', position: 'RB', priority: 'MEDIUM', reasoning: 'Veteran backup, goal-line role' },
  { starter: 'Nick Chubb', handcuffs: ['Jerome Ford'], team: 'CLE', position: 'RB', priority: 'MEDIUM', reasoning: 'Injury recovery, talented backup' },
  { starter: 'Austin Ekeler', handcuffs: ['Gus Edwards'], team: 'WAS', position: 'RB', priority: 'MEDIUM', reasoning: 'New team, committee approach' },
  { starter: 'Joe Mixon', handcuffs: ['Dameon Pierce'], team: 'HOU', position: 'RB', priority: 'MEDIUM', reasoning: 'New team, former starter backup' },
  { starter: 'Aaron Jones', handcuffs: ['AJ Dillon'], team: 'MIN', position: 'RB', priority: 'MEDIUM', reasoning: 'Age, complementary back' },
  
  // QB Handcuffs (Lower priority but valuable in Superflex)
  { starter: 'Josh Allen', handcuffs: ['Matt Barkley'], team: 'BUF', position: 'QB', priority: 'LOW', reasoning: 'Injury risk from rushing, clear backup' },
  { starter: 'Lamar Jackson', handcuffs: ['Tyler Huntley'], team: 'BAL', position: 'QB', priority: 'LOW', reasoning: 'Injury risk from rushing, proven backup' },
  { starter: 'Jalen Hurts', handcuffs: ['Marcus Mariota'], team: 'PHI', position: 'QB', priority: 'LOW', reasoning: 'Injury risk from rushing, veteran backup' },
  
  // WR Handcuffs (Rare but valuable)
  { starter: 'Tyreek Hill', handcuffs: ['Jaylen Waddle'], team: 'MIA', position: 'WR', priority: 'MEDIUM', reasoning: 'Target share would increase significantly' },
  { starter: 'Davante Adams', handcuffs: ['Jakobi Meyers'], team: 'LV', position: 'WR', priority: 'LOW', reasoning: 'Clear WR2, target share bump' },
  
  // TE Handcuffs
  { starter: 'Travis Kelce', handcuffs: ['Noah Gray'], team: 'KC', position: 'TE', priority: 'MEDIUM', reasoning: 'Age concerns, clear backup in elite offense' },
  { starter: 'Mark Andrews', handcuffs: ['Isaiah Likely'], team: 'BAL', position: 'TE', priority: 'MEDIUM', reasoning: 'Injury history, talented backup' }
];

export class HandcuffService {
  private relationships: HandcuffRelationship[] = HANDCUFF_RELATIONSHIPS;

  // Find handcuffs for players on user's roster
  getHandcuffAlerts(
    userRoster: EnhancedPlayer[], 
    availablePlayers: EnhancedPlayer[]
  ): HandcuffAlert[] {
    const alerts: HandcuffAlert[] = [];

    userRoster.forEach(rosterPlayer => {
      const relationship = this.relationships.find(rel => 
        rel.starter.toLowerCase().includes(rosterPlayer.name.toLowerCase()) ||
        rosterPlayer.name.toLowerCase().includes(rel.starter.toLowerCase())
      );

      if (relationship) {
        relationship.handcuffs.forEach(handcuffName => {
          const handcuffPlayer = availablePlayers.find(p => 
            p.name.toLowerCase().includes(handcuffName.toLowerCase()) ||
            handcuffName.toLowerCase().includes(p.name.toLowerCase())
          );

          if (handcuffPlayer) {
            const valueScore = this.calculateHandcuffValue(
              rosterPlayer, 
              handcuffPlayer, 
              relationship
            );

            alerts.push({
              handcuff: handcuffPlayer,
              starter: rosterPlayer,
              priority: relationship.priority,
              reasoning: relationship.reasoning,
              valueScore,
              recommendedAction: this.getRecommendedAction(relationship.priority, valueScore)
            });
          }
        });
      }
    });

    return alerts.sort((a, b) => b.valueScore - a.valueScore);
  }

  // Find valuable handcuffs even if you don't own the starter
  getInsuranceOpportunities(
    availablePlayers: EnhancedPlayer[],
    draftedPlayers: EnhancedPlayer[]
  ): HandcuffAlert[] {
    const opportunities: HandcuffAlert[] = [];

    this.relationships.forEach(relationship => {
      // Check if starter is drafted by someone else
      const starterDrafted = draftedPlayers.find(p => 
        p.name.toLowerCase().includes(relationship.starter.toLowerCase())
      );

      if (starterDrafted) {
        relationship.handcuffs.forEach(handcuffName => {
          const handcuffPlayer = availablePlayers.find(p => 
            p.name.toLowerCase().includes(handcuffName.toLowerCase())
          );

          if (handcuffPlayer && relationship.priority === 'HIGH') {
            const valueScore = this.calculateInsuranceValue(
              starterDrafted,
              handcuffPlayer,
              relationship
            );

            opportunities.push({
              handcuff: handcuffPlayer,
              starter: starterDrafted,
              priority: relationship.priority,
              reasoning: `${relationship.starter} handcuff - valuable insurance pick`,
              valueScore,
              recommendedAction: 'Consider as lottery ticket - high upside if starter injured'
            });
          }
        });
      }
    });

    return opportunities.sort((a, b) => b.valueScore - a.valueScore).slice(0, 5);
  }

  private calculateHandcuffValue(
    starter: EnhancedPlayer,
    handcuff: EnhancedPlayer,
    relationship: HandcuffRelationship
  ): number {
    let value = 0;

    // Base value from starter's projected points
    value += starter.projections.fantasy_points * 0.3;

    // Priority multiplier
    const priorityMultiplier = {
      HIGH: 1.5,
      MEDIUM: 1.0,
      LOW: 0.5
    };
    value *= priorityMultiplier[relationship.priority];

    // Injury risk factor
    if (starter.injury_status !== 'HEALTHY') {
      value *= 1.3;
    }

    // Age factor (older players more injury prone)
    if (starter.name.includes('Henry') || starter.name.includes('McCaffrey')) {
      value *= 1.2;
    }

    // Handcuff's own talent level
    value += handcuff.projections.fantasy_points * 0.1;

    return Math.round(value);
  }

  private calculateInsuranceValue(
    starter: EnhancedPlayer,
    handcuff: EnhancedPlayer,
    relationship: HandcuffRelationship
  ): number {
    let value = 0;

    // Potential upside if starter gets injured
    value += starter.projections.fantasy_points * 0.6;

    // Priority matters more for insurance picks
    const priorityMultiplier = {
      HIGH: 2.0,
      MEDIUM: 1.0,
      LOW: 0.3
    };
    value *= priorityMultiplier[relationship.priority];

    // Discount for not owning the starter
    value *= 0.4;

    return Math.round(value);
  }

  private getRecommendedAction(priority: 'HIGH' | 'MEDIUM' | 'LOW', valueScore: number): string {
    if (priority === 'HIGH' && valueScore > 50) {
      return 'DRAFT IMMEDIATELY - Essential handcuff';
    } else if (priority === 'HIGH') {
      return 'High priority - draft within 2-3 rounds';
    } else if (priority === 'MEDIUM' && valueScore > 40) {
      return 'Good value - consider in middle rounds';
    } else if (priority === 'MEDIUM') {
      return 'Monitor - draft if good value';
    } else {
      return 'Low priority - late round flyer only';
    }
  }

  // Get all handcuff relationships for reference
  getAllHandcuffRelationships(): HandcuffRelationship[] {
    return this.relationships;
  }

  // Add custom handcuff relationship
  addCustomHandcuff(relationship: HandcuffRelationship): void {
    this.relationships.push(relationship);
  }

  // Update handcuff relationships (for mid-season changes)
  updateHandcuffRelationships(updates: HandcuffRelationship[]): void {
    this.relationships = [...this.relationships, ...updates];
  }
}

// Export singleton instance
export const handcuffService = new HandcuffService();
