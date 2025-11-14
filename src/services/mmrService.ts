import { supabase } from '../lib/supabase';

export interface MMRConfig {
  starting_mmr: number;
  minimum_mmr: number;
  maximum_mmr: number | null;
  base_win_value: number;
  base_loss_value: number;
  advanced_enabled: boolean;
  underdog_multiplier: number;
  upset_penalty_multiplier: number;
  mmr_diff_threshold: number;
  placement_enabled: boolean;
  placement_games: number;
  placement_multiplier: number;
  daily_first_win_bonus: number;
  streak_enabled: boolean;
  streak_bonus_per_win: number;
  max_streak_bonus: number;
  min_streak_activate: number;
  solo_multiplier: number;
  small_party_multiplier: number;
  medium_party_multiplier: number;
  large_party_multiplier: number;
  loss_protection_enabled: boolean;
  loss_protection_threshold: number;
  loss_reduction_percent: number;
  max_gain_per_match: number;
  max_loss_per_match: number;
}

export interface MatchPlayer {
  player_id: string;
  team_number: number;
  mmr_before: number;
}

export interface MMRCalculationResult {
  player_id: string;
  team_number: number;
  mmr_before: number;
  mmr_after: number;
  mmr_change: number;
}

export class MMRService {
  private static instance: MMRService;
  private config: MMRConfig | null = null;

  private constructor() {}

  static getInstance(): MMRService {
    if (!MMRService.instance) {
      MMRService.instance = new MMRService();
    }
    return MMRService.instance;
  }

  async getConfig(): Promise<MMRConfig> {
    if (this.config) {
      return this.config;
    }

    const { data, error } = await supabase
      .from('mmr_config')
      .select('*')
      .maybeSingle();

    if (error || !data) {
      throw new Error('Failed to load MMR configuration');
    }

    this.config = data as MMRConfig;
    return this.config;
  }

  async calculateMMRChanges(
    players: MatchPlayer[],
    winningTeam: number
  ): Promise<MMRCalculationResult[]> {
    const config = await this.getConfig();
    const results: MMRCalculationResult[] = [];

    const team1Players = players.filter((p) => p.team_number === 1);
    const team2Players = players.filter((p) => p.team_number === 2);

    const team1AvgMMR = this.calculateTeamAverage(team1Players);
    const team2AvgMMR = this.calculateTeamAverage(team2Players);

    const mmrDiff = Math.abs(team1AvgMMR - team2AvgMMR);
    const isUpset = this.isUpset(team1AvgMMR, team2AvgMMR, winningTeam, mmrDiff, config);

    for (const player of players) {
      const won = player.team_number === winningTeam;
      let mmrChange = 0;

      if (won) {
        mmrChange = config.base_win_value;

        if (config.advanced_enabled && isUpset) {
          mmrChange = Math.floor(mmrChange * config.underdog_multiplier);
        }

        if (config.placement_enabled) {
          const placementInfo = await this.getPlayerPlacementInfo(player.player_id);
          if (!placementInfo.placement_complete) {
            mmrChange = Math.floor(mmrChange * config.placement_multiplier);
          }
        }

        if (config.streak_enabled) {
          const streakBonus = await this.calculateStreakBonus(player.player_id, config);
          mmrChange += streakBonus;
        }

        if (config.daily_first_win_bonus > 0) {
          const isFirstWinToday = await this.isFirstWinToday(player.player_id);
          if (isFirstWinToday) {
            mmrChange += config.daily_first_win_bonus;
          }
        }
      } else {
        mmrChange = -config.base_loss_value;

        if (config.advanced_enabled && isUpset) {
          mmrChange = Math.floor(mmrChange * config.upset_penalty_multiplier);
        }

        if (config.loss_protection_enabled && player.mmr_before <= config.loss_protection_threshold) {
          const reduction = Math.abs(mmrChange) * (config.loss_reduction_percent / 100);
          mmrChange = Math.floor(mmrChange + reduction);
        }
      }

      mmrChange = Math.max(Math.min(mmrChange, config.max_gain_per_match), -config.max_loss_per_match);

      let mmr_after = player.mmr_before + mmrChange;
      mmr_after = Math.max(mmr_after, config.minimum_mmr);
      if (config.maximum_mmr) {
        mmr_after = Math.min(mmr_after, config.maximum_mmr);
      }

      results.push({
        player_id: player.player_id,
        team_number: player.team_number,
        mmr_before: player.mmr_before,
        mmr_after,
        mmr_change: mmr_after - player.mmr_before,
      });
    }

    return results;
  }

  private calculateTeamAverage(players: MatchPlayer[]): number {
    if (players.length === 0) return 1000;
    const sum = players.reduce((acc, p) => acc + p.mmr_before, 0);
    return Math.floor(sum / players.length);
  }

  private isUpset(
    team1Avg: number,
    team2Avg: number,
    winningTeam: number,
    mmrDiff: number,
    config: MMRConfig
  ): boolean {
    if (mmrDiff < config.mmr_diff_threshold) return false;

    const favoredTeam = team1Avg > team2Avg ? 1 : 2;
    return winningTeam !== favoredTeam;
  }

