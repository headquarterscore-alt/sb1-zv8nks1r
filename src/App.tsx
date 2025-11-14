import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from './components/Layout/MainLayout';
import Dashboard from './pages/Dashboard';
import Queues from './pages/Queues';
import Leaderboard from './pages/Leaderboard';
import Tournaments from './pages/Tournaments';
import Leagues from './pages/Leagues';
import Economy from './pages/Economy';
import BotConfig from './pages/BotConfig';
import Settings from './pages/Settings';
import Wagers from './pages/Wagers';
import Bounties from './pages/Bounties';
import Betting from './pages/Betting';
import Automation from './pages/Automation';
import StatsReports from './pages/StatsReports';
import Logs from './pages/Logs';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="queues" element={<Queues />} />
          <Route path="leaderboard" element={<Leaderboard />} />
          <Route path="tournaments" element={<Tournaments />} />
          <Route path="leagues" element={<Leagues />} />
          <Route path="economy" element={<Economy />} />
          <Route path="wagers" element={<Wagers />} />
          <Route path="bounties" element={<Bounties />} />
          <Route path="betting" element={<Betting />} />
          <Route path="automation" element={<Automation />} />
          <Route path="stats-reports" element={<StatsReports />} />
          <Route path="logs" element={<Logs />} />
          <Route path="bot-config" element={<BotConfig />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
