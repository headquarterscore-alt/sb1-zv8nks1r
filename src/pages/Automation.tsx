import { useState, useEffect } from 'react';
import { Zap, Plus, Edit, Trash2, Play, Pause, Clock, Calendar, Trophy, Settings as SettingsIcon } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast/ToastContainer';
import { supabase } from '../lib/supabase';

interface AutomationEvent {
  id: string;
  name: string;
  type: 'tournament' | 'casual_event' | 'championship';
  linkedQueue: string;
  schedule: string;
  days: string[];
  time: string;
  timezone: string;
  status: 'active' | 'paused';
  nextRun: string;
  lastRun?: string;
  totalRuns: number;
  phases: {
    announcement: boolean;
    announcementDays: number;
    reminder: boolean;
    reminderDays: number;
    autoStart: boolean;
    autoPostResults: boolean;
  };
}

export default function Automation() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { toasts, removeToast, success, error } = useToast();
  const [automations, setAutomations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAutomations();
  }, []);

  const fetchAutomations = async () => {
    try {
      setLoading(true);
      const { data, error: fetchError } = await supabase
        .from('automation_rules')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setAutomations(data || []);
    } catch (err) {
      error('Failed to load automations');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const mockAutomations: AutomationEvent[] = [
    {
      id: '1',
      name: 'Weekly EU Tournament',
      type: 'tournament',
      linkedQueue: 'EU Ranked 2v2',
      schedule: 'Weekly',
      days: ['Monday'],
      time: '20:00',
      timezone: 'Europe/London',
      status: 'active',
      nextRun: '2025-11-11 20:00',
      lastRun: '2025-11-04 20:00',
      totalRuns: 12,
      phases: {
        announcement: true,
        announcementDays: 3,
        reminder: true,
        reminderDays: 1,
        autoStart: true,
        autoPostResults: true,
      },
    },
    {
      id: '2',
      name: 'Daily Casual Event',
      type: 'casual_event',
      linkedQueue: 'NA Casual 1v1',
      schedule: 'Daily',
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      time: '18:00',
      timezone: 'America/New_York',
      status: 'active',
      nextRun: '2025-11-09 18:00',
      lastRun: '2025-11-08 18:00',
      totalRuns: 45,
      phases: {
        announcement: true,
        announcementDays: 0,
        reminder: false,
        reminderDays: 0,
        autoStart: true,
        autoPostResults: true,
      },
    },
    {
      id: '3',
      name: 'Monthly Championship',
      type: 'championship',
      linkedQueue: 'EU Ranked 2v2',
      schedule: 'Monthly',
      days: ['First Saturday'],
      time: '15:00',
      timezone: 'Europe/Paris',
      status: 'paused',
      nextRun: '2025-12-07 15:00',
      lastRun: '2025-11-02 15:00',
      totalRuns: 3,
      phases: {
        announcement: true,
        announcementDays: 7,
        reminder: true,
        reminderDays: 1,
        autoStart: true,
        autoPostResults: true,
      },
    },
  ];

  const [newAutomation, setNewAutomation] = useState({
    name: '',
    type: 'tournament' as 'tournament' | 'casual_event' | 'championship',
    linkedQueue: '',
    schedule: 'weekly',
    days: [] as string[],
    time: '20:00',
    timezone: 'America/New_York',
  });

  const totalActive = mockAutomations.filter(a => a.status === 'active').length;
  const totalEvents = mockAutomations.reduce((sum, a) => sum + a.totalRuns, 0);
  const upcomingToday = mockAutomations.filter(a => a.nextRun.includes('2025-11-08')).length;

  const getTypeColor = (type: string) => {
    if (type === 'tournament') return 'bg-[#4f46e5]/20 text-[#4f46e5] border-[#4f46e5]/30';
    if (type === 'casual_event') return 'bg-[#22c55e]/20 text-[#22c55e] border-[#22c55e]/30';
    return 'bg-[#f59e0b]/20 text-[#f59e0b] border-[#f59e0b]/30';
  };

  const getStatusColor = (status: string) => {
    if (status === 'active') return 'bg-[#22c55e]/20 text-[#22c55e] border-[#22c55e]/30';
    return 'bg-[#64748b]/20 text-[#64748b] border-[#64748b]/30';
  };

  const allDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  return (
    <div className="space-y-6">
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#EAEAEA] mb-2 flex items-center gap-3">
            <Zap className="w-8 h-8 text-[#f59e0b]" />
            Automation
          </h1>
          <p className="text-[#A0A0B0]">Set up automatic tournaments and recurring events</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Create Automation
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#2a2a3c] rounded-lg p-6 border border-[#3a3a4c]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[#A0A0B0] text-sm">Active Automations</p>
              <p className="text-2xl font-bold text-[#EAEAEA] mt-1">{totalActive}</p>
            </div>
            <div className="w-12 h-12 bg-[#22c55e]/20 rounded-lg flex items-center justify-center">
              <Zap className="w-6 h-6 text-[#22c55e]" />
            </div>
          </div>
        </div>

        <div className="bg-[#2a2a3c] rounded-lg p-6 border border-[#3a3a4c]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[#A0A0B0] text-sm">Total Events Run</p>
              <p className="text-2xl font-bold text-[#EAEAEA] mt-1">{totalEvents}</p>
            </div>
            <div className="w-12 h-12 bg-[#4f46e5]/20 rounded-lg flex items-center justify-center">
              <Trophy className="w-6 h-6 text-[#4f46e5]" />
            </div>
          </div>
        </div>

        <div className="bg-[#2a2a3c] rounded-lg p-6 border border-[#3a3a4c]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[#A0A0B0] text-sm">Running Today</p>
              <p className="text-2xl font-bold text-[#EAEAEA] mt-1">{upcomingToday}</p>
            </div>
            <div className="w-12 h-12 bg-[#f59e0b]/20 rounded-lg flex items-center justify-center">
              <Calendar className="w-6 h-6 text-[#f59e0b]" />
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-[#EAEAEA]">Recurring Events</h2>
        {mockAutomations.map((automation) => (
          <div key={automation.id} className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-[#EAEAEA]">{automation.name}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getTypeColor(automation.type)}`}>
                    {automation.type.replace('_', ' ')}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(automation.status)}`}>
                    {automation.status}
                  </span>
                </div>
                <p className="text-sm text-[#A0A0B0]">Linked Queue: <span className="text-[#EAEAEA]">{automation.linkedQueue}</span></p>
              </div>

              <div className="flex gap-2">
                {automation.status === 'active' ? (
                  <button
                    onClick={() => success('Automation paused')}
                    className="p-2 bg-[#f59e0b] hover:bg-[#ea580c] text-white rounded-lg transition-colors"
                    title="Pause"
                  >
                    <Pause className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => success('Automation resumed')}
                    className="p-2 bg-[#22c55e] hover:bg-[#16a34a] text-white rounded-lg transition-colors"
                    title="Resume"
                  >
                    <Play className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => success('Edit automation modal would open')}
                  className="p-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg transition-colors"
                  title="Edit"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => success('Delete confirmation would open')}
                  className="p-2 bg-[#ef4444] hover:bg-[#dc2626] text-white rounded-lg transition-colors"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div>
                <p className="text-xs text-[#A0A0B0] mb-1">Schedule</p>
                <p className="text-sm font-semibold text-[#EAEAEA]">{automation.schedule}</p>
              </div>
              <div>
                <p className="text-xs text-[#A0A0B0] mb-1">Days</p>
                <p className="text-sm font-semibold text-[#EAEAEA]">{automation.days.join(', ')}</p>
              </div>
              <div>
                <p className="text-xs text-[#A0A0B0] mb-1">Time</p>
                <p className="text-sm font-semibold text-[#EAEAEA]">{automation.time} {automation.timezone}</p>
              </div>
              <div>
                <p className="text-xs text-[#A0A0B0] mb-1">Total Runs</p>
                <p className="text-sm font-semibold text-[#EAEAEA]">{automation.totalRuns}</p>
              </div>
            </div>

            <div className="bg-[#1e1e2f] rounded-lg p-4 mb-4">
              <h4 className="text-sm font-semibold text-[#EAEAEA] mb-3">Phases</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="flex items-center gap-2">
                  {automation.phases.announcement ? (
                    <div className="w-2 h-2 rounded-full bg-[#22c55e]" />
                  ) : (
                    <div className="w-2 h-2 rounded-full bg-[#64748b]" />
                  )}
                  <span className="text-xs text-[#A0A0B0]">
                    Announcement {automation.phases.announcement && `(${automation.phases.announcementDays}d before)`}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {automation.phases.reminder ? (
                    <div className="w-2 h-2 rounded-full bg-[#22c55e]" />
                  ) : (
                    <div className="w-2 h-2 rounded-full bg-[#64748b]" />
                  )}
                  <span className="text-xs text-[#A0A0B0]">
                    Reminder {automation.phases.reminder && `(${automation.phases.reminderDays}d before)`}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {automation.phases.autoStart ? (
                    <div className="w-2 h-2 rounded-full bg-[#22c55e]" />
                  ) : (
                    <div className="w-2 h-2 rounded-full bg-[#64748b]" />
                  )}
                  <span className="text-xs text-[#A0A0B0]">Auto-Start</span>
                </div>
                <div className="flex items-center gap-2">
                  {automation.phases.autoPostResults ? (
                    <div className="w-2 h-2 rounded-full bg-[#22c55e]" />
                  ) : (
                    <div className="w-2 h-2 rounded-full bg-[#64748b]" />
                  )}
                  <span className="text-xs text-[#A0A0B0]">Auto-Post Results</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[#3a3a4c]">
              <div className="flex items-center gap-6 text-sm">
                <div>
                  <span className="text-[#A0A0B0]">Next Run: </span>
                  <span className="text-[#EAEAEA] font-medium">{automation.nextRun}</span>
                </div>
                {automation.lastRun && (
                  <div>
                    <span className="text-[#A0A0B0]">Last Run: </span>
                    <span className="text-[#EAEAEA] font-medium">{automation.lastRun}</span>
                  </div>
                )}
              </div>
              <button
                onClick={() => success('Force run started')}
                className="px-4 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg text-sm font-medium transition-colors"
              >
                Force Run Now
              </button>
            </div>
          </div>
        ))}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#EAEAEA]">Create Automation</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-[#A0A0B0] hover:text-[#EAEAEA] transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Event Name</label>
                <input
                  type="text"
                  value={newAutomation.name}
                  onChange={(e) => setNewAutomation({ ...newAutomation, name: e.target.value })}
                  placeholder="Weekly EU Tournament"
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Event Type</label>
                <select
                  value={newAutomation.type}
                  onChange={(e) => setNewAutomation({ ...newAutomation, type: e.target.value as any })}
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                >
                  <option value="tournament">Tournament</option>
                  <option value="casual_event">Casual Event</option>
                  <option value="championship">Championship</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Linked Queue</label>
                <select
                  value={newAutomation.linkedQueue}
                  onChange={(e) => setNewAutomation({ ...newAutomation, linkedQueue: e.target.value })}
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                >
                  <option value="">Select Queue</option>
                  <option value="EU Ranked 2v2">EU Ranked 2v2</option>
                  <option value="NA Casual 1v1">NA Casual 1v1</option>
                  <option value="Asia Ranked 3v3">Asia Ranked 3v3</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Days to Run</label>
                <div className="flex flex-wrap gap-2">
                  {allDays.map((day) => (
                    <button
                      key={day}
                      onClick={() => {
                        const days = newAutomation.days.includes(day)
                          ? newAutomation.days.filter(d => d !== day)
                          : [...newAutomation.days, day];
                        setNewAutomation({ ...newAutomation, days });
                      }}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                        newAutomation.days.includes(day)
                          ? 'bg-[#4f46e5] text-white'
                          : 'bg-[#1e1e2f] text-[#A0A0B0] hover:bg-[#3a3a4c]'
                      }`}
                    >
                      {day.slice(0, 3)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Time</label>
                  <input
                    type="time"
                    value={newAutomation.time}
                    onChange={(e) => setNewAutomation({ ...newAutomation, time: e.target.value })}
                    className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Timezone</label>
                  <select
                    value={newAutomation.timezone}
                    onChange={(e) => setNewAutomation({ ...newAutomation, timezone: e.target.value })}
                    className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                  >
                    <option value="America/New_York">America/New York (EST)</option>
                    <option value="America/Los_Angeles">America/Los Angeles (PST)</option>
                    <option value="Europe/London">Europe/London (GMT)</option>
                    <option value="Europe/Paris">Europe/Paris (CET)</option>
                    <option value="Asia/Tokyo">Asia/Tokyo (JST)</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => {
                    success('Automation created successfully');
                    setShowCreateModal(false);
                  }}
                  className="flex-1 px-4 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg font-medium transition-colors"
                >
                  Create Automation
                </button>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
