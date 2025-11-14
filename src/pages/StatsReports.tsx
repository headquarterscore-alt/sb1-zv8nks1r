import { useState } from 'react';
import { BarChart3, TrendingUp, Users, DollarSign, Download, Calendar } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast/ToastContainer';

export default function StatsReports() {
  const [dateRange, setDateRange] = useState('7d');
  const { toasts, removeToast, success } = useToast();

  // Mock statistics data
  const stats = {
    totalPlayers: 2547,
    playersChange: '+12.5%',
    totalMatches: 8934,
    matchesChange: '+8.3%',
    totalCoinsCirculation: 1250000,
    coinsChange: '+15.2%',
    activeBets: 156,
    betsChange: '+24.7%',
  };

  const topQueues = [
    { name: 'EU Ranked 2v2', matches: 2341, percentage: 26.2 },
    { name: 'NA Casual 1v1', matches: 1876, percentage: 21.0 },
    { name: 'Asia Ranked 3v3', matches: 1523, percentage: 17.0 },
    { name: 'EU Casual 1v1', matches: 1204, percentage: 13.5 },
    { name: 'NA Ranked 2v2', matches: 990, percentage: 11.1 },
  ];

  const mmrDistribution = [
    { range: '0-500', players: 234, percentage: 9.2 },
    { range: '501-1000', players: 512, percentage: 20.1 },
    { range: '1001-1500', players: 789, percentage: 31.0 },
    { range: '1501-2000', players: 645, percentage: 25.3 },
    { range: '2001-2500', players: 289, percentage: 11.3 },
    { range: '2501+', players: 78, percentage: 3.1 },
  ];

  const economyFlow = {
    earned: {
      matchWins: 450000,
      questRewards: 235000,
      tournamentPrizes: 180000,
      other: 85000,
    },
    spent: {
      shopPurchases: 320000,
      wagers: 215000,
      bounties: 145000,
      bets: 125000,
      other: 45000,
    },
  };

  return (
    <div className="space-y-6">
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#EAEAEA] mb-2 flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-[#4f46e5]" />
            Stats & Reports
          </h1>
          <p className="text-[#A0A0B0]">Analytics and insights for your server</p>
        </div>
        <div className="flex gap-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
            <option value="all">All Time</option>
          </select>
          <button
            onClick={() => success('Report generated successfully')}
            className="px-4 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Generate Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-[#2a2a3c] rounded-lg p-6 border border-[#3a3a4c]">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[#A0A0B0] text-sm">Total Players</p>
            <Users className="w-5 h-5 text-[#4f46e5]" />
          </div>
          <p className="text-2xl font-bold text-[#EAEAEA] mb-1">{stats.totalPlayers.toLocaleString()}</p>
          <p className="text-xs text-[#22c55e] flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            {stats.playersChange}
          </p>
        </div>

        <div className="bg-[#2a2a3c] rounded-lg p-6 border border-[#3a3a4c]">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[#A0A0B0] text-sm">Total Matches</p>
            <BarChart3 className="w-5 h-5 text-[#22c55e]" />
          </div>
          <p className="text-2xl font-bold text-[#EAEAEA] mb-1">{stats.totalMatches.toLocaleString()}</p>
          <p className="text-xs text-[#22c55e] flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            {stats.matchesChange}
          </p>
        </div>

        <div className="bg-[#2a2a3c] rounded-lg p-6 border border-[#3a3a4c]">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[#A0A0B0] text-sm">Coins in Circulation</p>
            <DollarSign className="w-5 h-5 text-[#f59e0b]" />
          </div>
          <p className="text-2xl font-bold text-[#EAEAEA] mb-1">{stats.totalCoinsCirculation.toLocaleString()}</p>
          <p className="text-xs text-[#22c55e] flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            {stats.coinsChange}
          </p>
        </div>

        <div className="bg-[#2a2a3c] rounded-lg p-6 border border-[#3a3a4c]">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[#A0A0B0] text-sm">Active Bets</p>
            <Calendar className="w-5 h-5 text-[#06b6d4]" />
          </div>
          <p className="text-2xl font-bold text-[#EAEAEA] mb-1">{stats.activeBets}</p>
          <p className="text-xs text-[#22c55e] flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            {stats.betsChange}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6">
          <h3 className="text-lg font-semibold text-[#EAEAEA] mb-4">Player Activity (Last 7 Days)</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <div className="w-12 text-xs text-[#A0A0B0]">Mon</div>
              <div className="flex-1 bg-[#1e1e2f] rounded-full h-8 overflow-hidden">
                <div className="bg-gradient-to-r from-[#4f46e5] to-[#6366f1] h-full flex items-center px-3" style={{ width: '75%' }}>
                  <span className="text-xs text-white font-medium">1,234</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 text-xs text-[#A0A0B0]">Tue</div>
              <div className="flex-1 bg-[#1e1e2f] rounded-full h-8 overflow-hidden">
                <div className="bg-gradient-to-r from-[#4f46e5] to-[#6366f1] h-full flex items-center px-3" style={{ width: '82%' }}>
                  <span className="text-xs text-white font-medium">1,356</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 text-xs text-[#A0A0B0]">Wed</div>
              <div className="flex-1 bg-[#1e1e2f] rounded-full h-8 overflow-hidden">
                <div className="bg-gradient-to-r from-[#4f46e5] to-[#6366f1] h-full flex items-center px-3" style={{ width: '68%' }}>
                  <span className="text-xs text-white font-medium">1,123</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 text-xs text-[#A0A0B0]">Thu</div>
              <div className="flex-1 bg-[#1e1e2f] rounded-full h-8 overflow-hidden">
                <div className="bg-gradient-to-r from-[#4f46e5] to-[#6366f1] h-full flex items-center px-3" style={{ width: '90%' }}>
                  <span className="text-xs text-white font-medium">1,489</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 text-xs text-[#A0A0B0]">Fri</div>
              <div className="flex-1 bg-[#1e1e2f] rounded-full h-8 overflow-hidden">
                <div className="bg-gradient-to-r from-[#4f46e5] to-[#6366f1] h-full flex items-center px-3" style={{ width: '100%' }}>
                  <span className="text-xs text-white font-medium">1,654</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 text-xs text-[#A0A0B0]">Sat</div>
              <div className="flex-1 bg-[#1e1e2f] rounded-full h-8 overflow-hidden">
                <div className="bg-gradient-to-r from-[#4f46e5] to-[#6366f1] h-full flex items-center px-3" style={{ width: '95%' }}>
                  <span className="text-xs text-white font-medium">1,572</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 text-xs text-[#A0A0B0]">Sun</div>
              <div className="flex-1 bg-[#1e1e2f] rounded-full h-8 overflow-hidden">
                <div className="bg-gradient-to-r from-[#4f46e5] to-[#6366f1] h-full flex items-center px-3" style={{ width: '78%' }}>
                  <span className="text-xs text-white font-medium">1,289</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6">
          <h3 className="text-lg font-semibold text-[#EAEAEA] mb-4">Match Volume Per Day</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <div className="w-12 text-xs text-[#A0A0B0]">Mon</div>
              <div className="flex-1 bg-[#1e1e2f] rounded-full h-8 overflow-hidden">
                <div className="bg-gradient-to-r from-[#22c55e] to-[#16a34a] h-full flex items-center px-3" style={{ width: '70%' }}>
                  <span className="text-xs text-white font-medium">856</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 text-xs text-[#A0A0B0]">Tue</div>
              <div className="flex-1 bg-[#1e1e2f] rounded-full h-8 overflow-hidden">
                <div className="bg-gradient-to-r from-[#22c55e] to-[#16a34a] h-full flex items-center px-3" style={{ width: '85%' }}>
                  <span className="text-xs text-white font-medium">1,034</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 text-xs text-[#A0A0B0]">Wed</div>
              <div className="flex-1 bg-[#1e1e2f] rounded-full h-8 overflow-hidden">
                <div className="bg-gradient-to-r from-[#22c55e] to-[#16a34a] h-full flex items-center px-3" style={{ width: '65%' }}>
                  <span className="text-xs text-white font-medium">789</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 text-xs text-[#A0A0B0]">Thu</div>
              <div className="flex-1 bg-[#1e1e2f] rounded-full h-8 overflow-hidden">
                <div className="bg-gradient-to-r from-[#22c55e] to-[#16a34a] h-full flex items-center px-3" style={{ width: '92%' }}>
                  <span className="text-xs text-white font-medium">1,124</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 text-xs text-[#A0A0B0]">Fri</div>
              <div className="flex-1 bg-[#1e1e2f] rounded-full h-8 overflow-hidden">
                <div className="bg-gradient-to-r from-[#22c55e] to-[#16a34a] h-full flex items-center px-3" style={{ width: '100%' }}>
                  <span className="text-xs text-white font-medium">1,218</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 text-xs text-[#A0A0B0]">Sat</div>
              <div className="flex-1 bg-[#1e1e2f] rounded-full h-8 overflow-hidden">
                <div className="bg-gradient-to-r from-[#22c55e] to-[#16a34a] h-full flex items-center px-3" style={{ width: '97%' }}>
                  <span className="text-xs text-white font-medium">1,181</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 text-xs text-[#A0A0B0]">Sun</div>
              <div className="flex-1 bg-[#1e1e2f] rounded-full h-8 overflow-hidden">
                <div className="bg-gradient-to-r from-[#22c55e] to-[#16a34a] h-full flex items-center px-3" style={{ width: '75%' }}>
                  <span className="text-xs text-white font-medium">912</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6">
          <h3 className="text-lg font-semibold text-[#EAEAEA] mb-4">Top Queues by Popularity</h3>
          <div className="space-y-4">
            {topQueues.map((queue, idx) => (
              <div key={idx}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-[#EAEAEA]">{queue.name}</span>
                  <span className="text-sm text-[#A0A0B0]">{queue.matches} matches ({queue.percentage}%)</span>
                </div>
                <div className="w-full bg-[#1e1e2f] rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-[#06b6d4] to-[#0891b2] h-full transition-all"
                    style={{ width: `${queue.percentage * 3.8}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6">
          <h3 className="text-lg font-semibold text-[#EAEAEA] mb-4">MMR Distribution</h3>
          <div className="space-y-4">
            {mmrDistribution.map((range, idx) => (
              <div key={idx}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-[#EAEAEA]">{range.range}</span>
                  <span className="text-sm text-[#A0A0B0]">{range.players} players ({range.percentage}%)</span>
                </div>
                <div className="w-full bg-[#1e1e2f] rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-[#f59e0b] to-[#ea580c] h-full transition-all"
                    style={{ width: `${range.percentage * 3.2}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6">
        <h3 className="text-lg font-semibold text-[#EAEAEA] mb-4">Economy Flow</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-md font-semibold text-[#22c55e] mb-4">Coins Earned</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#A0A0B0]">Match Wins</span>
                <span className="text-sm font-semibold text-[#EAEAEA]">{economyFlow.earned.matchWins.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#A0A0B0]">Quest Rewards</span>
                <span className="text-sm font-semibold text-[#EAEAEA]">{economyFlow.earned.questRewards.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#A0A0B0]">Tournament Prizes</span>
                <span className="text-sm font-semibold text-[#EAEAEA]">{economyFlow.earned.tournamentPrizes.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#A0A0B0]">Other</span>
                <span className="text-sm font-semibold text-[#EAEAEA]">{economyFlow.earned.other.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[#3a3a4c]">
                <span className="text-sm font-semibold text-[#EAEAEA]">Total Earned</span>
                <span className="text-lg font-bold text-[#22c55e]">
                  {Object.values(economyFlow.earned).reduce((a, b) => a + b, 0).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-md font-semibold text-[#ef4444] mb-4">Coins Spent</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#A0A0B0]">Shop Purchases</span>
                <span className="text-sm font-semibold text-[#EAEAEA]">{economyFlow.spent.shopPurchases.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#A0A0B0]">Wagers</span>
                <span className="text-sm font-semibold text-[#EAEAEA]">{economyFlow.spent.wagers.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#A0A0B0]">Bounties</span>
                <span className="text-sm font-semibold text-[#EAEAEA]">{economyFlow.spent.bounties.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#A0A0B0]">Bets</span>
                <span className="text-sm font-semibold text-[#EAEAEA]">{economyFlow.spent.bets.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#A0A0B0]">Other</span>
                <span className="text-sm font-semibold text-[#EAEAEA]">{economyFlow.spent.other.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[#3a3a4c]">
                <span className="text-sm font-semibold text-[#EAEAEA]">Total Spent</span>
                <span className="text-lg font-bold text-[#ef4444]">
                  {Object.values(economyFlow.spent).reduce((a, b) => a + b, 0).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
