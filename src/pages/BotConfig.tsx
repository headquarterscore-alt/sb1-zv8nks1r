import { Save, Settings, Trash2, AlertTriangle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast/ToastContainer';

interface BotConfig {
  id: string;
  admin_role_ids: string[];
  moderator_role_ids: string[];
  queue_manager_role_ids: string[];
  spectator_role_id: string | null;
  banned_role_id: string | null;
  results_channel_id: string | null;
  staff_results_channel_id: string | null;
  staff_channel_id: string | null;
  anticheat_enabled: boolean;
  anticheat_channel_id: string | null;
  anticheat_min_account_age: number;
  anticheat_flag_streak_threshold: number;
  anticheat_auto_ban_threshold: number;
  anticheat_majority_timeout_enabled: boolean;
  anticheat_majority_timeout_minutes: number;
  anticheat_majority_alert_role_id: string | null;
  anticheat_track_minority_votes: boolean;
  anticheat_minority_alert_role_id: string | null;
  show_mmr_in_nickname: boolean;
  mmr_nickname_format: string;
  show_rank_emoji_in_nickname: boolean;
  challonge_api_key: string | null;
}

export default function BotConfig() {
  const [config, setConfig] = useState<BotConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [queues, setQueues] = useState<any[]>([]);
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetType, setResetType] = useState<'all' | 'mmr' | 'player'>('all');
  const [selectedQueues, setSelectedQueues] = useState<string[]>([]);
  const [playerDiscordId, setPlayerDiscordId] = useState('');
  const [resetting, setResetting] = useState(false);
  const { toasts, removeToast, success, error } = useToast();

  useEffect(() => {
    loadConfig();
    loadQueues();
  }, []);

  async function loadConfig() {
    try {
      setLoading(true);
      const { data, error: fetchError } = await supabase
        .from('bot_configuration')
        .select('*')
        .limit(1)
        .maybeSingle();

      if (fetchError) throw fetchError;
      if (data) setConfig(data);
    } catch (err) {
      error('Failed to load bot configuration');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function loadQueues() {
    try {
      const { data, error: fetchError } = await supabase
        .from('queues')
        .select('id, name, type, sharedstatsname')
        .order('name');

      if (fetchError) throw fetchError;
      setQueues(data || []);
    } catch (err) {
      console.error('Failed to load queues:', err);
    }
  }

  async function saveConfig() {
    if (!config) return;

    try {
      setSaving(true);
      const { error: updateError } = await supabase
        .from('bot_configuration')
        .update({
          ...config,
          updated_at: new Date().toISOString(),
        })
        .eq('id', config.id);

      if (updateError) throw updateError;

      success('Bot configuration saved successfully');
    } catch (err) {
      error('Failed to save configuration');
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  async function handleReset() {
    if (resetType === 'player' && !playerDiscordId.trim()) {
      error('Please enter a player Discord ID');
      return;
    }

    if (resetType === 'mmr' && selectedQueues.length === 0) {
      error('Please select at least one queue');
      return;
    }

    const confirmMessage =
      resetType === 'all'
        ? selectedQueues.length === 0
          ? 'Reset ALL stats (wins, losses, matches) for ALL queues?'
          : 'Reset ALL stats (wins, losses, matches) for the selected queue?'
        : resetType === 'mmr'
        ? `Reset MMR/ELO only for ${selectedQueues.length} queue(s)?`
        : selectedQueues.length === 0
        ? `Reset all data for player ${playerDiscordId} across ALL queues?`
        : `Reset data for player ${playerDiscordId} in the selected queue?`;

    if (!confirm(`${confirmMessage}\n\nThis action cannot be undone!`)) return;

    try {
      setResetting(true);

      if (resetType === 'player') {
        if (selectedQueues.length === 0) {
          const { error: statsError } = await supabase
            .from('player_stats')
            .delete()
            .eq('player_id', playerDiscordId);

          if (statsError) throw statsError;

          const { error: queuePlayerError } = await supabase
            .from('queue_players')
            .delete()
            .eq('player_id', playerDiscordId);

          if (queuePlayerError) throw queuePlayerError;

          success(`Player ${playerDiscordId} data reset from all queues`);
        } else {
          const { error: statsError } = await supabase
            .from('player_stats')
            .delete()
            .eq('player_id', playerDiscordId)
            .eq('queue_id', selectedQueues[0]);

          if (statsError) throw statsError;

          const { error: queuePlayerError } = await supabase
            .from('queue_players')
            .delete()
            .eq('player_id', playerDiscordId)
            .eq('queue_id', selectedQueues[0]);

          if (queuePlayerError) throw queuePlayerError;

          const queueName = queues.find((q) => q.id === selectedQueues[0])?.name || 'selected queue';
          success(`Player ${playerDiscordId} data reset from ${queueName}`);
        }
      } else if (resetType === 'all') {
        if (selectedQueues.length === 0) {
          const { error: statsError } = await supabase
            .from('player_stats')
            .delete()
            .neq('id', '00000000-0000-0000-0000-000000000000');

          if (statsError) throw statsError;

          success('All stats reset for all queues');
        } else {
          const { error: statsError } = await supabase
            .from('player_stats')
            .delete()
            .eq('queue_id', selectedQueues[0]);

          if (statsError) throw statsError;

          const queueName = queues.find((q) => q.id === selectedQueues[0])?.name || 'selected queue';
          success(`All stats reset for ${queueName}`);
        }
      } else if (resetType === 'mmr') {
        for (const queueId of selectedQueues) {
          const { data: queueData } = await supabase
            .from('queues')
            .select('starting_mmr_default')
            .eq('id', queueId)
            .single();

          const defaultMMR = queueData?.starting_mmr_default || 1000;

          const { error: mmrError } = await supabase
            .from('player_stats')
            .update({ mmr: defaultMMR })
            .eq('queue_id', queueId);

          if (mmrError) throw mmrError;
        }

        success(`MMR reset for ${selectedQueues.length} queue(s)`);
      }

      const logDescription =
        resetType === 'player'
          ? selectedQueues.length === 0
            ? `Stats reset: player ${playerDiscordId} from all queues`
            : `Stats reset: player ${playerDiscordId} from ${queues.find((q) => q.id === selectedQueues[0])?.name || 'queue'}`
          : resetType === 'all'
          ? selectedQueues.length === 0
            ? 'Stats reset: all stats for all queues'
            : `Stats reset: all stats for ${queues.find((q) => q.id === selectedQueues[0])?.name || 'queue'}`
          : `Stats reset: ${resetType} - ${selectedQueues.length} queue(s)`;

      await supabase.from('activity_log').insert({
        event_type: 'update',
        description: logDescription,
        icon: 'Trash2',
        color: 'red',
      });

      setShowResetModal(false);
      setSelectedQueues([]);
      setPlayerDiscordId('');
    } catch (err: any) {
      error(err.message || 'Failed to reset stats');
      console.error(err);
    } finally {
      setResetting(false);
    }
  }

  if (loading || !config) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-[#A0A0B0]">Loading configuration...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#EAEAEA] mb-2">Bot Configuration</h1>
          <p className="text-[#A0A0B0]">Configure global bot settings and permissions</p>
        </div>
        <button
          onClick={saveConfig}
          disabled={saving}
          className="px-4 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Configuration'}
        </button>
      </div>

      <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-5">
        <div className="flex items-center gap-2 mb-4">
          <Settings className="w-5 h-5 text-[#4f46e5]" />
          <h3 className="text-lg font-semibold text-[#EAEAEA]">Staff Roles</h3>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">
              Admin Role IDs
              <span className="text-[#A0A0B0] font-normal ml-2">(comma-separated)</span>
            </label>
            <input
              type="text"
              value={config.admin_role_ids?.join(', ') || ''}
              onChange={(e) => setConfig({
                ...config,
                admin_role_ids: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
              })}
              placeholder="Role IDs with full admin access"
              className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">
              Moderator Role IDs
              <span className="text-[#A0A0B0] font-normal ml-2">(comma-separated)</span>
            </label>
            <input
              type="text"
              value={config.moderator_role_ids?.join(', ') || ''}
              onChange={(e) => setConfig({
                ...config,
                moderator_role_ids: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
              })}
              placeholder="Role IDs with moderation access"
              className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">
              Queue Manager Role IDs
              <span className="text-[#A0A0B0] font-normal ml-2">(comma-separated)</span>
            </label>
            <input
              type="text"
              value={config.queue_manager_role_ids?.join(', ') || ''}
              onChange={(e) => setConfig({
                ...config,
                queue_manager_role_ids: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
              })}
              placeholder="Role IDs that can manage queues"
              className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
            />
          </div>
        </div>
      </div>

      <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-5">
        <div className="flex items-center gap-2 mb-4">
          <Settings className="w-5 h-5 text-[#4f46e5]" />
          <h3 className="text-lg font-semibold text-[#EAEAEA]">Player Roles</h3>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Spectator Role ID</label>
            <input
              type="text"
              value={config.spectator_role_id || ''}
              onChange={(e) => setConfig({ ...config, spectator_role_id: e.target.value })}
              placeholder="Role that can spectate matches"
              className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
            />
            <p className="text-xs text-[#A0A0B0] mt-1">Players with this role can spectate matches</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Banned Role ID</label>
            <input
              type="text"
              value={config.banned_role_id || ''}
              onChange={(e) => setConfig({ ...config, banned_role_id: e.target.value })}
              placeholder="Role banned from queues"
              className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
            />
            <p className="text-xs text-[#A0A0B0] mt-1">Players with this role cannot join queues</p>
          </div>
        </div>
      </div>

      <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-5">
        <div className="flex items-center gap-2 mb-4">
          <Settings className="w-5 h-5 text-[#4f46e5]" />
          <h3 className="text-lg font-semibold text-[#EAEAEA]">Channel Settings</h3>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Results Channel ID</label>
            <input
              type="text"
              value={config.results_channel_id || ''}
              onChange={(e) => setConfig({ ...config, results_channel_id: e.target.value })}
              placeholder="Channel for public match results"
              className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Staff Results Channel ID</label>
            <input
              type="text"
              value={config.staff_results_channel_id || ''}
              onChange={(e) => setConfig({ ...config, staff_results_channel_id: e.target.value })}
              placeholder="Channel for staff-only results"
              className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Staff Channel ID</label>
            <input
              type="text"
              value={config.staff_channel_id || ''}
              onChange={(e) => setConfig({ ...config, staff_channel_id: e.target.value })}
              placeholder="General staff communication channel"
              className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
            />
          </div>
        </div>
      </div>

      <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-[#4f46e5]" />
            <div>
              <h3 className="text-lg font-semibold text-[#EAEAEA]">Anti-Cheat System</h3>
              <p className="text-sm text-[#A0A0B0]">Detect and prevent suspicious player behavior</p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={config.anticheat_enabled}
              onChange={(e) => setConfig({ ...config, anticheat_enabled: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-14 h-7 bg-[#3a3a4c] peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#4f46e5]/20 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-[#4f46e5]"></div>
          </label>
        </div>

        {config.anticheat_enabled && (
          <div className="space-y-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Anti-Cheat Channel ID</label>
              <input
                type="text"
                value={config.anticheat_channel_id || ''}
                onChange={(e) => setConfig({ ...config, anticheat_channel_id: e.target.value })}
                placeholder="Channel for anti-cheat alerts"
                className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Min Account Age (days)</label>
                <input
                  type="number"
                  min="0"
                  value={config.anticheat_min_account_age}
                  onChange={(e) => setConfig({ ...config, anticheat_min_account_age: parseInt(e.target.value) || 0 })}
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
                <p className="text-xs text-[#A0A0B0] mt-1">Flag accounts younger than this</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Win Streak Threshold</label>
                <input
                  type="number"
                  min="1"
                  value={config.anticheat_flag_streak_threshold}
                  onChange={(e) => setConfig({ ...config, anticheat_flag_streak_threshold: parseInt(e.target.value) || 5 })}
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
                <p className="text-xs text-[#A0A0B0] mt-1">Flag streaks over this number</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Auto-Ban Threshold</label>
                <input
                  type="number"
                  min="1"
                  value={config.anticheat_auto_ban_threshold}
                  onChange={(e) => setConfig({ ...config, anticheat_auto_ban_threshold: parseInt(e.target.value) || 5 })}
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
                <p className="text-xs text-[#A0A0B0] mt-1">Auto-ban after this many flags</p>
              </div>
            </div>

            <div className="bg-[#2a2a3c] rounded-lg p-4 mt-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h4 className="text-md font-semibold text-[#EAEAEA]">Voting Majority Timeout Alert</h4>
                  <p className="text-xs text-[#A0A0B0] mt-1">Alert if majority is not reached after specified time</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.anticheat_majority_timeout_enabled}
                    onChange={(e) => setConfig({ ...config, anticheat_majority_timeout_enabled: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-[#3a3a4c] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:start-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#4f46e5]"></div>
                </label>
              </div>

              {config.anticheat_majority_timeout_enabled && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Timeout Minutes</label>
                    <input
                      type="number"
                      min="1"
                      value={config.anticheat_majority_timeout_minutes}
                      onChange={(e) => setConfig({ ...config, anticheat_majority_timeout_minutes: parseInt(e.target.value) || 5 })}
                      className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                    />
                    <p className="text-xs text-[#A0A0B0] mt-1">Countdown starts after first vote</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Alert Role ID</label>
                    <input
                      type="text"
                      value={config.anticheat_majority_alert_role_id || ''}
                      onChange={(e) => setConfig({ ...config, anticheat_majority_alert_role_id: e.target.value })}
                      placeholder="Role to alert on timeout"
                      className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                    />
                    <p className="text-xs text-[#A0A0B0] mt-1">Role pinged when timeout occurs</p>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-[#2a2a3c] rounded-lg p-4 mt-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h4 className="text-md font-semibold text-[#EAEAEA]">Track Minority Votes</h4>
                  <p className="text-xs text-[#A0A0B0] mt-1">Alert when users vote against the majority</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.anticheat_track_minority_votes}
                    onChange={(e) => setConfig({ ...config, anticheat_track_minority_votes: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-[#3a3a4c] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:start-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#4f46e5]"></div>
                </label>
              </div>

              {config.anticheat_track_minority_votes && (
                <div>
                  <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Alert Role ID</label>
                  <input
                    type="text"
                    value={config.anticheat_minority_alert_role_id || ''}
                    onChange={(e) => setConfig({ ...config, anticheat_minority_alert_role_id: e.target.value })}
                    placeholder="Role to alert for minority votes"
                    className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                  />
                  <p className="text-xs text-[#A0A0B0] mt-1">Role pinged when minority voting detected</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-5">
        <div className="flex items-center gap-2 mb-4">
          <Settings className="w-5 h-5 text-[#4f46e5]" />
          <h3 className="text-lg font-semibold text-[#EAEAEA]">Display Settings</h3>
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-[#EAEAEA]">Show Rating in Name</label>
              <p className="text-xs text-[#A0A0B0] mt-1">Display player MMR in their Discord nickname</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={config.show_mmr_in_nickname}
                onChange={(e) => setConfig({ ...config, show_mmr_in_nickname: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-[#3a3a4c] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:start-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#4f46e5]"></div>
            </label>
          </div>

          {config.show_mmr_in_nickname && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">MMR Nickname Format</label>
                <input
                  type="text"
                  value={config.mmr_nickname_format}
                  onChange={(e) => setConfig({ ...config, mmr_nickname_format: e.target.value })}
                  placeholder="e.g., [MMR] or (MMR)"
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
                <p className="text-xs text-[#A0A0B0] mt-1">Use 'MMR' as placeholder for rating</p>
              </div>

              <div className="flex items-center">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.show_rank_emoji_in_nickname}
                    onChange={(e) => setConfig({ ...config, show_rank_emoji_in_nickname: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <div>
                    <span className="text-sm text-[#EAEAEA]">Show Rank Emoji</span>
                    <p className="text-xs text-[#A0A0B0]">Add rank emoji to nickname</p>
                  </div>
                </label>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-5">
        <div className="flex items-center gap-2 mb-4">
          <Settings className="w-5 h-5 text-[#4f46e5]" />
          <div>
            <h3 className="text-lg font-semibold text-[#EAEAEA]">Tournament Account</h3>
            <p className="text-sm text-[#A0A0B0]">Configure tournament platform credentials</p>
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#EAEAEA] mb-2">
              Challonge API Key
            </label>
            <input
              type="password"
              value={config.challonge_api_key || ''}
              onChange={(e) => setConfig({ ...config, challonge_api_key: e.target.value })}
              placeholder="Enter your Challonge API key"
              className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
            />
            <p className="text-xs text-[#A0A0B0] mt-1">
              Get your API key from{' '}
              <a
                href="https://challonge.com/settings/developer"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#4f46e5] hover:underline"
              >
                Challonge Settings
              </a>
            </p>
          </div>
        </div>
      </div>

      <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-[#ef4444]" />
            <div>
              <h3 className="text-lg font-semibold text-[#EAEAEA]">Stats Reset</h3>
              <p className="text-sm text-[#A0A0B0]">Reset player statistics and MMR</p>
            </div>
          </div>
          <button
            onClick={() => setShowResetModal(true)}
            className="px-4 py-2 bg-[#ef4444] hover:bg-[#dc2626] text-white rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Reset Stats
          </button>
        </div>
        <div className="bg-[#1e1e2f] rounded-lg p-4 border border-[#3a3a4c]">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#f59e0b] mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm text-[#EAEAEA] font-medium">Danger Zone</p>
              <p className="text-xs text-[#A0A0B0] mt-1">
                Reset options allow you to clear player statistics, MMR, or specific player data.
                These actions cannot be undone.
              </p>
            </div>
          </div>
        </div>
      </div>

      {showResetModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-[#EAEAEA]">Reset Stats</h2>
              <button
                onClick={() => {
                  setShowResetModal(false);
                  setSelectedQueues([]);
                  setPlayerDiscordId('');
                }}
                className="text-[#A0A0B0] hover:text-[#EAEAEA]"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-3">Reset Type</label>
                <div className="space-y-2">
                  <label className="flex items-start p-3 border-2 rounded-lg cursor-pointer transition-all bg-[#1e1e2f] hover:border-[#4f46e5] border-[#3a3a4c]">
                    <input
                      type="radio"
                      name="resetType"
                      value="all"
                      checked={resetType === 'all'}
                      onChange={(e) => setResetType(e.target.value as any)}
                      className="mt-1 mr-3"
                    />
                    <div>
                      <div className="text-[#EAEAEA] font-medium">Reset All Stats</div>
                      <div className="text-xs text-[#A0A0B0] mt-1">
                        Delete all player statistics including wins, losses, and match history for selected queues
                      </div>
                    </div>
                  </label>

                  <label className="flex items-start p-3 border-2 rounded-lg cursor-pointer transition-all bg-[#1e1e2f] hover:border-[#4f46e5] border-[#3a3a4c]">
                    <input
                      type="radio"
                      name="resetType"
                      value="mmr"
                      checked={resetType === 'mmr'}
                      onChange={(e) => setResetType(e.target.value as any)}
                      className="mt-1 mr-3"
                    />
                    <div>
                      <div className="text-[#EAEAEA] font-medium">Reset MMR Only</div>
                      <div className="text-xs text-[#A0A0B0] mt-1">
                        Reset player MMR/ELO to default values for selected queues. Keeps match history.
                      </div>
                    </div>
                  </label>

                  <label className="flex items-start p-3 border-2 rounded-lg cursor-pointer transition-all bg-[#1e1e2f] hover:border-[#4f46e5] border-[#3a3a4c]">
                    <input
                      type="radio"
                      name="resetType"
                      value="player"
                      checked={resetType === 'player'}
                      onChange={(e) => setResetType(e.target.value as any)}
                      className="mt-1 mr-3"
                    />
                    <div>
                      <div className="text-[#EAEAEA] font-medium">Reset Specific Player</div>
                      <div className="text-xs text-[#A0A0B0] mt-1">
                        Delete all data for a specific player across all queues
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              {resetType === 'player' && (
                <div>
                  <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Player Discord ID</label>
                  <input
                    type="text"
                    value={playerDiscordId}
                    onChange={(e) => setPlayerDiscordId(e.target.value)}
                    placeholder="Enter Discord user ID"
                    className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">
                  {resetType === 'all' ? 'Select Queue (Optional - All if none selected)' : resetType === 'player' ? 'Select Queue (Shared Stats Name)' : 'Select Queues'}
                </label>
                <div className="max-h-64 overflow-y-auto space-y-2 bg-[#1e1e2f] rounded-lg p-3 border border-[#3a3a4c]">
                  {resetType === 'all' || resetType === 'player' ? (
                    <>
                      <label className="flex items-start p-2 hover:bg-[#2a2a3c] rounded cursor-pointer">
                        <input
                          type="radio"
                          name={resetType === 'player' ? 'playerQueue' : 'allStatsQueue'}
                          value=""
                          checked={selectedQueues.length === 0}
                          onChange={() => setSelectedQueues([])}
                          className="mt-1 mr-3"
                        />
                        <div>
                          <span className="text-sm text-[#EAEAEA] font-medium">All Queues</span>
                          <p className="text-xs text-[#A0A0B0]">
                            {resetType === 'player' ? 'Delete player data from all queues' : 'Reset all stats for all queues'}
                          </p>
                        </div>
                      </label>
                      <div className="border-t border-[#3a3a4c] my-2"></div>
                      {queues.map((queue) => (
                        <label key={queue.id} className="flex items-start p-2 hover:bg-[#2a2a3c] rounded cursor-pointer">
                          <input
                            type="radio"
                            name={resetType === 'player' ? 'playerQueue' : 'allStatsQueue'}
                            value={queue.id}
                            checked={selectedQueues.length === 1 && selectedQueues[0] === queue.id}
                            onChange={() => setSelectedQueues([queue.id])}
                            className="mt-1 mr-3"
                          />
                          <div className="flex-1">
                            <span className="text-sm text-[#EAEAEA]">{queue.name}</span>
                            <span className="text-xs text-[#A0A0B0] ml-2">({queue.type})</span>
                            {queue.sharedstatsname && (
                              <p className="text-xs text-[#4f46e5] mt-0.5">Shared Stats: {queue.sharedstatsname}</p>
                            )}
                          </div>
                        </label>
                      ))}
                    </>
                  ) : (
                    <>
                      <label className="flex items-center gap-2 cursor-pointer p-2 hover:bg-[#2a2a3c] rounded">
                        <input
                          type="checkbox"
                          checked={selectedQueues.length === queues.length}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedQueues(queues.map((q) => q.id));
                            } else {
                              setSelectedQueues([]);
                            }
                          }}
                          className="w-4 h-4"
                        />
                        <span className="text-sm text-[#EAEAEA] font-medium">Select All</span>
                      </label>
                      <div className="border-t border-[#3a3a4c] my-2"></div>
                      {queues.map((queue) => (
                        <label key={queue.id} className="flex items-start gap-2 cursor-pointer p-2 hover:bg-[#2a2a3c] rounded">
                          <input
                            type="checkbox"
                            checked={selectedQueues.includes(queue.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedQueues([...selectedQueues, queue.id]);
                              } else {
                                setSelectedQueues(selectedQueues.filter((id) => id !== queue.id));
                              }
                            }}
                            className="w-4 h-4 mt-1"
                          />
                          <div className="flex-1">
                            <span className="text-sm text-[#EAEAEA]">{queue.name}</span>
                            <span className="text-xs text-[#A0A0B0] ml-2">({queue.type})</span>
                            {queue.sharedstatsname && (
                              <p className="text-xs text-[#4f46e5] mt-0.5">Shared Stats: {queue.sharedstatsname}</p>
                            )}
                          </div>
                        </label>
                      ))}
                    </>
                  )}
                </div>
                <p className="text-xs text-[#A0A0B0] mt-2">
                  {resetType === 'all'
                    ? selectedQueues.length === 0
                      ? 'Will reset all stats for all queues'
                      : 'Will reset all stats for selected queue only'
                    : resetType === 'player'
                    ? selectedQueues.length === 0
                      ? 'Will remove player from all queues'
                      : 'Will remove player from selected queue only'
                    : `${selectedQueues.length} queue(s) selected`}
                </p>
              </div>

              <div className="bg-[#ef4444]/10 border border-[#ef4444] rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-[#ef4444] mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-[#ef4444] font-medium">Warning: This action cannot be undone</p>
                    <p className="text-xs text-[#ef4444]/80 mt-1">
                      All selected data will be permanently deleted from the database.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => {
                    setShowResetModal(false);
                    setSelectedQueues([]);
                    setPlayerDiscordId('');
                  }}
                  className="flex-1 px-4 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReset}
                  disabled={resetting || (resetType !== 'player' && selectedQueues.length === 0) || (resetType === 'player' && !playerDiscordId.trim())}
                  className="flex-1 px-4 py-2 bg-[#ef4444] hover:bg-[#dc2626] text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  {resetting ? 'Resetting...' : 'Reset Stats'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
