import { Copy, X, Eye, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Queue } from '../../types/queue';

interface CopySettingsModalProps {
  sourceQueue: Queue;
  onClose: () => void;
  onCopy: (targetIds: string[], settings: string[], createNew: boolean, newName?: string) => void;
}

export default function CopySettingsModal({ sourceQueue, onClose, onCopy }: CopySettingsModalProps) {
  const [queues, setQueues] = useState<Queue[]>([]);
  const [selectedQueues, setSelectedQueues] = useState<string[]>([]);
  const [createNew, setCreateNew] = useState(false);
  const [newQueueName, setNewQueueName] = useState(`${sourceQueue.name} (Copy)`);
  const [selectedSettings, setSelectedSettings] = useState<string[]>([
    'mmr',
    'advanced',
    'display',
    'requirements',
    'voice',
    'tournament',
    'embed',
    'tier_roles',
  ]);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    loadQueues();
  }, []);

  async function loadQueues() {
    try {
      const { data, error } = await supabase
        .from('queues')
        .select('*')
        .neq('id', sourceQueue.id)
        .order('name');

      if (error) throw error;
      setQueues(data || []);
    } catch (err) {
      console.error('Failed to load queues:', err);
    }
  }

  function toggleQueue(queueId: string) {
    if (selectedQueues.includes(queueId)) {
      setSelectedQueues(selectedQueues.filter((id) => id !== queueId));
    } else {
      setSelectedQueues([...selectedQueues, queueId]);
    }
  }

  function toggleSetting(setting: string) {
    if (selectedSettings.includes(setting)) {
      setSelectedSettings(selectedSettings.filter((s) => s !== setting));
    } else {
      setSelectedSettings([...selectedSettings, setting]);
    }
  }

  function handleCopy() {
    if (!createNew && selectedQueues.length === 0) {
      alert('Please select at least one target queue or choose to create a new queue');
      return;
    }

    if (selectedSettings.length === 0) {
      alert('Please select at least one setting category to copy');
      return;
    }

    onCopy(selectedQueues, selectedSettings, createNew, createNew ? newQueueName : undefined);
  }

  const settingsOptions = [
    {
      id: 'mmr',
      name: 'MMR Configuration',
      description: 'Starting MMR, variance, win/loss deltas, underdog bonus',
    },
    {
      id: 'advanced',
      name: 'Advanced Features',
      description: 'Placement matches, win streaks, MMR decay',
    },
    {
      id: 'display',
      name: 'Display Options',
      description: 'Nickname format, tier emoji, update frequency',
    },
    {
      id: 'requirements',
      name: 'Requirements & Security',
      description: 'Role requirements, account age, cooldowns',
    },
    {
      id: 'voice',
      name: 'Voice & Channel Settings',
      description: 'Auto voice channels, text channels, spectators',
    },
    {
      id: 'tournament',
      name: 'Tournament Integration',
      description: 'MMR multipliers, finals/semis bonuses',
    },
    {
      id: 'embed',
      name: 'Embed Customization',
      description: 'Title, description, colors, images, fields',
    },
    {
      id: 'tier_roles',
      name: 'Tier Roles Configuration',
      description: 'Auto-role assignment, tier ranges',
    },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] w-full max-w-3xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-[#3a3a4c]">
          <div className="flex items-center gap-3">
            <Copy className="w-6 h-6 text-[#4f46e5]" />
            <div>
              <h2 className="text-xl font-semibold text-[#EAEAEA]">Copy Queue Settings</h2>
              <p className="text-sm text-[#A0A0B0]">From: {sourceQueue.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#3a3a4c] rounded transition-colors text-[#A0A0B0] hover:text-[#EAEAEA]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div>
            <h3 className="text-md font-semibold text-[#EAEAEA] mb-3">Copy To:</h3>

            <div className="mb-4">
              <label className="flex items-center gap-3 p-3 bg-[#1e1e2f] rounded-lg border border-[#3a3a4c] cursor-pointer hover:border-[#4f46e5] transition-colors">
                <input
                  type="checkbox"
                  checked={createNew}
                  onChange={(e) => setCreateNew(e.target.checked)}
                  className="w-4 h-4 rounded border-[#3a3a4c] text-[#4f46e5] focus:ring-[#4f46e5]"
                />
                <div className="flex-1">
                  <p className="font-medium text-[#EAEAEA]">Create New Queue</p>
                  {createNew && (
                    <input
                      type="text"
                      value={newQueueName}
                      onChange={(e) => setNewQueueName(e.target.value)}
                      placeholder="New queue name"
                      className="mt-2 w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                      onClick={(e) => e.stopPropagation()}
                    />
                  )}
                </div>
              </label>
            </div>

            {!createNew && (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {queues.length === 0 ? (
                  <p className="text-sm text-[#A0A0B0] text-center py-4">No other queues available</p>
                ) : (
                  queues.map((queue) => (
                    <label
                      key={queue.id}
                      className="flex items-center gap-3 p-3 bg-[#1e1e2f] rounded-lg border border-[#3a3a4c] cursor-pointer hover:border-[#4f46e5] transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={selectedQueues.includes(queue.id)}
                        onChange={() => toggleQueue(queue.id)}
                        className="w-4 h-4 rounded border-[#3a3a4c] text-[#4f46e5] focus:ring-[#4f46e5]"
                      />
                      <div className="flex-1">
                        <p className="font-medium text-[#EAEAEA]">{queue.name}</p>
                        <p className="text-xs text-[#A0A0B0]">
                          {queue.sharedstatsname ? `📊 ${queue.sharedstatsname} • ` : ''}{queue.type}
                        </p>
                      </div>
                    </label>
                  ))
                )}
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-md font-semibold text-[#EAEAEA]">Select Settings to Copy:</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedSettings(settingsOptions.map((s) => s.id))}
                  className="text-xs text-[#4f46e5] hover:text-[#4338ca]"
                >
                  Select All
                </button>
                <span className="text-[#A0A0B0]">•</span>
                <button
                  onClick={() => setSelectedSettings([])}
                  className="text-xs text-[#4f46e5] hover:text-[#4338ca]"
                >
                  Deselect All
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {settingsOptions.map((option) => (
                <label
                  key={option.id}
                  className="flex items-start gap-3 p-3 bg-[#1e1e2f] rounded-lg border border-[#3a3a4c] cursor-pointer hover:border-[#4f46e5] transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selectedSettings.includes(option.id)}
                    onChange={() => toggleSetting(option.id)}
                    className="w-4 h-4 mt-0.5 rounded border-[#3a3a4c] text-[#4f46e5] focus:ring-[#4f46e5]"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-[#EAEAEA]">{option.name}</p>
                    <p className="text-xs text-[#A0A0B0]">{option.description}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="bg-[#1e1e2f] rounded-lg border border-[#3a3a4c] p-4">
            <h4 className="text-sm font-semibold text-[#EAEAEA] mb-2">Summary</h4>
            <div className="text-sm text-[#A0A0B0] space-y-1">
              <p>
                Copying <span className="text-[#4f46e5] font-medium">{selectedSettings.length}</span> setting
                categories
              </p>
              <p>
                To{' '}
                <span className="text-[#4f46e5] font-medium">
                  {createNew ? '1 new queue' : `${selectedQueues.length} existing queue${selectedQueues.length !== 1 ? 's' : ''}`}
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-[#3a3a4c] flex justify-between items-center">
          <button
            onClick={() => setShowPreview(true)}
            disabled={selectedSettings.length === 0}
            className="px-4 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            <Eye className="w-4 h-4" />
            Preview Changes
          </button>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleCopy}
              className="px-4 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <Copy className="w-4 h-4" />
              Copy Settings
            </button>
          </div>
        </div>
      </div>

      {showPreview && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] w-full max-w-2xl max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-[#3a3a4c]">
              <h3 className="text-lg font-semibold text-[#EAEAEA]">Preview Changes</h3>
              <button
                onClick={() => setShowPreview(false)}
                className="p-2 hover:bg-[#3a3a4c] rounded transition-colors text-[#A0A0B0] hover:text-[#EAEAEA]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="flex-1 bg-[#1e1e2f] rounded-lg p-4 border border-[#3a3a4c]">
                    <p className="text-xs text-[#A0A0B0] mb-1">Source Queue</p>
                    <p className="font-medium text-[#EAEAEA]">{sourceQueue.name}</p>
                    {sourceQueue.sharedstatsname && (
                      <p className="text-sm text-[#A0A0B0]">📊 {sourceQueue.sharedstatsname}</p>
                    )}
                  </div>
                  <ChevronRight className="w-6 h-6 text-[#4f46e5]" />
                  <div className="flex-1 bg-[#1e1e2f] rounded-lg p-4 border border-[#3a3a4c]">
                    <p className="text-xs text-[#A0A0B0] mb-1">
                      Target{createNew ? ' (New)' : ` (${selectedQueues.length})`}
                    </p>
                    <p className="font-medium text-[#EAEAEA]">
                      {createNew ? newQueueName : `${selectedQueues.length} queue${selectedQueues.length !== 1 ? 's' : ''}`}
                    </p>
                  </div>
                </div>

                <div className="bg-[#1e1e2f] rounded-lg p-4 border border-[#3a3a4c]">
                  <p className="text-sm font-semibold text-[#EAEAEA] mb-3">Settings to Copy:</p>
                  <div className="space-y-2">
                    {selectedSettings.map((settingId) => {
                      const option = settingsOptions.find((s) => s.id === settingId);
                      return (
                        <div key={settingId} className="flex items-start gap-2">
                          <span className="text-[#22c55e]">✓</span>
                          <div>
                            <p className="text-sm text-[#EAEAEA]">{option?.name}</p>
                            <p className="text-xs text-[#A0A0B0]">{option?.description}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-[#fef3c7] rounded-lg p-4 border border-[#fbbf24]">
                  <p className="text-sm text-[#92400e] font-medium mb-1">Important Note</p>
                  <p className="text-xs text-[#92400e]">
                    {createNew
                      ? 'A new queue will be created with these settings. Players and match history will not be copied.'
                      : 'Selected settings will overwrite existing configurations in target queues. This action cannot be undone automatically.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-[#3a3a4c] flex justify-end gap-3">
              <button
                onClick={() => setShowPreview(false)}
                className="px-4 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
