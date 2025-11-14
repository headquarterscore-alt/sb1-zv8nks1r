import { Calculator, RefreshCw, TrendingUp, TrendingDown } from 'lucide-react';
import { useState, useEffect } from 'react';

interface MMRCalculatorProps {
  baseWinDelta: number;
  baseLossDelta: number;
  variance: number;
  underdogEnabled: boolean;
  underdogThreshold: number;
  underdogBonus: number;
  placementEnabled: boolean;
  placementBoost: number;
  streakEnabled: boolean;
  streakBonus: number;
  streakMax: number;
}

export default function MMRCalculator({
  baseWinDelta,
  baseLossDelta,
  variance,
  underdogEnabled,
  underdogThreshold,
  underdogBonus,
  placementEnabled,
  placementBoost,
  streakEnabled,
  streakBonus,
  streakMax,
}: MMRCalculatorProps) {
  const [playerAMMR, setPlayerAMMR] = useState(1000);
  const [playerBMMR, setPlayerBMMR] = useState(1200);
  const [playerAStreak, setPlayerAStreak] = useState(0);
  const [playerBStreak, setPlayerBStreak] = useState(0);
  const [playerAPlacement, setPlayerAPlacement] = useState(false);
  const [playerBPlacement, setPlayerBPlacement] = useState(false);

  const [result, setResult] = useState<{
    aWins: { gain: number; breakdown: string[] };
    bWins: { gain: number; breakdown: string[] };
  } | null>(null);

  useEffect(() => {
    calculateResults();
  }, [
    playerAMMR,
    playerBMMR,
    playerAStreak,
    playerBStreak,
    playerAPlacement,
    playerBPlacement,
    baseWinDelta,
    baseLossDelta,
    variance,
    underdogEnabled,
    underdogThreshold,
    underdogBonus,
    placementEnabled,
    placementBoost,
    streakEnabled,
    streakBonus,
    streakMax,
  ]);

  function calculateResults() {
    const mmrDiff = Math.abs(playerAMMR - playerBMMR);
    const isUnderdog = mmrDiff >= underdogThreshold;

    const calculateForWinner = (
      winnerMMR: number,
      loserMMR: number,
      winnerStreak: number,
      winnerPlacement: boolean,
      isWinnerUnderdog: boolean
    ) => {
      let gain = baseWinDelta;
      const breakdown: string[] = [`Base: +${baseWinDelta}`];

      if (underdogEnabled && isUnderdog && isWinnerUnderdog) {
        gain += underdogBonus;
        breakdown.push(`Underdog Bonus: +${underdogBonus}`);
      }

      if (underdogEnabled && isUnderdog && !isWinnerUnderdog) {
        gain -= underdogBonus;
        breakdown.push(`Expected Win: -${underdogBonus}`);
      }

      if (placementEnabled && winnerPlacement) {
        const boost = Math.round(gain * placementBoost);
        gain += boost;
        breakdown.push(`Placement Boost: +${boost}`);
      }

      if (streakEnabled && winnerStreak > 0) {
        const streakAmount = Math.min(winnerStreak * streakBonus, streakMax);
        gain += streakAmount;
        breakdown.push(`Win Streak (${winnerStreak}): +${streakAmount}`);
      }

      const varianceFactor = variance / 1600;
      gain = Math.round(gain * varianceFactor);

      if (varianceFactor !== 1) {
        breakdown.push(`Variance Adjusted (${variance}): ×${varianceFactor.toFixed(2)}`);
      }

      return { gain, breakdown };
    };

    const aWinsResult = calculateForWinner(
      playerAMMR,
      playerBMMR,
      playerAStreak,
      playerAPlacement,
      playerAMMR < playerBMMR
    );

    const bWinsResult = calculateForWinner(
      playerBMMR,
      playerAMMR,
      playerBStreak,
      playerBPlacement,
      playerBMMR < playerAMMR
    );

    setResult({
      aWins: aWinsResult,
      bWins: bWinsResult,
    });
  }

  function swapPlayers() {
    const tempMMR = playerAMMR;
    const tempStreak = playerAStreak;
    const tempPlacement = playerAPlacement;

    setPlayerAMMR(playerBMMR);
    setPlayerAStreak(playerBStreak);
    setPlayerAPlacement(playerBPlacement);

    setPlayerBMMR(tempMMR);
    setPlayerBStreak(tempStreak);
    setPlayerBPlacement(tempPlacement);
  }

  return (
    <div className="bg-[#2a2a3c] rounded-lg border border-[#3a3a4c] p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Calculator className="w-6 h-6 text-[#4f46e5]" />
          <div>
            <h4 className="text-lg font-semibold text-[#EAEAEA]">MMR Calculator</h4>
            <p className="text-sm text-[#A0A0B0]">Test match outcomes with current settings</p>
          </div>
        </div>
        <button
          onClick={swapPlayers}
          className="p-2 hover:bg-[#3a3a4c] rounded transition-colors text-[#A0A0B0] hover:text-[#EAEAEA]"
          title="Swap players"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="bg-[#1e1e2f] rounded-lg p-4 border border-[#3a3a4c]">
          <h5 className="text-sm font-semibold text-[#EAEAEA] mb-4">Player A</h5>
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-[#A0A0B0] mb-2">MMR</label>
              <input
                type="number"
                value={playerAMMR}
                onChange={(e) => setPlayerAMMR(parseInt(e.target.value) || 0)}
                className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
              />
            </div>
            {streakEnabled && (
              <div>
                <label className="block text-xs text-[#A0A0B0] mb-2">Win Streak</label>
                <input
                  type="number"
                  min="0"
                  value={playerAStreak}
                  onChange={(e) => setPlayerAStreak(parseInt(e.target.value) || 0)}
                  className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
              </div>
            )}
            {placementEnabled && (
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={playerAPlacement}
                  onChange={(e) => setPlayerAPlacement(e.target.checked)}
                  className="w-4 h-4 rounded border-[#3a3a4c] text-[#4f46e5] focus:ring-[#4f46e5]"
                />
                <span className="text-sm text-[#EAEAEA]">In Placement</span>
              </label>
            )}
          </div>
        </div>

        <div className="bg-[#1e1e2f] rounded-lg p-4 border border-[#3a3a4c]">
          <h5 className="text-sm font-semibold text-[#EAEAEA] mb-4">Player B</h5>
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-[#A0A0B0] mb-2">MMR</label>
              <input
                type="number"
                value={playerBMMR}
                onChange={(e) => setPlayerBMMR(parseInt(e.target.value) || 0)}
                className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
              />
            </div>
            {streakEnabled && (
              <div>
                <label className="block text-xs text-[#A0A0B0] mb-2">Win Streak</label>
                <input
                  type="number"
                  min="0"
                  value={playerBStreak}
                  onChange={(e) => setPlayerBStreak(parseInt(e.target.value) || 0)}
                  className="w-full bg-[#2a2a3c] text-[#EAEAEA] border border-[#3a3a4c] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
              </div>
            )}
            {placementEnabled && (
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={playerBPlacement}
                  onChange={(e) => setPlayerBPlacement(e.target.checked)}
                  className="w-4 h-4 rounded border-[#3a3a4c] text-[#4f46e5] focus:ring-[#4f46e5]"
                />
                <span className="text-sm text-[#EAEAEA]">In Placement</span>
              </label>
            )}
          </div>
        </div>
      </div>

      {result && (
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-[#22c55e]/10 rounded-lg p-4 border border-[#22c55e]/30">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-5 h-5 text-[#22c55e]" />
              <h5 className="text-sm font-semibold text-[#EAEAEA]">If Player A Wins</h5>
            </div>
            <div className="mb-3">
              <p className="text-2xl font-bold text-[#22c55e]">+{result.aWins.gain} MMR</p>
              <p className="text-sm text-[#A0A0B0]">
                {playerAMMR} → {playerAMMR + result.aWins.gain}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#A0A0B0] mb-1">Breakdown:</p>
              {result.aWins.breakdown.map((item, index) => (
                <p key={index} className="text-xs text-[#EAEAEA]">
                  • {item}
                </p>
              ))}
            </div>
          </div>

          <div className="bg-[#22c55e]/10 rounded-lg p-4 border border-[#22c55e]/30">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-5 h-5 text-[#22c55e]" />
              <h5 className="text-sm font-semibold text-[#EAEAEA]">If Player B Wins</h5>
            </div>
            <div className="mb-3">
              <p className="text-2xl font-bold text-[#22c55e]">+{result.bWins.gain} MMR</p>
              <p className="text-sm text-[#A0A0B0]">
                {playerBMMR} → {playerBMMR + result.bWins.gain}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#A0A0B0] mb-1">Breakdown:</p>
              {result.bWins.breakdown.map((item, index) => (
                <p key={index} className="text-xs text-[#EAEAEA]">
                  • {item}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="mt-4 bg-[#1e1e2f] rounded-lg p-4 border border-[#3a3a4c]">
        <p className="text-xs text-[#A0A0B0]">
          <span className="font-semibold text-[#EAEAEA]">Active Features:</span>{' '}
          {[
            underdogEnabled && 'Underdog Bonus',
            placementEnabled && 'Placement Matches',
            streakEnabled && 'Win Streaks',
            variance !== 1600 && `Custom Variance (${variance})`,
          ]
            .filter(Boolean)
            .join(', ') || 'Base MMR only'}
        </p>
      </div>
    </div>
  );
}
