import { TrendingUp, TrendingDown } from 'lucide-react';

interface PlayerStatsCardProps {
  playerName: string;
  mmr: number;
  rank: number;
  derank?: number;
  rankUp?: number;
  winRate: number;
  points: number;
  wins: number;
  losses: number;
  totalGames: number;
  previousGames: Array<{ result: 'win' | 'loss'; mmrChange: number }>;
}

export default function PlayerStatsCard({
  playerName,
  mmr,
  rank,
  derank,
  rankUp,
  winRate,
  points,
  wins,
  losses,
  totalGames,
  previousGames,
}: PlayerStatsCardProps) {
  const maxMMRChange = Math.max(...previousGames.map((g) => Math.abs(g.mmrChange)));

  return (
    <div className="relative bg-gradient-to-br from-[#1a1a2e] to-[#16162a] rounded-lg border-2 border-[#3a3a4c] overflow-hidden">
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            linear-gradient(45deg, transparent 48%, #3a3a4c 48%, #3a3a4c 52%, transparent 52%),
            linear-gradient(-45deg, transparent 48%, #3a3a4c 48%, #3a3a4c 52%, transparent 52%)
          `,
          backgroundSize: '20px 20px',
        }}
      />

      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#4f46e5] to-transparent" />
      <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#4f46e5] to-transparent" />

      <div className="relative p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#3a3a4c] pb-4">
          <div className="flex items-center gap-3">
            <div className="text-xl font-bold text-[#EAEAEA] tracking-wider uppercase">{playerName}</div>
          </div>
          <div className="text-right">
            <div className="text-xs text-[#A0A0B0] mb-1">MMR</div>
            <div className="text-3xl font-bold text-[#4f46e5]">{mmr}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[#1e1e2f] rounded border border-[#3a3a4c] p-3 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 bg-[#ef4444]/10 rounded-full blur-2xl" />
            <div className="relative">
              <div className="text-xs text-[#A0A0B0] mb-2 flex items-center gap-2">
                <TrendingDown className="w-3 h-3" />
                DERANK
              </div>
              <div className="text-2xl font-bold text-[#ef4444]">{derank || '-'}</div>
            </div>
          </div>

          <div className="bg-[#1e1e2f] rounded border border-[#3a3a4c] p-3 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 bg-[#22c55e]/10 rounded-full blur-2xl" />
            <div className="relative">
              <div className="text-xs text-[#A0A0B0] mb-2 flex items-center gap-2">
                <TrendingUp className="w-3 h-3" />
                RANK UP
              </div>
              <div className="text-2xl font-bold text-[#22c55e]">{rankUp || '-'}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="bg-[#1e1e2f] rounded border border-[#3a3a4c] p-3">
            <div className="text-xs text-[#A0A0B0] mb-2">RANK</div>
            <div className="text-xl font-bold text-[#EAEAEA]">#{rank}</div>
            <div className="text-xs text-[#4f46e5] mt-1">TOP</div>
          </div>

          <div className="bg-[#1e1e2f] rounded border border-[#3a3a4c] p-3 relative">
            <div className="text-xs text-[#A0A0B0] mb-2">WINRATE</div>
            <div className="text-xl font-bold text-[#EAEAEA]">{winRate}%</div>
            <div className="text-xs text-[#4f46e5] mt-1">TOP</div>
          </div>

          <div className="bg-[#1e1e2f] rounded border border-[#3a3a4c] p-3">
            <div className="text-xs text-[#A0A0B0] mb-2">POINTS</div>
            <div className="text-xl font-bold text-[#EAEAEA]">{points}</div>
            <div className="text-xs text-[#4f46e5] mt-1">TOP</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="bg-[#1e1e2f] rounded border border-[#3a3a4c] p-3">
            <div className="text-xs text-[#A0A0B0] mb-2">WINS</div>
            <div className="text-xl font-bold text-[#22c55e]">{wins}</div>
            <div className="text-xs text-[#4f46e5] mt-1">TOP</div>
          </div>

          <div className="bg-[#1e1e2f] rounded border border-[#3a3a4c] p-3">
            <div className="text-xs text-[#A0A0B0] mb-2">LOSSES</div>
            <div className="text-xl font-bold text-[#ef4444]">{losses}</div>
            <div className="text-xs text-[#64748b] mt-1">BOTTOM</div>
          </div>

          <div className="bg-[#1e1e2f] rounded border border-[#3a3a4c] p-3">
            <div className="text-xs text-[#A0A0B0] mb-2">GAMES</div>
            <div className="text-xl font-bold text-[#EAEAEA]">{totalGames}</div>
            <div className="text-xs text-[#4f46e5] mt-1">TOP</div>
          </div>
        </div>

        <div className="bg-[#1e1e2f] rounded border border-[#3a3a4c] p-4">
          <div className="text-xs text-[#A0A0B0] mb-3 uppercase tracking-wider">Previous Games</div>
          <div className="h-32 flex items-end gap-1">
            {previousGames.map((game, index) => {
              const height = (Math.abs(game.mmrChange) / maxMMRChange) * 100;
              const isWin = game.result === 'win';
              return (
                <div key={index} className="flex-1 flex flex-col items-center justify-end gap-1 group relative">
                  <div
                    className={`w-full rounded-t transition-all duration-200 ${
                      isWin ? 'bg-[#22c55e] group-hover:bg-[#16a34a]' : 'bg-[#ef4444] group-hover:bg-[#dc2626]'
                    }`}
                    style={{ height: `${height}%`, minHeight: '4px' }}
                  />
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-[#2a2a3c] px-2 py-1 rounded text-xs whitespace-nowrap border border-[#3a3a4c]">
                    <div className={`font-bold ${isWin ? 'text-[#22c55e]' : 'text-[#ef4444]'}`}>
                      {isWin ? '+' : ''}{game.mmrChange}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="absolute top-2 right-2 w-3 h-3 bg-[#4f46e5] rounded-sm" />
      <div className="absolute bottom-2 left-2 w-3 h-3 border-2 border-[#4f46e5]" />
    </div>
  );
}
