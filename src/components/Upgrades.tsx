import React from 'react';
import { PlayerProfile, PartUpgrade } from '../types';
import { ArrowLeft, Cpu, Star, TrendingUp, Zap, Layers, Grip, ShieldAlert } from 'lucide-react';
import { audio } from '../utils/audio';

interface UpgradesProps {
  playerProfile: PlayerProfile;
  upgrades: PartUpgrade[];
  onUpgradePart: (partId: string, cost: number) => void;
  onNavigate: (screen: any) => void;
}

export default function Upgrades({
  playerProfile,
  upgrades,
  onUpgradePart,
  onNavigate
}: UpgradesProps) {

  const handleUpgrade = (part: PartUpgrade) => {
    if (part.currentLevel >= part.maxLevel) {
      audio.playBeep(400, 0.2);
      return;
    }

    const cost = part.baseCost * part.currentLevel; // costs scale linearly with level
    if (playerProfile.credits >= cost) {
      audio.playBeep(1200, 0.4);
      onUpgradePart(part.id, cost);
    } else {
      audio.playBeep(250, 0.3);
      alert(`크레딧이 부족합니다!\n필요 크레딧: ${cost.toLocaleString()} CR\n보유 크레딧: ${playerProfile.credits.toLocaleString()} CR`);
    }
  };

  const getPartEmoji = (id: string) => {
    switch (id) {
      case 'engine': return '🔋';
      case 'turbo': return '⚡';
      case 'chassis': return '🛞';
      case 'brakes': return '🛑';
      default: return '⚙️';
    }
  };

  const calculateTotalUpgradesPower = () => {
    return upgrades.reduce((sum, p) => sum + p.currentLevel - 1, 0);
  };

  return (
    <div className="relative min-h-screen w-full bg-[#0e0e12] text-white flex flex-col justify-between">
      {/* Background layer */}
      <div className="absolute inset-0 z-0">
        <img
          alt="Upgrade Laboratory"
          className="w-full h-full object-cover opacity-15 grayscale brightness-50"
          referrerPolicy="no-referrer"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuANtqBEDqqEhqRO2Cu2iKlnE0LrS7E-XKKpOqxqCz9H_VCsKmf0o8U4apqO93hpKCMpTmk8I3ZBWcw6MdrczdWmxB_W5t4564sdQcibssggHgx6cGIpbRAl2TgOP-U9MpvjLjKLd_ascPIM0U7c3OSJ-yvQs92lZihoX0WBnNAAFFCd6gNSIpj42IR8aovrluXIstXQv6WDPcKtAhaehZnVZM1uHlCdAVVhCwZlWwnMWUVj3Wjkcf-JFbSqi6wvK1UC8YnOvdR860k"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e12] via-transparent to-[#0e0e12]" />
        <div className="absolute inset-0 scanline opacity-10 pointer-events-none" />
      </div>

      {/* Header bar */}
      <header className="relative z-20 flex justify-between items-center px-6 md:px-12 py-4 bg-[#131317]/80 backdrop-blur-md border-b border-[#00dbe9]/20 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              audio.playClick();
              onNavigate('LOBBY');
            }}
            className="p-1 px-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#00dbe9] border border-[#00dbe9]/30 rounded hover:bg-[#00dbe9]/10 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3 h-3" /> Back
          </button>
          <div className="font-display italic text-lg font-black text-white leading-none">
            MARKETPLACE & UPGRADES
          </div>
        </div>

        <div className="flex gap-4 text-xs font-display items-center text-neutral-300">
          <div className="text-right">
            <span className="block text:[8px] text-neutral-500 uppercase tracking-widest leading-none">Credits Available</span>
            <span className="font-bold text-[#c3f400]">🪙 {playerProfile.credits.toLocaleString()} CR</span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 flex-1 max-w-5xl mx-auto w-full px-6 py-6 flex flex-col justify-between">
        
        {/* Intro HUD Banner */}
        <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-[#c3f400] flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h2 className="font-display font-bold text-lg text-white leading-tight uppercase tracking-wider">
              PERFORMANCE TUNING TERMINAL
            </h2>
            <p className="text-xs text-neutral-400 mt-1">
              Spend accrued circuit credits to install state-of-the-art military and industrial upgrades. Upgraded metrics physically boost your vehicle speed, grip thresholds, and cornering recovery ratios during race modes.
            </p>
          </div>

          <div className="bg-[#1b1b1f] border border-neutral-800 p-3 rounded flex items-center gap-3">
            <div className="text-right">
              <span className="block text-[8px] text-neutral-500 uppercase font-display font-medium">Installed Tunings</span>
              <span className="text-sm font-semibold tracking-wider font-display text-[#c3f400]">
                +{calculateTotalUpgradesPower()} LEVEL INDEX
              </span>
            </div>
            <span className="text-2xl">⚙️</span>
          </div>
        </div>

        {/* Upgrades List Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
          {upgrades.map((part) => {
            const cost = part.baseCost * part.currentLevel;
            const isMaxed = part.currentLevel >= part.maxLevel;
            const statMultiplierValue = Math.round((Math.pow(part.statMultiplier, part.currentLevel) - 1) * 100);

            return (
              <div
                key={part.id}
                className="glass-panel p-5 rounded-2xl border border-[#00dbe9]/20 hover:border-[#00dbe9]/40 transition-all flex flex-col justify-between shadow-lg"
              >
                <div>
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-neutral-900/80 rounded-xl border border-neutral-700/60 flex items-center justify-center text-xl">
                        {getPartEmoji(part.id)}
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-sm text-white tracking-wide uppercase">
                          {part.name}
                        </h3>
                        <span className="text-[10px] text-[#00dbe9] uppercase font-mono tracking-wider font-semibold">
                          Affected Stat: {part.statAffected}
                        </span>
                      </div>
                    </div>

                    <div className="text-right font-display leading-tight">
                      <span className="block text-[8px] text-neutral-500 uppercase">Tier Level</span>
                      <span className="text-sm font-bold text-[#c3f400]">
                        {part.currentLevel} / {part.maxLevel}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-neutral-400 mt-3 leading-relaxed">
                    {part.description}
                  </p>

                  {/* Level Pips Indicators */}
                  <div className="flex gap-1.5 mt-3">
                    {Array.from({ length: part.maxLevel }).map((_, idx) => (
                      <div
                        key={idx}
                        className={`h-1.5 flex-1 rounded-full transition-colors ${
                          idx < part.currentLevel ? 'bg-[#c3f400] shadow-[0_0_5px_#c3f400]' : 'bg-neutral-800'
                        }`}
                      />
                    ))}
                  </div>

                  {/* Dynamic tuning preview */}
                  <div className="mt-3 bg-neutral-900/60 border border-neutral-800/80 p-2.5 rounded flex justify-between items-center text-[10px]">
                    <span className="text-neutral-400">Stat Improvement Factor</span>
                    <span className="text-[#00dbe9] font-mono font-bold">
                      +{statMultiplierValue}%
                    </span>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-neutral-800/40">
                  {isMaxed ? (
                    <button
                      className="w-full py-2 bg-neutral-900 text-neutral-600 border border-neutral-950 rounded-lg text-xs uppercase tracking-wider font-bold cursor-not-allowed"
                      disabled
                    >
                      MAX TIER ACQUIRED
                    </button>
                  ) : (
                    <button
                      onClick={() => handleUpgrade(part)}
                      className="w-full py-2 bg-[#00dbe9] hover:bg-[#00bac6] text-neutral-950 rounded-lg text-xs uppercase tracking-widest font-black transition-all transform hover:scale-[1.01] active:scale-95 flex justify-between items-center px-4 cursor-pointer"
                    >
                      <span>INSTALL UPGRADE</span>
                      <span className="font-mono bg-neutral-950 text-[#c3f400] text-[10px] py-0.5 px-2 rounded-md font-bold leading-none">
                        🪙 {cost.toLocaleString()} CR
                      </span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Global Footer Buttons */}
        <div className="flex gap-4 justify-center py-4 relative z-25">
          <button
            onClick={() => {
              audio.playClick();
              onNavigate('LOBBY');
            }}
            className="flex items-center gap-2 px-10 py-3 bg-neutral-900/80 border border-neutral-700/60 rounded-full hover:bg-neutral-800 hover:text-white transition-all transform hover:scale-105 active:scale-90 group cursor-pointer"
          >
            <span className="text-neutral-500 group-hover:text-white transition-transform group-hover:-translate-x-1">←</span>
            <span className="font-display font-bold text-xs uppercase tracking-widest">Lobby</span>
          </button>
          
          <button
            onClick={() => {
              audio.playLaunch();
              audio.startEngine();
              audio.playClick();
              onNavigate('ACTIVE_RACE');
            }}
            className="flex items-center gap-2 px-10 py-3 bg-[#c3f400] hover:bg-[#aadb00] text-neutral-950 font-display font-black text-xs uppercase tracking-widest rounded-full shadow-[0_0_20px_rgba(195,244,0,0.3)] hover:scale-105 active:scale-90 transition-all cursor-pointer"
          >
            <span>🏎️</span>
            <span>PROCEED TO RACE</span>
          </button>
        </div>

      </main>
    </div>
  );
}
