import { useState } from 'react';
import { Save, Download, Upload, Server, Hash, Bell, Users, Key, Database, Shield } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/Toast/ToastContainer';

export default function Settings() {
  const [activeTab, setActiveTab] = useState<'general' | 'channels' | 'roles' | 'integrations' | 'backups' | 'permissions'>('general');
  const { toasts, removeToast, success } = useToast();

  // Mock settings data
  const [generalSettings, setGeneralSettings] = useState({
    serverName: 'CoreBot Server',
    serverId: '123456789012345678',
    region: 'US-East',
    botStatus: 'online',
    defaultLanguage: 'en',
    timezone: 'America/New_York',
  });

  const [channelSettings, setChannelSettings] = useState({
    announcementsChannel: '987654321098765432',
    resultsChannel: '876543210987654321',
    bettingChannel: '765432109876543210',
    logsChannel: '654321098765432109',
  });

  const [roleSettings, setRoleSettings] = useState({
    adminRoles: ['Admin', 'Server Owner'],
    moderatorRoles: ['Moderator', 'Staff'],
    tournamentOrganizerRoles: ['TO', 'Event Manager'],
  });

  const [integrations, setIntegrations] = useState({
    challongeApiKey: '',
    startGgApiKey: '',
    webhookUrl: '',
  });

  const [permissions, setPermissions] = useState({
    canCreateQueues: ['Admin', 'Moderator'],
    canManageEconomy: ['Admin'],
    canViewLogs: ['Admin', 'Moderator'],
    canManageTournaments: ['Admin', 'Tournament Organizer'],
  });

  return (
    <div className="space-y-6">
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#EAEAEA] mb-2">Settings</h1>
          <p className="text-[#A0A0B0]">System configuration and integrations</p>
        </div>
        <button
          onClick={() => success('Settings saved successfully')}
          className="px-4 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          Save All Changes
        </button>
      </div>

      <div className="border-b border-[#3a3a4c]">
        <div className="flex gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('general')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 whitespace-nowrap ${
              activeTab === 'general'
                ? 'border-[#4f46e5] text-[#EAEAEA]'
                : 'border-transparent text-[#A0A0B0] hover:text-[#EAEAEA]'
            }`}
          >
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4" />
              General
            </div>
          </button>
          <button
            onClick={() => setActiveTab('channels')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 whitespace-nowrap ${
              activeTab === 'channels'
                ? 'border-[#4f46e5] text-[#EAEAEA]'
                : 'border-transparent text-[#A0A0B0] hover:text-[#EAEAEA]'
            }`}
          >
            <div className="flex items-center gap-2">
              <Hash className="w-4 h-4" />
              Channels
            </div>
          </button>
          <button
            onClick={() => setActiveTab('roles')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 whitespace-nowrap ${
              activeTab === 'roles'
                ? 'border-[#4f46e5] text-[#EAEAEA]'
                : 'border-transparent text-[#A0A0B0] hover:text-[#EAEAEA]'
            }`}
          >
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Roles
            </div>
          </button>
          <button
            onClick={() => setActiveTab('integrations')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 whitespace-nowrap ${
              activeTab === 'integrations'
                ? 'border-[#4f46e5] text-[#EAEAEA]'
                : 'border-transparent text-[#A0A0B0] hover:text-[#EAEAEA]'
            }`}
          >
            <div className="flex items-center gap-2">
              <Key className="w-4 h-4" />
              Integrations
            </div>
          </button>
          <button
            onClick={() => setActiveTab('backups')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 whitespace-nowrap ${
              activeTab === 'backups'
                ? 'border-[#4f46e5] text-[#EAEAEA]'
                : 'border-transparent text-[#A0A0B0] hover:text-[#EAEAEA]'
            }`}
          >
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4" />
              Backups
            </div>
          </button>
          <button
            onClick={() => setActiveTab('permissions')}
            className={`px-4 py-3 font-medium transition-colors border-b-2 whitespace-nowrap ${
              activeTab === 'permissions'
                ? 'border-[#4f46e5] text-[#EAEAEA]'
                : 'border-transparent text-[#A0A0B0] hover:text-[#EAEAEA]'
            }`}
          >
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Permissions
            </div>
          </button>
        </div>
      </div>

      {activeTab === 'general' && (
        <div className="space-y-6">
          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6">
            <h3 className="text-lg font-semibold text-[#EAEAEA] mb-4">Server Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Server Name</label>
                <input
                  type="text"
                  value={generalSettings.serverName}
                  onChange={(e) => setGeneralSettings({ ...generalSettings, serverName: e.target.value })}
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Server ID</label>
                <input
                  type="text"
                  value={generalSettings.serverId}
                  disabled
                  className="w-full bg-[#1e1e2f] text-[#A0A0B0] border border-[#3a3a4c] rounded-lg px-4 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Region</label>
                <select
                  value={generalSettings.region}
                  onChange={(e) => setGeneralSettings({ ...generalSettings, region: e.target.value })}
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                >
                  <option value="US-East">US-East</option>
                  <option value="US-West">US-West</option>
                  <option value="EU-Central">EU-Central</option>
                  <option value="Asia-Pacific">Asia-Pacific</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Bot Status</label>
                <div className="flex items-center gap-3">
                  <span className={`w-3 h-3 rounded-full ${generalSettings.botStatus === 'online' ? 'bg-[#22c55e]' : 'bg-[#ef4444]'}`} />
                  <select
                    value={generalSettings.botStatus}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, botStatus: e.target.value })}
                    className="flex-1 bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                  >
                    <option value="online">Online</option>
                    <option value="idle">Idle</option>
                    <option value="dnd">Do Not Disturb</option>
                    <option value="offline">Offline</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6">
            <h3 className="text-lg font-semibold text-[#EAEAEA] mb-4">Localization</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Default Language</label>
                <select
                  value={generalSettings.defaultLanguage}
                  onChange={(e) => setGeneralSettings({ ...generalSettings, defaultLanguage: e.target.value })}
                  className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                >
                  <option value="en">English</option>
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
                  <option value="de">German</option>
                  <option value="ja">Japanese</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Timezone</label>
                <select
                  value={generalSettings.timezone}
                  onChange={(e) => setGeneralSettings({ ...generalSettings, timezone: e.target.value })}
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
          </div>
        </div>
      )}

      {activeTab === 'channels' && (
        <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6">
          <h3 className="text-lg font-semibold text-[#EAEAEA] mb-4">Channel Configuration</h3>
          <p className="text-sm text-[#A0A0B0] mb-6">Configure which channels the bot uses for various features</p>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">
                <Hash className="w-4 h-4 inline mr-2" />
                Announcements Channel
              </label>
              <input
                type="text"
                value={channelSettings.announcementsChannel}
                onChange={(e) => setChannelSettings({ ...channelSettings, announcementsChannel: e.target.value })}
                placeholder="Channel ID"
                className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
              />
              <p className="text-xs text-[#A0A0B0] mt-1">Used for tournament announcements and server-wide updates</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">
                <Hash className="w-4 h-4 inline mr-2" />
                Results Channel
              </label>
              <input
                type="text"
                value={channelSettings.resultsChannel}
                onChange={(e) => setChannelSettings({ ...channelSettings, resultsChannel: e.target.value })}
                placeholder="Channel ID"
                className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
              />
              <p className="text-xs text-[#A0A0B0] mt-1">Used for posting match results and winners</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">
                <Hash className="w-4 h-4 inline mr-2" />
                Betting Channel (Optional)
              </label>
              <input
                type="text"
                value={channelSettings.bettingChannel}
                onChange={(e) => setChannelSettings({ ...channelSettings, bettingChannel: e.target.value })}
                placeholder="Channel ID"
                className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
              />
              <p className="text-xs text-[#A0A0B0] mt-1">Where betting information and odds are posted</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">
                <Hash className="w-4 h-4 inline mr-2" />
                Logs Channel (Admin Only)
              </label>
              <input
                type="text"
                value={channelSettings.logsChannel}
                onChange={(e) => setChannelSettings({ ...channelSettings, logsChannel: e.target.value })}
                placeholder="Channel ID"
                className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
              />
              <p className="text-xs text-[#A0A0B0] mt-1">System logs and admin actions (should be private)</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'roles' && (
        <div className="space-y-6">
          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6">
            <h3 className="text-lg font-semibold text-[#EAEAEA] mb-4">Admin Roles</h3>
            <p className="text-sm text-[#A0A0B0] mb-4">Users with these roles have full access to all features</p>
            <div className="space-y-2">
              {roleSettings.adminRoles.map((role, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-[#1e1e2f] rounded-lg px-4 py-3">
                  <Users className="w-4 h-4 text-[#4f46e5]" />
                  <span className="flex-1 text-[#EAEAEA]">{role}</span>
                  <button className="text-[#ef4444] hover:text-[#dc2626] text-sm">Remove</button>
                </div>
              ))}
              <button className="w-full px-4 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg text-sm font-medium transition-colors">
                Add Role
              </button>
            </div>
          </div>

          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6">
            <h3 className="text-lg font-semibold text-[#EAEAEA] mb-4">Moderator Roles</h3>
            <p className="text-sm text-[#A0A0B0] mb-4">Users with these roles can manage queues and moderate players</p>
            <div className="space-y-2">
              {roleSettings.moderatorRoles.map((role, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-[#1e1e2f] rounded-lg px-4 py-3">
                  <Users className="w-4 h-4 text-[#22c55e]" />
                  <span className="flex-1 text-[#EAEAEA]">{role}</span>
                  <button className="text-[#ef4444] hover:text-[#dc2626] text-sm">Remove</button>
                </div>
              ))}
              <button className="w-full px-4 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg text-sm font-medium transition-colors">
                Add Role
              </button>
            </div>
          </div>

          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6">
            <h3 className="text-lg font-semibold text-[#EAEAEA] mb-4">Tournament Organizer Roles</h3>
            <p className="text-sm text-[#A0A0B0] mb-4">Users with these roles can create and manage tournaments</p>
            <div className="space-y-2">
              {roleSettings.tournamentOrganizerRoles.map((role, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-[#1e1e2f] rounded-lg px-4 py-3">
                  <Users className="w-4 h-4 text-[#f59e0b]" />
                  <span className="flex-1 text-[#EAEAEA]">{role}</span>
                  <button className="text-[#ef4444] hover:text-[#dc2626] text-sm">Remove</button>
                </div>
              ))}
              <button className="w-full px-4 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg text-sm font-medium transition-colors">
                Add Role
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'integrations' && (
        <div className="space-y-6">
          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6">
            <h3 className="text-lg font-semibold text-[#EAEAEA] mb-4">Challonge Integration</h3>
            <p className="text-sm text-[#A0A0B0] mb-4">Connect to Challonge for tournament bracket management</p>
            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">API Key</label>
              <input
                type="password"
                value={integrations.challongeApiKey}
                onChange={(e) => setIntegrations({ ...integrations, challongeApiKey: e.target.value })}
                placeholder="Enter your Challonge API key"
                className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
              />
              <a href="https://challonge.com/settings/developer" target="_blank" rel="noopener noreferrer" className="text-xs text-[#4f46e5] hover:underline mt-1 inline-block">
                Get API Key →
              </a>
            </div>
          </div>

          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6">
            <h3 className="text-lg font-semibold text-[#EAEAEA] mb-4">Start.gg Integration</h3>
            <p className="text-sm text-[#A0A0B0] mb-4">Connect to Start.gg (formerly Smash.gg) for tournament sync</p>
            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">API Token</label>
              <input
                type="password"
                value={integrations.startGgApiKey}
                onChange={(e) => setIntegrations({ ...integrations, startGgApiKey: e.target.value })}
                placeholder="Enter your Start.gg API token"
                className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
              />
            </div>
          </div>

          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6">
            <h3 className="text-lg font-semibold text-[#EAEAEA] mb-4">Webhooks</h3>
            <p className="text-sm text-[#A0A0B0] mb-4">Send match results and events to external services</p>
            <div>
              <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Webhook URL</label>
              <input
                type="text"
                value={integrations.webhookUrl}
                onChange={(e) => setIntegrations({ ...integrations, webhookUrl: e.target.value })}
                placeholder="https://your-webhook-url.com/endpoint"
                className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
              />
            </div>
            <button
              onClick={() => success('Webhook test sent successfully')}
              className="mt-4 px-4 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg text-sm font-medium transition-colors"
            >
              Test Webhook
            </button>
          </div>
        </div>
      )}

      {activeTab === 'backups' && (
        <div className="space-y-6">
          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6">
            <h3 className="text-lg font-semibold text-[#EAEAEA] mb-4">Automatic Backups</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[#EAEAEA] font-medium">Enable Auto-Backup</p>
                  <p className="text-sm text-[#A0A0B0]">Automatically backup your data daily</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" defaultChecked className="sr-only peer" />
                  <div className="w-11 h-6 bg-[#3a3a4c] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#4f46e5]"></div>
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Backup Frequency</label>
                <select className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]">
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#EAEAEA] mb-2">Retention Period</label>
                <select className="w-full bg-[#1e1e2f] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]">
                  <option value="7">7 days</option>
                  <option value="14">14 days</option>
                  <option value="30">30 days</option>
                  <option value="90">90 days</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6">
            <h3 className="text-lg font-semibold text-[#EAEAEA] mb-4">Manual Backup</h3>
            <p className="text-sm text-[#A0A0B0] mb-4">Download a complete backup of your bot configuration and data</p>
            <div className="flex gap-3">
              <button
                onClick={() => success('Backup created successfully')}
                className="px-4 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download Backup
              </button>
              <button
                onClick={() => success('Restore modal would open')}
                className="px-4 py-2 bg-[#3a3a4c] hover:bg-[#4a4a5c] text-[#EAEAEA] rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                <Upload className="w-4 h-4" />
                Restore from Backup
              </button>
            </div>
          </div>

          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6">
            <h3 className="text-lg font-semibold text-[#EAEAEA] mb-4">Recent Backups</h3>
            <div className="space-y-2">
              {['2025-11-08 14:30:00', '2025-11-07 14:30:00', '2025-11-06 14:30:00'].map((date, idx) => (
                <div key={idx} className="flex items-center justify-between bg-[#1e1e2f] rounded-lg px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Database className="w-5 h-5 text-[#4f46e5]" />
                    <div>
                      <p className="text-[#EAEAEA] font-medium">Backup {date}</p>
                      <p className="text-xs text-[#A0A0B0]">Size: 2.4 MB</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="text-[#4f46e5] hover:text-[#4338ca] text-sm">Download</button>
                    <button className="text-[#22c55e] hover:text-[#16a34a] text-sm">Restore</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'permissions' && (
        <div className="space-y-6">
          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6">
            <h3 className="text-lg font-semibold text-[#EAEAEA] mb-4">Role-Based Permissions</h3>
            <p className="text-sm text-[#A0A0B0] mb-6">Configure who can access different features of the bot</p>

            <div className="space-y-6">
              <div>
                <h4 className="text-md font-semibold text-[#EAEAEA] mb-3">Queue Management</h4>
                <div className="bg-[#1e1e2f] rounded-lg p-4">
                  <p className="text-sm text-[#A0A0B0] mb-2">Who can create and manage queues?</p>
                  <div className="flex flex-wrap gap-2">
                    {permissions.canCreateQueues.map((role, idx) => (
                      <span key={idx} className="px-3 py-1 bg-[#4f46e5]/20 text-[#4f46e5] border border-[#4f46e5]/30 rounded-full text-sm">
                        {role}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-md font-semibold text-[#EAEAEA] mb-3">Economy Management</h4>
                <div className="bg-[#1e1e2f] rounded-lg p-4">
                  <p className="text-sm text-[#A0A0B0] mb-2">Who can manage economy and give/take coins?</p>
                  <div className="flex flex-wrap gap-2">
                    {permissions.canManageEconomy.map((role, idx) => (
                      <span key={idx} className="px-3 py-1 bg-[#22c55e]/20 text-[#22c55e] border border-[#22c55e]/30 rounded-full text-sm">
                        {role}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-md font-semibold text-[#EAEAEA] mb-3">Logs & Monitoring</h4>
                <div className="bg-[#1e1e2f] rounded-lg p-4">
                  <p className="text-sm text-[#A0A0B0] mb-2">Who can view system logs and activity?</p>
                  <div className="flex flex-wrap gap-2">
                    {permissions.canViewLogs.map((role, idx) => (
                      <span key={idx} className="px-3 py-1 bg-[#f59e0b]/20 text-[#f59e0b] border border-[#f59e0b]/30 rounded-full text-sm">
                        {role}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-md font-semibold text-[#EAEAEA] mb-3">Tournament Management</h4>
                <div className="bg-[#1e1e2f] rounded-lg p-4">
                  <p className="text-sm text-[#A0A0B0] mb-2">Who can create and manage tournaments?</p>
                  <div className="flex flex-wrap gap-2">
                    {permissions.canManageTournaments.map((role, idx) => (
                      <span key={idx} className="px-3 py-1 bg-[#ec4899]/20 text-[#ec4899] border border-[#ec4899]/30 rounded-full text-sm">
                        {role}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6">
            <h3 className="text-lg font-semibold text-[#EAEAEA] mb-4">Advanced Permissions</h3>
            <div className="space-y-3">
              {[
                { name: 'Can Force Match Results', enabled: false },
                { name: 'Can Override MMR Changes', enabled: false },
                { name: 'Can Manage Wagers & Bounties', enabled: true },
                { name: 'Can Create Automations', enabled: true },
                { name: 'Can Export Data', enabled: true },
              ].map((perm, idx) => (
                <div key={idx} className="flex items-center justify-between bg-[#1e1e2f] rounded-lg px-4 py-3">
                  <span className="text-[#EAEAEA]">{perm.name}</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked={perm.enabled} className="sr-only peer" />
                    <div className="w-11 h-6 bg-[#3a3a4c] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#4f46e5]"></div>
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
