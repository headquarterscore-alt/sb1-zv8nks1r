import { X, ChevronRight, ChevronLeft } from 'lucide-react';
import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { QueueType } from '../../types/queue';

interface CreateQueueModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

interface QueueFormData {
  name: string;
  sharedstatsname: string;
  team_size: number;
  team_count: number;
  type: QueueType;
  mmr_min: number | null;
  mmr_max: number | null;
  cooldown_minutes: number;
  anonymous_mode: boolean;
  auto_voice_enabled: boolean;
  spectator_enabled: boolean;
}

export default function CreateQueueModal({ onClose, onSuccess }: CreateQueueModalProps) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState<QueueFormData>({
    name: '',
    sharedstatsname: '',
    team_size: 5,
    team_count: 2,
    type: 'normal',
    mmr_min: null,
    mmr_max: null,
    cooldown_minutes: 0,
    anonymous_mode: false,
    auto_voice_enabled: false,
    spectator_enabled: false,
  });

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      setError('Queue name is required');
      return;
    }

    if (formData.type === 'koth' && formData.team_count > 2) {
      setError('King of the Hill queues cannot have more than 2 teams');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const { error: insertError } = await supabase.from('queues').insert({
        name: formData.name,
        sharedstatsname: formData.sharedstatsname || null,
        type: formData.type,
        team_size: formData.team_size,
        team_count: formData.team_count,
        mmr_min: formData.mmr_min,
        mmr_max: formData.mmr_max,
        cooldown_minutes: formData.cooldown_minutes,
        anonymous_mode: formData.anonymous_mode,
        auto_voice_enabled: formData.auto_voice_enabled,
        spectator_enabled: formData.spectator_enabled,
        status: 'active',
        is_locked: false,
      });

      if (insertError) throw insertError;

      await supabase.from('activity_log').insert({
        event_type: 'create',
        description: `Queue "${formData.name}" created`,
        icon: 'Layers',
        color: 'blue',
      });

      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Failed to create queue');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">
                Queue Name <span className="text-[#ef4444]">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                placeholder="e.g., Ranked 5v5"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">
                Shared Stats Name <span className="text-xs text-[#A0A0B0] ml-1">(optional)</span>
              </label>
              <input
                type="text"
                value={formData.sharedstatsname}
                onChange={(e) => setFormData({ ...formData, sharedstatsname: e.target.value })}
                className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                placeholder="e.g., EU-Ranked, Season-3"
              />
              <p className="text-xs text-[#A0A0B0] mt-1">
                Players share stats across queues with the same name
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Team Size</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={formData.team_size}
                  onChange={(e) => setFormData({ ...formData, team_size: parseInt(e.target.value) || 1 })}
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Team Count</label>
                <input
                  type="number"
                  min="2"
                  max={formData.type === 'koth' ? "2" : "4"}
                  value={formData.team_count}
                  onChange={(e) => {
                    const value = parseInt(e.target.value) || 2;
                    if (formData.type === 'koth' && value > 2) {
                      setFormData({ ...formData, team_count: 2 });
                    } else {
                      setFormData({ ...formData, team_count: value });
                    }
                  }}
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
                {formData.type === 'koth' && (
                  <p className="text-xs text-[#f59e0b] mt-1">KOTH queues are limited to 2 teams</p>
                )}
              </div>
            </div>

          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <label className="block text-sm font-medium text-[#EAEAEA] mb-3">Select Queue Type</label>
            {(['normal', 'role', 'team', 'koth'] as QueueType[]).map((type) => (
              <label
                key={type}
                className={`flex items-start p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  formData.type === type
                    ? 'border-[#4f46e5] bg-[rgba(79,70,229,0.1)]'
                    : 'border-[#3a3a4c] hover:border-[#4f46e5]'
                }`}
              >
                <input
                  type="radio"
                  name="queue_type"
                  value={type}
                  checked={formData.type === type}
                  onChange={(e) => {
                    const newType = e.target.value as QueueType;
                    setFormData({
                      ...formData,
                      type: newType,
                      team_count: newType === 'koth' && formData.team_count > 2 ? 2 : formData.team_count
                    });
                  }}
                  className="mt-1 mr-3"
                />
                <div>
                  <p className="font-medium text-[#EAEAEA] mb-1">
                    {type === 'koth' ? 'King of the Hill' : type.charAt(0).toUpperCase() + type.slice(1)} Queue
                  </p>
                  <p className="text-sm text-[#A0A0B0]">
                    {type === 'normal' && 'Players join individually or by team, auto-balanced'}
                    {type === 'role' && 'Players select roles (Tank/DPS/Support), balanced by role'}
                    {type === 'team' && 'Players join pre-defined teams'}
                    {type === 'koth' && 'Winner stays, loser rotates out for next challenger'}
                  </p>
                </div>
              </label>
            ))}
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Min MMR (Optional)</label>
                <input
                  type="number"
                  value={formData.mmr_min || ''}
                  onChange={(e) => setFormData({ ...formData, mmr_min: e.target.value ? parseInt(e.target.value) : null })}
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                  placeholder="1000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Max MMR (Optional)</label>
                <input
                  type="number"
                  value={formData.mmr_max || ''}
                  onChange={(e) => setFormData({ ...formData, mmr_max: e.target.value ? parseInt(e.target.value) : null })}
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                  placeholder="2000"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Cooldown (minutes)</label>
              <input
                type="number"
                min="0"
                value={formData.cooldown_minutes}
                onChange={(e) => setFormData({ ...formData, cooldown_minutes: parseInt(e.target.value) || 0 })}
                className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
              />
            </div>

            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.anonymous_mode}
                  onChange={(e) => setFormData({ ...formData, anonymous_mode: e.target.checked })}
                  className="w-5 h-5"
                />
                <span className="text-[#EAEAEA]">Anonymous mode (hide player names)</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.auto_voice_enabled}
                  onChange={(e) => setFormData({ ...formData, auto_voice_enabled: e.target.checked })}
                  className="w-5 h-5"
                />
                <span className="text-[#EAEAEA]">Enable auto voice channels</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.spectator_enabled}
                  onChange={(e) => setFormData({ ...formData, spectator_enabled: e.target.checked })}
                  className="w-5 h-5"
                />
                <span className="text-[#EAEAEA]">Enable spectator access</span>
              </label>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-[#EAEAEA] mb-4">Review & Create</h3>
            <div className="bg-[#1e1e2f] rounded-lg p-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-[#A0A0B0]">Name:</span>
                <span className="text-[#EAEAEA] font-medium">{formData.name}</span>
              </div>
              {formData.sharedstatsname && (
                <div className="flex justify-between">
                  <span className="text-[#A0A0B0]">Shared Stats:</span>
                  <span className="text-[#EAEAEA] font-medium">📊 {formData.sharedstatsname}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#A0A0B0]">Type:</span>
                <span className="text-[#EAEAEA] font-medium">{formData.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A0A0B0]">Team Config:</span>
                <span className="text-[#EAEAEA] font-medium">
                  {formData.team_size} × {formData.team_count}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A0A0B0]">MMR Range:</span>
                <span className="text-[#EAEAEA] font-medium">
                  {formData.mmr_min || 'Any'} - {formData.mmr_max || 'Any'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A0A0B0]">Cooldown:</span>
                <span className="text-[#EAEAEA] font-medium">{formData.cooldown_minutes} min</span>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="p-6 border-b border-[#3a3a4c] flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-[#EAEAEA]">Create Queue</h2>
            <p className="text-sm text-[#A0A0B0] mt-1">Step {step} of 4</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-[#3a3a4c] rounded transition-colors text-[#A0A0B0]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {error && (
            <div className="mb-4 p-3 bg-[#ef4444]/10 border border-[#ef4444] rounded-lg text-[#ef4444] text-sm">
              {error}
            </div>
          )}
          {renderStep()}
        </div>

        <div className="p-6 border-t border-[#3a3a4c] flex items-center justify-between">
          <button
            onClick={() => setStep(Math.max(1, step - 1))}
            disabled={step === 1}
            className="px-4 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>

          {step < 4 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="px-4 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="px-6 py-2 bg-[#22c55e] hover:bg-[#16a34a] text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating...' : 'Create Queue'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
