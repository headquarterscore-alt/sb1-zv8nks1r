import { X, Trophy } from 'lucide-react';
import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import EmbedDesigner from './EmbedDesigner';

interface CreateTournamentModalProps {
  queueId: string;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreateTournamentModal({ queueId, onClose, onSuccess }: CreateTournamentModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    maximum_participants: 8,
    tournament_type: 'single_elimination',
    auto_start_on_fill: false,
    auto_create_matches: true,
    auto_create_new_tournament: false,
    team_size: 1,
    forfeit_timer_sec: 300,
    hold_third_place_match: false,
    entry_price: 0,
    payout_fee: 0,
  });
  const [embedConfig, setEmbedConfig] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: tournament, error: tournamentError } = await supabase
        .from('tournaments')
        .insert({
          queue_id: queueId,
          name: formData.name,
          type: formData.tournament_type,
          status: 'active',
          start_date: new Date().toISOString(),
          max_participants: formData.maximum_participants,
          created_by: 'system',
          maximum_participants: formData.maximum_participants,
          tournament_type: formData.tournament_type,
          auto_start_on_fill: formData.auto_start_on_fill,
          auto_create_matches: formData.auto_create_matches,
          auto_create_new_tournament: formData.auto_create_new_tournament,
          team_size: formData.team_size,
          forfeit_timer_sec: formData.forfeit_timer_sec,
          hold_third_place_match: formData.hold_third_place_match,
          entry_price: formData.entry_price,
          payout_fee: formData.payout_fee,
        })
        .select()
        .single();

      if (tournamentError) throw tournamentError;

      if (embedConfig && tournament) {
        const { error: embedError } = await supabase
          .from('embed_customizations')
          .insert({
            queue_id: queueId,
            tournament_id: tournament.id,
            ...embedConfig,
          });

        if (embedError) throw embedError;
      }

      onSuccess();
      onClose();
    } catch (err) {
      console.error('Failed to create tournament:', err);
      alert('Failed to create tournament');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-[#3a3a4c] flex items-center justify-between sticky top-0 bg-[#2a2a3c]">
          <h3 className="text-lg font-semibold text-[#EAEAEA] flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#22c55e]" />
            Create Tournament
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#3a3a4c] rounded-lg transition-colors text-[#A0A0B0]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">
                Tournament Name
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-[#1e1e2f] border border-[#3a3a4c] rounded-lg px-4 py-2 text-[#EAEAEA] focus:outline-none focus:border-[#4f46e5]"
                placeholder="Enter tournament name"
              />
            </div>


            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">
                Maximum Participants
              </label>
              <input
                type="number"
                required
                min="2"
                value={formData.maximum_participants}
                onChange={(e) => setFormData({ ...formData, maximum_participants: parseInt(e.target.value) })}
                className="w-full bg-[#1e1e2f] border border-[#3a3a4c] rounded-lg px-4 py-2 text-[#EAEAEA] focus:outline-none focus:border-[#4f46e5]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">
                Tournament Type
              </label>
              <select
                value={formData.tournament_type}
                onChange={(e) => setFormData({ ...formData, tournament_type: e.target.value })}
                className="w-full bg-[#1e1e2f] border border-[#3a3a4c] rounded-lg px-4 py-2 text-[#EAEAEA] focus:outline-none focus:border-[#4f46e5]"
              >
                <option value="single_elimination">Single Elimination</option>
                <option value="double_elimination">Double Elimination</option>
                <option value="round_robin">Round Robin</option>
                <option value="swiss">Swiss</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">
                Team Size
              </label>
              <input
                type="number"
                required
                min="1"
                value={formData.team_size}
                onChange={(e) => setFormData({ ...formData, team_size: parseInt(e.target.value) })}
                className="w-full bg-[#1e1e2f] border border-[#3a3a4c] rounded-lg px-4 py-2 text-[#EAEAEA] focus:outline-none focus:border-[#4f46e5]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">
                Forfeit Timer (seconds)
              </label>
              <input
                type="number"
                min="0"
                value={formData.forfeit_timer_sec}
                onChange={(e) => setFormData({ ...formData, forfeit_timer_sec: parseInt(e.target.value) })}
                className="w-full bg-[#1e1e2f] border border-[#3a3a4c] rounded-lg px-4 py-2 text-[#EAEAEA] focus:outline-none focus:border-[#4f46e5]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">
                Entry Price (coins)
              </label>
              <input
                type="number"
                min="0"
                value={formData.entry_price}
                onChange={(e) => setFormData({ ...formData, entry_price: parseInt(e.target.value) })}
                className="w-full bg-[#1e1e2f] border border-[#3a3a4c] rounded-lg px-4 py-2 text-[#EAEAEA] focus:outline-none focus:border-[#4f46e5]"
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
                value={formData.payout_fee}
                onChange={(e) => setFormData({ ...formData, payout_fee: parseFloat(e.target.value) })}
                className="w-full bg-[#1e1e2f] border border-[#3a3a4c] rounded-lg px-4 py-2 text-[#EAEAEA] focus:outline-none focus:border-[#4f46e5]"
              />
            </div>
          </div>

          <div className="border-t border-[#3a3a4c] pt-6">
            <h4 className="text-sm font-medium text-[#EAEAEA] mb-4">Embed Configuration</h4>
            <EmbedDesigner
              queueId={queueId}
              queueName={formData.name || 'Tournament'}
              currentPlayers={0}
              maxPlayers={formData.maximum_participants}
              avgMMR={1500}
              winDelta={25}
              lossDelta={-25}
              isTournament={true}
              onSave={(config) => setEmbedConfig(config)}
            />
          </div>

          <div className="space-y-3 border-t border-[#3a3a4c] pt-6">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.auto_start_on_fill}
                onChange={(e) => setFormData({ ...formData, auto_start_on_fill: e.target.checked })}
                className="w-4 h-4 rounded border-[#3a3a4c] bg-[#1e1e2f] text-[#4f46e5] focus:ring-[#4f46e5]"
              />
              <span className="text-sm text-[#EAEAEA]">Auto-start when full</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.auto_create_matches}
                onChange={(e) => setFormData({ ...formData, auto_create_matches: e.target.checked })}
                className="w-4 h-4 rounded border-[#3a3a4c] bg-[#1e1e2f] text-[#4f46e5] focus:ring-[#4f46e5]"
              />
              <span className="text-sm text-[#EAEAEA]">Auto-create matches</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.auto_create_new_tournament}
                onChange={(e) => setFormData({ ...formData, auto_create_new_tournament: e.target.checked })}
                className="w-4 h-4 rounded border-[#3a3a4c] bg-[#1e1e2f] text-[#4f46e5] focus:ring-[#4f46e5]"
              />
              <span className="text-sm text-[#EAEAEA]">Auto-create new tournament after completion</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.hold_third_place_match}
                onChange={(e) => setFormData({ ...formData, hold_third_place_match: e.target.checked })}
                className="w-4 h-4 rounded border-[#3a3a4c] bg-[#1e1e2f] text-[#4f46e5] focus:ring-[#4f46e5]"
              />
              <span className="text-sm text-[#EAEAEA]">Hold third place match</span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#3a3a4c]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-[#22c55e] hover:bg-[#16a34a] text-white rounded-lg font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              <Trophy className="w-4 h-4" />
              {loading ? 'Creating...' : 'Create Tournament'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
