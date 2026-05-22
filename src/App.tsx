import React, { useState, useEffect } from 'react';
import {
  AppScreen,
  PlayerProfile,
  CarStats,
  LeaderboardEntry,
  ColorPreset,
  COLOR_PRESETS,
  INITIAL_SPOILERS,
  INITIAL_UPGRADES,
  INITIAL_LEADERBOARD
} from './types';
import Lobby from './components/Lobby';
import Garage from './components/Garage';
import Upgrades from './components/Upgrades';
import Rankings from './components/Rankings';
import ActiveRace from './components/ActiveRace';
import GameOver from './components/GameOver';
import { audio } from './utils/audio';

export default function App() {
  // Central Routing
  const [screen, setScreen] = useState<AppScreen>('LOBBY');

  // Pilot Profile state
  const [playerProfile, setPlayerProfile] = useState<PlayerProfile>(() => {
    const saved = localStorage.getItem('turbo_rush_profile');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return {
      userName: 'NIGHT_STALKER',
      rankTitle: 'GOLD III',
      credits: 248500,
      gems: 1200,
      level: 42,
      xp: 12400,
      xpNeededForNextLevel: 15000
    };
  });

  // Car Customs state (Paint, glossiness, aero spoiler, core block tunings)
  const [carStats, setCarStats] = useState<CarStats>(() => {
    const saved = localStorage.getItem('turbo_rush_car_stats');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return {
      paintPreset: COLOR_PRESETS[0],
      glossIntensity: 50,
      selectedSpoilerId: 'stock',
      spoilerModels: INITIAL_SPOILERS,
      partUpgrades: INITIAL_UPGRADES
    };
  });

  // Hot Leaderboards
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => {
    const saved = localStorage.getItem('turbo_rush_leaderboard');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return INITIAL_LEADERBOARD;
  });

  // Active Session intermediate values
  const [currentRaceScore, setCurrentRaceScore] = useState<number>(0);
  const [currentLapTimes, setCurrentLapTimes] = useState<string[]>([]);
  const [mute, setMute] = useState<boolean>(false);

  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem('turbo_rush_profile', JSON.stringify(playerProfile));
  }, [playerProfile]);

  useEffect(() => {
    localStorage.setItem('turbo_rush_car_stats', JSON.stringify(carStats));
  }, [carStats]);

  useEffect(() => {
    localStorage.setItem('turbo_rush_leaderboard', JSON.stringify(leaderboard));
  }, [leaderboard]);

  // Audio mute syncing
  const handleToggleMute = () => {
    const status = audio.toggleMute();
    setMute(status);
  };

  // Pilot profile update nickname
  const handleUpdateNickname = (name: string) => {
    setPlayerProfile(prev => ({
      ...prev,
      userName: name
    }));

    // Update username inside rankings list
    setLeaderboard(prev =>
      prev.map(item => (item.isPlayer ? { ...item, userName: name } : item))
    );
  };

  // Car visual customizers
  const handleUpdatePaint = (preset: ColorPreset) => {
    setCarStats(prev => ({
      ...prev,
      paintPreset: preset
    }));
  };

  const handleUpdateGloss = (intensity: number) => {
    setCarStats(prev => ({
      ...prev,
      glossIntensity: intensity
    }));
  };

  const handleSelectSpoiler = (spoilerId: string) => {
    setCarStats(prev => ({
      ...prev,
      selectedSpoilerId: spoilerId
    }));
  };

  const handlePurchaseSpoiler = (spoilerId: string, cost: number) => {
    setCarStats(prev => ({
      ...prev,
      spoilerModels: prev.spoilerModels.map(s =>
        s.id === spoilerId ? { ...s, unlocked: true } : s
      )
    }));

    setPlayerProfile(prev => ({
      ...prev,
      credits: Math.max(prev.credits - cost, 0)
    }));
  };

  // Car performance core upgrade installation
  const handleUpgradePart = (partId: string, cost: number) => {
    setCarStats(prev => ({
      ...prev,
      partUpgrades: prev.partUpgrades.map(p =>
        p.id === partId ? { ...p, currentLevel: Math.min(p.currentLevel + 1, p.maxLevel) } : p
      )
    }));

    setPlayerProfile(prev => ({
      ...prev,
      credits: Math.max(prev.credits - cost, 0)
    }));
  };

  // Racing Session Finished callback
  const handleSubmitResults = (finalScore: number, lapTimes: string[]) => {
    setCurrentRaceScore(finalScore);
    setCurrentLapTimes(lapTimes);

    // Calculate level bonuses and currencies earned
    const earnedCredits = Math.round(1000 + (finalScore * 0.005));
    const earnedXP = Math.round(300 + (finalScore * 0.001));

    let updatedXP = playerProfile.xp + earnedXP;
    let currentLevel = playerProfile.level;
    let xpTarget = playerProfile.xpNeededForNextLevel;

    // Check leveling progress limit thresholds
    if (updatedXP >= xpTarget) {
      updatedXP -= xpTarget;
      currentLevel += 1;
      // Exponentially scale next level cost
      xpTarget = Math.round(xpTarget * 1.08);
    }

    // Assign appropriate driver tier title based on level
    let rankTitle = 'GOLD III';
    if (currentLevel >= 55) rankTitle = 'CARBON I';
    else if (currentLevel >= 48) rankTitle = 'PLATINUM II';
    else if (currentLevel >= 45) rankTitle = 'GOLD I';
    else if (currentLevel >= 40) rankTitle = 'GOLD III';
    else rankTitle = 'SILVER II';

    setPlayerProfile(prev => ({
      ...prev,
      credits: prev.credits + earnedCredits,
      level: currentLevel,
      xp: updatedXP,
      xpNeededForNextLevel: xpTarget,
      rankTitle: rankTitle
    }));

    // Update Rankings list if pilot achieves an absolute record
    setLeaderboard(prev => {
      const playerRecord = prev.find(item => item.isPlayer);
      if (playerRecord && finalScore > playerRecord.score) {
        return prev.map(item =>
          item.isPlayer
            ? { ...item, score: finalScore, bestTime: lapTimes[0] || item.bestTime }
            : item
        ).sort((a,b) => b.score - a.score).map((item, idx) => ({ ...item, rank: idx + 1 }));
      }
      return prev;
    });

    setScreen('GAME_OVER');
  };

  const handleRetryRace = () => {
    setScreen('ACTIVE_RACE');
  };

  const handleBackToLobby = () => {
    setScreen('LOBBY');
  };

  // Render Page Screen router
  const renderScreen = () => {
    switch (screen) {
      case 'LOBBY':
        return (
          <Lobby
            playerProfile={playerProfile}
            carColor={carStats.paintPreset}
            onNavigate={(s) => setScreen(s)}
            onUpdateNickname={handleUpdateNickname}
            mute={mute}
            onToggleMute={handleToggleMute}
          />
        );
      case 'GARAGE':
        return (
          <Garage
            playerProfile={playerProfile}
            carStats={carStats}
            onUpdatePaint={handleUpdatePaint}
            onUpdateGloss={handleUpdateGloss}
            onSelectSpoiler={handleSelectSpoiler}
            onPurchaseSpoiler={handlePurchaseSpoiler}
            onNavigate={(s) => setScreen(s)}
          />
        );
      case 'UPGRADES':
        return (
          <Upgrades
            playerProfile={playerProfile}
            upgrades={carStats.partUpgrades}
            onUpgradePart={handleUpgradePart}
            onNavigate={(s) => setScreen(s)}
          />
        );
      case 'RANKINGS':
        return (
          <Rankings
            playerProfile={playerProfile}
            leaderboard={leaderboard}
            onNavigate={(s) => setScreen(s)}
          />
        );
      case 'ACTIVE_RACE':
        return (
          <ActiveRace
            playerProfile={playerProfile}
            carStats={carStats}
            onSubmitResults={handleSubmitResults}
            onNavigate={(s) => setScreen(s)}
          />
        );
      case 'GAME_OVER':
        return (
          <GameOver
            playerProfile={playerProfile}
            finalScore={currentRaceScore}
            lapTimes={currentLapTimes}
            carColor={carStats.paintPreset}
            onRetry={handleRetryRace}
            onBackToLobby={handleBackToLobby}
          />
        );
      default:
        return (
          <Lobby
            playerProfile={playerProfile}
            carColor={carStats.paintPreset}
            onNavigate={(s) => setScreen(s)}
            onUpdateNickname={handleUpdateNickname}
            mute={mute}
            onToggleMute={handleToggleMute}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#0e0e12] select-none text-white selection:bg-[#00dbe9]/40">
      {renderScreen()}
    </div>
  );
}
