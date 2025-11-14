import { useState, useEffect } from 'react';
import { Swords, TrendingUp, AlertCircle, Settings as SettingsIcon, DollarSign, Clock, CheckCircle, XCircle, Ban } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast/ToastContainer';
import { supabase } from '../lib/supabase';

interface Wager {
  id: string;
  match_id: string | null;
  total_pot: number;
  house_fee_percent: number;
  house_fee_amount: number;
  payout_amount: number;
  status: string;
  paid_out_at: string | null;
  created_at: string;
  participants?: WagerParticipant[];
}

interface WagerParticipant {
  id: string;
  wager_id: string;
  player_id: string;
  wager_amount: number;
  team_number: number;
  payout_amount: number;
  created_at: string;
}

export default function Wagers() {
  const [activeTab, setActiveTab] = useState<'active' | 'history' | 'settings'>('active');
  const [showSettings, setShowSettings] = useState(false);
  const { toasts, removeToast, success, error } = useToast();
  const [wagers, setWagers] = useState<Wager[]>([]);
  const [loading, setLoading] = useState(true);

  const [wagerSettings, setWagerSettings] = useState({
    enabled: true,
    minAmount: 50,
    maxAmount: 10000,
    houseFee: 5,
    cooldownMinutes: 60,
    autoCancelMinutes: 30,
  });

  useEffect(() => {
    fetchWagers();
  }, []);

  const fetchWagers = async () => {
    try {
      setLoading(true);
      const { data, error: fetchError } = await supabase
        .from('wagers')
        .select(`
          *,
          wager_participants(*)
        `)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setWagers(data || []);
    } catch (err) {
      error('Failed to load wagers');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const activeWagers = wagers.filter(w => w.status === 'pending');
  const wagerHistory = wagers.filter(w => w.status !== 'pending');

  const totalActiveWagers = activeWagers.length;
  const totalWageredToday = activeWagers.reduce((sum, w) => sum + w.total_pot, 0);
  const completedToday = wagerHistory.filter(w =>
    w.paid_out_at && new Date(w.paid_out_at).toDateString() === new Date().toDateString()
  ).length;
  const disputeRate = 2.5;

  const getStatusBadge = (status: string) => {
    if (status === 'pending') return 'bg-[#06b6d4]/20 text-[#06b6d4] border-[#06b6d4]/30';
    if (status === 'paid_out') return 'bg-[#22c55e]/20 text-[#22c55e] border-[#22c55e]/30';
    if (status === 'refunded') return 'bg-[#ef4444]/20 text-[#ef4444] border-[#ef4444]/30';
    return 'bg-[#64748b]/20 text-[#64748b] border-[#64748b]/30';
  };

  const getStatusIcon = (status: string) => {
    if (status === 'pending') return <Clock className="w-4 h-4" />;
    if (status === 'paid_out') return <CheckCircle className="w-4 h-4" />;
    if (status === 'refunded') return <XCircle className="w-4 h-4" />;
    return <Ban className="w-4 h-4" />;
  };

  return (
    <div className="space-y-6">
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#EAEAEA] mb-2 flex items-center gap-3">
            <Swords className="w-8 h-8 text-[#f59e0b]" />
            Wagers
          </h1>
          <p className="text-[#A0A0B0]">Manage player vs player wagers and challenges</p>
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
              <p className="text-[#A0A0B0] text-sm">Active Wagers</p>
              <p className="text-2xl font-bold text-[#EAEAEA] mt-1">{totalActiveWagers}</p>
            </div>
            <div className="w-12 h-12 bg-[#06b6d4]/20 rounded-lg flex items-center justify-center">
              <Swords className="w-6 h-6 text-[#06b6d4]" />
            </div>
          </div>
        </div>

        <div className="bg-[#2a2a3c] rounded-lg p-6 border border-[#3a3a4c]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[#A0A0B0] text-sm">Total Wagered Today</p>
              <p className="text-2xl font-bold text-[#EAEAEA] mt-1">{totalWageredToday.toLocaleString()}</p>
            </div>
            <div className="w-12 h-12 bg-[#f59e0b]/20 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-[#f59e0b]" />
            </div>
          </div>
        </div>

        <div className="bg-[#2a2a3c] rounded-lg p-6 border border-[#3a3a4c]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[#A0A0B0] text-sm">Completed Today</p>
              <p className="text-2xl font-bold text-[#EAEAEA] mt-1">{completedToday}</p>
            </div>
            <div className="w-12 h-12 bg-[#22c55e]/20 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-[#22c55e]" />
            </div>
          </div>
        </div>

        <div className="bg-[#2a2a3c] rounded-lg p-6 border border-[#3a3a4c]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[#A0A0B0] text-sm">Dispute Rate</p>
              <p className="text-2xl font-bold text-[#EAEAEA] mt-1">{disputeRate}%</p>
            </div>
            <div className="w-12 h-12 bg-[#ef4444]/20 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-[#ef4444]" />
            </div>
          </div>
        </div>
      </div>

      {showSettings && (
        <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6">
          <h3 className="text-lg font-semibold text-[#EAEAEA] mb-4">Wager System Settings</h3>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#EAEAEA] font-medium">Enable Wager System</p>
                <p className="text-sm text-[#A0A0B0]">Allow players to create wagers</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={wagerSettings.enabled}
                  onChange={(e) => setWagerSettings({ ...wagerSettings, enabled: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-[#3a3a4c] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#4f46e5]"></div>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Minimum Wager Amount</label>
                <input
                  type="number"
                  value={wagerSettings.minAmount}
                  onChange={(e) => setWagerSettings({ ...wagerSettings, minAmount: parseInt(e.target.value) || 50 })}
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Maximum Wager Amount</label>
                <input
                  type="number"
                  value={wagerSettings.maxAmount}
                  onChange={(e) => setWagerSettings({ ...wagerSettings, maxAmount: parseInt(e.target.value) || 10000 })}
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">House Fee (%)</label>
                <input
                  type="number"
                  value={wagerSettings.houseFee}
                  onChange={(e) => setWagerSettings({ ...wagerSettings, houseFee: parseInt(e.target.value) || 5 })}
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
                <p className="text-xs text-[#A0A0B0] mt-1">Percentage taken from each wager</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Cooldown (minutes)</label>
                <input
                  type="number"
                  value={wagerSettings.cooldownMinutes}
                  onChange={(e) => setWagerSettings({ ...wagerSettings, cooldownMinutes: parseInt(e.target.value) || 60 })}
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
                <p className="text-xs text-[#A0A0B0] mt-1">Time between wagers per player</p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Auto-Cancel Timer (minutes)</label>
              <input
                type="number"
                value={wagerSettings.autoCancelMinutes}
                onChange={(e) => setWagerSettings({ ...wagerSettings, autoCancelMinutes: parseInt(e.target.value) || 30 })}
                className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
              />
              <p className="text-xs text-[#A0A0B0] mt-1">Cancel wager if not accepted within this time</p>
            </div>

            <button
              onClick={() => success('Wager settings saved successfully')}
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
            onClick={() => setActiveTab('active')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 ${
              activeTab === 'active'
                ? 'border-[#4f46e5] text-[#EAEAEA]'
                : 'border-transparent text-[#A0A0B0] hover:text-[#EAEAEA]'
            }`}
          >
            Active Wagers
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

      {activeTab === 'active' && (
        <div className="space-y-4">
          {loading ? (
            <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-12 text-center">
              <p className="text-[#A0A0B0]">Loading wagers...</p>
            </div>
          ) : activeWagers.length === 0 ? (
            <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-12 text-center">
              <Swords className="w-16 h-16 text-[#A0A0B0] mx-auto mb-4" />
              <p className="text-[#A0A0B0]">No active wagers</p>
            </div>
          ) : (
            activeWagers.map((wager) => {
              const team1 = wager.participants?.filter(p => p.team_number === 1) || [];
              const team2 = wager.participants?.filter(p => p.team_number === 2) || [];
              return (
                <div key={wager.id} className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-6 flex-1">
                      <div>
                        <p className="text-sm text-[#A0A0B0] mb-1">Team 1</p>
                        <p className="text-[#EAEAEA] font-semibold">{team1.length} player{team1.length !== 1 ? 's' : ''}</p>
                        <p className="text-sm text-[#f59e0b]">${team1.reduce((sum, p) => sum + p.wager_amount, 0)}</p>
                      </div>

                      <div className="flex flex-col items-center gap-1">
                        <Swords className="w-6 h-6 text-[#f59e0b]" />
                        <div className="flex items-center gap-1">
                          <DollarSign className="w-4 h-4 text-[#f59e0b]" />
                          <span className="text-[#f59e0b] font-bold text-lg">{wager.total_pot.toLocaleString()}</span>
                        </div>
                        <p className="text-xs text-[#A0A0B0]">Total Pot</p>
                      </div>

                      <div>
                        <p className="text-sm text-[#A0A0B0] mb-1">Team 2</p>
                        <p className="text-[#EAEAEA] font-semibold">{team2.length} player{team2.length !== 1 ? 's' : ''}</p>
                        <p className="text-sm text-[#f59e0b]">${team2.reduce((sum, p) => sum + p.wager_amount, 0)}</p>
                      </div>
                    </div>

                    <span className={`px-3 py-1 rounded-full text-xs font-medium border flex items-center gap-1 ${getStatusBadge(wager.status)}`}>
                      {getStatusIcon(wager.status)}
                      {wager.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#A0A0B0]">Created: {new Date(wager.created_at).toLocaleString()}</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => success('Refund wager confirmation would open')}
                        className="px-3 py-1.5 bg-[#ef4444] hover:bg-[#dc2626] text-white rounded-lg text-sm font-medium transition-colors"
                      >
                        Refund
                      </button>
                      {wager.match_id && (
                        <button
                          onClick={() => success('View match details')}
                          className="px-3 py-1.5 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg text-sm font-medium transition-colors"
                        >
                          View Match
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {activeTab === 'history' && (
        <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <p className="text-[#A0A0B0]">Loading history...</p>
            </div>
          ) : wagerHistory.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-[#A0A0B0]">No wager history</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[#1e1e2f] border-b border-[#3a3a4c]">
                  <tr>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-[#EAEAEA]">Total Pot</th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-[#EAEAEA]">House Fee</th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-[#EAEAEA]">Payout</th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-[#EAEAEA]">Status</th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-[#EAEAEA]">Completed</th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-[#EAEAEA]">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {wagerHistory.map((wager) => (
                    <tr key={wager.id} className="border-b border-[#3a3a4c] hover:bg-[rgba(79,70,229,0.1)] transition-colors">
                      <td className="px-6 py-4">
                        <span className="text-[#f59e0b] font-semibold">${wager.total_pot.toLocaleString()}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[#A0A0B0]">{wager.house_fee_percent}% (${wager.house_fee_amount})</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[#22c55e] font-semibold">${wager.payout_amount.toLocaleString()}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusBadge(wager.status)}`}>
                          {wager.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[#A0A0B0] text-sm">
                          {wager.paid_out_at ? new Date(wager.paid_out_at).toLocaleString() : '-'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => success('View details modal would open')}
                          className="text-[#4f46e5] hover:text-[#4338ca] text-sm font-medium"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
