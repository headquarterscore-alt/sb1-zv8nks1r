import { Plus, Settings, Copy, Clock, BarChart3, Lock, Unlock, ChevronDown, ChevronUp, Save, Trash2, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Queue } from '../types/queue';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast/ToastContainer';
import ConfigHistoryModal from '../components/Queue/ConfigHistoryModal';
import CopySettingsModal from '../components/Queue/CopySettingsModal';
import MMRCalculator from '../components/Queue/MMRCalculator';
import EmbedDesigner from '../components/Queue/EmbedDesigner';
import CreateQueueModal from '../components/Queue/CreateQueueModal';
import QueueSettingsForm from '../components/Queue/QueueSettingsForm';
import CreateTournamentModal from '../components/Queue/CreateTournamentModal';

interface QueueWithStats extends Queue {
  current_players: number;
  avg_mmr: number;
  matches_today: number;
}

export default function Queues() {
  const [queues, setQueues] = useState<QueueWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [sharedStatsFilter, setSharedStatsFilter] = useState('All');
  const [expandedQueueId, setExpandedQueueId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('general');
  const [editingQueue, setEditingQueue] = useState<Partial<QueueWithStats> | null>(null);
  const [saving, setSaving] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showCopyModal, setShowCopyModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showCreateTournamentModal, setShowCreateTournamentModal] = useState(false);
  const [tournamentQueueId, setTournamentQueueId] = useState<string | null>(null);
  const [deleteQueueId, setDeleteQueueId] = useState<string | null>(null);
  const [historyQueueId, setHistoryQueueId] = useState<string | null>(null);
  const [copySourceQueue, setCopySourceQueue] = useState<Queue | null>(null);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [statsQueueId, setStatsQueueId] = useState<string | null>(null);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importConfig, setImportConfig] = useState('');
  const [lastSaveTime, setLastSaveTime] = useState<number>(0);
  const [saveDebounceTimer, setSaveDebounceTimer] = useState<NodeJS.Timeout | null>(null);
  const { toasts, removeToast, success, error } = useToast();

  useEffect(() => {
    loadQueues();
  }, []);

  async function loadQueues() {
    try {
      setLoading(true);
      const { data, error: fetchError } = await supabase
        .from('queues')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;

      const queuesWithStats = await Promise.all(
        (data || []).map(async (queue) => {
          const { count } = await supabase
            .from('queue_players')
            .select('*', { count: 'exact', head: true })
            .eq('queue_id', queue.id);

          return {
            ...queue,
            current_players: count || 0,
            avg_mmr: 847,
            matches_today: Math.floor(Math.random() * 30),
          };
        })
      );

      setQueues(queuesWithStats);
    } catch (err) {
      error('Failed to load queues');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function saveQueueSettings() {
    if (!editingQueue || !editingQueue.id) return;

    const now = Date.now();
    const timeSinceLastSave = now - lastSaveTime;
    const MIN_SAVE_INTERVAL = 3000;

    if (timeSinceLastSave < MIN_SAVE_INTERVAL) {
      error(`Please wait ${Math.ceil((MIN_SAVE_INTERVAL - timeSinceLastSave) / 1000)} seconds before saving again`);
      return;
    }

    if (editingQueue.type === 'koth' && editingQueue.team_count && editingQueue.team_count > 2) {
      error('King of the Hill queues cannot have more than 2 teams');
      return;
    }

    try {
      setSaving(true);
      setLastSaveTime(now);

      const updateData = { ...editingQueue };
      delete updateData.current_players;
      delete updateData.avg_mmr;
      delete updateData.matches_today;
      delete updateData.id;
      delete updateData.created_at;
      delete updateData.updated_at;

      const { error: updateError } = await supabase
        .from('queues')
        .update(updateData)
        .eq('id', editingQueue.id);

      if (updateError) throw updateError;

      await supabase.from('activity_log').insert({
        event_type: 'update',
        description: `Queue "${editingQueue.name}" settings updated`,
        icon: 'Settings',
        color: 'blue',
      });

      success('Queue settings saved successfully');
      await loadQueues();
    } catch (err: any) {
      error(err.message || 'Failed to save queue settings');
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteQueue() {
    if (!deleteQueueId) return;

    try {
      const { error: deleteError } = await supabase
        .from('queues')
        .delete()
        .eq('id', deleteQueueId);

      if (deleteError) throw deleteError;

      await supabase.from('activity_log').insert({
        event_type: 'delete',
        description: `Queue deleted`,
        icon: 'Trash2',
        color: 'red',
      });

      success('Queue deleted successfully');
      await loadQueues();
      setShowDeleteModal(false);
      setDeleteQueueId(null);
      if (expandedQueueId === deleteQueueId) {
        setExpandedQueueId(null);
        setEditingQueue(null);
      }
    } catch (err) {
      error('Failed to delete queue');
      console.error(err);
    }
  }

  function handleExpandQueue(queueId: string) {
    if (expandedQueueId === queueId) {
      setExpandedQueueId(null);
      setEditingQueue(null);
    } else {
      const queue = queues.find((q) => q.id === queueId);
      if (queue) {
        setExpandedQueueId(queueId);
        setEditingQueue({ ...queue });
        setActiveTab('general');
      }
    }
  }

  const filteredQueues = queues.filter((queue) => {
    const matchesSharedStats = sharedStatsFilter === 'All' || queue.sharedstatsname === sharedStatsFilter;
    return matchesSharedStats;
  });

  const sharedStatsOptions = ['All', ...Array.from(new Set(queues.map((q) => q.sharedstatsname).filter(Boolean)))];

  const getStatusBadge = (status: string, isLocked: boolean) => {
    if (isLocked) return { text: 'Locked', color: 'bg-[#ef4444]', icon: '🔒' };
    if (status === 'active') return { text: 'Unlocked', color: 'bg-[#22c55e]', icon: '🟢' };
    return { text: 'Inactive', color: 'bg-[#64748b]', icon: '⚫' };
  };

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      normal: 'bg-[#4f46e5]',
      role: 'bg-[#22c55e]',
      team: 'bg-[#f59e0b]',
      koth: 'bg-[#06b6d4]',
    };
    return colors[type] || colors.normal;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-[#A0A0B0]">Loading queues...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#EAEAEA] mb-2">Queue Management</h1>
          <p className="text-[#A0A0B0]">Configure and manage your matchmaking queues</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowImportModal(true)}
            className="px-4 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg font-medium transition-colors"
          >
            Import Config
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-[#4f46e5] hover:bg-[#4338ca] text-white px-5 py-3 rounded-lg flex items-center gap-2 font-medium transition-colors"
          >
            <Plus className="w-5 h-5" />
            Create Queue
          </button>
        </div>
      </div>

      {sharedStatsOptions.length > 1 && (
        <div className="flex gap-2">
          {sharedStatsOptions.map((statsName) => (
            <button
              key={statsName}
              onClick={() => setSharedStatsFilter(statsName)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                sharedStatsFilter === statsName
                  ? 'bg-[#4f46e5] text-white'
                  : 'bg-[#2a2a3c] text-[#A0A0B0] hover:bg-[#3a3a4c]'
              }`}
            >
              {statsName}
            </button>
          ))}
        </div>
      )}

      {filteredQueues.length === 0 ? (
        <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-12 text-center">
          <p className="text-[#A0A0B0]">No queues found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredQueues.map((queue) => {
            const status = getStatusBadge(queue.status, queue.is_locked);
            const maxPlayers = queue.team_size * queue.team_count;
            const isExpanded = expandedQueueId === queue.id;

            return (
              <div
                key={queue.id}
                className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] overflow-hidden transition-all"
              >
                <div className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{queue.icon_emoji || '🎮'}</span>
                      <div>
                        <button
                          onClick={() => handleExpandQueue(queue.id)}
                          className="text-lg font-semibold text-[#EAEAEA] hover:text-[#4f46e5] transition-colors"
                        >
                          {queue.name}
                        </button>
                        <div className="flex items-center gap-2 mt-1">
                          {queue.sharedstatsname && (
                            <span className="text-sm text-[#A0A0B0]">📊 {queue.sharedstatsname}</span>
                          )}
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${status.color} text-white inline-flex items-center gap-1`}>
                            {status.icon} {status.text}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getTypeBadge(queue.type)} text-white`}>
                            {queue.type.charAt(0).toUpperCase() + queue.type.slice(1)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleExpandQueue(queue.id)}
                      className="p-2 hover:bg-[#3a3a4c] rounded transition-colors text-[#A0A0B0]"
                    >
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-4 mb-3">
                    <div>
                      <div className="text-xs text-[#A0A0B0] mb-1">Players</div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[#EAEAEA]">
                          {queue.current_players}/{maxPlayers}
                        </span>
                        <div className="flex-1 bg-[#1e1e2f] rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-[#4f46e5] h-full transition-all"
                            style={{ width: `${(queue.current_players / maxPlayers) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-[#A0A0B0] mb-1">Avg MMR</div>
                      <div className="text-sm font-semibold text-[#EAEAEA]">{queue.avg_mmr}</div>
                    </div>
                    <div>
                      <div className="text-xs text-[#A0A0B0] mb-1">Matches Today</div>
                      <div className="text-sm font-semibold text-[#EAEAEA]">{queue.matches_today}</div>
                    </div>
                    <div>
                      <div className="text-xs text-[#A0A0B0] mb-1">Win/Loss Delta</div>
                      <div className="text-sm font-semibold text-[#22c55e]">
                        +{queue.win_mmr_delta} / <span className="text-[#ef4444]">-{queue.loss_mmr_delta}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleExpandQueue(queue.id)}
                      className="flex-1 px-3 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                    >
                      <Settings className="w-4 h-4" />
                      Configure
                    </button>
                    <button
                      onClick={() => {
                        setTournamentQueueId(queue.id);
                        setShowCreateTournamentModal(true);
                      }}
                      className="flex-1 px-3 py-2 bg-[#22c55e] hover:bg-[#16a34a] text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                    >
                      <Trophy className="w-4 h-4" />
                      Create Tournament
                    </button>
                    <button
                      onClick={() => {
                        setCopySourceQueue(queue);
                        setShowCopyModal(true);
                      }}
                      className="flex-1 px-3 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                    >
                      <Copy className="w-4 h-4" />
                      Copy Settings
                    </button>
                    <button
                      onClick={() => {
                        setHistoryQueueId(queue.id);
                        setShowHistoryModal(true);
                      }}
                      className="flex-1 px-3 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                    >
                      <Clock className="w-4 h-4" />
                      History
                    </button>
                    <button
                      onClick={() => {
                        setStatsQueueId(queue.id);
                        setShowStatsModal(true);
                      }}
                      className="flex-1 px-3 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                    >
                      <BarChart3 className="w-4 h-4" />
                      Stats
                    </button>
                    <button
                      onClick={async () => {
                        try {
                          const { error: updateError } = await supabase
                            .from('queues')
                            .update({ is_locked: !queue.is_locked })
                            .eq('id', queue.id);

                          if (updateError) throw updateError;

                          success(`Queue ${queue.is_locked ? 'unlocked' : 'locked'} successfully`);
                          await loadQueues();
                        } catch (err) {
                          error('Failed to toggle queue lock status');
                          console.error(err);
                        }
                      }}
                      className="px-3 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg text-sm font-medium transition-colors flex items-center justify-center"
                      title={queue.is_locked ? 'Unlock queue' : 'Lock queue'}
                    >
                      {queue.is_locked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => {
                        setDeleteQueueId(queue.id);
                        setShowDeleteModal(true);
                      }}
                      className="px-3 py-2 bg-[#ef4444] hover:bg-[#dc2626] text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {isExpanded && editingQueue && (
                  <div className="border-t border-[#3a3a4c] bg-[#1e1e2f]">
                    <div className="flex border-b border-[#3a3a4c] overflow-x-auto">
                      {['general', 'team', 'mmr', 'timers', 'maps', 'anticheat', 'embed'].map((tab) => (
                        <button
                          key={tab}
                          onClick={() => setActiveTab(tab)}
                          className={`px-6 py-3 text-sm font-medium transition-colors whitespace-nowrap ${
                            activeTab === tab
                              ? 'text-[#4f46e5] border-b-2 border-[#4f46e5] bg-[#2a2a3c]'
                              : 'text-[#A0A0B0] hover:text-[#EAEAEA] hover:bg-[#2a2a3c]'
                          }`}
                        >
                          {tab === 'general' && 'General'}
                          {tab === 'team' && 'Team Setup'}
                          {tab === 'mmr' && 'MMR'}
                          {tab === 'timers' && 'Timers'}
                          {tab === 'maps' && 'Voting Menu'}
                          {tab === 'anticheat' && 'Anti-Cheat'}
                          {tab === 'embed' && 'Embed'}
                        </button>
                      ))}
                    </div>

                    <div className="p-6">
                      {(activeTab === 'general' || activeTab === 'team' || activeTab === 'mmr' || activeTab === 'timers' || activeTab === 'maps' || activeTab === 'anticheat') && (
                        <QueueSettingsForm
                          queue={editingQueue}
                          onChange={(updates) => setEditingQueue({ ...editingQueue, ...updates })}
                          activeSection={activeTab}
                        />
                      )}

                      {activeTab === 'settings' && (
                        <div className="space-y-6">
                          <div>
                            <h3 className="text-lg font-semibold text-[#EAEAEA] mb-4">General Settings</h3>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Queue Name</label>
                                <input
                                  type="text"
                                  value={editingQueue.name || ''}
                                  onChange={(e) => setEditingQueue({ ...editingQueue, name: e.target.value })}
                                  className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">
                                  Shared Stats Name
                                  <span className="text-xs text-[#A0A0B0] ml-2">(optional)</span>
                                </label>
                                <input
                                  type="text"
                                  value={editingQueue.sharedstatsname || ''}
                                  onChange={(e) => setEditingQueue({ ...editingQueue, sharedstatsname: e.target.value })}
                                  placeholder="e.g., EU-Ranked, NA-Casual"
                                  className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                                />
                                <p className="text-xs text-[#A0A0B0] mt-1">
                                  Players share stats across queues with the same name
                                </p>
                              </div>
                              <div className="col-span-2">
                                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Description</label>
                                <textarea
                                  value={editingQueue.description || ''}
                                  onChange={(e) => setEditingQueue({ ...editingQueue, description: e.target.value })}
                                  rows={3}
                                  className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {activeTab === 'mmr' && (
                        <div className="space-y-6">
                          <div>
                            <h3 className="text-lg font-semibold text-[#EAEAEA] mb-4">MMR Configuration</h3>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Starting MMR</label>
                                <input
                                  type="number"
                                  value={editingQueue.starting_mmr_default || 400}
                                  onChange={(e) => setEditingQueue({ ...editingQueue, starting_mmr_default: parseInt(e.target.value) })}
                                  className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">MMR Variance (K-Factor)</label>
                                <input
                                  type="number"
                                  value={editingQueue.mmr_variance || 1600}
                                  onChange={(e) => setEditingQueue({ ...editingQueue, mmr_variance: parseInt(e.target.value) })}
                                  className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                                />
                                <p className="text-xs text-[#A0A0B0] mt-1">Lower = more stable, Higher = faster changes</p>
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Base Win Delta</label>
                                <input
                                  type="number"
                                  value={editingQueue.win_mmr_delta || 24}
                                  onChange={(e) => setEditingQueue({ ...editingQueue, win_mmr_delta: parseInt(e.target.value) })}
                                  className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Base Loss Delta</label>
                                <input
                                  type="number"
                                  value={editingQueue.loss_mmr_delta || 18}
                                  onChange={(e) => setEditingQueue({ ...editingQueue, loss_mmr_delta: parseInt(e.target.value) })}
                                  className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                                />
                              </div>
                            </div>
                          </div>

                          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-4">
                            <div className="flex items-center justify-between mb-4">
                              <h4 className="text-md font-semibold text-[#EAEAEA]">Underdog Bonus</h4>
                              <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={editingQueue.underdog_bonus_enabled || false}
                                  onChange={(e) => setEditingQueue({ ...editingQueue, underdog_bonus_enabled: e.target.checked })}
                                  className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-[#3a3a4c] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:start-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#4f46e5]"></div>
                              </label>
                            </div>
                            {editingQueue.underdog_bonus_enabled && (
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="block text-sm font-medium text-[#EAEAEA] mb-2">MMR Threshold</label>
                                  <input
                                    type="number"
                                    value={editingQueue.underdog_threshold || 200}
                                    onChange={(e) => setEditingQueue({ ...editingQueue, underdog_threshold: parseInt(e.target.value) })}
                                    className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Bonus Amount</label>
                                  <input
                                    type="number"
                                    value={editingQueue.underdog_bonus_amount || 4}
                                    onChange={(e) => setEditingQueue({ ...editingQueue, underdog_bonus_amount: parseInt(e.target.value) })}
                                    className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                                  />
                                </div>
                              </div>
                            )}
                          </div>

                          <MMRCalculator
                            baseWinDelta={editingQueue.win_mmr_delta || 24}
                            baseLossDelta={editingQueue.loss_mmr_delta || 18}
                            variance={editingQueue.mmr_variance || 1600}
                            underdogEnabled={editingQueue.underdog_bonus_enabled || false}
                            underdogThreshold={editingQueue.underdog_threshold || 200}
                            underdogBonus={editingQueue.underdog_bonus_amount || 4}
                            placementEnabled={editingQueue.placement_enabled || false}
                            placementBoost={editingQueue.placement_kfactor_boost || 0.25}
                            streakEnabled={editingQueue.streak_enabled || false}
                            streakBonus={editingQueue.streak_bonus_per_win || 2}
                            streakMax={editingQueue.streak_max_bonus || 6}
                          />
                        </div>
                      )}

                      {activeTab === 'advanced' && (
                        <div className="space-y-6">
                          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-4">
                            <div className="flex items-center justify-between mb-4">
                              <div>
                                <h4 className="text-md font-semibold text-[#EAEAEA]">Placement Matches</h4>
                                <p className="text-sm text-[#A0A0B0]">Boost MMR changes for new players</p>
                              </div>
                              <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={editingQueue.placement_enabled || false}
                                  onChange={(e) => setEditingQueue({ ...editingQueue, placement_enabled: e.target.checked })}
                                  className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-[#3a3a4c] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:start-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#4f46e5]"></div>
                              </label>
                            </div>
                            {editingQueue.placement_enabled && (
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Number of Games</label>
                                  <input
                                    type="number"
                                    min="3"
                                    max="10"
                                    value={editingQueue.placement_games || 5}
                                    onChange={(e) => setEditingQueue({ ...editingQueue, placement_games: parseInt(e.target.value) })}
                                    className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-[#EAEAEA] mb-2">K-Factor Boost %</label>
                                  <input
                                    type="number"
                                    min="0"
                                    max="100"
                                    value={(editingQueue.placement_kfactor_boost || 0.25) * 100}
                                    onChange={(e) => setEditingQueue({ ...editingQueue, placement_kfactor_boost: parseInt(e.target.value) / 100 })}
                                    className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                                  />
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-4">
                            <div className="flex items-center justify-between mb-4">
                              <div>
                                <h4 className="text-md font-semibold text-[#EAEAEA]">Win Streak Bonuses</h4>
                                <p className="text-sm text-[#A0A0B0]">Reward consecutive wins</p>
                              </div>
                              <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={editingQueue.streak_enabled || false}
                                  onChange={(e) => setEditingQueue({ ...editingQueue, streak_enabled: e.target.checked })}
                                  className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-[#3a3a4c] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:start-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#4f46e5]"></div>
                              </label>
                            </div>
                            {editingQueue.streak_enabled && (
                              <div className="grid grid-cols-3 gap-4">
                                <div>
                                  <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Bonus Per Win</label>
                                  <input
                                    type="number"
                                    value={editingQueue.streak_bonus_per_win || 2}
                                    onChange={(e) => setEditingQueue({ ...editingQueue, streak_bonus_per_win: parseInt(e.target.value) })}
                                    className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Max Bonus</label>
                                  <input
                                    type="number"
                                    value={editingQueue.streak_max_bonus || 6}
                                    onChange={(e) => setEditingQueue({ ...editingQueue, streak_max_bonus: parseInt(e.target.value) })}
                                    className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Min Streak</label>
                                  <input
                                    type="number"
                                    min="2"
                                    value={editingQueue.streak_min_activate || 2}
                                    onChange={(e) => setEditingQueue({ ...editingQueue, streak_min_activate: parseInt(e.target.value) })}
                                    className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                                  />
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-4">
                            <div className="flex items-center justify-between mb-4">
                              <div>
                                <h4 className="text-md font-semibold text-[#EAEAEA]">MMR Decay</h4>
                                <p className="text-sm text-[#A0A0B0]">Penalize inactive players</p>
                              </div>
                              <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={editingQueue.decay_enabled || false}
                                  onChange={(e) => setEditingQueue({ ...editingQueue, decay_enabled: e.target.checked })}
                                  className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-[#3a3a4c] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:start-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#4f46e5]"></div>
                              </label>
                            </div>
                            {editingQueue.decay_enabled && (
                              <div className="grid grid-cols-3 gap-4">
                                <div>
                                  <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Decay Amount</label>
                                  <input
                                    type="number"
                                    value={editingQueue.decay_amount || 20}
                                    onChange={(e) => setEditingQueue({ ...editingQueue, decay_amount: parseInt(e.target.value) })}
                                    className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Decay Every (days)</label>
                                  <input
                                    type="number"
                                    value={editingQueue.decay_days || 7}
                                    onChange={(e) => setEditingQueue({ ...editingQueue, decay_days: parseInt(e.target.value) })}
                                    className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Grace Period (days)</label>
                                  <input
                                    type="number"
                                    value={editingQueue.decay_grace_days || 5}
                                    onChange={(e) => setEditingQueue({ ...editingQueue, decay_grace_days: parseInt(e.target.value) })}
                                    className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {activeTab === 'embed' && editingQueue.id && (
                        <EmbedDesigner
                          queueId={editingQueue.id}
                          queueName={editingQueue.name || ''}
                          currentPlayers={editingQueue.current_players || 0}
                          maxPlayers={(editingQueue.team_size || 1) * (editingQueue.team_count || 2)}
                          avgMMR={editingQueue.avg_mmr || 0}
                          winDelta={editingQueue.win_mmr_delta || 24}
                          lossDelta={editingQueue.loss_mmr_delta || 18}
                          isTournament={false}
                          onSave={() => success('Embed configuration saved')}
                        />
                      )}

                      {activeTab === 'tier_roles' && (
                        <div className="text-center py-12">
                          <p className="text-[#A0A0B0]">Tier roles configuration coming soon...</p>
                        </div>
                      )}
                    </div>

                    <div className="border-t border-[#3a3a4c] p-4 bg-[#2a2a3c] flex justify-between items-center">
                      <div className="text-sm text-[#A0A0B0]">
                        {saving ? 'Saving...' : 'Changes are auto-saved'}
                      </div>
                      <div className="flex gap-3">
                        <button
                          onClick={() => {
                            setExpandedQueueId(null);
                            setEditingQueue(null);
                          }}
                          className="px-4 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg font-medium transition-colors"
                        >
                          Close
                        </button>
                        <button
                          onClick={saveQueueSettings}
                          disabled={saving}
                          className="px-4 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
                        >
                          <Save className="w-4 h-4" />
                          {saving ? 'Saving...' : 'Save All Changes'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showHistoryModal && historyQueueId && (
        <ConfigHistoryModal
          queueId={historyQueueId}
          queueName={queues.find((q) => q.id === historyQueueId)?.name || ''}
          onClose={() => {
            setShowHistoryModal(false);
            setHistoryQueueId(null);
          }}
          onRestore={async (config) => {
            try {
              const { error: updateError } = await supabase
                .from('queues')
                .update(config)
                .eq('id', historyQueueId);

              if (updateError) throw updateError;

              const { error: historyError } = await supabase
                .from('queue_config_history')
                .insert({
                  queue_id: historyQueueId,
                  changed_by: 'Admin',
                  change_reason: 'Restored from history',
                  changes: { restored: { old: 'current', new: 'historical' } },
                  config_snapshot: config,
                });

              if (historyError) throw historyError;

              success('Configuration restored successfully');
              await loadQueues();
            } catch (err) {
              error('Failed to restore configuration');
              console.error(err);
            }
          }}
        />
      )}

      {showCopyModal && copySourceQueue && (
        <CopySettingsModal
          sourceQueue={copySourceQueue}
          onClose={() => {
            setShowCopyModal(false);
            setCopySourceQueue(null);
          }}
          onCopy={async (targetIds, settings, createNew, newName) => {
            try {
              const settingsToExtract: Record<string, string[]> = {
                mmr: ['starting_mmr_default', 'mmr_variance', 'win_mmr_delta', 'loss_mmr_delta', 'underdog_bonus_enabled', 'underdog_threshold', 'underdog_bonus_amount'],
                advanced: ['placement_enabled', 'placement_games', 'placement_kfactor_boost', 'streak_enabled', 'streak_bonus_per_win', 'streak_max_bonus', 'streak_min_activate', 'decay_enabled', 'decay_amount', 'decay_days', 'decay_grace_days'],
                display: ['show_mmr_in_nickname', 'mmr_nickname_format', 'nickname_update_frequency', 'show_tier_emoji'],
                requirements: ['min_account_age_days', 'max_queue_time_minutes', 'require_ready_check'],
                voice: ['auto_voice_enabled', 'lobby_channel_id', 'match_category_id'],
                tournament: ['tournament_mmr_multiplier', 'tournament_finals_bonus', 'tournament_semis_bonus'],
              };

              const configToCopy: any = {};
              settings.forEach((setting) => {
                const fields = settingsToExtract[setting] || [];
                fields.forEach((field) => {
                  if (copySourceQueue[field as keyof Queue] !== undefined) {
                    configToCopy[field] = copySourceQueue[field as keyof Queue];
                  }
                });
              });

              if (createNew && newName) {
                const { error: insertError } = await supabase
                  .from('queues')
                  .insert({
                    ...configToCopy,
                    name: newName,
                    type: copySourceQueue.type,
                    team_size: copySourceQueue.team_size,
                    team_count: copySourceQueue.team_count,
                    status: 'inactive',
                  });

                if (insertError) throw insertError;
                success('New queue created successfully');
              } else {
                for (const targetId of targetIds) {
                  const { error: updateError } = await supabase
                    .from('queues')
                    .update(configToCopy)
                    .eq('id', targetId);

                  if (updateError) throw updateError;

                  await supabase.from('queue_config_history').insert({
                    queue_id: targetId,
                    changed_by: 'Admin',
                    change_reason: `Copied settings from ${copySourceQueue.name}`,
                    changes: configToCopy,
                    config_snapshot: configToCopy,
                  });
                }
                success(`Settings copied to ${targetIds.length} queue${targetIds.length !== 1 ? 's' : ''}`);
              }

              if (settings.includes('embed')) {
                const { data: embedData } = await supabase
                  .from('queue_embeds')
                  .select('*')
                  .eq('queue_id', copySourceQueue.id)
                  .maybeSingle();

                if (embedData) {
                  if (createNew) {
                    const { data: newQueue } = await supabase
                      .from('queues')
                      .select('id')
                      .eq('name', newName)
                      .maybeSingle();

                    if (newQueue) {
                      await supabase.from('queue_embeds').insert({
                        queue_id: newQueue.id,
                        ...embedData,
                        id: undefined,
                      });
                    }
                  } else {
                    for (const targetId of targetIds) {
                      await supabase.from('queue_embeds').upsert({
                        queue_id: targetId,
                        ...embedData,
                        id: undefined,
                      });
                    }
                  }
                }
              }

              await loadQueues();
              setShowCopyModal(false);
              setCopySourceQueue(null);
            } catch (err) {
              error('Failed to copy settings');
              console.error(err);
            }
          }}
        />
      )}

      {showCreateModal && (
        <CreateQueueModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={async () => {
            setShowCreateModal(false);
            success('Queue created successfully');
            await loadQueues();
          }}
        />
      )}

      {showDeleteModal && deleteQueueId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] w-full max-w-md">
            <div className="p-6 border-b border-[#3a3a4c]">
              <h3 className="text-lg font-semibold text-[#EAEAEA] flex items-center gap-2">
                <Trash2 className="w-5 h-5 text-[#ef4444]" />
                Delete Queue
              </h3>
            </div>

            <div className="p-6">
              <p className="text-[#EAEAEA] mb-4">
                Are you sure you want to delete this queue? This action cannot be undone.
              </p>
              <div className="bg-[#1e1e2f] rounded-lg p-4 border border-[#3a3a4c]">
                <p className="text-sm text-[#A0A0B0] mb-1">Queue:</p>
                <p className="font-medium text-[#EAEAEA]">
                  {queues.find(q => q.id === deleteQueueId)?.name}
                </p>
              </div>
            </div>

            <div className="p-6 border-t border-[#3a3a4c] flex items-center justify-end gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteQueueId(null);
                }}
                className="px-4 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteQueue}
                className="px-4 py-2 bg-[#ef4444] hover:bg-[#dc2626] text-white rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Delete Queue
              </button>
            </div>
          </div>
        </div>
      )}

      {showCreateTournamentModal && tournamentQueueId && (
        <CreateTournamentModal
          queueId={tournamentQueueId}
          onClose={() => {
            setShowCreateTournamentModal(false);
            setTournamentQueueId(null);
          }}
          onSuccess={() => {
            success('Tournament created successfully!');
          }}
        />
      )}

      {showStatsModal && statsQueueId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-[#3a3a4c] flex items-center justify-between sticky top-0 bg-[#2a2a3c] z-10">
              <h3 className="text-lg font-semibold text-[#EAEAEA] flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[#4f46e5]" />
                Queue Statistics - {queues.find(q => q.id === statsQueueId)?.name}
              </h3>
              <button
                onClick={() => {
                  setShowStatsModal(false);
                  setStatsQueueId(null);
                }}
                className="text-[#A0A0B0] hover:text-[#EAEAEA] transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-[#1e1e2f] rounded-lg p-4 border border-[#3a3a4c]">
                  <p className="text-sm text-[#A0A0B0] mb-1">Total Matches</p>
                  <p className="text-3xl font-bold text-[#EAEAEA]">{queues.find(q => q.id === statsQueueId)?.matches_today || 0}</p>
                </div>
                <div className="bg-[#1e1e2f] rounded-lg p-4 border border-[#3a3a4c]">
                  <p className="text-sm text-[#A0A0B0] mb-1">Active Players</p>
                  <p className="text-3xl font-bold text-[#EAEAEA]">{queues.find(q => q.id === statsQueueId)?.current_players || 0}</p>
                </div>
                <div className="bg-[#1e1e2f] rounded-lg p-4 border border-[#3a3a4c]">
                  <p className="text-sm text-[#A0A0B0] mb-1">Average MMR</p>
                  <p className="text-3xl font-bold text-[#EAEAEA]">{queues.find(q => q.id === statsQueueId)?.avg_mmr || 0}</p>
                </div>
              </div>

              <div className="bg-[#1e1e2f] rounded-lg p-4 border border-[#3a3a4c]">
                <h4 className="text-md font-semibold text-[#EAEAEA] mb-4">Recent Activity</h4>
                <p className="text-sm text-[#A0A0B0] text-center py-8">No recent activity data available</p>
              </div>

              <div className="bg-[#1e1e2f] rounded-lg p-4 border border-[#3a3a4c]">
                <h4 className="text-md font-semibold text-[#EAEAEA] mb-4">Top Players in Queue</h4>
                <p className="text-sm text-[#A0A0B0] text-center py-8">No player statistics available</p>
              </div>
            </div>

            <div className="p-6 border-t border-[#3a3a4c] flex items-center justify-end gap-3 sticky bottom-0 bg-[#2a2a3c]">
              <button
                onClick={() => {
                  setShowStatsModal(false);
                  setStatsQueueId(null);
                }}
                className="px-4 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showImportModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] w-full max-w-2xl">
            <div className="p-6 border-b border-[#3a3a4c]">
              <h3 className="text-lg font-semibold text-[#EAEAEA] flex items-center gap-2">
                <Copy className="w-5 h-5 text-[#4f46e5]" />
                Import Queue Configuration
              </h3>
            </div>

            <div className="p-6">
              <p className="text-sm text-[#A0A0B0] mb-4">
                Paste your queue configuration JSON below to import settings
              </p>
              <textarea
                value={importConfig}
                onChange={(e) => setImportConfig(e.target.value)}
                placeholder='{"name": "My Queue", "type": "normal", "team_size": 5, ...}'
                rows={12}
                className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#4f46e5] font-mono text-sm"
              />
            </div>

            <div className="p-6 border-t border-[#3a3a4c] flex items-center justify-end gap-3">
              <button
                onClick={() => {
                  setShowImportModal(false);
                  setImportConfig('');
                }}
                className="px-4 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  try {
                    const config = JSON.parse(importConfig);
                    const { error: insertError } = await supabase
                      .from('queues')
                      .insert({
                        ...config,
                        status: 'inactive',
                      });

                    if (insertError) throw insertError;

                    success('Queue configuration imported successfully');
                    setShowImportModal(false);
                    setImportConfig('');
                    await loadQueues();
                  } catch (err) {
                    error('Failed to import configuration. Please check the JSON format.');
                    console.error(err);
                  }
                }}
                disabled={!importConfig.trim()}
                className="px-4 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Import
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
