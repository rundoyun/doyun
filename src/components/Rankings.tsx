import React, { useState } from 'react';
import { PlayerProfile, LeaderboardEntry } from '../types';
import { ArrowLeft, Trophy, Search, Star, Zap, Award } from 'lucide-react';
import { audio } from '../utils/audio';

interface RankingsProps {
  playerProfile: PlayerProfile;
  leaderboard: LeaderboardEntry[];
  onNavigate: (screen: any) => void;
}

export default function Rankings({
  playerProfile,
  leaderboard,
  onNavigate
}: RankingsProps) {
  const [selectedTrack, setSelectedTrack] = useState<'NEO-TOKYO R8' | 'SHIBUYA UNDERPASS' | 'FUJI DRIFT SPEEDWAY'>('NEO-TOKYO R8');

  // Multi-track mock records simulation
  const getLeaderboardForTrack = () => {
    if (selectedTrack === 'NEO-TOKYO R8') {
      return leaderboard;
    } else if (selectedTrack === 'SHIBUYA UNDERPASS') {
      return [
        { rank: 1, userName: 'CYBER_VIPER', bestTime: '00:54.12', score: 285000 },
        { rank: 2, userName: 'SYNTH_CHASER', bestTime: '00:56.80', score: 271200 },
        { rank: 3, userName: 'GRID_RUNNER', bestTime: '00:58.40', score: 260300 },
        { rank: 4, userName: playerProfile.userName, bestTime: '00:59.95', score: 248900, isPlayer: true },
        { rank: 5, userName: 'REZZO_V', bestTime: '01:01.30', score: 232000 },
        { rank: 6, userName: 'ZENITH_DRIVE', bestTime: '01:04.10', score: 201000 },
      ];
    } else {
      return [
        { rank: 1, userName: 'REZZO_V', bestTime: '01:45.90', score: 312000 },
        { rank: 2, userName: 'SYNTH_CHASER', bestTime: '01:48.20', score: 295000 },
        { rank: 3, userName: playerProfile.userName, bestTime: '01:50.15', score: 284000, isPlayer: true },
        { rank: 4, userName: 'CYBER_VIPER', bestTime: '01:52.40', score: 271000 },
        { rank: 5, userName: 'GRID_RUNNER', bestTime: '01:54.70', score: 251000 },
      ];
    }
  };

  const handleTrackChange = (track: any) => {
    audio.playClick();
    setSelectedTrack(track);
  };

  const currentRecords = getLeaderboardForTrack();

  return (
    <div className="relative min-h-screen w-full bg-[#0e0e12] text-white flex flex-col justify-between">
      {/* Background decoration */}
      <div className="absolute inset-0 z-0">
        <img
          alt="Atmospheric cyber stadium"
          className="w-full h-full object-cover opacity-10 grayscale brightness-50"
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
            HALL OF FAME & RANKINGS
          </div>
        </div>

        <div className="text-right text-xs font-display">
          <span className="block text:[8px] text-neutral-500 uppercase tracking-widest leading-none">Global Tier Bracket</span>
          <span className="font-extrabold text-[#c3f400] tracking-wide">{playerProfile.rankTitle}</span>
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 flex-1 max-w-4xl mx-auto w-full px-6 py-6 flex flex-col justify-between">
        
        {/* Statistics highlights widget */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="glass-panel p-4 rounded-xl border-l-4 border-l-[#00dbe9] flex items-center gap-4">
            <div className="text-2xl">🏆</div>
            <div>
              <span className="block text-[8px] text-neutral-400 uppercase font-display font-bold leading-none">Active Rank Placement</span>
              <span className="text-sm font-bold font-display uppercase text-[#00dbe9]">#3 GOLD DIVISION III</span>
            </div>
          </div>

          <div className="glass-panel p-4 rounded-xl border-l-4 border-l-[#fe00fe] flex items-center gap-4">
            <div className="text-2xl">🏎️</div>
            <div>
              <span className="block text-[8px] text-neutral-400 uppercase font-display font-bold leading-none">Best Lap Record</span>
              <span className="text-sm font-mono font-bold text-[#fe00fe]">01:24.40 M</span>
            </div>
          </div>

          <div className="glass-panel p-4 rounded-xl border-l-4 border-l-[#c3f400] flex items-center gap-4">
            <div className="text-2xl">🪙</div>
            <div>
              <span className="block text-[8px] text-neutral-400 uppercase font-display font-bold leading-none">Reward multiplier index</span>
              <span className="text-sm font-bold font-display text-[#c3f400]">1.45x MULTIPLIER</span>
            </div>
          </div>
        </div>

        {/* Track selections tabs layout */}
        <div className="flex bg-neutral-900/80 p-1.5 rounded-lg border border-neutral-800 mb-4 justify-between gap-2 overflow-x-auto text-[11px] font-display font-bold uppercase select-none">
          <button
            onClick={() => handleTrackChange('NEO-TOKYO R8')}
            className={`flex-1 py-2 px-4 rounded text-center transition-all ${
              selectedTrack === 'NEO-TOKYO R8'
                ? 'bg-[#00dbe9] text-black font-extrabold shadow-sm'
                : 'text-neutral-400 hover:text-white cursor-pointer'
            }`}
          >
            Neo-Tokyo R8 Map
          </button>
          <button
            onClick={() => handleTrackChange('SHIBUYA UNDERPASS')}
            className={`flex-1 py-2 px-4 rounded text-center transition-all ${
              selectedTrack === 'SHIBUYA UNDERPASS'
                ? 'bg-[#00dbe9] text-black font-extrabold shadow-sm'
                : 'text-neutral-400 hover:text-white cursor-pointer'
            }`}
          >
            Shibuya Underpass
          </button>
          <button
            onClick={() => handleTrackChange('FUJI DRIFT SPEEDWAY')}
            className={`flex-1 py-2 px-4 rounded text-center transition-all ${
              selectedTrack === 'FUJI DRIFT SPEEDWAY'
                ? 'bg-[#00dbe9] text-black font-extrabold shadow-sm'
                : 'text-neutral-400 hover:text-white cursor-pointer'
            }`}
          >
            Fuji Drift Speedway
          </button>
        </div>

        {/* Global leader list rendering */}
        <div className="glass-panel rounded-2xl border border-[#00dbe9]/20 overflow-hidden flex-1 flex flex-col shadow-2xl">
          <div className="bg-[#1b1b1f] border-b border-[#00dbe9]/10 px-6 py-3 grid grid-cols-12 text-[10px] font-display font-bold uppercase tracking-wider text-neutral-400">
            <span className="col-span-2">RANK</span>
            <span className="col-span-5">PILOT USERNAME</span>
            <span className="col-span-3 text-right">LAP TIMING</span>
            <span className="col-span-2 text-right">PTS SCORE</span>
          </div>

          <div className="divide-y divide-neutral-900 overflow-y-auto max-h-[340px] flex-1">
            {currentRecords.map((entry) => {
              const isSelf = entry.userName === playerProfile.userName || entry.isPlayer;
              
              return (
                <div
                  key={entry.rank}
                  className={`px-6 py-3.5 grid grid-cols-12 text-sm transition-all items-center ${
                    isSelf
                      ? 'bg-[#00dbe9]/10 text-[#00dbe9] font-bold shadow-[inset_0_-2px_15px_rgba(0,219,233,0.06)]'
                      : 'hover:bg-neutral-900/50 text-white'
                  }`}
                >
                  {/* Rank positioning */}
                  <span className="col-span-2 flex items-center gap-1 font-display font-extrabold tracking-wide">
                    {entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : ''}
                    #{entry.rank.toString().padStart(2, '0')}
                  </span>

                  {/* Username */}
                  <span className="col-span-5 flex items-center gap-2 font-display uppercase tracking-wide">
                    {entry.userName}
                    {isSelf && (
                      <span className="bg-[#c3f400] text-black font-display font-bold uppercase text-[9px] px-1.5 py-0.5 rounded leading-none">
                        YOU
                      </span>
                    )}
                  </span>

                  {/* Best Time lap */}
                  <span className="col-span-3 text-right text-xs font-mono font-bold">
                    ⏱️ {entry.bestTime}
                  </span>

                  {/* Total accumulation score */}
                  <span className="col-span-2 text-right font-display font-semibold tracking-wider text-[#c3f400]">
                    {entry.score.toLocaleString()}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Play call-to-action */}
        <div className="flex gap-4 justify-center py-4 relative z-25 mt-4">
          <button
            onClick={() => {
              audio.playClick();
              onNavigate('LOBBY');
            }}
            className="flex items-center gap-2 px-10 py-3 bg-neutral-900/80 border border-neutral-700/60 rounded-full hover:bg-neutral-800 hover:text-white transition-all transform hover:scale-105 active:scale-90 group cursor-pointer"
          >
            ← Lobby
          </button>
          
          <button
            onClick={() => {
              audio.playLaunch();
              audio.startEngine();
              onNavigate('ACTIVE_RACE');
            }}
            className="flex items-center gap-2 px-10 py-3 bg-[#00dbe9] hover:bg-[#00bac6] text-neutral-950 font-display font-black text-xs uppercase tracking-widest rounded-full shadow-[0_0_20px_rgba(0,219,233,0.3)] hover:scale-105 active:scale-90 transition-all cursor-pointer"
          >
            RACE NOW🏎️
          </button>
        </div>

      </main>
    </div>
  );
}
