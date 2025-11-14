import { Home, Award, Trophy, BarChart, Coins, Settings, Sliders, Swords, Target, BarChart3, Zap, TrendingUp, FileText, Layers } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const navigationItems = [
  { path: '/', icon: Home, label: 'Dashboard' },
  { path: '/queues', icon: Layers, label: 'Queues' },
  { path: '/leaderboard', icon: Award, label: 'Leaderboard' },
  { path: '/tournaments', icon: Trophy, label: 'Tournaments' },
  { path: '/leagues', icon: BarChart, label: 'Leagues' },
  { path: '/economy', icon: Coins, label: 'Economy' },
  { path: '/wagers', icon: Swords, label: 'Wagers' },
  { path: '/bounties', icon: Target, label: 'Bounties' },
  { path: '/betting', icon: BarChart3, label: 'Betting' },
  { path: '/automation', icon: Zap, label: 'Automation' },
  { path: '/stats-reports', icon: TrendingUp, label: 'Stats & Reports' },
  { path: '/logs', icon: FileText, label: 'Logs' },
  { path: '/bot-config', icon: Settings, label: 'Bot Configuration' },
  { path: '/settings', icon: Sliders, label: 'Settings' },
];

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 h-screen w-60 bg-[#2a2a3c] border-r border-[#3a3a4c]">
      <div className="flex flex-col h-full">
        <div className="p-6 border-b border-[#3a3a4c]">
          <div className="flex items-center gap-3">
            <img
              src="/image.png"
              alt="CoreBot Logo"
              className="w-10 h-10 rounded-lg object-cover"
            />
            <h1 className="text-xl font-semibold text-[#EAEAEA]">CoreBot</h1>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-[#4f46e5] text-white border-l-4 border-[#6366f1]'
                      : 'text-[#A0A0B0] hover:bg-[#3a3a4c] hover:text-[#EAEAEA]'
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
