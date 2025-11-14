import { useState, useEffect } from 'react';
import { TrendingUp, DollarSign, Calendar, Trophy, Settings as SettingsIcon, BarChart3, Users, Clock } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast/ToastContainer';
import { supabase } from '../lib/supabase';

interface BettingMatch {
  id: string;
  teamA: string;
  teamB: string;
  scheduledTime: string;
  oddsA: number;
  oddsB: number;
  totalPot: number;
  betsOnA: number;
  betsOnB: number;
  status: 'open' | 'closed' | 'completed';
  winner?: string;
  prizePool: number;
}

interface UserBet {
  id: string;
  matchId: string;
  teamA: string;
  teamB: string;
  betOn: string;
  amount: number;
  odds: number;
  potentialWin: number;
  status: 'pending' | 'won' | 'lost';
  placedAt: string;
}

export default function Betting() {
  const [activeTab, setActiveTab] = useState<'upcoming' | 'your-bets' | 'history' | 'settings'>('upcoming');
  const [showSettings, setShowSettings] = useState(false);
  const { toasts, removeToast, success, error } = useToast();
  const [markets, setMarkets] = useState<any[]>([]);
  const [bets, setBets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [marketsResult, betsResult] = await Promise.all([
        supabase.from('betting_markets').select('*').order('created_at', { ascending: false }),
        supabase.from('user_bets').select('*').order('placed_at', { ascending: false })
      ]);

      if (marketsResult.error) throw marketsResult.error;
      if (betsResult.error) throw betsResult.error;

      setMarkets(marketsResult.data || []);
      setBets(betsResult.data || []);
    } catch (err) {
      error('Failed to load betting data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Mock betting data
  const mockUpcomingMatches: BettingMatch[] = [
    { id: '1', teamA: 'Team Quantum', teamB: 'Dragon Force', scheduledTime: '2025-11-10 19:00', oddsA: 2.5, oddsB: 1.3, totalPot: 25000, betsOnA: 12, betsOnB: 28, status: 'open', prizePool: 5000 },
    { id: '2', teamA: 'Phoenix Rising', teamB: 'Storm Raiders', scheduledTime: '2025-11-10 20:00', oddsA: 1.8, oddsB: 1.9, totalPot: 18000, betsOnA: 20, betsOnB: 18, status: 'open', prizePool: 3000 },
    { id: '3', teamA: 'Void Walkers', teamB: 'Team Quantum', scheduledTime: '2025-11-11 18:00', oddsA: 3.2, oddsB: 1.2, totalPot: 15000, betsOnA: 8, betsOnB: 35, status: 'open', prizePool: 4000 },
  ];

  const mockYourBets: UserBet[] = [
    { id: '1', matchId: '1', teamA: 'Team Quantum', teamB: 'Dragon Force', betOn: 'Team Quantum', amount: 500, odds: 2.5, potentialWin: 1250, status: 'pending', placedAt: '2025-11-08 14:30:00' },
    { id: '2', matchId: '2', teamA: 'Phoenix Rising', teamB: 'Storm Raiders', betOn: 'Phoenix Rising', amount: 300, odds: 1.8, potentialWin: 540, status: 'pending', placedAt: '2025-11-08 15:00:00' },
  ];

  const mockBettingHistory: UserBet[] = [
    { id: '3', matchId: '4', teamA: 'Dragon Force', teamB: 'Phoenix Rising', betOn: 'Dragon Force', amount: 400, odds: 1.5, potentialWin: 600, status: 'won', placedAt: '2025-11-07 16:00:00' },
    { id: '4', matchId: '5', teamA: 'Team Quantum', teamB: 'Void Walkers', betOn: 'Void Walkers', amount: 250, odds: 2.8, potentialWin: 700, status: 'lost', placedAt: '2025-11-07 14:00:00' },
    { id: '5', matchId: '6', teamA: 'Storm Raiders', teamB: 'Phoenix Rising', betOn: 'Phoenix Rising', amount: 600, odds: 1.6, potentialWin: 960, status: 'won', placedAt: '2025-11-06 19:00:00' },
  ];

  const [bettingSettings, setBettingSettings] = useState({
    enabled: true,
    minBet: 50,
    maxBetPerPerson: 5000,
    houseEdge: 5,
    bettingWindowMinutes: 5,
    autoPayoutEnabled: true,
  });

  const totalUpcoming = mockUpcomingMatches.length;
  const yourActiveBets = mockYourBets.length;
  const potentialWinnings = mockYourBets.reduce((sum, bet) => sum + bet.potentialWin, 0);
  const winRate = 66.7;

  const getStatusBadge = (status: string) => {
    if (status === 'open') return 'bg-[#22c55e]/20 text-[#22c55e] border-[#22c55e]/30';
    if (status === 'closed') return 'bg-[#f59e0b]/20 text-[#f59e0b] border-[#f59e0b]/30';
    return 'bg-[#64748b]/20 text-[#64748b] border-[#64748b]/30';
  };

  const getBetStatusColor = (status: string) => {
    if (status === 'pending') return 'text-[#06b6d4]';
    if (status === 'won') return 'text-[#22c55e]';
    return 'text-[#ef4444]';
  };

  return (
    <div className="space-y-6">
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#EAEAEA] mb-2 flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-[#06b6d4]" />
            Betting
          </h1>
          <p className="text-[#A0A0B0]">Bet on league matches and win coins</p>
        </div>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="px-4 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          <SettingsIcon className="w-4 h-4" />
          {showSettings ? 'Hide' : 'Show'} Settings
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-[#2a2a3c] rounded-lg p-6 border border-[#3a3a4c]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[#A0A0B0] text-sm">Upcoming Matches</p>
              <p className="text-2xl font-bold text-[#EAEAEA] mt-1">{totalUpcoming}</p>
            </div>
            <div className="w-12 h-12 bg-[#06b6d4]/20 rounded-lg flex items-center justify-center">
              <Trophy className="w-6 h-6 text-[#06b6d4]" />
            </div>
          </div>
        </div>

        <div className="bg-[#2a2a3c] rounded-lg p-6 border border-[#3a3a4c]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[#A0A0B0] text-sm">Your Active Bets</p>
              <p className="text-2xl font-bold text-[#EAEAEA] mt-1">{yourActiveBets}</p>
            </div>
            <div className="w-12 h-12 bg-[#f59e0b]/20 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-[#f59e0b]" />
            </div>
          </div>
        </div>

        <div className="bg-[#2a2a3c] rounded-lg p-6 border border-[#3a3a4c]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[#A0A0B0] text-sm">Potential Winnings</p>
              <p className="text-2xl font-bold text-[#EAEAEA] mt-1">{potentialWinnings.toLocaleString()}</p>
            </div>
            <div className="w-12 h-12 bg-[#22c55e]/20 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-[#22c55e]" />
            </div>
          </div>
        </div>

        <div className="bg-[#2a2a3c] rounded-lg p-6 border border-[#3a3a4c]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[#A0A0B0] text-sm">Win Rate</p>
              <p className="text-2xl font-bold text-[#EAEAEA] mt-1">{winRate}%</p>
            </div>
            <div className="w-12 h-12 bg-[#4f46e5]/20 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-[#4f46e5]" />
            </div>
          </div>
        </div>
      </div>

      {showSettings && (
        <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6">
          <h3 className="text-lg font-semibold text-[#EAEAEA] mb-4">Betting System Settings</h3>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#EAEAEA] font-medium">Enable Betting System</p>
                <p className="text-sm text-[#A0A0B0]">Allow players to bet on league matches</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={bettingSettings.enabled}
                  onChange={(e) => setBettingSettings({ ...bettingSettings, enabled: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-[#3a3a4c] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#4f46e5]"></div>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Minimum Bet</label>
                <input
                  type="number"
                  value={bettingSettings.minBet}
                  onChange={(e) => setBettingSettings({ ...bettingSettings, minBet: parseInt(e.target.value) || 50 })}
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Max Bet Per Person</label>
                <input
                  type="number"
                  value={bettingSettings.maxBetPerPerson}
                  onChange={(e) => setBettingSettings({ ...bettingSettings, maxBetPerPerson: parseInt(e.target.value) || 5000 })}
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">House Edge (%)</label>
                <input
                  type="number"
                  value={bettingSettings.houseEdge}
                  onChange={(e) => setBettingSettings({ ...bettingSettings, houseEdge: parseInt(e.target.value) || 5 })}
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
                <p className="text-xs text-[#A0A0B0] mt-1">Percentage kept from winnings</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Betting Window (minutes before match)</label>
                <input
                  type="number"
                  value={bettingSettings.bettingWindowMinutes}
                  onChange={(e) => setBettingSettings({ ...bettingSettings, bettingWindowMinutes: parseInt(e.target.value) || 5 })}
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
                <p className="text-xs text-[#A0A0B0] mt-1">Close betting this many minutes before</p>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#EAEAEA] font-medium">Auto-Payout Enabled</p>
                <p className="text-sm text-[#A0A0B0]">Automatically payout winners after match</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={bettingSettings.autoPayoutEnabled}
                  onChange={(e) => setBettingSettings({ ...bettingSettings, autoPayoutEnabled: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-[#3a3a4c] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#4f46e5]"></div>
              </label>
            </div>

            <button
              onClick={() => success('Betting settings saved successfully')}
              className="px-4 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg font-medium transition-colors"
            >
              Save Settings
            </button>
          </div>
        </div>
      )}

      <div className="border-b border-[#3a3a4c]">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 ${
              activeTab === 'upcoming'
                ? 'border-[#4f46e5] text-[#EAEAEA]'
                : 'border-transparent text-[#A0A0B0] hover:text-[#EAEAEA]'
            }`}
          >
            Upcoming Matches
          </button>
          <button
            onClick={() => setActiveTab('your-bets')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 ${
              activeTab === 'your-bets'
                ? 'border-[#4f46e5] text-[#EAEAEA]'
                : 'border-transparent text-[#A0A0B0] hover:text-[#EAEAEA]'
            }`}
          >
            Your Bets
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 ${
              activeTab === 'history'
                ? 'border-[#4f46e5] text-[#EAEAEA]'
                : 'border-transparent text-[#A0A0B0] hover:text-[#EAEAEA]'
            }`}
          >
            History
          </button>
        </div>
      </div>

      {activeTab === 'upcoming' && (
        <div className="space-y-4">
          {mockUpcomingMatches.map((match) => (
            <div key={match.id} className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-6 flex-1">
                  <div className="text-center flex-1">
                    <p className="text-lg font-semibold text-[#EAEAEA] mb-2">{match.teamA}</p>
                    <div className="bg-[#1e1e2f] rounded-lg p-3">
                      <p className="text-xs text-[#A0A0B0] mb-1">Odds</p>
                      <p className="text-2xl font-bold text-[#06b6d4]">{match.oddsA}x</p>
                      <p className="text-xs text-[#A0A0B0] mt-1">{match.betsOnA} bets</p>
                    </div>
                  </div>

                  <div className="text-center">
                    <p className="text-3xl font-bold text-[#A0A0B0] mb-2">VS</p>
                    <div className="bg-[#1e1e2f] rounded-lg px-4 py-2">
                      <p className="text-xs text-[#A0A0B0]">Prize Pool</p>
                      <div className="flex items-center gap-1 justify-center">
                        <Trophy className="w-4 h-4 text-[#f59e0b]" />
                        <span className="text-[#f59e0b] font-bold">{match.prizePool.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-center flex-1">
                    <p className="text-lg font-semibold text-[#EAEAEA] mb-2">{match.teamB}</p>
                    <div className="bg-[#1e1e2f] rounded-lg p-3">
                      <p className="text-xs text-[#A0A0B0] mb-1">Odds</p>
                      <p className="text-2xl font-bold text-[#06b6d4]">{match.oddsB}x</p>
                      <p className="text-xs text-[#A0A0B0] mt-1">{match.betsOnB} bets</p>
                    </div>
                  </div>
                </div>

                <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(match.status)}`}>
                  {match.status}
                </span>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-[#3a3a4c]">
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#A0A0B0]" />
                    <span className="text-[#A0A0B0]">{match.scheduledTime}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-[#f59e0b]" />
                    <span className="text-[#A0A0B0]">Total Pot: <span className="text-[#f59e0b] font-semibold">{match.totalPot.toLocaleString()}</span></span>
                  </div>
                </div>

                {match.status === 'open' && (
                  <button
                    onClick={() => success('Place bet modal would open')}
                    className="px-4 py-2 bg-[#06b6d4] hover:bg-[#0891b2] text-white rounded-lg font-medium transition-colors"
                  >
                    Place Bet
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'your-bets' && (
        <div className="space-y-4">
          {mockYourBets.length === 0 ? (
            <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-12 text-center">
              <BarChart3 className="w-16 h-16 text-[#A0A0B0] mx-auto mb-4" />
              <p className="text-[#A0A0B0]">You have no active bets</p>
            </div>
          ) : (
            mockYourBets.map((bet) => (
              <div key={bet.id} className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[#EAEAEA] font-semibold mb-1">
                      {bet.teamA} vs {bet.teamB}
                    </p>
                    <p className="text-sm text-[#A0A0B0]">
                      Bet on: <span className="text-[#06b6d4] font-medium">{bet.betOn}</span>
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm text-[#A0A0B0] mb-1">Your Bet</p>
                    <div className="flex items-center gap-1 justify-end">
                      <DollarSign className="w-4 h-4 text-[#f59e0b]" />
                      <span className="text-[#f59e0b] font-bold text-lg">{bet.amount.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-sm text-[#A0A0B0] mb-1">Odds</p>
                    <p className="text-[#06b6d4] font-bold text-lg">{bet.odds}x</p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm text-[#A0A0B0] mb-1">Potential Win</p>
                    <div className="flex items-center gap-1 justify-end">
                      <DollarSign className="w-4 h-4 text-[#22c55e]" />
                      <span className="text-[#22c55e] font-bold text-lg">{bet.potentialWin.toLocaleString()}</span>
                    </div>
                  </div>

                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getBetStatusColor(bet.status)}`}>
                    {bet.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'history' && (
        <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#1e1e2f] border-b border-[#3a3a4c]">
                <tr>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-[#EAEAEA]">Match</th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-[#EAEAEA]">Bet On</th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-[#EAEAEA]">Amount</th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-[#EAEAEA]">Odds</th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-[#EAEAEA]">Result</th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-[#EAEAEA]">Profit/Loss</th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-[#EAEAEA]">Placed</th>
                </tr>
              </thead>
              <tbody>
                {mockBettingHistory.map((bet) => (
                  <tr key={bet.id} className="border-b border-[#3a3a4c] hover:bg-[rgba(79,70,229,0.1)] transition-colors">
                    <td className="px-6 py-4">
                      <span className="text-[#EAEAEA]">{bet.teamA} vs {bet.teamB}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[#06b6d4] font-medium">{bet.betOn}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[#f59e0b] font-semibold">{bet.amount.toLocaleString()}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[#EAEAEA]">{bet.odds}x</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${bet.status === 'won' ? 'bg-[#22c55e]/20 text-[#22c55e]' : 'bg-[#ef4444]/20 text-[#ef4444]'}`}>
                        {bet.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {bet.status === 'won' ? (
                        <span className="text-[#22c55e] font-bold">+{(bet.potentialWin - bet.amount).toLocaleString()}</span>
                      ) : (
                        <span className="text-[#ef4444] font-bold">-{bet.amount.toLocaleString()}</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[#A0A0B0] text-sm">{bet.placedAt}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
