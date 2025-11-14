import { Save, Download, Search, Trophy, TrendingUp, TrendingDown, Users, Calendar, Plus, Shield, Edit, Trash2, UserPlus, Settings as SettingsIcon } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast/ToastContainer';

interface Team {
  id: string;
  name: string;
  logo: string;
  captain: string;
  members: string[];
  avgMMR: number;
  status: 'active' | 'looking' | 'inactive';
  salary: number;
  wins: number;
  losses: number;
}

interface LeagueMatch {
  id: string;
  teamA: string;
  teamB: string;
  scheduledTime: string;
  status: 'upcoming' | 'live' | 'completed';
  prizePool: number;
  score?: { teamA: number; teamB: number };
}

interface Season {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  scoringSystem: 'elo' | 'points';
  totalTeams: number;
  matchesPlayed: number;
}

export default function Leagues() {
  const [activeTab, setActiveTab] = useState<'standings' | 'teams' | 'matches' | 'seasons'>('standings');
  const [searchTerm, setSearchTerm] = useState('');
  const [showConfig, setShowConfig] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const { toasts, removeToast, success } = useToast();

  // Mock data for visualization
  const mockStandings = [
    { rank: 1, team: 'Team Quantum', rating: 2847, matches: 24, wins: 19, losses: 5, winRate: 0.79, streak: 5, trend: 12 },
    { rank: 2, team: 'Dragon Force', rating: 2723, matches: 22, wins: 17, losses: 5, winRate: 0.77, streak: 3, trend: 8 },
    { rank: 3, team: 'Phoenix Rising', rating: 2654, matches: 25, wins: 16, losses: 9, winRate: 0.64, streak: -1, trend: -3 },
    { rank: 4, team: 'Storm Raiders', rating: 2598, matches: 20, wins: 14, losses: 6, winRate: 0.70, streak: 2, trend: 5 },
    { rank: 5, team: 'Void Walkers', rating: 2511, matches: 23, wins: 13, losses: 10, winRate: 0.57, streak: 0, trend: 0 },
  ];

  const mockTeams: Team[] = [
    { id: '1', name: 'Team Quantum', logo: '⚡', captain: 'QuantumLeader', members: ['Player1', 'Player2', 'Player3', 'Player4', 'Player5'], avgMMR: 2847, status: 'active', salary: 15000, wins: 19, losses: 5 },
    { id: '2', name: 'Dragon Force', logo: '🐉', captain: 'DragonKing', members: ['Member1', 'Member2', 'Member3', 'Member4'], avgMMR: 2723, status: 'looking', salary: 12500, wins: 17, losses: 5 },
    { id: '3', name: 'Phoenix Rising', logo: '🔥', captain: 'PhoenixCap', members: ['Phoenix1', 'Phoenix2', 'Phoenix3', 'Phoenix4', 'Phoenix5'], avgMMR: 2654, status: 'active', salary: 11200, wins: 16, losses: 9 },
    { id: '4', name: 'Storm Raiders', logo: '⚔️', captain: 'StormLord', members: ['Raider1', 'Raider2', 'Raider3'], avgMMR: 2598, status: 'looking', salary: 9800, wins: 14, losses: 6 },
    { id: '5', name: 'Void Walkers', logo: '👻', captain: 'VoidMaster', members: ['Void1', 'Void2', 'Void3', 'Void4', 'Void5'], avgMMR: 2511, status: 'active', salary: 8500, wins: 13, losses: 10 },
  ];

  const mockMatches: LeagueMatch[] = [
    { id: '1', teamA: 'Team Quantum', teamB: 'Dragon Force', scheduledTime: '2025-11-10 19:00', status: 'upcoming', prizePool: 5000 },
    { id: '2', teamA: 'Phoenix Rising', teamB: 'Storm Raiders', scheduledTime: '2025-11-10 20:00', status: 'upcoming', prizePool: 3000 },
    { id: '3', teamA: 'Void Walkers', teamB: 'Team Quantum', scheduledTime: '2025-11-08 18:00', status: 'completed', prizePool: 4000, score: { teamA: 1, teamB: 2 } },
    { id: '4', teamA: 'Dragon Force', teamB: 'Phoenix Rising', scheduledTime: '2025-11-07 19:00', status: 'completed', prizePool: 3500, score: { teamA: 2, teamB: 0 } },
  ];

  const mockSeasons: Season[] = [
    { id: '1', name: 'Season 3 - Spring 2025', startDate: '2025-03-01', endDate: '2025-05-31', isActive: true, scoringSystem: 'elo', totalTeams: 12, matchesPlayed: 47 },
    { id: '2', name: 'Season 2 - Winter 2025', startDate: '2024-12-01', endDate: '2025-02-28', isActive: false, scoringSystem: 'points', totalTeams: 10, matchesPlayed: 35 },
    { id: '3', name: 'Season 1 - Fall 2024', startDate: '2024-09-01', endDate: '2024-11-30', isActive: false, scoringSystem: 'elo', totalTeams: 8, matchesPlayed: 28 },
  ];

  const activeSeason = mockSeasons.find(s => s.isActive);

  const filteredStandings = mockStandings.filter(s =>
    s.team.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredTeams = mockTeams.filter(t =>
    t.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRankMedal = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return rank;
  };

  const getRankStyle = (rank: number) => {
    if (rank === 1) return 'bg-gradient-to-r from-[#ffd700]/20 to-transparent border-l-4 border-[#ffd700]';
    if (rank === 2) return 'bg-gradient-to-r from-[#c0c0c0]/20 to-transparent border-l-4 border-[#c0c0c0]';
    if (rank === 3) return 'bg-gradient-to-r from-[#cd7f32]/20 to-transparent border-l-4 border-[#cd7f32]';
    return '';
  };

  const getStatusBadge = (status: string) => {
    if (status === 'active') return 'bg-[#22c55e]/20 text-[#22c55e] border-[#22c55e]/30';
    if (status === 'looking') return 'bg-[#f59e0b]/20 text-[#f59e0b] border-[#f59e0b]/30';
    return 'bg-[#64748b]/20 text-[#64748b] border-[#64748b]/30';
  };

  const getMatchStatusBadge = (status: string) => {
    if (status === 'upcoming') return 'bg-[#06b6d4]/20 text-[#06b6d4] border-[#06b6d4]/30';
    if (status === 'live') return 'bg-[#22c55e]/20 text-[#22c55e] border-[#22c55e]/30';
    return 'bg-[#64748b]/20 text-[#64748b] border-[#64748b]/30';
  };

  return (
    <div className="space-y-6">
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#EAEAEA] mb-2">Leagues</h1>
          <p className="text-[#A0A0B0]">
            {activeSeason ? `Season: ${activeSeason.name}` : 'No active season'}
          </p>
        </div>
        <div className="flex gap-3">
          {activeTab === 'standings' && (
            <button className="px-4 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg font-medium transition-colors flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          )}
          {activeTab === 'teams' && (
            <button
              onClick={() => success('Sign team modal would open')}
              className="px-4 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <Shield className="w-4 h-4" />
              Sign Team
            </button>
          )}
          {activeTab === 'matches' && (
            <button
              onClick={() => success('Schedule match modal would open')}
              className="px-4 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Schedule Match
            </button>
          )}
          {activeTab === 'seasons' && (
            <button
              onClick={() => success('Create season modal would open')}
              className="px-4 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Create Season
            </button>
          )}
        </div>
      </div>

      <div className="border-b border-[#3a3a4c]">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('standings')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 ${
              activeTab === 'standings'
                ? 'border-[#4f46e5] text-[#EAEAEA]'
                : 'border-transparent text-[#A0A0B0] hover:text-[#EAEAEA]'
            }`}
          >
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              Standings
            </div>
          </button>
          <button
            onClick={() => setActiveTab('teams')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 ${
              activeTab === 'teams'
                ? 'border-[#4f46e5] text-[#EAEAEA]'
                : 'border-transparent text-[#A0A0B0] hover:text-[#EAEAEA]'
            }`}
          >
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Teams
            </div>
          </button>
          <button
            onClick={() => setActiveTab('matches')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 ${
              activeTab === 'matches'
                ? 'border-[#4f46e5] text-[#EAEAEA]'
                : 'border-transparent text-[#A0A0B0] hover:text-[#EAEAEA]'
            }`}
          >
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Matches
            </div>
          </button>
          <button
            onClick={() => setActiveTab('seasons')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 ${
              activeTab === 'seasons'
                ? 'border-[#4f46e5] text-[#EAEAEA]'
                : 'border-transparent text-[#A0A0B0] hover:text-[#EAEAEA]'
            }`}
          >
            <div className="flex items-center gap-2">
              <SettingsIcon className="w-4 h-4" />
              Seasons
            </div>
          </button>
        </div>
      </div>

      {activeTab === 'standings' && (
        <>
          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#A0A0B0]" />
              <input
                type="text"
                placeholder="Search teams..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
              />
            </div>
          </div>

          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[#1e1e2f] border-b border-[#3a3a4c]">
                  <tr>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-[#EAEAEA]">Rank</th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-[#EAEAEA]">Team</th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-[#EAEAEA]">Rating</th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-[#EAEAEA]">Matches</th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-[#EAEAEA]">W/L</th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-[#EAEAEA]">Win Rate</th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-[#EAEAEA]">Streak</th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-[#EAEAEA]">Trend</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStandings.map((standing) => (
                    <tr
                      key={standing.rank}
                      className={`border-b border-[#3a3a4c] hover:bg-[rgba(79,70,229,0.1)] transition-colors ${getRankStyle(standing.rank)}`}
                    >
                      <td className="px-6 py-4">
                        <span className="text-[#EAEAEA] font-bold text-lg">
                          {getRankMedal(standing.rank)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#4f46e5] to-[#6366f1] flex items-center justify-center">
                            <span className="text-white font-semibold text-sm">
                              {standing.team.charAt(0)}
                            </span>
                          </div>
                          <span className="text-[#EAEAEA] font-medium">{standing.team}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[#EAEAEA] font-bold text-lg">{standing.rating}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[#A0A0B0]">{standing.matches}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[#22c55e]">{standing.wins}</span>
                        <span className="text-[#A0A0B0]"> / </span>
                        <span className="text-[#ef4444]">{standing.losses}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="text-[#EAEAEA]">{(standing.winRate * 100).toFixed(1)}%</span>
                          <div className="w-20 bg-[#1e1e2f] rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-[#22c55e] h-full transition-all"
                              style={{ width: `${standing.winRate * 100}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {standing.streak > 0 && (
                          <span className="text-[#22c55e] flex items-center gap-1">
                            {standing.streak >= 3 && '🔥'}
                            {standing.streak}W
                          </span>
                        )}
                        {standing.streak < 0 && (
                          <span className="text-[#ef4444]">{Math.abs(standing.streak)}L</span>
                        )}
                        {standing.streak === 0 && <span className="text-[#A0A0B0]">-</span>}
                      </td>
                      <td className="px-6 py-4">
                        {standing.trend > 0 && (
                          <span className="text-[#22c55e] flex items-center gap-1">
                            <TrendingUp className="w-4 h-4" />
                            +{standing.trend}
                          </span>
                        )}
                        {standing.trend < 0 && (
                          <span className="text-[#ef4444] flex items-center gap-1">
                            <TrendingDown className="w-4 h-4" />
                            {standing.trend}
                          </span>
                        )}
                        {standing.trend === 0 && <span className="text-[#A0A0B0]">-</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === 'teams' && (
        <>
          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#A0A0B0]" />
              <input
                type="text"
                placeholder="Search teams..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTeams.map((team) => (
              <div
                key={team.id}
                className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-5 hover:border-[#4f46e5] transition-all cursor-pointer"
                onClick={() => setSelectedTeam(team)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="text-4xl">{team.logo}</div>
                    <div>
                      <h3 className="text-lg font-semibold text-[#EAEAEA]">{team.name}</h3>
                      <p className="text-sm text-[#A0A0B0]">Captain: {team.captain}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusBadge(team.status)}`}>
                    {team.status === 'looking' ? 'LFP' : team.status}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#A0A0B0]">Members:</span>
                    <span className="text-[#EAEAEA] font-medium">{team.members.length}/5</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#A0A0B0]">Avg MMR:</span>
                    <span className="text-[#EAEAEA] font-medium">{team.avgMMR}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#A0A0B0]">Record:</span>
                    <span className="text-[#EAEAEA] font-medium">
                      <span className="text-[#22c55e]">{team.wins}</span>
                      <span className="text-[#A0A0B0]"> - </span>
                      <span className="text-[#ef4444]">{team.losses}</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#A0A0B0]">Team Salary:</span>
                    <span className="text-[#f59e0b] font-medium">{team.salary.toLocaleString()} coins</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={(e) => { e.stopPropagation(); success('Manage roster modal would open'); }}
                    className="flex-1 px-3 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <Edit className="w-4 h-4" />
                    Manage
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); success('Remove team confirmation would open'); }}
                    className="px-3 py-2 bg-[#ef4444] hover:bg-[#dc2626] text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {activeTab === 'matches' && (
        <>
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-[#EAEAEA]">Upcoming Matches</h3>
            {mockMatches.filter(m => m.status === 'upcoming').map((match) => (
              <div key={match.id} className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <p className="text-[#EAEAEA] font-semibold">{match.teamA}</p>
                    </div>
                    <div className="text-2xl font-bold text-[#A0A0B0]">VS</div>
                    <div className="text-center">
                      <p className="text-[#EAEAEA] font-semibold">{match.teamB}</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getMatchStatusBadge(match.status)}`}>
                    {match.status}
                  </span>
                </div>
                <div className="flex items-center gap-6 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#A0A0B0]" />
                    <span className="text-[#A0A0B0]">{match.scheduledTime}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-[#f59e0b]" />
                    <span className="text-[#f59e0b] font-medium">{match.prizePool.toLocaleString()} coins</span>
                  </div>
                  <button className="ml-auto px-4 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg text-sm font-medium transition-colors">
                    Place Bet
                  </button>
                </div>
              </div>
            ))}

            <h3 className="text-lg font-semibold text-[#EAEAEA] mt-8">Past Matches</h3>
            {mockMatches.filter(m => m.status === 'completed').map((match) => (
              <div key={match.id} className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <p className="text-[#EAEAEA] font-semibold">{match.teamA}</p>
                      <p className="text-3xl font-bold text-[#A0A0B0] mt-1">{match.score?.teamA}</p>
                    </div>
                    <div className="text-2xl font-bold text-[#A0A0B0]">-</div>
                    <div className="text-center">
                      <p className="text-[#EAEAEA] font-semibold">{match.teamB}</p>
                      <p className="text-3xl font-bold text-[#A0A0B0] mt-1">{match.score?.teamB}</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getMatchStatusBadge(match.status)}`}>
                    {match.status}
                  </span>
                </div>
                <div className="flex items-center gap-6 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#A0A0B0]" />
                    <span className="text-[#A0A0B0]">{match.scheduledTime}</span>
                  </div>
                  <button className="ml-auto px-4 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg text-sm font-medium transition-colors">
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {activeTab === 'seasons' && (
        <>
          <div className="space-y-4">
            {mockSeasons.map((season) => (
              <div key={season.id} className={`bg-[#2a2a3c] rounded-lg border ${season.isActive ? 'border-[#4f46e5]' : 'border-[#3a3a4c]'} p-5`}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-semibold text-[#EAEAEA]">{season.name}</h3>
                      {season.isActive && (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-[#22c55e]/20 text-[#22c55e] border border-[#22c55e]/30">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#A0A0B0]">
                      {new Date(season.startDate).toLocaleDateString()} - {new Date(season.endDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => success('Edit season modal would open')}
                      className="px-3 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg text-sm font-medium transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    {season.isActive && (
                      <button
                        onClick={() => success('End season confirmation would open')}
                        className="px-4 py-2 bg-[#ef4444] hover:bg-[#dc2626] text-white rounded-lg text-sm font-medium transition-colors"
                      >
                        End Season
                      </button>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs text-[#A0A0B0] mb-1">Scoring System</p>
                    <p className="text-sm font-semibold text-[#EAEAEA] uppercase">{season.scoringSystem}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#A0A0B0] mb-1">Teams</p>
                    <p className="text-sm font-semibold text-[#EAEAEA]">{season.totalTeams}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#A0A0B0] mb-1">Matches Played</p>
                    <p className="text-sm font-semibold text-[#EAEAEA]">{season.matchesPlayed}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#A0A0B0] mb-1">Duration</p>
                    <p className="text-sm font-semibold text-[#EAEAEA]">3 months</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {selectedTeam && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] w-full max-w-2xl p-6">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="text-5xl">{selectedTeam.logo}</div>
                <div>
                  <h2 className="text-2xl font-bold text-[#EAEAEA]">{selectedTeam.name}</h2>
                  <p className="text-[#A0A0B0]">Captain: {selectedTeam.captain}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedTeam(null)}
                className="text-[#A0A0B0] hover:text-[#EAEAEA] transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-[#EAEAEA] mb-3">Team Stats</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-[#1e1e2f] rounded-lg p-4">
                    <p className="text-[#A0A0B0] text-sm mb-1">Average MMR</p>
                    <p className="text-2xl font-bold text-[#EAEAEA]">{selectedTeam.avgMMR}</p>
                  </div>
                  <div className="bg-[#1e1e2f] rounded-lg p-4">
                    <p className="text-[#A0A0B0] text-sm mb-1">Team Salary</p>
                    <p className="text-2xl font-bold text-[#f59e0b]">{selectedTeam.salary.toLocaleString()}</p>
                  </div>
                  <div className="bg-[#1e1e2f] rounded-lg p-4">
                    <p className="text-[#A0A0B0] text-sm mb-1">Record</p>
                    <p className="text-xl font-bold text-[#EAEAEA]">
                      <span className="text-[#22c55e]">{selectedTeam.wins}</span>
                      <span className="text-[#A0A0B0]"> - </span>
                      <span className="text-[#ef4444]">{selectedTeam.losses}</span>
                    </p>
                  </div>
                  <div className="bg-[#1e1e2f] rounded-lg p-4">
                    <p className="text-[#A0A0B0] text-sm mb-1">Status</p>
                    <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium border ${getStatusBadge(selectedTeam.status)}`}>
                      {selectedTeam.status}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-semibold text-[#EAEAEA]">Roster ({selectedTeam.members.length}/5)</h3>
                  <button
                    onClick={() => success('Add player modal would open')}
                    className="px-3 py-1.5 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                  >
                    <UserPlus className="w-4 h-4" />
                    Add Player
                  </button>
                </div>
                <div className="space-y-2">
                  {selectedTeam.members.map((member, idx) => (
                    <div key={idx} className="bg-[#1e1e2f] rounded-lg p-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#4f46e5] to-[#6366f1] flex items-center justify-center">
                          <span className="text-white font-semibold text-sm">{member.charAt(0)}</span>
                        </div>
                        <span className="text-[#EAEAEA] font-medium">{member}</span>
                        {idx === 0 && (
                          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-[#f59e0b]/20 text-[#f59e0b] border border-[#f59e0b]/30">
                            Captain
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => success('Remove player confirmation would open')}
                        className="text-[#ef4444] hover:text-[#dc2626] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => success('Team quest assignment modal would open')}
                  className="flex-1 px-4 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg font-medium transition-colors"
                >
                  Assign Quest
                </button>
                <button
                  onClick={() => success('Set salary modal would open')}
                  className="flex-1 px-4 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg font-medium transition-colors"
                >
                  Set Salary
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
