import React, { useState, useEffect, useRef } from 'react';
import { PlayerProfile, ColorPreset, CarStats, COLOR_PRESETS, SpoilerModel } from '../types';
import { LayoutGrid, Palette, ArrowLeft, Play, Cpu, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import { audio } from '../utils/audio';

interface GarageProps {
  playerProfile: PlayerProfile;
  carStats: CarStats;
  onUpdatePaint: (preset: ColorPreset) => void;
  onUpdateGloss: (intensity: number) => void;
  onSelectSpoiler: (spoilerId: string) => void;
  onPurchaseSpoiler: (spoilerId: string, cost: number) => void;
  onNavigate: (screen: any) => void;
}

export default function Garage({
  playerProfile,
  carStats,
  onUpdatePaint,
  onUpdateGloss,
  onSelectSpoiler,
  onPurchaseSpoiler,
  onNavigate
}: GarageProps) {
  const [selectedPreset, setSelectedPreset] = useState<ColorPreset>(carStats.paintPreset);
  const [glossVal, setGlossVal] = useState<number>(carStats.glossIntensity);
  const [selectedSpoilerId, setSelectedSpoilerId] = useState<string>(carStats.selectedSpoilerId);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Compute stats based on upgrades and spoilers
  const activeSpoiler = carStats.spoilerModels.find(s => s.id === selectedSpoilerId) || carStats.spoilerModels[0];
  
  // Calculate Base Stats with upgrades and spoilers
  const speedBonus = carStats.partUpgrades.find(u => u.id === 'engine')?.currentLevel || 1;
  const accelBonus = carStats.partUpgrades.find(u => u.id === 'turbo')?.currentLevel || 1;
  const handlingBonusObj = carStats.partUpgrades.find(u => u.id === 'chassis');
  const handlingBonus = (handlingBonusObj?.currentLevel || 1) + (activeSpoiler.handlingBoost / 5);
  const brakingBonus = carStats.partUpgrades.find(u => u.id === 'brakes')?.currentLevel || 1;

  const topSpeed = 300 + speedBonus * 10; // e.g. 310 - 350
  const speedPercentage = 75 + speedBonus * 4;
  const accelerationTime = (3.5 - accelBonus * 0.25).toFixed(1); // e.g. 3.2s - 2.1s
  const accelPercentage = 60 + accelBonus * 8;
  const handlingRating = handlingBonus >= 6 ? 'S+' : handlingBonus >= 5 ? 'A+' : handlingBonus >= 3 ? 'A' : 'B+';
  const handlingPercentage = 65 + handlingBonus * 6;

  // Render Telemetry Radar Chart
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    const centerX = width / 2;
    const centerY = height / 2;
    const maxRadius = Math.min(width, height) / 2.3;

    // Derived radar metrics
    // standard coordinates: 0: Grip (top), 1: Braking (right), 2: Downforce (bottom), 3: Torque (left)
    const gripValue = 0.55 + (handlingBonus * 0.08); // 0.6 - 0.95
    const brakingValue = 0.5 + (brakingBonus * 0.09); // 0.5 - 0.95
    const downforceValue = 0.4 + (activeSpoiler.downforceBoost / 90) + (handlingBonus * 0.04); // 0.4 - 0.95
    const torqueValue = 0.45 + (accelBonus * 0.09); // 0.5 - 0.95

    const metrics = [gripValue, brakingValue, downforceValue, torqueValue];
    const labels = ['GRIP', 'BRAKING', 'DOWNFORCE', 'TORQUE'];

    // Draw background grid lines (rhombus layers)
    ctx.strokeStyle = 'rgba(0, 219, 233, 0.2)';
    ctx.lineWidth = 1;
    for (let r = 0.25; r <= 1; r += 0.25) {
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const angle = -Math.PI / 2 + (i * Math.PI) / 2;
        const x = centerX + Math.cos(angle) * maxRadius * r;
        const y = centerY + Math.sin(angle) * maxRadius * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    }

    // Draw axis cross
    ctx.strokeStyle = 'rgba(0, 219, 233, 0.1)';
    ctx.beginPath();
    ctx.moveTo(centerX, centerY - maxRadius);
    ctx.lineTo(centerX, centerY + maxRadius);
    ctx.moveTo(centerX - maxRadius, centerY);
    ctx.lineTo(centerX + maxRadius, centerY);
    ctx.stroke();

    // Draw custom data polygon
    ctx.fillStyle = 'rgba(254, 0, 254, 0.2)';
    ctx.strokeStyle = selectedPreset.hex;
    ctx.lineWidth = 2.5;
    ctx.shadowBlur = 10;
    ctx.shadowColor = selectedPreset.hex;

    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const angle = -Math.PI / 2 + (i * Math.PI) / 2;
      const radius = maxRadius * Math.min(metrics[i], 1);
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Reset shadow for text labels
    ctx.shadowBlur = 0;

    // Draw labels
    ctx.fillStyle = '#b9cacb';
    ctx.font = 'bold 9px "Space Grotesk"';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Top Label
    ctx.fillText(labels[0], centerX, centerY - maxRadius - 10);
    // Right Label
    ctx.fillText(labels[1], centerX + maxRadius + 14, centerY);
    // Bottom Label
    ctx.fillText(labels[2], centerX, centerY + maxRadius + 10);
    // Left Label
    ctx.fillText(labels[3], centerX - maxRadius - 14, centerY);
  }, [selectedPreset, selectedSpoilerId, speedBonus, accelBonus, handlingBonus, brakingBonus]);

  const handleSelectPreset = (preset: ColorPreset) => {
    audio.playClick();
    setSelectedPreset(preset);
  };

  const handleApplyChanges = () => {
    audio.playBeep(1000, 0.2);
    onUpdatePaint(selectedPreset);
    onUpdateGloss(glossVal);
    onSelectSpoiler(selectedSpoilerId);
  };

  const handleReset = () => {
    audio.playBeep(400, 0.15);
    const defaultPreset = COLOR_PRESETS[0];
    setSelectedPreset(defaultPreset);
    setGlossVal(50);
    setSelectedSpoilerId('stock');
    onUpdatePaint(defaultPreset);
    onUpdateGloss(50);
    onSelectSpoiler('stock');
  };

  const handleBuySpoiler = (spoiler: SpoilerModel) => {
    if (playerProfile.credits >= spoiler.cost) {
      audio.playBeep(1200, 0.35);
      onPurchaseSpoiler(spoiler.id, spoiler.cost);
      setSelectedSpoilerId(spoiler.id);
    } else {
      audio.playBeep(250, 0.3);
      alert(`크레딧이 부족합니다! 필요한 비용: ${spoiler.cost.toLocaleString()} CR`);
    }
  };

  const handleNavigateTo = (screen: any) => {
    audio.playClick();
    onNavigate(screen);
  };

  return (
    <div className="relative min-h-screen w-full bg-[#0e0e12] text-white flex flex-col justify-between">
      
      {/* Background Layer: Tech lab environment with supercar backing screen 3 */}
      <div className="absolute inset-0 z-0">
        <img
          alt="High tech Lab Background"
          className="w-full h-full object-cover opacity-25 grayscale brightness-50"
          referrerPolicy="no-referrer"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuANtqBEDqqEhqRO2Cu2iKlnE0LrS7E-XKKpOqxqCz9H_VCsKmf0o8U4apqO93hpKCMpTmk8I3ZBWcw6MdrczdWmxB_W5t4564sdQcibssggHgx6cGIpbRAl2TgOP-U9MpvjLjKLd_ascPIM0U7c3OSJ-yvQs92lZihoX0WBnNAAFFCd6gNSIpj42IR8aovrluXIstXQv6WDPcKtAhaehZnVZM1uHlCdAVVhCwZlWwnMWUVj3Wjkcf-JFbSqi6wvK1UC8YnOvdR860k"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e12] via-transparent to-[#0e0e12]" />
        <div className="absolute inset-0 scanline opacity-10 pointer-events-none" />
      </div>

      {/* Navigation Headers */}
      <header className="relative z-20 flex justify-between items-center px-6 md:px-12 py-4 bg-[#131317]/80 backdrop-blur-md border-b border-[#00dbe9]/20">
        <div className="flex items-center gap-4">
          <button
            onClick={() => handleNavigateTo('LOBBY')}
            className="p-1 px-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#00dbe9] border border-[#00dbe9]/30 rounded hover:bg-[#00dbe9]/10 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3 h-3" /> Back
          </button>
          <div className="font-display italic text-lg font-black text-white leading-none">
            GARAGE CUSTOMS
          </div>
        </div>

        <nav className="hidden md:flex gap-6 text-xs font-bold uppercase font-display select-none">
          <button onClick={() => handleNavigateTo('LOBBY')} className="text-[#b9cacb] hover:text-[#c3f400] cursor-pointer">Lobby</button>
          <button onClick={() => handleNavigateTo('GARAGE')} className="text-[#c3f400] border-b border-[#c3f400] pb-1 cursor-pointer">Garage</button>
          <button onClick={() => handleNavigateTo('UPGRADES')} className="text-[#b9cacb] hover:text-[#c3f400] cursor-pointer">Upgrades</button>
          <button onClick={() => handleNavigateTo('RANKINGS')} className="text-[#b9cacb] hover:text-[#c3f400] cursor-pointer">Rankings</button>
        </nav>

        <div className="flex gap-4 text-xs font-display items-center text-neutral-300">
          <div className="text-right">
            <span className="block text-[8px] text-neutral-500 uppercase tracking-widest leading-none">Credits Available</span>
            <span className="font-bold text-[#c3f400]">🪙 {playerProfile.credits.toLocaleString()} CR</span>
          </div>
        </div>
      </header>

      {/* Main Layout Stage */}
      <main className="relative z-10 flex-1 max-w-7xl mx-auto w-full px-6 py-4 flex flex-col justify-between">
        
        {/* Underlay platform & Car renderer */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 overflow-hidden">
          {/* Rotating halo under car */}
          <div className="absolute bottom-[28%] w-[580px] h-[140px] bg-[#1f1f23]/30 rounded-full border-4 border-[#00dbe9]/20 shadow-[0_0_120px_rgba(0,219,233,0.25)] flex items-center justify-center animate-pulse" />
          
          {/* Side car thumbnail */}
          <div className="relative select-none pointer-events-auto transform translate-y-[-10px] scale-95 md:scale-100 transition-all duration-300">
            <img
              alt="Supercar customizer"
              className="w-[500px] md:w-[620px] h-auto object-contain drop-shadow-[0_0_50px_rgba(0,219,233,0.3)] hover:scale-102 transition-transform duration-500"
              referrerPolicy="no-referrer"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDjBIaH-u_2LzRqiRYB-PyDcSAu0SUUDVRP4q7wsU5qGd9zX3vTp3UEFBwRoD9qnqzydfUUA_gC5NRL5zeAPKXM6g1cCQxPyVepAgplj5-iW5G6CfCC19wmkUWyNkgpzpRDpTYOzypljeGXYRq4vGw8aKTK67RuNsLHcuzw_Tnt06REkRTQD3_NRenEpqd68C-ig2uISS9DnptMCeXu79rdW50MhR7NDoV0jtTLG6O4VqVbKQd18WjhFn_WkI_YYFZyFW39ckxw904"
              style={{
                filter: `drop-shadow(0 0 ${glossVal / 2}px ${selectedPreset.hex}) hue-rotate(${selectedPreset.hex === '#fe00fe' ? '60deg' : selectedPreset.hex === '#c3f400' ? '120deg' : selectedPreset.hex === '#ffb4ab' ? '240deg' : selectedPreset.hex === '#007df4' ? '180deg' : selectedPreset.hex === '#ffabf3' ? '280deg' : '0deg'}) brightness(1.15)`
              }}
            />

            {/* Little bouncing diagnostic bubble */}
            <div className="absolute top-[20%] -right-8 bg-neutral-900/90 border border-[#00dbe9]/40 p-2.5 rounded-lg flex flex-col opacity-90 backdrop-blur shadow-md">
              <span className="font-display font-medium text-[9px] text-[#c3f400] uppercase tracking-widest">Chassis Stable</span>
              <span className="text-[10px] text-neutral-300 leading-none">Gloss Factor: {glossVal}%</span>
            </div>
          </div>
        </div>

        {/* Floating Side Pane modules: Left (Performance Diagnostics) */}
        <div className="relative z-10 w-full flex-1 grid grid-cols-1 md:grid-cols-12 gap-6 items-center mt-2.5">
          
          {/* Telemetry card on Left */}
          <div className="md:col-span-4 bg-[#131317]/80 backdrop-blur-xl border border-[#00dbe9]/20 p-5 rounded-2xl flex flex-col justify-between shadow-[0_0_20px_rgba(0,0,0,0.5)] border-l-4 border-l-[#00dbe9]">
            <div>
              <h3 className="font-display font-bold text-sm text-[#00dbe9] tracking-wider uppercase mb-4 flex items-center gap-2">
                <LayoutGrid className="w-4 h-4" /> Vehicle Telemetry
              </h3>

              <div className="space-y-3.5 text-xs">
                {/* Max Speed */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-neutral-400 font-sans tracking-wide">SPEED</span>
                    <span className="font-display font-bold text-[#00dbe9]">{topSpeed} KM/H</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#353439]/70 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#00dbe9] to-[#fe00fe] transition-all duration-300"
                      style={{ width: `${speedPercentage}%` }}
                    />
                  </div>
                </div>

                {/* Handling */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-neutral-400 font-sans tracking-wide">HANDLING</span>
                    <span className="font-display font-bold text-[#00dbe9]">{handlingRating}</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#353439]/70 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#00dbe9] to-[#fe00fe] transition-all duration-300"
                      style={{ width: `${handlingPercentage}%` }}
                    />
                  </div>
                </div>

                {/* Accel */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-neutral-400 font-sans tracking-wide">ACCELERATION</span>
                    <span className="font-display font-bold text-[#00dbe9]">{accelerationTime}s</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#353439]/70 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#00dbe9] to-[#fe00fe] transition-all duration-300"
                      style={{ width: `${accelPercentage}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Canvas-drawn Radar polygon */}
            <div className="mt-6 flex flex-col items-center justify-center">
              <canvas
                ref={canvasRef}
                width={180}
                height={160}
                className="max-w-full h-auto"
                title="Performance radar matrix"
              />
            </div>

            <div className="mt-4 flex gap-2 justify-center">
              <span className="bg-[#00dbe9]/10 text-[#00dbe9] border border-[#00dbe9]/30 font-display font-bold text-[9px] px-2 py-0.5 rounded tracking-widest uppercase">
                DRS ACTIVE
              </span>
              <span className="bg-red-950/20 text-red-400 border border-red-500/30 font-display font-bold text-[9px] px-2 py-0.5 rounded tracking-widest uppercase">
                TIRE WEAR: 2%
              </span>
            </div>
          </div>

          <div className="hidden md:block md:col-span-4 h-10 pointer-events-none" />

          {/* Visual Customizer panel on Right */}
          <div className="md:col-span-4 bg-[#131317]/80 backdrop-blur-xl border border-[#00dbe9]/20 p-5 rounded-2xl flex flex-col justify-between shadow-[0_0_20px_rgba(0,0,0,0.5)] border-r-4 border-r-[#00dbe9]">
            
            {/* Visual configuration */}
            <div className="space-y-4">
              <h3 className="font-display font-bold text-sm text-[#00dbe9] tracking-wider uppercase flex items-center gap-2">
                <Palette className="w-4 h-4 text-[#00dbe9]" /> Aesthetics Lab
              </h3>

              {/* Paint Color Preset selector */}
              <div>
                <span className="block font-display text-[10px] text-neutral-400 font-bold uppercase tracking-wider mb-2">
                  1. Neon Piston Paint
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {COLOR_PRESETS.map((preset) => {
                    const isSelected = selectedPreset.name === preset.name;
                    return (
                      <button
                        key={preset.name}
                        onClick={() => handleSelectPreset(preset)}
                        className={`aspect-square rounded-lg transition-transform hover:scale-110 cursor-pointer flex items-center justify-center border`}
                        style={{
                          backgroundColor: preset.hex,
                          borderColor: isSelected ? '#ffffff' : 'rgba(0,0,0,0.4)',
                          boxShadow: isSelected ? `0 0 10px ${preset.hex}` : 'none'
                        }}
                        title={preset.name}
                      >
                        {isSelected && <span className="text-[10px] text-white">✓</span>}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Slider for sheen glossiness */}
              <div>
                <div className="flex justify-between items-center text-[10px] text-neutral-400 font-display font-bold uppercase tracking-wider mb-1">
                  <span>2. Gloss & Underglow</span>
                  <span className="text-[#c3f400] font-mono">{glossVal}%</span>
                </div>
                <input
                  type="range"
                  className="w-full h-1 bg-[#353439] appearance-none rounded-full accent-[#c3f400] cursor-pointer"
                  min={10}
                  max={100}
                  step={5}
                  value={glossVal}
                  onChange={(e) => setGlossVal(Number(e.target.value))}
                />
              </div>

              {/* Spoiler aerodynamics upgrade */}
              <div className="border-t border-[#00dbe9]/10 pt-3">
                <span className="block font-display text-[10px] text-neutral-400 font-bold uppercase tracking-wider mb-1.5">
                  3. Active Spoiler Chassis
                </span>
                <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                  {carStats.spoilerModels.map((spoiler) => {
                    const isActive = selectedSpoilerId === spoiler.id;
                    const isUnlocked = spoiler.unlocked;

                    return (
                      <div
                        key={spoiler.id}
                        onClick={() => {
                          if (isUnlocked) {
                            audio.playClick();
                            setSelectedSpoilerId(spoiler.id);
                          }
                        }}
                        className={`p-2 rounded text-left flex justify-between items-center border transition-all ${
                          isActive
                            ? 'bg-[#00dbe9]/10 border-[#00dbe9] text-[#00dbe9]'
                            : isUnlocked
                            ? 'bg-neutral-900/60 border-neutral-800 hover:border-[#00dbe9]/40 cursor-pointer text-white'
                            : 'bg-neutral-950/70 border-neutral-900 opacity-70 text-neutral-400'
                        }`}
                      >
                        <div>
                          <p className="font-display font-bold text-[11px] uppercase tracking-wide leading-none">{spoiler.name}</p>
                          <p className="text-[9px] text-neutral-400 mt-0.5">
                            Handling: +{spoiler.handlingBoost}% • Downforce: +{spoiler.downforceBoost}%
                          </p>
                        </div>

                        {isActive ? (
                          <span className="text-[9px] bg-[#00dbe9] text-black font-bold px-1 rounded uppercase tracking-wider font-display">Active</span>
                        ) : isUnlocked ? (
                          <span className="text-[9px] border border-neutral-400/30 px-1 rounded uppercase tracking-wider font-display opacity-60">Unlock</span>
                        ) : (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleBuySpoiler(spoiler);
                            }}
                            className="text-[9px] bg-[#c3f400] hover:bg-[#aadb00] text-[#161e00] font-bold px-2 py-0.5 rounded uppercase tracking-wider font-display"
                          >
                            🪙 {spoiler.cost.toLocaleString()}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Actions for Customizer */}
            <div className="space-y-2 mt-4">
              <button
                onClick={handleApplyChanges}
                className="w-full py-2.5 bg-[#c3f400] hover:bg-[#aadb00] text-[#161e00] font-display font-bold text-xs uppercase tracking-widest rounded-lg shadow-[0_0_15px_rgba(195,244,0,0.3)] hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
              >
                Apply Visual Changes
              </button>
              <button
                onClick={handleReset}
                className="w-full py-2 bg-transparent border border-neutral-700 hover:border-red-500/30 text-neutral-400 hover:text-red-400 font-display font-bold text-[10px] uppercase tracking-wider rounded-lg hover:bg-red-950/10 transition-all cursor-pointer"
              >
                Reset to Stock
              </button>
            </div>
          </div>

        </div>

        {/* Global Footer Buttons */}
        <div className="flex gap-4 justify-center py-2 relative z-25 mt-4">
          <button
            onClick={() => handleNavigateTo('LOBBY')}
            className="flex items-center gap-2 px-8 py-3.5 bg-neutral-900/80 border border-neutral-700/60 rounded-full hover:bg-neutral-800 hover:text-white transition-all transform hover:scale-105 active:scale-90 group cursor-pointer"
          >
            <span className="text-neutral-500 group-hover:text-white transition-transform group-hover:-translate-x-1">←</span>
            <span className="font-display font-bold text-xs uppercase tracking-widest">Lobby</span>
          </button>
          
          <button
            onClick={() => {
              handleApplyChanges();
              audio.playLaunch();
              audio.startEngine();
              handleNavigateTo('ACTIVE_RACE');
            }}
            className="flex items-center gap-2 px-12 py-3.5 bg-[#00dbe9] hover:bg-[#00bac6] text-neutral-950 font-display font-black text-xs uppercase tracking-widest rounded-full shadow-[0_0_20px_rgba(0,219,233,0.4)] hover:scale-105 active:scale-90 transition-all cursor-pointer"
          >
            <span>🏎️</span>
            <span>RACE NOW</span>
          </button>
        </div>

      </main>
    </div>
  );
}
