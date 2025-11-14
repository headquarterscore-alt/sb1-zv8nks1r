import { X, Trophy, Save, Palette } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import EmbedDesigner from '../Queue/EmbedDesigner';

interface TournamentSettingsDrawerProps {
  tournamentId: string;
  onClose: () => void;
  onSave: () => void;
}

interface Tournament {
  id: string;
  name: string;
  queue_id: string;
  maximum_participants: number;
  tournament_type: string;
  auto_start_on_fill: boolean;
  auto_create_matches: boolean;
  auto_create_new_tournament: boolean;
  team_size: number;
  forfeit_timer_sec: number;
  hold_third_place_match: boolean;
  entry_price: number;
  payout_fee: number;
  status: string;
}

export default function TournamentSettingsDrawer({
  tournamentId,
  onClose,
  onSave,
}: TournamentSettingsDrawerProps) {
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [activeTab, setActiveTab] = useState<'general' | 'embed'>('general');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadTournament();
  }, [tournamentId]);

  async function loadTournament() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('tournaments')
        .select('*')
        .eq('id', tournamentId)
        .single();

      if (error) throw error;
      setTournament(data);
    } catch (err) {
      console.error('Failed to load tournament:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!tournament) return;

    try {
      setSaving(true);
      const { error } = await supabase
        .from('tournaments')
        .update({
          name: tournament.name,
          maximum_participants: tournament.maximum_participants,
          tournament_type: tournament.tournament_type,
          auto_start_on_fill: tournament.auto_start_on_fill,
          auto_create_matches: tournament.auto_create_matches,
          auto_create_new_tournament: tournament.auto_create_new_tournament,
          team_size: tournament.team_size,
          forfeit_timer_sec: tournament.forfeit_timer_sec,
          hold_third_place_match: tournament.hold_third_place_match,
          entry_price: tournament.entry_price,
          payout_fee: tournament.payout_fee,
        })
        .eq('id', tournamentId);

      if (error) throw error;

      onSave();
      onClose();
    } catch (err) {
      console.error('Failed to save tournament:', err);
      alert('Failed to save tournament settings');
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveEmbed(embedConfig: any) {
    try {
      const { data: existing } = await supabase
        .from('embed_customizations')
        .select('id')
        .eq('tournament_id', tournamentId)
        .maybeSingle();

      if (existing) {
        const { error } = await supabase
          .from('embed_customizations')
          .update(embedConfig)
          .eq('tournament_id', tournamentId);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('embed_customizations')
          .insert({
            tournament_id: tournamentId,
            queue_id: tournament?.queue_id,
            ...embedConfig,
          });

        if (error) throw error;
      }

      alert('Embed configuration saved successfully');
    } catch (err) {
      console.error('Failed to save embed config:', err);
      alert('Failed to save embed configuration');
    }
  }

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
        <div className="text-[#EAEAEA]">Loading...</div>
      </div>
    );
  }

  if (!tournament) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center p-0 md:p-4">
      <div className="bg-[#1e1e2f] w-full md:max-w-4xl h-full md:h-[90vh] md:rounded-lg border-t md:border border-[#3a3a4c] flex flex-col">
        <div className="p-6 border-b border-[#3a3a4c] flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <Trophy className="w-6 h-6 text-[#22c55e]" />
            <div>
              <h2 className="text-xl font-semibold text-[#EAEAEA]">{tournament.name}</h2>
              <p className="text-sm text-[#A0A0B0]">Tournament Settings</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#2a2a3c] rounded-lg transition-colors text-[#A0A0B0]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="border-b border-[#3a3a4c] flex gap-4 px-6">
          <button
            onClick={() => setActiveTab('general')}
            className={`py-3 px-2 border-b-2 transition-colors ${
              activeTab === 'general'
                ? 'border-[#4f46e5] text-[#EAEAEA]'
                : 'border-transparent text-[#A0A0B0] hover:text-[#EAEAEA]'
            }`}
          >
            <Trophy className="w-4 h-4 inline mr-2" />
            General Settings
          </button>
          <button
            onClick={() => setActiveTab('embed')}
            className={`py-3 px-2 border-b-2 transition-colors ${
              activeTab === 'embed'
                ? 'border-[#4f46e5] text-[#EAEAEA]'
                : 'border-transparent text-[#A0A0B0] hover:text-[#EAEAEA]'
            }`}
          >
            <Palette className="w-4 h-4 inline mr-2" />
            Embed Design
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'general' ? (
            <div className="space-y-6 max-w-3xl">
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">
                  Tournament Name
                </label>
                <input
                  type="text"
                  value={tournament.name}
                  onChange={(e) => setTournament({ ...tournament, name: e.target.value })}
                  className="w-full bg-[#2a2a3c] border border-[#3a3a4c] rounded-lg px-4 py-2 text-[#EAEAEA] focus:outline-none focus:border-[#4f46e5]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#EAEAEA] mb-2">
                    Maximum Participants
                  </label>
                  <input
                    type="number"
                    min="2"
                    value={tournament.maximum_participants}
                    onChange={(e) =>
                      setTournament({ ...tournament, maximum_participants: parseInt(e.target.value) })
                    }
                    className="w-full bg-[#2a2a3c] border border-[#3a3a4c] rounded-lg px-4 py-2 text-[#EAEAEA] focus:outline-none focus:border-[#4f46e5]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#EAEAEA] mb-2">
                    Tournament Type
                  </label>
                  <select
                    value={tournament.tournament_type}
                    onChange={(e) => setTournament({ ...tournament, tournament_type: e.target.value })}
                    className="w-full bg-[#2a2a3c] border border-[#3a3a4c] rounded-lg px-4 py-2 text-[#EAEAEA] focus:outline-none focus:border-[#4f46e5]"
                  >
                    <option value="single_elimination">Single Elimination</option>
                    <option value="double_elimination">Double Elimination</option>
                    <option value="round_robin">Round Robin</option>
                    <option value="swiss">Swiss</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Team Size</label>
                  <input
                    type="number"
                    min="1"
                    value={tournament.team_size}
                    onChange={(e) => setTournament({ ...tournament, team_size: parseInt(e.target.value) })}
                    className="w-full bg-[#2a2a3c] border border-[#3a3a4c] rounded-lg px-4 py-2 text-[#EAEAEA] focus:outline-none focus:border-[#4f46e5]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#EAEAEA] mb-2">
                    Forfeit Timer (seconds)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={tournament.forfeit_timer_sec}
                    onChange={(e) =>
                      setTournament({ ...tournament, forfeit_timer_sec: parseInt(e.target.value) })
                    }
                    className="w-full bg-[#2a2a3c] border border-[#3a3a4c] rounded-lg px-4 py-2 text-[#EAEAEA] focus:outline-none focus:border-[#4f46e5]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#EAEAEA] mb-2">
                    Entry Price (coins)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={tournament.entry_price}
                    onChange={(e) => setTournament({ ...tournament, entry_price: parseInt(e.target.value) })}
                    className="w-full bg-[#2a2a3c] border border-[#3a3a4c] rounded-lg px-4 py-2 text-[#EAEAEA] focus:outline-none focus:border-[#4f46e5]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#EAEAEA] mb-2">
                    Payout Fee (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={tournament.payout_fee}
                    onChange={(e) => setTournament({ ...tournament, payout_fee: parseFloat(e.target.value) })}
                    className="w-full bg-[#2a2a3c] border border-[#3a3a4c] rounded-lg px-4 py-2 text-[#EAEAEA] focus:outline-none focus:border-[#4f46e5]"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={tournament.auto_start_on_fill}
                    onChange={(e) =>
                      setTournament({ ...tournament, auto_start_on_fill: e.target.checked })
                    }
                    className="w-4 h-4 rounded border-[#3a3a4c] bg-[#2a2a3c] text-[#4f46e5] focus:ring-[#4f46e5]"
                  />
                  <span className="text-sm text-[#EAEAEA]">Auto-start when full</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={tournament.auto_create_matches}
                    onChange={(e) =>
                      setTournament({ ...tournament, auto_create_matches: e.target.checked })
                    }
                    className="w-4 h-4 rounded border-[#3a3a4c] bg-[#2a2a3c] text-[#4f46e5] focus:ring-[#4f46e5]"
                  />
                  <span className="text-sm text-[#EAEAEA]">Auto-create matches</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={tournament.auto_create_new_tournament}
                    onChange={(e) =>
                      setTournament({ ...tournament, auto_create_new_tournament: e.target.checked })
                    }
                    className="w-4 h-4 rounded border-[#3a3a4c] bg-[#2a2a3c] text-[#4f46e5] focus:ring-[#4f46e5]"
                  />
                  <span className="text-sm text-[#EAEAEA]">Auto-create new tournament after completion</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={tournament.hold_third_place_match}
                    onChange={(e) =>
                      setTournament({ ...tournament, hold_third_place_match: e.target.checked })
                    }
                    className="w-4 h-4 rounded border-[#3a3a4c] bg-[#2a2a3c] text-[#4f46e5] focus:ring-[#4f46e5]"
                  />
                  <span className="text-sm text-[#EAEAEA]">Hold third place match</span>
                </label>
              </div>
            </div>
          ) : (
            <div className="max-w-5xl">
              <EmbedDesigner
                queueId={tournament.queue_id}
                queueName={tournament.name}
                currentPlayers={0}
                maxPlayers={tournament.maximum_participants}
                avgMMR={1500}
                winDelta={25}
                lossDelta={-25}
                isTournament={true}
                onSave={handleSaveEmbed}
              />
            </div>
          )}
        </div>

        <div className="p-6 border-t border-[#3a3a4c] flex items-center justify-end gap-3 flex-shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg font-medium transition-colors"
          >
            Cancel
          </button>
          {activeTab === 'general' && (
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
