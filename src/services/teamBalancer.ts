import { supabase } from '../lib/supabase';

export interface QueuePlayer {
  id: string;
  player_id: string;
  player_name: string;
  mmr_rating: number;
  selected_role_id?: string;
  selected_team_id?: string;
}

export interface BalancedTeam {
  team_number: number;
  players: QueuePlayer[];
  average_mmr: number;
}

export interface BalancingResult {
  teams: BalancedTeam[];
  mmr_difference: number;
  quality_score: number;
}

export class TeamBalancer {
  private static instance: TeamBalancer;

  private constructor() {}

  static getInstance(): TeamBalancer {
    if (!TeamBalancer.instance) {
      TeamBalancer.instance = new TeamBalancer();
    }
    return TeamBalancer.instance;
  }

  async balanceTeams(
    queueId: string,
    queueType: string,
    teamSize: number,
    teamCount: number
  ): Promise<BalancingResult | null> {
    const { data: queuePlayers } = await supabase
      .from('queue_players')
      .select('*')
      .eq('queue_id', queueId)
      .order('priority', { ascending: true })
      .order('joined_at', { ascending: true });

    if (!queuePlayers || queuePlayers.length < teamSize * teamCount) {
      return null;
    }

    const playersNeeded = teamSize * teamCount;
    const selectedPlayers = queuePlayers.slice(0, playersNeeded);

    switch (queueType) {
      case 'role':
        return this.balanceRoleBasedTeams(selectedPlayers, teamSize, teamCount);
      case 'team':
        return this.balanceTeamBasedQueue(selectedPlayers, teamSize, teamCount);
      case 'koth':
        return this.balanceKOTHQueue(selectedPlayers, teamSize, teamCount);
      default:
        return this.balanceNormalQueue(selectedPlayers, teamSize, teamCount);
    }
  }

  private balanceNormalQueue(
    players: QueuePlayer[],
    teamSize: number,
    teamCount: number
  ): BalancingResult {
    const sortedPlayers = [...players].sort((a, b) => b.mmr_rating - a.mmr_rating);
    const teams: BalancedTeam[] = Array.from({ length: teamCount }, (_, i) => ({
      team_number: i + 1,
      players: [],
      average_mmr: 0,
    }));

    for (let i = 0; i < sortedPlayers.length; i++) {
      const teamIndex = i % teamCount;
      teams[teamIndex].players.push(sortedPlayers[i]);
    }

    for (const team of teams) {
      team.average_mmr = this.calculateAverageMMR(team.players);
    }

    const mmrValues = teams.map((t) => t.average_mmr);
    const mmr_difference = Math.max(...mmrValues) - Math.min(...mmrValues);
    const quality_score = this.calculateQualityScore(mmr_difference);

    return { teams, mmr_difference, quality_score };
  }

  private async balanceRoleBasedTeams(
    players: QueuePlayer[],
    teamSize: number,
    teamCount: number
  ): Promise<BalancingResult> {
    const playersByRole: Record<string, QueuePlayer[]> = {};

    for (const player of players) {
      const roleId = player.selected_role_id || 'unassigned';
      if (!playersByRole[roleId]) {
        playersByRole[roleId] = [];
      }
      playersByRole[roleId].push(player);
    }

    for (const roleId in playersByRole) {
      playersByRole[roleId].sort((a, b) => b.mmr_rating - a.mmr_rating);
    }

    const teams: BalancedTeam[] = Array.from({ length: teamCount }, (_, i) => ({
      team_number: i + 1,
      players: [],
      average_mmr: 0,
    }));

    for (const roleId in playersByRole) {
      const rolePlayers = playersByRole[roleId];
      for (let i = 0; i < rolePlayers.length; i++) {
        const teamIndex = i % teamCount;
        teams[teamIndex].players.push(rolePlayers[i]);
      }
    }

    for (const team of teams) {
      team.average_mmr = this.calculateAverageMMR(team.players);
    }

    const mmrValues = teams.map((t) => t.average_mmr);
    const mmr_difference = Math.max(...mmrValues) - Math.min(...mmrValues);
    const quality_score = this.calculateQualityScore(mmr_difference);

    return { teams, mmr_difference, quality_score };
  }

  private balanceTeamBasedQueue(
    players: QueuePlayer[],
    teamSize: number,
    teamCount: number
  ): BalancingResult {
    const playersByTeam: Record<string, QueuePlayer[]> = {};

    for (const player of players) {
      const teamId = player.selected_team_id || 'unassigned';
      if (!playersByTeam[teamId]) {
        playersByTeam[teamId] = [];
      }
      playersByTeam[teamId].push(player);
    }

    const teams: BalancedTeam[] = Object.entries(playersByTeam).map(([_, teamPlayers], index) => ({
      team_number: index + 1,
      players: teamPlayers,
      average_mmr: this.calculateAverageMMR(teamPlayers),
    }));

    const mmrValues = teams.map((t) => t.average_mmr);
    const mmr_difference = Math.max(...mmrValues) - Math.min(...mmrValues);
    const quality_score = this.calculateQualityScore(mmr_difference);

    return { teams, mmr_difference, quality_score };
  }

  private balanceKOTHQueue(
    players: QueuePlayer[],
    teamSize: number,
    teamCount: number
  ): BalancingResult {
    return this.balanceNormalQueue(players, teamSize, teamCount);
  }

  private calculateAverageMMR(players: QueuePlayer[]): number {
    if (players.length === 0) return 0;
    const sum = players.reduce((acc, p) => acc + p.mmr_rating, 0);
    return Math.floor(sum / players.length);
  }

  private calculateQualityScore(mmrDifference: number): number {
    if (mmrDifference <= 50) return 100;
    if (mmrDifference <= 100) return 90;
    if (mmrDifference <= 150) return 80;
    if (mmrDifference <= 200) return 70;
    if (mmrDifference <= 300) return 60;
    return 50;
  }

  async createMatch(queueId: string, balancingResult: BalancingResult): Promise<string | null> {
    const matchNumber = `M-${Date.now()}`;

    const { data: match, error: matchError } = await supabase
      .from('matches')
      .insert({
        queue_id: queueId,
        match_number: matchNumber,
        status: 'ready_check',
        match_date: new Date().toISOString(),
        winner_team: 0,
      })
      .select()
      .single();

    if (matchError || !match) {
      return null;
    }

    const matchPlayers = [];
    for (const team of balancingResult.teams) {
      for (const player of team.players) {
        matchPlayers.push({
          match_id: match.id,
          player_id: player.player_id,
          team_number: team.team_number,
          mmr_before: player.mmr_rating,
          mmr_after: player.mmr_rating,
          mmr_change: 0,
        });
      }
    }

    const { error: playersError } = await supabase.from('match_players').insert(matchPlayers);

    if (playersError) {
      await supabase.from('matches').delete().eq('id', match.id);
      return null;
    }

    const playerIds = balancingResult.teams.flatMap((t) => t.players.map((p) => p.id));
    await supabase.from('queue_players').delete().in('id', playerIds);

    await supabase.from('activity_log').insert({
      event_type: 'match',
      description: `Match ${matchNumber} created with ${matchPlayers.length} players`,
      icon: 'Swords',
      color: 'green',
    });

    return match.id;
  }
}

export const teamBalancer = TeamBalancer.getInstance();