  private async getPlayerPlacementInfo(playerId: string): Promise<{
    placement_games_played: number;
    placement_complete: boolean;
  }> {
    const { data } = await supabase
      .from('players')
      .select('placement_games_played, placement_complete')
      .eq('id', playerId)
      .maybeSingle();

    return {
      placement_games_played: data?.placement_games_played || 0,
      placement_complete: data?.placement_complete || false,
    };
  }

  private async calculateStreakBonus(playerId: string, config: MMRConfig): Promise<number> {
    const { data } = await supabase
      .from('player_streaks')
      .select('current_streak, streak_type')
      .eq('player_id', playerId)
      .maybeSingle();

    if (!data || data.streak_type !== 'win' || data.current_streak < config.min_streak_activate) {
      return 0;
    }

    const bonus = data.current_streak * config.streak_bonus_per_win;
    return Math.min(bonus, config.max_streak_bonus);
  }

  private async isFirstWinToday(playerId: string): Promise<boolean> {
    const { data } = await supabase
      .from('players')
      .select('last_win_date, daily_win_claimed')
      .eq('id', playerId)
      .maybeSingle();

    if (!data) return true;

    const today = new Date().toISOString().split('T')[0];
    const lastWinDate = data.last_win_date || '';

    return lastWinDate !== today || !data.daily_win_claimed;
  }

  async updatePlayerMMR(playerId: string, newMMR: number): Promise<void> {
    await supabase
      .from('players')
      .update({
        mmr_rating: newMMR,
        updated_at: new Date().toISOString(),
      })
      .eq('id', playerId);
  }

  async updatePlayerStats(playerId: string, won: boolean): Promise<void> {
    const { data: player } = await supabase
      .from('players')
      .select('*')
      .eq('id', playerId)
      .maybeSingle();

    if (!player) return;

    const updates: Record<string, unknown> = {
      total_matches: (player.total_matches || 0) + 1,
      updated_at: new Date().toISOString(),
    };

    if (won) {
      updates.wins = (player.wins || 0) + 1;
      updates.last_win_date = new Date().toISOString().split('T')[0];
      updates.daily_win_claimed = true;
    } else {
      updates.losses = (player.losses || 0) + 1;
    }

    if (player.placement_games_played !== null) {
      const config = await this.getConfig();
      const newPlacementCount = player.placement_games_played + 1;
      updates.placement_games_played = newPlacementCount;
      if (config.placement_enabled && newPlacementCount >= config.placement_games) {
        updates.placement_complete = true;
      }
    }

    await supabase.from('players').update(updates).eq('id', playerId);
  }

  async updatePlayerStreak(playerId: string, won: boolean): Promise<void> {
    const { data: streak } = await supabase
      .from('player_streaks')
      .select('*')
      .eq('player_id', playerId)
      .maybeSingle();

    if (!streak) {
      await supabase.from('player_streaks').insert({
        player_id: playerId,
        current_streak: won ? 1 : 0,
        streak_type: won ? 'win' : 'loss',
        best_win_streak: won ? 1 : 0,
      });
      return;
    }

    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (won) {
      if (streak.streak_type === 'win') {
        updates.current_streak = (streak.current_streak || 0) + 1;
        updates.best_win_streak = Math.max(
          streak.best_win_streak || 0,
          (streak.current_streak || 0) + 1
        );
      } else {
        updates.current_streak = 1;
        updates.streak_type = 'win';
      }
    } else {
      if (streak.streak_type === 'loss') {
        updates.current_streak = (streak.current_streak || 0) + 1;
      } else {
        updates.current_streak = 1;
        updates.streak_type = 'loss';
      }
    }

    await supabase.from('player_streaks').update(updates).eq('player_id', playerId);
  }

  async processMatchResults(matchId: string, winningTeam: number): Promise<void> {
    const { data: matchPlayers } = await supabase
      .from('match_players')
      .select('*')
      .eq('match_id', matchId);

    if (!matchPlayers || matchPlayers.length === 0) {
      throw new Error('No players found for match');
    }

    const players: MatchPlayer[] = matchPlayers.map((mp) => ({
      player_id: mp.player_id,
      team_number: mp.team_number,
      mmr_before: mp.mmr_before,
    }));

    const results = await this.calculateMMRChanges(players, winningTeam);

    for (const result of results) {
      await supabase
        .from('match_players')
        .update({
          mmr_after: result.mmr_after,
          mmr_change: result.mmr_change,
        })
        .eq('match_id', matchId)
        .eq('player_id', result.player_id);

      await this.updatePlayerMMR(result.player_id, result.mmr_after);
      await this.updatePlayerStats(result.player_id, result.team_number === winningTeam);
      await this.updatePlayerStreak(result.player_id, result.team_number === winningTeam);
    }

    await supabase
      .from('matches')
      .update({
        winner_team: winningTeam,
        status: 'completed',
        completed_at: new Date().toISOString(),
      })
      .eq('id', matchId);
  }
}

export const mmrService = MMRService.getInstance();
