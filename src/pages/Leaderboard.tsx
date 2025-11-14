import { useState, useEffect } from 'react';
import { Trophy, Medal, Award, TrendingUp, TrendingDown, Filter } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface QueuePlayerStat {
  id: string;
  player_id: string;
  queue_id: string;
  sharedstatsname: string | null;
  mmr_rating: number;
  total_matches: number;
  wins: number;
  losses: number;
  draws: number;
}

interface LeaderboardPlayer {
  player_id: string;
  username: string;
  mmr_rating: number;
  total_matches: number;
  wins: number;
  losses: number;
}

export default function Leaderboard() {
  const [players, setPlayers] = useState<LeaderboardPlayer[]>([]);
  const [statsNames, setStatsNames] = useState<string[]>([]);
  const [selectedStatsName, setSelectedStatsName] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'top10' | 'top50'>('all');

  useEffect(() => {
    loadStatsNames();
  }, []);

  useEffect(() => {
    loadLeaderboard();
  }, [selectedStatsName]);

  const loadStatsNames = async () => {
    const { data } = await supabase
      .from('queues')
      .select('sharedstatsname')
      .not('sharedstatsname', 'is', null);

    if (data) {
      const uniqueNames = Array.from(new Set(data.map(q => q.sharedstatsname).filter(Boolean)));
      setStatsNames(uniqueNames as string[]);
    }
  };

  const loadLeaderboard = async () => {
    setLoading(true);

    let query = supabase
      .from('queue_player_stats')
      .select('*');

    if (selectedStatsName !== 'all') {
      query = query.eq('sharedstatsname', selectedStatsName);
    }

    const { data: statsData } = await query;

    if (statsData) {
      const playerMap = new Map<string, LeaderboardPlayer>();

      statsData.forEach((stat: QueuePlayerStat) => {
        const key = selectedStatsName === 'all'
          ? stat.player_id
          : `${stat.player_id}_${stat.sharedstatsname}`;

        if (!playerMap.has(key)) {
          playerMap.set(key, {
            player_id: stat.player_id,
            username: `Player ${stat.player_id.slice(0, 8)}`,
            mmr_rating: stat.mmr_rating,
            total_matches: stat.total_matches,
            wins: stat.wins,
            losses: stat.losses
          });
        } else if (selectedStatsName === 'all') {
          const existing = playerMap.get(key)!;
          existing.total_matches += stat.total_matches;
          existing.wins += stat.wins;
          existing.losses += stat.losses;
          existing.mmr_rating = Math.max(existing.mmr_rating, stat.mmr_rating);
        }
      });

      const playersArray = Array.from(playerMap.values())
        .sort((a, b) => b.mmr_rating - a.mmr_rating)
        .slice(0, 100);

      setPlayers(playersArray);
    }
    setLoading(false);
  };

  const getFilteredPlayers = () => {
    switch (filter) {
      case 'top10':
        return players.slice(0, 10);
      case 'top50':
        return players.slice(0, 50);
      default:
        return players;
    }
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) {
      return <Trophy className="w-6 h-6 text-yellow-500" />;
    } else if (rank === 2) {
      return <Medal className="w-6 h-6 text-gray-400" />;
    } else if (rank === 3) {
      return <Award className="w-6 h-6 text-amber-600" />;
    }
    return null;
  };

  const getRankBadgeColor = (rank: number) => {
    if (rank === 1) return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30';
    if (rank === 2) return 'bg-gray-400/20 text-gray-400 border-gray-400/30';
    if (rank === 3) return 'bg-amber-600/20 text-amber-600 border-amber-600/30';
    if (rank <= 10) return 'bg-blue-500/20 text-blue-500 border-blue-500/30';
    return 'bg-slate-700/20 text-slate-400 border-slate-700/30';
  };

  const getWinRate = (wins: number, total: number) => {
    if (total === 0) return 0;
    return Math.round((wins / total) * 100);
  };

  const filteredPlayers = getFilteredPlayers();

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#EAEAEA] flex items-center gap-3">
            <Trophy className="w-8 h-8 text-yellow-500" />
            Leaderboard
          </h1>
          <p className="text-[#A0A0B0] mt-1">Rankings by MMR</p>
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-[#A0A0B0]" />
          <select
            value={selectedStatsName}
            onChange={(e) => setSelectedStatsName(e.target.value)}
            className="px-4 py-2 bg-[#2a2a3c] border border-[#3a3a4c] rounded-lg text-[#EAEAEA] focus:outline-none focus:border-[#4f46e5]"
          >
            <option value="all">All Stats</option>
            {statsNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === 'all'
              ? 'bg-blue-600 text-white'
              : 'bg-[#2a2a3c] text-[#A0A0B0] hover:bg-[#3a3a4c]'
          }`}
        >
          All Players
        </button>
        <button
          onClick={() => setFilter('top10')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === 'top10'
              ? 'bg-blue-600 text-white'
              : 'bg-[#2a2a3c] text-[#A0A0B0] hover:bg-[#3a3a4c]'
          }`}
        >
          Top 10
        </button>
        <button
          onClick={() => setFilter('top50')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === 'top50'
              ? 'bg-blue-600 text-white'
              : 'bg-[#2a2a3c] text-[#A0A0B0] hover:bg-[#3a3a4c]'
          }`}
        >
          Top 50
        </button>
      </div>

      {players.length >= 3 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[players[1], players[0], players[2]].map((player, idx) => {
            const actualRank = idx === 0 ? 2 : idx === 1 ? 1 : 3;
            return (
              <div
                key={player.player_id}
                className={`bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6 ${
                  actualRank === 1 ? 'md:order-2 md:scale-105 shadow-xl' : ''
                } ${actualRank === 2 ? 'md:order-1' : ''} ${actualRank === 3 ? 'md:order-3' : ''}`}
              >
                <div className="text-center">
                  <div className="inline-flex items-center justify-center mb-4">
                    {getRankIcon(actualRank)}
                  </div>
                  <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center mb-4">
                    <span className="text-white font-bold text-2xl">
                      {player.username.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-[#EAEAEA] mb-1">{player.username}</h3>
                  <div className="flex items-center justify-center gap-2 mb-4">
                    <span className="text-3xl font-bold text-yellow-500">{player.mmr_rating}</span>
                    <span className="text-[#A0A0B0]">MMR</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-[#A0A0B0]">Matches</p>
                      <p className="text-[#EAEAEA] font-semibold">{player.total_matches}</p>
                    </div>
                    <div>
                      <p className="text-[#A0A0B0]">Win Rate</p>
                      <p className="text-[#EAEAEA] font-semibold">
                        {getWinRate(player.wins, player.total_matches)}%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#1e1e2f]">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-[#A0A0B0] uppercase tracking-wider">
                  Rank
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-[#A0A0B0] uppercase tracking-wider">
                  Player
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-[#A0A0B0] uppercase tracking-wider">
                  MMR
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-[#A0A0B0] uppercase tracking-wider">
                  Matches
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-[#A0A0B0] uppercase tracking-wider">
                  Record
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-[#A0A0B0] uppercase tracking-wider">
                  Win Rate
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-[#A0A0B0] uppercase tracking-wider">
                  Trend
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3a3a4c]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-[#A0A0B0]">
                    Loading leaderboard...
                  </td>
                </tr>
              ) : filteredPlayers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-[#A0A0B0]">
                    No players found
                  </td>
                </tr>
              ) : (
                filteredPlayers.map((player, index) => {
                  const rank = index + 1;
                  return (
                    <tr
                      key={player.player_id}
                      className={`hover:bg-[#3a3a4c]/30 transition-colors ${
                        rank <= 3 ? 'bg-[#3a3a4c]/10' : ''
                      }`}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          {getRankIcon(rank)}
                          <span
                            className={`inline-flex items-center justify-center w-10 h-10 rounded-lg border font-bold ${getRankBadgeColor(
                              rank
                            )}`}
                          >
                            {rank}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center">
                            <span className="text-white font-semibold">
                              {player.username.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <span className="text-[#EAEAEA] font-medium">{player.username}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-[#EAEAEA] font-bold text-lg">{player.mmr_rating}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-[#A0A0B0]">{player.total_matches}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-green-500 font-semibold">{player.wins}W</span>
                        <span className="text-[#A0A0B0] mx-1">/</span>
                        <span className="text-red-500 font-semibold">{player.losses}L</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-[#1e1e2f] rounded-full h-2.5">
                            <div
                              className="bg-gradient-to-r from-green-500 to-emerald-500 h-2.5 rounded-full"
                              style={{
                                width: `${getWinRate(player.wins, player.total_matches)}%`,
                              }}
                            />
                          </div>
                          <span className="text-[#EAEAEA] font-semibold text-sm min-w-[3rem]">
                            {getWinRate(player.wins, player.total_matches)}%
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          {Math.random() > 0.5 ? (
                            <>
                              <TrendingUp className="w-4 h-4 text-green-500" />
                              <span className="text-green-500 text-sm font-medium">
                                +{Math.floor(Math.random() * 50)}
                              </span>
                            </>
                          ) : (
                            <>
                              <TrendingDown className="w-4 h-4 text-red-500" />
                              <span className="text-red-500 text-sm font-medium">
                                -{Math.floor(Math.random() * 30)}
                              </span>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
