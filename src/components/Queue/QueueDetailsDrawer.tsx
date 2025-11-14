import { X, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Queue } from '../../types/queue';

interface QueueDetailsDrawerProps {
  queue: Queue;
  onClose: () => void;
  onUpdate: () => void;
  onDelete: () => void;
}

export default function QueueDetailsDrawer({ queue, onClose, onUpdate, onDelete }: QueueDetailsDrawerProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'players' | 'config' | 'history'>('overview');
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete queue "${queue.name}"? This action cannot be undone.`)) return;

    try {
      setLoading(true);
      const { error } = await supabase.from('queues').delete().eq('id', queue.id);
      if (error) throw error;
      onDelete();
    } catch (err) {
      console.error('Failed to delete queue:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClearQueue = async () => {
    if (!confirm(`Remove all players from queue "${queue.name}"?`)) return;

    try {
      setLoading(true);
      const { error } = await supabase.from('queue_players').delete().eq('queue_id', queue.id);
      if (error) throw error;
      onUpdate();
    } catch (err) {
      console.error('Failed to clear queue:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-end z-50">
      <div className="bg-[#2a2a3c] w-full max-w-2xl h-full overflow-hidden flex flex-col border-l border-[#3a3a4c] animate-slide-in-right">
        <div className="p-6 border-b border-[#3a3a4c] flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-[#EAEAEA]">{queue.name}</h2>
            <p className="text-sm text-[#A0A0B0] mt-1">{queue.type.toUpperCase()} Queue</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-[#3a3a4c] rounded transition-colors text-[#A0A0B0]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex border-b border-[#3a3a4c]">
          {(['overview', 'players', 'config', 'history'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === tab
                  ? 'text-[#4f46e5] border-b-2 border-[#4f46e5] bg-[rgba(79,70,229,0.1)]'
                  : 'text-[#A0A0B0] hover:text-[#EAEAEA] hover:bg-[#3a3a4c]'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div className="bg-[#1e1e2f] rounded-lg p-4">
                <h3 className="text-sm font-medium text-[#A0A0B0] mb-3">Queue Information</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-[#A0A0B0]">Type:</span>
                    <span className="text-[#EAEAEA] font-medium">{queue.type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A0A0B0]">Team Configuration:</span>
                    <span className="text-[#EAEAEA] font-medium">
                      {queue.team_size} × {queue.team_count}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A0A0B0]">Status:</span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      queue.is_locked ? 'bg-[#ef4444] text-white' :
                      queue.status === 'active' ? 'bg-[#22c55e] text-white' :
                      'bg-[#64748b] text-white'
                    }`}>
                      {queue.is_locked ? 'Locked' : queue.status}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A0A0B0]">MMR Range:</span>
                    <span className="text-[#EAEAEA] font-medium">
                      {queue.mmr_min || 'Any'} - {queue.mmr_max || 'Any'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A0A0B0]">Cooldown:</span>
                    <span className="text-[#EAEAEA] font-medium">{queue.cooldown_minutes} minutes</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A0A0B0]">Anonymous Mode:</span>
                    <span className="text-[#EAEAEA] font-medium">{queue.anonymous_mode ? 'Yes' : 'No'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A0A0B0]">Auto Voice:</span>
                    <span className="text-[#EAEAEA] font-medium">{queue.auto_voice_enabled ? 'Enabled' : 'Disabled'}</span>
                  </div>
                </div>
              </div>

              {queue.description && (
                <div className="bg-[#1e1e2f] rounded-lg p-4">
                  <h3 className="text-sm font-medium text-[#A0A0B0] mb-2">Description</h3>
                  <p className="text-[#EAEAEA]">{queue.description}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'players' && (
            <div className="text-center py-12">
              <p className="text-[#A0A0B0]">No players in queue</p>
            </div>
          )}

          {activeTab === 'config' && (
            <div className="text-center py-12">
              <p className="text-[#A0A0B0]">Configuration editing coming soon</p>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="text-center py-12">
              <p className="text-[#A0A0B0]">No match history available</p>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-[#3a3a4c] space-y-3">
          <button
            onClick={handleClearQueue}
            disabled={loading}
            className="w-full px-4 py-2 bg-[#f59e0b] hover:bg-[#d97706] text-white rounded-lg font-medium transition-colors disabled:opacity-50"
          >
            Clear Queue
          </button>
          <button
            onClick={handleDelete}
            disabled={loading}
            className="w-full px-4 py-2 bg-[#ef4444] hover:bg-[#dc2626] text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Delete Queue
          </button>
        </div>
      </div>
    </div>
  );
}
