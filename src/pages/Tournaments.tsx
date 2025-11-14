import { Plus, Trophy, Users, Calendar, Filter } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast/ToastContainer';
import { formatDistanceToNow } from '../utils/date';
import TournamentSettingsDrawer from '../components/Tournament/TournamentSettingsDrawer';

interface Tournament {
  id: string;
  name: string;
  description: string | null;
  type: string;
  status: string;
  max_participants: number;
  current_participants: number;
  start_date: string;
  image_url: string | null;
  current_round: number;
  total_rounds: number;
  created_at: string;
}

export default function Tournaments() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTournamentId, setSelectedTournamentId] = useState<string | null>(null);
  const { toasts, removeToast, success, error } = useToast();

  useEffect(() => {
    loadTournaments();
  }, []);

  async function loadTournaments() {
    try {
      setLoading(true);
      const { data, error: fetchError } = await supabase
        .from('tournaments')
        .select('*')
        .order('start_date', { ascending: false });

      if (fetchError) throw fetchError;
      setTournaments(data || []);
    } catch (err) {
      error('Failed to load tournaments');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const activeTournaments = tournaments.filter((t) => t.status === 'active' || t.status === 'registration' || t.status === 'in_progress' || t.status === 'scheduled');
  const completedTournaments = tournaments.filter((t) => t.status === 'completed' || t.status === 'cancelled');

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      scheduled: 'bg-[#06b6d4]',
      registration: 'bg-[#f59e0b]',
      in_progress: 'bg-[#22c55e]',
      completed: 'bg-[#64748b]',
      cancelled: 'bg-[#ef4444]',
    };
    return colors[status] || 'bg-[#64748b]';
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      single_elimination: 'Single Elimination',
      double_elimination: 'Double Elimination',
      round_robin: 'Round Robin',
      swiss: 'Swiss System',
    };
    return labels[type] || type;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-[#A0A0B0]">Loading tournaments...</div>
      </div>
    );
  }

  const renderTournamentCard = (tournament: Tournament) => (
    <div
      key={tournament.id}
      className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] overflow-hidden hover:border-[#4f46e5] transition-all cursor-pointer"
    >
      {tournament.image_url ? (
        <img
          src={tournament.image_url}
          alt={tournament.name}
          className="w-full h-40 object-cover"
        />
      ) : (
        <div className="w-full h-40 bg-gradient-to-br from-[#4f46e5] to-[#6366f1] flex items-center justify-center">
          <Trophy className="w-16 h-16 text-white/50" />
        </div>
      )}

      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-lg font-semibold text-[#EAEAEA] line-clamp-1">{tournament.name}</h3>
          <span
            className={`${getStatusColor(tournament.status)} text-white text-xs px-2 py-1 rounded-full font-medium`}
          >
            {tournament.status}
          </span>
        </div>

        {tournament.description && (
          <p className="text-sm text-[#A0A0B0] mb-4 line-clamp-2">{tournament.description}</p>
        )}

        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-[#A0A0B0]">
            <Trophy className="w-4 h-4" />
            <span>{getTypeLabel(tournament.type)}</span>
          </div>
          <div className="flex items-center gap-2 text-[#A0A0B0]">
            <Users className="w-4 h-4" />
            <span>
              {tournament.current_participants}/{tournament.max_participants} participants
            </span>
          </div>
          <div className="flex items-center gap-2 text-[#A0A0B0]">
            <Calendar className="w-4 h-4" />
            <span>Starts {formatDistanceToNow(tournament.start_date)}</span>
          </div>
        </div>

        {tournament.status === 'in_progress' && tournament.total_rounds > 0 && (
          <div className="mt-4 pt-4 border-t border-[#3a3a4c]">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#A0A0B0]">Progress</span>
              <span className="text-[#EAEAEA] font-medium">
                Round {tournament.current_round}/{tournament.total_rounds}
              </span>
            </div>
            <div className="mt-2 bg-[#1e1e2f] rounded-full h-2 overflow-hidden">
              <div
                className="bg-[#4f46e5] h-full transition-all"
                style={{
                  width: `${(tournament.current_round / tournament.total_rounds) * 100}%`,
                }}
              />
            </div>
          </div>
        )}

        <div className="mt-4 flex gap-2">
          <button className="flex-1 px-4 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg font-medium transition-colors text-sm">
            View Bracket
          </button>
          <button
            onClick={() => setSelectedTournamentId(tournament.id)}
            className="px-4 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg font-medium transition-colors text-sm"
          >
            Settings
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      {selectedTournamentId && (
        <TournamentSettingsDrawer
          tournamentId={selectedTournamentId}
          onClose={() => setSelectedTournamentId(null)}
          onSave={() => {
            loadTournaments();
            success('Tournament settings saved successfully');
          }}
        />
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#EAEAEA] mb-2">Tournaments</h1>
          <p className="text-[#A0A0B0]">Organize and manage competitive tournaments</p>
        </div>
      </div>

      {tournaments.length === 0 ? (
        <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-12 text-center">
          <Trophy className="w-16 h-16 text-[#A0A0B0] mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-[#EAEAEA] mb-2">No tournaments yet</h3>
          <p className="text-[#A0A0B0] mb-6">Create tournaments from the Queues page</p>
        </div>
      ) : (
        <>
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Trophy className="w-5 h-5 text-[#22c55e]" />
              <h2 className="text-xl font-semibold text-[#EAEAEA]">Active Tournaments</h2>
              <span className="text-sm text-[#A0A0B0]">({activeTournaments.length})</span>
            </div>
            {activeTournaments.length === 0 ? (
              <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-8 text-center">
                <p className="text-[#A0A0B0]">No active tournaments</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeTournaments.map((tournament) => renderTournamentCard(tournament))}
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 mb-4">
              <Trophy className="w-5 h-5 text-[#64748b]" />
              <h2 className="text-xl font-semibold text-[#EAEAEA]">Completed Tournaments</h2>
              <span className="text-sm text-[#A0A0B0]">({completedTournaments.length})</span>
            </div>
            {completedTournaments.length === 0 ? (
              <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-8 text-center">
                <p className="text-[#A0A0B0]">No completed tournaments</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {completedTournaments.map((tournament) => renderTournamentCard(tournament))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
