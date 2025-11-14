import { Users, Trophy, Crown, Layers, Clock, Sparkles, Bot } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { ActivityLog } from '../types/queue';
import { formatDistanceToNow } from '../utils/date';

interface DashboardMetrics {
  uptime: string;
  totalPlayers: number;
  totalGames: number;
  vipPlayers: number;
}

interface ActiveQueue {
  id: string;
  name: string;
  icon_emoji: string | null;
  status: string;
  playerCount: number;
  maxPlayers: number;
}

interface TopPlayer {
  id: string;
  username: string;
  mmr_rating: number;
  wins: number;
  losses: number;
}

export default function Dashboard() {
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    uptime: '0d 0h 0m',
    totalPlayers: 0,
    totalGames: 0,
    vipPlayers: 0,
  });
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [activeQueues, setActiveQueues] = useState<ActiveQueue[]>([]);
  const [topPlayers, setTopPlayers] = useState<TopPlayer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  function formatUptime(seconds: number): string {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${days}d ${hours}h ${minutes}m`;
  }

  async function loadDashboardData() {
    try {
      const [activitiesResult, botStatusResult, matchesResult, playersResult, queuesResult, topPlayersResult] = await Promise.all([
        supabase.from('activity_log').select('*').order('created_at', { ascending: false }).limit(20),
        supabase.from('bot_status').select('*').order('last_heartbeat', { ascending: false }).limit(1),
        supabase.from('matches').select('id'),
        supabase.from('players').select('id, vip_status'),
        supabase.from('queues').select('id, name, icon_emoji, status, team_size, team_count').eq('status', 'active'),
        supabase.from('players').select('id, username, mmr_rating, wins, losses').order('mmr_rating', { ascending: false }).limit(5),
      ]);

      const vipCount = playersResult.data?.filter(p => p.vip_status).length || 0;

      setMetrics({
        uptime: botStatusResult.data?.[0]
          ? formatUptime(botStatusResult.data[0].uptime_seconds)
          : '0d 0h 0m',
        totalPlayers: playersResult.data?.length || 0,
        totalGames: matchesResult.data?.length || 0,
        vipPlayers: vipCount,
      });

      const queuesWithPlayers = await Promise.all(
        (queuesResult.data || []).map(async (queue) => {
          const { count } = await supabase
            .from('queue_players')
            .select('*', { count: 'exact', head: true })
            .eq('queue_id', queue.id);

          return {
            id: queue.id,
            name: queue.name,
            icon_emoji: queue.icon_emoji,
            status: queue.status,
            playerCount: count || 0,
            maxPlayers: queue.team_size * queue.team_count,
          };
        })
      );

      setActiveQueues(queuesWithPlayers);
      setTopPlayers(topPlayersResult.data || []);
      setActivities(activitiesResult.data || []);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }

  const metricsData = [
    { icon: Clock, label: 'Bot Uptime', value: metrics.uptime, subValue: 'current session', color: 'text-[#06b6d4]' },
    { icon: Users, label: 'Total Registered Players', value: metrics.totalPlayers.toString(), subValue: 'all time', color: 'text-[#4f46e5]' },
    { icon: Trophy, label: 'Total Games', value: metrics.totalGames.toString(), subValue: 'matches played', color: 'text-[#22c55e]' },
    { icon: Crown, label: 'VIP Status', value: metrics.vipPlayers.toString(), subValue: 'active members', color: 'text-[#f59e0b]' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-[#A0A0B0]">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#EAEAEA] mb-2">Dashboard</h1>
        <p className="text-[#A0A0B0]">Overview of your bot's activity and server stats</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-[#f59e0b] to-[#d97706] rounded-xl p-6 border border-[#f59e0b]/30 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-2 rounded-lg bg-white/20 backdrop-blur-sm">
                  <Crown className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white">VIP Membership</h3>
              </div>
              <p className="text-white/90 mb-4 leading-relaxed">
                Unlock premium features, priority support, and exclusive perks for your community
              </p>
              <a
                href="https://your-vip-purchase-link.com"
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-2.5 bg-white text-[#d97706] rounded-lg font-semibold hover:bg-white/90 transition-colors duration-200 shadow-md flex items-center gap-2 group-hover:scale-105 transition-transform"
              >
                <Sparkles className="w-4 h-4" />
                Buy VIP Here
              </a>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#4f46e5] to-[#3730a3] rounded-xl p-6 border border-[#4f46e5]/30 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-2 rounded-lg bg-white/20 backdrop-blur-sm">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white">Custom Branded Bot</h3>
              </div>
              <p className="text-white/90 mb-4 leading-relaxed">
                Get your own fully customized bot with your branding and unique features
              </p>
              <a
                href="https://your-custom-bot-info-link.com"
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-2.5 bg-white text-[#3730a3] rounded-lg font-semibold hover:bg-white/90 transition-colors duration-200 shadow-md flex items-center gap-2 group-hover:scale-105 transition-transform"
              >
                <Bot className="w-4 h-4" />
                Learn More
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {metricsData.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <div
              key={index}
              className="bg-[#2a2a3c] rounded-xl p-6 border border-[#3a3a4c] hover:border-[#4f46e5]/50 hover:shadow-lg hover:translate-y-[-4px] transition-all duration-300 cursor-pointer group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-xl bg-gradient-to-br from-[#1e1e2f] to-[#2a2a3c] ${metric.color} group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
              <div>
                <p className="text-4xl font-bold text-[#EAEAEA] mb-2 tracking-tight">{metric.value}</p>
                <p className="text-sm font-medium text-[#A0A0B0] mb-1">{metric.label}</p>
                {metric.subValue && (
                  <p className="text-xs text-[#A0A0B0]/70">{metric.subValue}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div>
          <div className="bg-[#2a2a3c] rounded-xl p-6 border border-[#3a3a4c] hover:border-[#4f46e5]/30 transition-colors duration-300 h-full">
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2 rounded-lg bg-[#4f46e5]/10">
                <Layers className="w-5 h-5 text-[#4f46e5]" />
              </div>
              <h2 className="text-xl font-bold text-[#EAEAEA]">Active Queues</h2>
            </div>
            <div className="space-y-3">
              {activeQueues.length === 0 ? (
                <p className="text-sm text-[#A0A0B0] text-center py-8">No active queues</p>
              ) : (
                activeQueues.map((queue) => (
                  <div key={queue.id} className="p-4 rounded-lg bg-[#1e1e2f] border border-[#3a3a4c] hover:border-[#4f46e5] hover:shadow-md transition-all duration-200">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{queue.icon_emoji || '🎮'}</span>
                        <span className="text-sm font-semibold text-[#EAEAEA]">{queue.name}</span>
                      </div>
                      <span className="text-xs px-2.5 py-1 bg-[#22c55e]/20 text-[#22c55e] border border-[#22c55e]/30 rounded-full font-medium">Active</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-[#2a2a3c] rounded-full h-2.5 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-[#4f46e5] to-[#6366f1] h-full transition-all duration-500"
                          style={{ width: `${(queue.playerCount / queue.maxPlayers) * 100}%` }}
                        />
                      </div>
                      <span className="text-xs text-[#A0A0B0] font-medium min-w-[45px] text-right">
                        {queue.playerCount}/{queue.maxPlayers}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div>
          <div className="bg-[#2a2a3c] rounded-xl p-6 border border-[#3a3a4c] hover:border-[#f59e0b]/30 transition-colors duration-300 h-full">
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2 rounded-lg bg-[#f59e0b]/10">
                <Trophy className="w-5 h-5 text-[#f59e0b]" />
              </div>
              <h2 className="text-xl font-bold text-[#EAEAEA]">Top Players</h2>
            </div>
            <div className="space-y-3">
              {topPlayers.length === 0 ? (
                <p className="text-sm text-[#A0A0B0] text-center py-8">No players yet</p>
              ) : (
                topPlayers.map((player, index) => (
                  <div key={player.id} className="flex items-center gap-3 p-4 rounded-lg bg-[#1e1e2f] border border-[#3a3a4c] hover:border-[#f59e0b] hover:shadow-md transition-all duration-200">
                    <div className={`flex items-center justify-center w-9 h-9 rounded-full font-bold text-sm ${
                      index === 0 ? 'bg-gradient-to-br from-[#fbbf24] to-[#f59e0b] text-white' :
                      index === 1 ? 'bg-gradient-to-br from-[#94a3b8] to-[#64748b] text-white' :
                      index === 2 ? 'bg-gradient-to-br from-[#fb923c] to-[#ea580c] text-white' :
                      'bg-[#2a2a3c] text-[#f59e0b]'
                    }`}>
                      #{index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#EAEAEA] truncate">{player.username}</p>
                      <p className="text-xs text-[#A0A0B0]">
                        {player.wins}W / {player.losses}L
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-[#f59e0b]">{player.mmr_rating}</p>
                      <p className="text-xs text-[#A0A0B0]">MMR</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="bg-[#2a2a3c] rounded-xl p-6 border border-[#3a3a4c] hover:border-[#22c55e]/30 transition-colors duration-300 h-full">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2 rounded-lg bg-[#22c55e]/10">
              <Clock className="w-5 h-5 text-[#22c55e]" />
            </div>
            <h2 className="text-xl font-bold text-[#EAEAEA]">Recent Activity</h2>
          </div>
          <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
            {activities.length === 0 ? (
              <p className="text-sm text-[#A0A0B0] text-center py-8">No recent activity</p>
            ) : (
              activities.map((activity) => (
                <div key={activity.id} className="flex gap-3 p-3 rounded-lg hover:bg-[#1e1e2f] border border-transparent hover:border-[#3a3a4c] transition-all duration-200">
                  <div className="mt-1.5">
                    <div className={`w-2.5 h-2.5 rounded-full ${activity.color === 'green' ? 'bg-[#22c55e] shadow-[0_0_8px_rgba(34,197,94,0.6)]' : activity.color === 'blue' ? 'bg-[#4f46e5] shadow-[0_0_8px_rgba(79,70,229,0.6)]' : 'bg-[#ef4444] shadow-[0_0_8px_rgba(239,68,68,0.6)]'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[#EAEAEA] mb-1 leading-relaxed">{activity.description}</p>
                    <p className="text-xs text-[#A0A0B0]">{formatDistanceToNow(activity.created_at)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
