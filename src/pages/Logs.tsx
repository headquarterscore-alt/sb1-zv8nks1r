import { useState, useEffect } from 'react';
import { FileText, Search, Download, Filter } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast/ToastContainer';
import { supabase } from '../lib/supabase';

interface LogEntry {
  id: string;
  timestamp: string;
  category: string;
  action: string;
  user?: string;
  details: string;
  severity: 'info' | 'warning' | 'error' | 'success';
}

export default function Logs() {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateRange, setDateRange] = useState('7d');
  const { toasts, removeToast, success, error } = useToast();
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, [dateRange]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const { data, error: fetchError } = await supabase
        .from('activity_logs')
        .select('id, created_at, category, action, user_id, details, severity')
        .order('created_at', { ascending: false })
        .limit(100);

      if (fetchError) throw fetchError;

      const formattedLogs: LogEntry[] = (data || []).map(log => ({
        id: log.id,
        timestamp: new Date(log.created_at).toLocaleString(),
        category: log.category,
        action: log.action,
        user: log.user_id,
        details: typeof log.details === 'string' ? log.details : JSON.stringify(log.details),
        severity: log.severity as LogEntry['severity']
      }));

      setLogs(formattedLogs);
    } catch (err) {
      error('Failed to load logs');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const mockLogs: LogEntry[] = [
    { id: '1', timestamp: '2025-11-08 15:30:22', category: 'match_results', action: 'Match Completed', user: 'System', details: 'EU Ranked 2v2 - Match #8934 completed. Winner: Team Quantum', severity: 'success' },
    { id: '2', timestamp: '2025-11-08 15:28:15', category: 'config_changes', action: 'Queue Settings Updated', user: 'Admin', details: 'Updated MMR settings for NA Casual 1v1', severity: 'info' },
    { id: '3', timestamp: '2025-11-08 15:25:08', category: 'player_actions', action: 'Player Banned', user: 'Moderator', details: 'Banned player ProGamer123 for 7 days (Reason: Toxic behavior)', severity: 'warning' },
    { id: '4', timestamp: '2025-11-08 15:20:45', category: 'economy', action: 'Shop Purchase', user: 'ElitePlayer', details: 'Purchased VIP Role for 5,000 coins', severity: 'info' },
    { id: '5', timestamp: '2025-11-08 15:18:32', category: 'bets', action: 'Bet Placed', user: 'SkillMaster', details: 'Placed bet of 500 coins on Team Quantum vs Dragon Force', severity: 'info' },
    { id: '6', timestamp: '2025-11-08 15:15:19', category: 'bounties', action: 'Bounty Claimed', user: 'NightHawk', details: 'Claimed bounty on ShadowStrike for 4,000 coins', severity: 'success' },
    { id: '7', timestamp: '2025-11-08 15:12:07', category: 'admin_actions', action: 'Automation Created', user: 'Admin', details: 'Created automation: Weekly EU Tournament', severity: 'info' },
    { id: '8', timestamp: '2025-11-08 15:08:54', category: 'system_errors', action: 'API Error', user: 'System', details: 'Failed to connect to Challonge API (Timeout)', severity: 'error' },
    { id: '9', timestamp: '2025-11-08 15:05:41', category: 'match_results', action: 'Match Started', user: 'System', details: 'Asia Ranked 3v3 - Match #8935 started with 6 players', severity: 'info' },
    { id: '10', timestamp: '2025-11-08 15:02:28', category: 'player_actions', action: 'MMR Adjusted', user: 'Admin', details: 'Manually adjusted Champion99 MMR from 2450 to 2500', severity: 'warning' },
    { id: '11', timestamp: '2025-11-08 14:59:15', category: 'economy', action: 'Quest Completed', user: 'ThunderGod', details: 'Completed "Win 5 Matches" quest, earned 1,000 coins', severity: 'success' },
    { id: '12', timestamp: '2025-11-08 14:56:02', category: 'wagers', action: 'Wager Completed', user: 'System', details: 'Wager between LightningFast and DarkKnight completed. Winner: LightningFast (1,000 coins)', severity: 'success' },
    { id: '13', timestamp: '2025-11-08 14:52:49', category: 'config_changes', action: 'Betting Settings Updated', user: 'Admin', details: 'Changed max bet per person from 3,000 to 5,000 coins', severity: 'info' },
    { id: '14', timestamp: '2025-11-08 14:49:36', category: 'admin_actions', action: 'Backup Created', user: 'System', details: 'Automatic backup completed successfully (2.4 MB)', severity: 'success' },
    { id: '15', timestamp: '2025-11-08 14:46:23', category: 'system_errors', action: 'Database Warning', user: 'System', details: 'High query load detected on players table', severity: 'warning' },
  ];

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'match_results', label: 'Match Results' },
    { value: 'config_changes', label: 'Config Changes' },
    { value: 'player_actions', label: 'Player Actions' },
    { value: 'economy', label: 'Economy' },
    { value: 'bets', label: 'Bets' },
    { value: 'bounties', label: 'Bounties' },
    { value: 'wagers', label: 'Wagers' },
    { value: 'admin_actions', label: 'Admin Actions' },
    { value: 'system_errors', label: 'System Errors' },
  ];

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.user?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = categoryFilter === 'all' || log.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const getSeverityColor = (severity: string) => {
    if (severity === 'success') return 'bg-[#22c55e]/20 text-[#22c55e] border-[#22c55e]/30';
    if (severity === 'warning') return 'bg-[#f59e0b]/20 text-[#f59e0b] border-[#f59e0b]/30';
    if (severity === 'error') return 'bg-[#ef4444]/20 text-[#ef4444] border-[#ef4444]/30';
    return 'bg-[#06b6d4]/20 text-[#06b6d4] border-[#06b6d4]/30';
  };

  const getSeverityIcon = (severity: string) => {
    if (severity === 'success') return '✓';
    if (severity === 'warning') return '⚠';
    if (severity === 'error') return '✕';
    return 'ℹ';
  };

  return (
    <div className="space-y-6">
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#EAEAEA] mb-2 flex items-center gap-3">
            <FileText className="w-8 h-8 text-[#06b6d4]" />
            Activity Logs
          </h1>
          <p className="text-[#A0A0B0]">Monitor all system activity and events</p>
        </div>
        <button
          onClick={() => success('Logs exported successfully')}
          className="px-4 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#A0A0B0]" />
            <input
              type="text"
              placeholder="Search logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
            />
          </div>

          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
            >
              {categories.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
            >
              <option value="1d">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#1e1e2f] border-b border-[#3a3a4c]">
              <tr>
                <th className="text-left px-6 py-4 text-sm font-semibold text-[#EAEAEA]">Timestamp</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-[#EAEAEA]">Category</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-[#EAEAEA]">Action</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-[#EAEAEA]">User</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-[#EAEAEA]">Details</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-[#EAEAEA]">Severity</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-[#A0A0B0]">
                    No logs found matching your filters
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="border-b border-[#3a3a4c] hover:bg-[rgba(79,70,229,0.1)] transition-colors">
                    <td className="px-6 py-4">
                      <span className="text-[#A0A0B0] text-sm font-mono">{log.timestamp}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[#EAEAEA] text-sm capitalize">{log.category.replace('_', ' ')}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[#EAEAEA] font-medium">{log.action}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[#06b6d4] text-sm">{log.user || '-'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[#A0A0B0] text-sm">{log.details}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${getSeverityColor(log.severity)}`}>
                        {getSeverityIcon(log.severity)}
                        {log.severity}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm text-[#A0A0B0]">
          Showing {filteredLogs.length} of {mockLogs.length} log entries
        </span>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg text-sm font-medium transition-colors">
            Previous
          </button>
          <button className="px-4 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg text-sm font-medium transition-colors">
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
