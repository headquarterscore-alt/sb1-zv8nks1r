import { useState, useEffect } from 'react';
import { Target, TrendingUp, Award, Settings as SettingsIcon, DollarSign, Clock, Trophy, Flame } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast/ToastContainer';
import { supabase } from '../lib/supabase';

interface Bounty {
  id: string;
  target_player_id: string;
  placed_by_player_id: string;
  reward_amount: number;
  description: string;
  status: string;
  claimed_by_player_id: string | null;
  proof_match_id: string | null;
  expires_at: string;
  claimed_at: string | null;
  created_at: string;
}

interface BountyClaim {
  id: string;
  bounty_id: string;
  hunter_id: string;
  match_id: string | null;
  status: string;
  proof: any;
  verified_by: string | null;
  claimed_at: string;
  verified_at: string | null;
  bounty?: Bounty;
}

export default function Bounties() {
  const [activeTab, setActiveTab] = useState<'active' | 'claims' | 'settings'>('active');
  const [showSettings, setShowSettings] = useState(false);
  const { toasts, removeToast, success, error } = useToast();
  const [bounties, setBounties] = useState<Bounty[]>([]);
  const [claims, setClaims] = useState<BountyClaim[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [bountiesResult, claimsResult] = await Promise.all([
        supabase.from('bounties').select('*').order('created_at', { ascending: false }),
        supabase.from('bounty_claims').select('*, bounty:bounties(*)').order('claimed_at', { ascending: false }).limit(20)
      ]);

      if (bountiesResult.error) throw bountiesResult.error;
      if (claimsResult.error) throw claimsResult.error;

      setBounties(bountiesResult.data || []);
      setClaims(claimsResult.data || []);
    } catch (err) {
      error('Failed to load bounties');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const activeBounties = bounties.filter(b => b.status === 'active');
  const recentClaims = claims.filter(c => c.status === 'verified');

  const [bountySettings, setBounteSettings] = useState({
    enabled: true,
    minAmount: 100,
    maxPerPost: 5000,
    maxTotalOnTarget: 20000,
    minDuration: 1,
    maxDuration: 30,
    houseFee: 3,
    allowAnonymous: true,
    allowTeamBounties: true,
  });

  const totalActiveBounties = activeBounties.length;
  const totalBountyPool = activeBounties.reduce((sum, b) => sum + b.reward_amount, 0);
  const claimsToday = recentClaims.filter(c =>
    c.claimed_at && new Date(c.claimed_at).toDateString() === new Date().toDateString()
  ).length;
  const successRate = bounties.length > 0 ? (recentClaims.length / bounties.length * 100).toFixed(1) : 0;

  const getBountyStatusColor = (status: string) => {
    if (status === 'active') return 'bg-[#22c55e]/20 text-[#22c55e] border-[#22c55e]/30';
    if (status === 'claimed') return 'bg-[#06b6d4]/20 text-[#06b6d4] border-[#06b6d4]/30';
    if (status === 'expired') return 'bg-[#f59e0b]/20 text-[#f59e0b] border-[#f59e0b]/30';
    return 'bg-[#ef4444]/20 text-[#ef4444] border-[#ef4444]/30';
  };

  return (
    <div className="space-y-6">
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#EAEAEA] mb-2 flex items-center gap-3">
            <Target className="w-8 h-8 text-[#ef4444]" />
            Bounties
          </h1>
          <p className="text-[#A0A0B0]">Manage bounties and rewards on players</p>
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
              <p className="text-[#A0A0B0] text-sm">Active Bounties</p>
              <p className="text-2xl font-bold text-[#EAEAEA] mt-1">{totalActiveBounties}</p>
            </div>
            <div className="w-12 h-12 bg-[#ef4444]/20 rounded-lg flex items-center justify-center">
              <Target className="w-6 h-6 text-[#ef4444]" />
            </div>
          </div>
        </div>

        <div className="bg-[#2a2a3c] rounded-lg p-6 border border-[#3a3a4c]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[#A0A0B0] text-sm">Total Bounty Pool</p>
              <p className="text-2xl font-bold text-[#EAEAEA] mt-1">{totalBountyPool.toLocaleString()}</p>
            </div>
            <div className="w-12 h-12 bg-[#f59e0b]/20 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-[#f59e0b]" />
            </div>
          </div>
        </div>

        <div className="bg-[#2a2a3c] rounded-lg p-6 border border-[#3a3a4c]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[#A0A0B0] text-sm">Claims Today</p>
              <p className="text-2xl font-bold text-[#EAEAEA] mt-1">{claimsToday}</p>
            </div>
            <div className="w-12 h-12 bg-[#22c55e]/20 rounded-lg flex items-center justify-center">
              <Trophy className="w-6 h-6 text-[#22c55e]" />
            </div>
          </div>
        </div>

        <div className="bg-[#2a2a3c] rounded-lg p-6 border border-[#3a3a4c]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[#A0A0B0] text-sm">Success Rate</p>
              <p className="text-2xl font-bold text-[#EAEAEA] mt-1">{successRate}%</p>
            </div>
            <div className="w-12 h-12 bg-[#06b6d4]/20 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-[#06b6d4]" />
            </div>
          </div>
        </div>
      </div>

      {showSettings && (
        <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6">
          <h3 className="text-lg font-semibold text-[#EAEAEA] mb-4">Bounty System Settings</h3>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#EAEAEA] font-medium">Enable Bounty System</p>
                <p className="text-sm text-[#A0A0B0]">Allow players to post bounties</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={bountySettings.enabled}
                  onChange={(e) => setBounteSettings({ ...bountySettings, enabled: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-[#3a3a4c] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#4f46e5]"></div>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Minimum Bounty Amount</label>
                <input
                  type="number"
                  value={bountySettings.minAmount}
                  onChange={(e) => setBounteSettings({ ...bountySettings, minAmount: parseInt(e.target.value) || 100 })}
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Max Per Post</label>
                <input
                  type="number"
                  value={bountySettings.maxPerPost}
                  onChange={(e) => setBounteSettings({ ...bountySettings, maxPerPost: parseInt(e.target.value) || 5000 })}
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Max Total on Target</label>
                <input
                  type="number"
                  value={bountySettings.maxTotalOnTarget}
                  onChange={(e) => setBounteSettings({ ...bountySettings, maxTotalOnTarget: parseInt(e.target.value) || 20000 })}
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">House Fee (%)</label>
                <input
                  type="number"
                  value={bountySettings.houseFee}
                  onChange={(e) => setBounteSettings({ ...bountySettings, houseFee: parseInt(e.target.value) || 3 })}
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Min Duration (days)</label>
                <input
                  type="number"
                  value={bountySettings.minDuration}
                  onChange={(e) => setBounteSettings({ ...bountySettings, minDuration: parseInt(e.target.value) || 1 })}
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Max Duration (days)</label>
                <input
                  type="number"
                  value={bountySettings.maxDuration}
                  onChange={(e) => setBounteSettings({ ...bountySettings, maxDuration: parseInt(e.target.value) || 30 })}
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[#EAEAEA] font-medium">Allow Anonymous Bounties</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bountySettings.allowAnonymous}
                    onChange={(e) => setBounteSettings({ ...bountySettings, allowAnonymous: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-[#3a3a4c] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#4f46e5]"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#EAEAEA] font-medium">Allow Team Bounties</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bountySettings.allowTeamBounties}
                    onChange={(e) => setBounteSettings({ ...bountySettings, allowTeamBounties: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-[#3a3a4c] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#4f46e5]"></div>
                </label>
              </div>
            </div>

            <button
              onClick={() => success('Bounty settings saved successfully')}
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
            Active Bounties
          </button>
          <button
            onClick={() => setActiveTab('claims')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 ${
              activeTab === 'claims'
                ? 'border-[#4f46e5] text-[#EAEAEA]'
                : 'border-transparent text-[#A0A0B0] hover:text-[#EAEAEA]'
            }`}
          >
            Recent Claims
          </button>
        </div>
      </div>

      {activeTab === 'active' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {loading ? (
            <div className="col-span-2 bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-12 text-center">
              <p className="text-[#A0A0B0]">Loading bounties...</p>
            </div>
          ) : activeBounties.length === 0 ? (
            <div className="col-span-2 bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-12 text-center">
              <Target className="w-16 h-16 text-[#A0A0B0] mx-auto mb-4" />
              <p className="text-[#A0A0B0]">No active bounties</p>
            </div>
          ) : (
            activeBounties.map((bounty) => (
              <div key={bounty.id} className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6 hover:border-[#ef4444] transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#ef4444] to-[#dc2626] flex items-center justify-center">
                      <Target className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-[#EAEAEA]">{bounty.target_player_id}</h3>
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium border ${getBountyStatusColor(bounty.status)}`}>
                        {bounty.status}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-[#1e1e2f] rounded-lg p-4 mb-4">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <DollarSign className="w-6 h-6 text-[#f59e0b]" />
                    <span className="text-3xl font-bold text-[#f59e0b]">{bounty.reward_amount.toLocaleString()}</span>
                  </div>
                  <p className="text-center text-sm text-[#A0A0B0]">{bounty.description}</p>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#A0A0B0]">Expires:</span>
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4 text-[#A0A0B0]" />
                      <span className="text-[#EAEAEA]">{new Date(bounty.expires_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#A0A0B0]">Posted by:</span>
                    <span className="text-[#EAEAEA] font-medium">{bounty.placed_by_player_id}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => success('Remove bounty confirmation would open')}
                    className="flex-1 px-3 py-2 bg-[#ef4444] hover:bg-[#dc2626] text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    Remove
                  </button>
                  <button
                    onClick={() => success('Manually award modal would open')}
                    className="flex-1 px-3 py-2 bg-[#22c55e] hover:bg-[#16a34a] text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    Award
                  </button>
                  <button
                    onClick={() => success('Extend duration modal would open')}
                    className="flex-1 px-3 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg text-sm font-medium transition-colors"
                  >
                    Extend
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'claims' && (
        <div className="space-y-4">
          {loading ? (
            <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-12 text-center">
              <p className="text-[#A0A0B0]">Loading claims...</p>
            </div>
          ) : recentClaims.length === 0 ? (
            <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-12 text-center">
              <Award className="w-16 h-16 text-[#A0A0B0] mx-auto mb-4" />
              <p className="text-[#A0A0B0]">No recent claims</p>
            </div>
          ) : (
            recentClaims.map((claim) => (
              <div key={claim.id} className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-6 flex-1">
                    <div className="flex items-center gap-3">
                      <Award className="w-6 h-6 text-[#22c55e]" />
                      <div>
                        <p className="text-sm text-[#A0A0B0]">Hunter</p>
                        <p className="text-[#EAEAEA] font-semibold">{claim.hunter_id}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Target className="w-5 h-5 text-[#ef4444]" />
                      <div>
                        <p className="text-sm text-[#A0A0B0]">Target</p>
                        <p className="text-[#EAEAEA] font-semibold">{claim.bounty?.target_player_id || 'N/A'}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-[#A0A0B0]">Reward</p>
                      <div className="flex items-center gap-1">
                        <DollarSign className="w-4 h-4 text-[#f59e0b]" />
                        <span className="text-[#f59e0b] font-bold text-lg">{claim.bounty?.reward_amount?.toLocaleString() || '0'}</span>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-[#A0A0B0]">Claimed</p>
                      <p className="text-[#EAEAEA] text-sm">{new Date(claim.claimed_at).toLocaleString()}</p>
                    </div>

                    <div>
                      <p className="text-sm text-[#A0A0B0]">Status</p>
                      <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium border ${
                        claim.status === 'verified' ? 'bg-[#22c55e]/20 text-[#22c55e] border-[#22c55e]/30' : 'bg-[#f59e0b]/20 text-[#f59e0b] border-[#f59e0b]/30'
                      }`}>
                        {claim.status}
                      </span>
                    </div>
                  </div>

                  {claim.match_id && (
                    <button
                      onClick={() => success('View match details modal would open')}
                      className="px-4 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg text-sm font-medium transition-colors"
                    >
                      View Match
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
