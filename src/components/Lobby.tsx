import React, { useState } from 'react';
import { PlayerProfile, ColorPreset } from '../types';
import { Play, Grid, Shield, ShoppingCart, Settings, ArrowRight, Volume2, VolumeX, Eye } from 'lucide-react';
import { audio } from '../utils/audio';

interface LobbyProps {
  playerProfile: PlayerProfile;
  carColor: ColorPreset;
  onNavigate: (screen: any) => void;
  onUpdateNickname: (name: string) => void;
  mute: boolean;
  onToggleMute: () => void;
}

export default function Lobby({
  playerProfile,
  carColor,
  onNavigate,
  onUpdateNickname,
  mute,
  onToggleMute
}: LobbyProps) {
  const [isEditingName, setIsEditingName] = useState(false);
  const [newName, setNewName] = useState(playerProfile.userName);

  const handleSaveName = () => {
    if (newName.trim()) {
      onUpdateNickname(newName.trim().toUpperCase());
      setIsEditingName(false);
      audio.playBeep(900, 0.1);
    }
  };

  const handleClickNav = (screen: any) => {
    audio.playClick();
    onNavigate(screen);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden text-white flex flex-col justify-between">
      
      {/* Background with Supercar Garage Hotlink from screenshot */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e12] via-[#0e0e12]/20 to-neutral-900/60 z-10" />
        <img
          alt="Cyberpunk Supercar"
          className="w-full h-full object-cover scale-105"
          referrerPolicy="no-referrer"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuDxVoAd-jhQNX9wjGOtXw5X0cs1fXBDuZyTknFVp8X-qZZKpUxCIWKH9kzbx6cWeaT-U46JvNWCdcHHHk_JGrxQGxejR8XEavYVQ7HKqo-UKbcCP3dMj-_uVasjjqhsaz0Pq43CnnH3HbUU3yjyhb6O7II4v8HP_LxS8FxUjMVfBvq6xqOKybLj0ZImpoVRfADmGj1a91q2rnWZ_-IE1i_2OyNnfciYUjfpKgmA0td1to6z3kE3jJBM56E2wO1jQYF2bYFDPbH4mWQ"
          style={{ filter: `hue-rotate(${carColor.hex === '#fe00fe' ? '60deg' : carColor.hex === '#c3f400' ? '120deg' : '0deg'}) brightness(0.85)` }}
        />
        {/* Floating particles effect */}
        <div className="absolute inset-0 select-none z-10 pointer-events-none opacity-40 scanline" />
      </div>

      {/* Header Bar */}
      <header className="relative z-20 flex justify-between items-center px-6 md:px-12 py-4 bg-[#131317]/85 backdrop-blur-md border-b border-[#00dbe9]/20 shadow-[0_4px_30px_rgba(0,0,0,0.6)]">
        <div className="flex items-center gap-6 md:gap-10">
          <h1 className="font-display italic text-2xl md:text-3xl font-extrabold tracking-tighter text-[#00dbe9] drop-shadow-[0_0_12px_rgba(0,219,233,0.7)] animate-pulse">
            TURBO RUSH
          </h1>
          <nav className="hidden md:flex gap-6 lg:gap-8 text-sm font-semibold tracking-wider font-display uppercase">
            <button
              onClick={() => handleClickNav('LOBBY')}
              className="text-[#c3f400] font-bold border-b-2 border-[#c3f400] px-1 pb-1 cursor-pointer"
            >
              Lobby
            </button>
            <button
              onClick={() => handleClickNav('GARAGE')}
              className="text-[#b9cacb] hover:text-[#c3f400] transition-colors pb-1 cursor-pointer"
            >
              Garage
            </button>
            <button
              onClick={() => handleClickNav('UPGRADES')}
              className="text-[#b9cacb] hover:text-[#c3f400] transition-colors pb-1 cursor-pointer"
            >
              Upgrades
            </button>
            <button
              onClick={() => handleClickNav('RANKINGS')}
              className="text-[#b9cacb] hover:text-[#c3f400] transition-colors pb-1 cursor-pointer"
            >
              Rankings
            </button>
          </nav>
        </div>

        {/* Global Toolbar */}
        <div className="flex items-center gap-3 md:gap-4">
          <div className="hidden sm:flex flex-col items-end mr-2 font-display text-xs">
            <span className="text-[#c3f400] uppercase font-bold tracking-widest text-[10px]">
              Season 01 Active
            </span>
            <span className="text-white font-medium text-sm">
              LVL {playerProfile.level}
            </span>
          </div>

          <button
            onClick={() => {
              onToggleMute();
              audio.playClick();
            }}
            className="p-2 border border-neutral-700/60 rounded bg-neutral-900/60 text-[#00dbe9] hover:bg-neutral-800 transition-colors cursor-pointer"
            title="Toggle Audio Synth FX"
          >
            {mute ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            onClick={() => handleClickNav('GARAGE')}
            className="p-2 border border-neutral-700/60 rounded bg-neutral-900/60 text-[#b9cacb] hover:text-white transition-colors cursor-pointer"
            title="Config Spoilers & Sheen"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Panel layout */}
      <div className="relative z-15 flex-1 w-full max-w-7xl mx-auto px-6 md:px-12 py-6 flex flex-col justify-between">
        
        {/* Top Left: Interactive Pilot Profile Card */}
        <div className="self-start mt-4 flex flex-col gap-4">
          <div className="glass-panel p-4 rounded-xl flex items-center gap-4 border-l-4 border-[#00dbe9] shadow-[0_0_20px_rgba(0,219,233,0.15)] min-w-[320px] transition-transform hover:scale-[1.02] duration-300">
            <div className="relative">
              <div className="w-16 h-16 rounded-full bg-[#353439] border-2 border-[#00dbe9] flex items-center justify-center overflow-hidden">
                <img
                  alt="Racing Helmet"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCPYxFe5JUOQCgTaKdvYloecmtdZo8r5d18Sx22JtHny4C5ppGo5zouMfNaTYm8S5EhVt2CiHMi7kXoCE_s0GQ6t1xeDtJzfMaqVYpf29SKZpv1BdaidT7wwLzO7jhAx6U6OBmoqgN_opDd6Q1yFqQlZkmKDhHVIVMFgousLs1bwzbyjlv5pgttwnhHF3Sd6l9b9bi48JJq4eobfSOHdzNF9zYt9hHOBa5KUFi3S8wi36NKyThpHlfsc5IqJeOuKpd9aQfJjjHWUwQ"
                />
              </div>
              <div className="absolute -bottom-1 -right-1 bg-[#c3f400] text-[#161e00] font-bold px-1.5 py-0.5 rounded text-[9px] tracking-wider font-display">
                {playerProfile.rankTitle}
              </div>
            </div>

            <div className="flex-1">
              <div className="flex items-center justify-between gap-2">
                {isEditingName ? (
                  <div className="flex gap-1 items-center">
                    <input
                      type="text"
                      className="bg-black/80 text-[#00dbe9] text-sm px-2 py-0.5 rounded border border-[#00dbe9] uppercase font-bold focus:outline-none w-32"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      maxLength={14}
                      autoFocus
                    />
                    <button
                      onClick={handleSaveName}
                      className="bg-[#c3f400] hover:bg-[#aadb00] text-black text-xs px-2 py-0.5 rounded font-bold uppercase"
                    >
                      OK
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-1 group">
                    <h2 className="font-display font-semibold text-lg text-[#00dbe9] tracking-wider uppercase leading-tight">
                      {playerProfile.userName}
                    </h2>
                    <button
                      onClick={() => {
                        audio.playClick();
                        setIsEditingName(true);
                      }}
                      className="text-[#b9cacb] hover:text-[#00dbe9] ml-1 opacity-60 group-hover:opacity-100 text-[10px] uppercase font-bold transition-all"
                    >
                      [EDIT]
                    </button>
                  </div>
                )}
                <span className="font-mono text-[9px] text-[#b9cacb]/60">ID: 82566b</span>
              </div>

              {/* Currencies earned real states */}
              <div className="flex items-center gap-4 mt-2">
                <div className="flex items-center text-[#c3f400] hover:scale-105 transition-transform" title="Earned credits from racing">
                  <span className="mr-1 text-xs">🪙</span>
                  <span className="font-display text-sm font-bold tracking-wide">
                    {playerProfile.credits.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center text-[#ffabf3] hover:scale-105 transition-transform" title="Cyber diamonds for custom paints">
                  <span className="mr-1 text-xs">💎</span>
                  <span className="font-display text-sm font-bold tracking-wide">
                    {playerProfile.gems.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Center Bottom: Sub-actions on Left + Play call on Right */}
        <div className="w-full flex flex-col md:flex-row justify-between items-stretch md:items-end gap-6 mb-4">
          
          {/* Left Side: Interactive Sub-actions */}
          <div className="flex flex-col gap-3 max-w-sm">
            <button
              onClick={() => handleClickNav('GARAGE')}
              className="glass-panel group px-6 py-4 rounded-xl flex items-center gap-4 border border-[#00dbe9]/30 hover:border-[#c3f400]/60 hover:bg-[#131317]/80 hover:shadow-[0_0_15px_rgba(0,219,233,0.15)] transition-all duration-300 text-left cursor-pointer"
            >
              <div className="bg-[#1b1b1f] w-12 h-12 flex items-center justify-center rounded border border-[#00dbe9]/30 group-hover:border-[#c3f400]/50 transition-all">
                <span className="text-xl">🚘</span>
              </div>
              <div className="flex-1">
                <div className="font-display text-[10px] text-[#b9cacb] group-hover:text-[#c3f400] tracking-widest uppercase transition-colors">
                  My Garage
                </div>
                <div className="font-display font-bold text-lg text-white leading-tight">
                  차고 관리
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-neutral-500 group-hover:translate-x-1 group-hover:text-[#c3f400] transition-all" />
            </button>

            <button
              onClick={() => handleClickNav('UPGRADES')}
              className="glass-panel group px-6 py-4 rounded-xl flex items-center gap-4 border border-[#00dbe9]/30 hover:border-[#c3f400]/60 hover:bg-[#131317]/80 hover:shadow-[0_0_15px_rgba(0,219,233,0.15)] transition-all duration-300 text-left cursor-pointer"
            >
              <div className="bg-[#1b1b1f] w-12 h-12 flex items-center justify-center rounded border border-[#00dbe9]/30 group-hover:border-[#c3f400]/50 transition-all">
                <span className="text-xl">🛒</span>
              </div>
              <div className="flex-1">
                <div className="font-display text-[10px] text-[#b9cacb] group-hover:text-[#c3f400] tracking-widest uppercase transition-colors">
                  Marketplace
                </div>
                <div className="font-display font-bold text-lg text-white leading-tight">
                  아이템 상점 & 업그레이드
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-neutral-500 group-hover:translate-x-1 group-hover:text-[#c3f400] transition-all" />
            </button>
          </div>

          {/* Right Side: Big Play Target */}
          <div className="flex flex-col items-center md:items-end gap-4 text-center md:text-right">
            <div className="font-display space-y-1">
              <span className="text-xs md:text-sm font-bold text-[#c3f400] animate-pulse tracking-[0.25em] uppercase block">
                // Ready to Race?
              </span>
              <h3 className="text-3xl md:text-5xl font-black italic tracking-tighter text-[#00dbe9] drop-shadow-[0_0_15px_rgba(0,219,233,0.3)]">
                도시를 질주하라
              </h3>
            </div>

            <button
              onClick={() => {
                audio.playLaunch();
                audio.startEngine();
                handleClickNav('ACTIVE_RACE');
              }}
              className="relative group active:scale-95 transition-transform duration-150 cursor-pointer"
            >
              {/* Pulsing visual halo */}
              <div className="absolute inset-x-0 -inset-y-1 bg-[#c3f400] blur-2xl opacity-30 group-hover:opacity-60 transition-opacity rounded-full animate-pulse" />
              <div className="relative glass-panel bg-[#c3f400] hover:bg-[#a9d200] border-none px-16 py-7 rounded-full shadow-[0_0_35px_rgba(195,244,0,0.5)] hover:shadow-[0_0_50px_rgba(195,244,0,0.8)] flex flex-col items-center justify-center min-w-[280px] transition-all">
                <span className="font-display font-black italic text-4xl text-[#161e00] leading-none tracking-widest drop-shadow-sm flex items-center gap-1">
                  PLAY <Play className="w-6 h-6 fill-current" />
                </span>
                <span className="font-display text-[10px] font-bold text-[#161e00]/70 tracking-widest mt-1 uppercase">
                  지금 레이스 시작
                </span>
              </div>
            </button>
          </div>
        </div>

      </div>

      {/* Decorative Outer Bezel / Footer Navigation for Mobile screens */}
      <footer className="relative z-20 md:hidden bg-[#0e0e12]/90 border-t border-[#00dbe9]/20 flex justify-around py-3 px-2 backdrop-blur-xl">
        <button
          onClick={() => handleClickNav('LOBBY')}
          className="flex flex-col items-center text-[#c3f400] font-bold"
        >
          <span className="text-xs">🏠</span>
          <span className="text-[10px] uppercase font-display select-none">Lobby</span>
        </button>
        <button
          onClick={() => handleClickNav('GARAGE')}
          className="flex flex-col items-center text-[#b9cacb] hover:text-[#c3f400] font-medium"
        >
          <span className="text-xs">🚘</span>
          <span className="text-[10px] uppercase font-display select-none">Garage</span>
        </button>
        <button
          onClick={() => handleClickNav('UPGRADES')}
          className="flex flex-col items-center text-[#b9cacb] hover:text-[#c3f400] font-medium"
        >
          <span className="text-xs">⚙️</span>
          <span className="text-[10px] uppercase font-display select-none">Upgrades</span>
        </button>
        <button
          onClick={() => handleClickNav('RANKINGS')}
          className="flex flex-col items-center text-[#b9cacb] hover:text-[#c3f400] font-medium"
        >
          <span className="text-xs">🏆</span>
          <span className="text-[10px] uppercase font-display select-none">Rank</span>
        </button>
      </footer>
    </div>
  );
}
