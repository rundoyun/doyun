import React, { useState, useEffect } from 'react';
import { PlayerProfile, ColorPreset } from '../types';
import { Trophy, Award, RotateCcw, Home, Star, ChevronRight, TrendingUp } from 'lucide-react';
import { audio } from '../utils/audio';

interface GameOverProps {
  playerProfile: PlayerProfile;
  finalScore: number;
  lapTimes: string[];
  carColor: ColorPreset;
  onRetry: () => void;
  onBackToLobby: () => void;
}

export default function GameOver({
  playerProfile,
  finalScore,
  lapTimes,
  carColor,
  onRetry,
  onBackToLobby
}: GameOverProps) {
  const [tickerScore, setTickerScore] = useState(0);
  const isNewRecord = finalScore > 248500; // Mock high score comparisons

  const rewardCredits = Math.round(1000 + (finalScore * 0.005)); // e.g. +1,240 credits
  const rewardXP = Math.round(300 + (finalScore * 0.001)); // e.g. +450 XP

  // Trigger ticker scoring animation
  useEffect(() => {
    let animId: any;
    const start = performance.now();
    const duration = 1800; // 1.8 seconds

    audio.playTrophySuccess();

    const updateScore = (time: number) => {
      const progress = Math.min((time - start) / duration, 1);
      setTickerScore(Math.round(progress * finalScore));
      if (progress < 1) {
        animId = requestAnimationFrame(updateScore);
      }
    };

    animId = requestAnimationFrame(updateScore);

    return () => cancelAnimationFrame(animId);
  }, [finalScore]);

  const handleRetryClick = () => {
    audio.playLaunch();
    audio.playClick();
    onRetry();
  };

  const handleLobbyClick = () => {
    audio.playClick();
    onBackToLobby();
  };

  return (
    <div className="relative min-h-screen w-full bg-[#0e0e12] text-white flex flex-col justify-between">
      
      {/* Background Layer: Cinematic crashed/stopped supercar in rain city page 4 */}
      <div className="absolute inset-0 z-0">
        <img
          alt="Atmospheric Post Race Backdrop"
          className="w-full h-full object-cover filter brightness-40 contrast-125 blur-[1px]"
          referrerPolicy="no-referrer"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuAXv-UngEuN4AL5s5D31vIBR3JZG5OPotchKOgqPyyApwuEib8fFHwM_H_LOxp8y6zBCkKX2rJGUYkCE2IxmuAY1aWz6LLtGmBZavQJMZGgZ9eLw7eFtBzMYfWJ4d0pNXOGP8CoWc9wLGnL8PvvZ0yTIBiUAlmdwvewQ4iF42J5abMRh_NNYcoJkwFmMiP8ZMfVbpgaFuwJoMAkgDGS-N6xjXWXc-9zHv1XK9aJ8aU2UnniS_QJ2iJX6WCUytMwnOUd0FFZeQe7O7U"
          style={{ filter: `hue-rotate(${carColor.hex === '#fe00fe' ? '60deg' : carColor.hex === '#c3f400' ? '120deg' : '0deg'}) brightness(0.65)` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e12] via-transparent to-[#0e0e12]" />
        <div className="absolute inset-0 scanline opacity-20 pointer-events-none" />
      </div>

      {/* Global Toolbar Header */}
      <header className="relative z-20 flex justify-between items-center px-6 md:px-12 py-4 bg-[#131317]/85 backdrop-blur-md border-b border-[#00dbe9]/20 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
        <div className="font-display italic text-lg md:text-xl font-black text-white leading-none">
          TURBO RUSH <span className="text-[#00dbe9]">// RESULTS UNLOCKED</span>
        </div>
        <div className="font-display text-xs text-neutral-400">
          Rank Board Bracket: <span className="text-[#c3f400] font-bold">{playerProfile.rankTitle}</span>
        </div>
      </header>

      {/* Main Stats container */}
      <main className="relative z-10 flex-1 max-w-5xl mx-auto w-full px-6 py-6 flex flex-col justify-center items-center">
        
        {/* Game over glitched headline */}
        <div className="mb-10 text-center select-none">
          <h1 className="font-display font-black text-5xl md:text-7xl italic text-transparent bg-clip-text bg-gradient-to-r from-[#00dbe9] via-white to-[#fe00fe] glitch-text uppercase tracking-tight">
            Active Session Finished
          </h1>
          <div className="mt-2 h-0.5 w-72 bg-gradient-to-r from-transparent via-[#fe00fe] to-transparent blur-[1.5px] mx-auto" />
        </div>

        {/* Bento Board Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 w-full mb-8">
          
          {/* Performance score card on Left */}
          <div className="md:col-span-8 bg-[#00dbe9]/5 backdrop-blur-xl border border-[#00dbe9]/30 p-6 rounded-xl relative overflow-hidden group">
            <p className="font-display text-[10px] text-neutral-400 uppercase tracking-widest font-bold mb-1.5">// Performance score reached</p>
            
            <div className="flex items-baseline gap-2.5">
              <span className="font-display font-black text-5xl md:text-7xl text-[#00dbe9] drop-shadow-[0_0_15px_rgba(0,219,233,0.4)]">
                {tickerScore.toLocaleString()}
              </span>
              <span className="font-display text-lg font-bold text-[#fe00fe] italic uppercase">PTS</span>
            </div>

            {/* Performance index bar */}
            <div className="mt-5 flex items-center gap-3">
              <div className="h-2 flex-1 bg-neutral-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#00dbe9] to-[#fe00fe] transition-all duration-1000"
                  style={{ width: '85%' }}
                />
              </div>
              <span className="font-display text-[9px] font-bold tracking-wider text-[#00dbe9] uppercase leading-none">
                Rank Match Class: S-Class
              </span>
            </div>
          </div>

          {/* Highscore / Records card on Right */}
          <div className="md:col-span-4 bg-[#fe00fe]/5 backdrop-blur-xl border border-[#fe00fe]/25 p-6 rounded-xl flex flex-col justify-center relative overflow-hidden">
            <p className="font-display text-[10px] text-neutral-400 uppercase tracking-widest font-bold mb-1.5">// Personal Best</p>
            <div className="font-display font-black text-3xl md:text-4xl text-[#fe00fe]">
              {isNewRecord ? finalScore.toLocaleString() : '248,500'}
            </div>
            
            {/* conditional milestone banner */}
            <div className="mt-4 flex items-center gap-1.5 text-[#c3f400]">
              <TrendingUp className="w-4 h-4" />
              <span className="font-display text-[10px] font-bold uppercase tracking-widest leading-none">
                {isNewRecord ? '✨ NEW LOCAL HIGH RECORD!' : 'COMPETITOR LIMIT REACHED'}
              </span>
            </div>
          </div>

          {/* Lap Time analytics */}
          <div className="md:col-span-12 bg-[#131317]/80 backdrop-blur-md border border-neutral-800 p-5 rounded-xl">
            <p className="font-display text-[9px] text-neutral-400 font-bold uppercase tracking-wider mb-2.5">// Lap Chrono Analytics</p>
            <div className="grid grid-cols-3 gap-4 font-mono text-center">
              {lapTimes.map((t, idx) => (
                <div key={idx} className="bg-neutral-950/60 p-2.5 rounded border border-neutral-900">
                  <div className="text-[8px] text-neutral-500 uppercase tracking-widest">Lap {(idx + 1).toString().padStart(2, '0')}</div>
                  <div className="text-sm font-bold text-[#00dbe9] mt-0.5">{t}</div>
                </div>
              ))}
              {lapTimes.length === 0 && (
                <div className="col-span-3 text-xs text-neutral-500 italic py-2">No completed lap indexes</div>
              )}
            </div>
          </div>

          {/* Rewards claim card */}
          <div className="md:col-span-12 bg-neutral-950/50 backdrop-blur-md border border-[#c3f400]/20 p-5 rounded-xl flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {/* Credits claimed */}
              <div className="flex items-center gap-2 bg-[#c3f400]/10 px-4 py-2 border border-[#c3f400]/30 rounded-full">
                <span className="text-[#c3f400] text-sm">🪙</span>
                <span className="font-display font-black text-sm text-[#c3f400]">+{rewardCredits.toLocaleString()}</span>
                <span className="font-display text-[8px] text-neutral-400 uppercase tracking-widest font-bold">Credits</span>
              </div>

              {/* XP claimed */}
              <div className="flex items-center gap-2 bg-[#00dbe9]/10 px-4 py-2 border border-[#00dbe9]/30 rounded-full">
                <span className="text-[#00dbe9] text-sm">⭐</span>
                <span className="font-display font-black text-sm text-[#00dbe9]">+{rewardXP.toLocaleString()}</span>
                <span className="font-display text-[8px] text-neutral-400 uppercase tracking-widest font-bold">XP Gain</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-display font-bold">
              <span className="text-neutral-400 uppercase tracking-wider">Season progress:</span>
              <span className="text-[#fe00fe] uppercase">Level Complete {playerProfile.level}</span>
            </div>
          </div>

        </div>

        {/* Global trigger buttons */}
        <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
          <button
            onClick={handleRetryClick}
            className="flex-1 py-4 bg-[#00dbe9] hover:bg-[#00bac6] text-neutral-950 font-display font-black text-xs uppercase tracking-widest rounded-xl transition-all hover:scale-103 active:scale-95 flex justify-center items-center gap-2 shadow-[0_0_20px_rgba(0,186,198,0.3)] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 stroke-[3px]" />
            <span>RETRY RACE</span>
          </button>
          
          <button
            onClick={handleLobbyClick}
            className="flex-1 py-4 bg-transparent hover:bg-neutral-900 border border-neutral-700 hover:border-white text-neutral-300 hover:text-white font-display font-bold text-xs uppercase tracking-widest rounded-xl transition-all active:scale-95 flex justify-center items-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>LOBBY GATEWAY</span>
          </button>
        </div>

      </main>

      {/* Footer Fallback Nav Overlay */}
      <footer className="relative z-20 md:hidden bg-[#0e0e12]/95 border-t border-[#00dbe9]/20 flex justify-around py-3 px-2">
        <div className="flex flex-col items-center opacity-60">
          <span className="text-xs">🏠</span>
          <span className="text-[8px] uppercase select-none">Lobby</span>
        </div>
        <div className="flex flex-col items-center opacity-60">
          <span className="text-xs">🚘</span>
          <span className="text-[8px] uppercase select-none">Garage</span>
        </div>
        <div className="flex flex-col items-center opacity-60">
          <span className="text-xs">🏆</span>
          <span className="text-[8px] uppercase select-none">Rankings</span>
        </div>
      </footer>
    </div>
  );
}
