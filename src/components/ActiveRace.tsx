import React, { useState, useEffect, useRef } from 'react';
import { PlayerProfile, CarStats, RaceTelemetry, ColorPreset } from '../types';
import { audio } from '../utils/audio';
import { AlertCircle, Terminal, HelpCircle, Activity, Compass, Zap, Shield, BatteryCharging, CheckSquare } from 'lucide-react';

interface ActiveRaceProps {
  playerProfile: PlayerProfile;
  carStats: CarStats;
  onSubmitResults: (finalScore: number, lapTimes: string[]) => void;
  onNavigate: (screen: any) => void;
}

export default function ActiveRace({
  playerProfile,
  carStats,
  onSubmitResults,
  onNavigate
}: ActiveRaceProps) {
  // Global States
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Stats derivation
  const activeSpoiler = carStats.spoilerModels.find(s => s.id === carStats.selectedSpoilerId) || carStats.spoilerModels[0];
  const speedBonus = carStats.partUpgrades.find(u => u.id === 'engine')?.currentLevel || 1;
  const accelBonus = carStats.partUpgrades.find(u => u.id === 'turbo')?.currentLevel || 1;
  const handlingBonus = (carStats.partUpgrades.find(u => u.id === 'chassis')?.currentLevel || 1) + (activeSpoiler.handlingBoost / 5);

  const baseMaxSpeed = 240 + speedBonus * 8; // e.g. 248 - 280
  const maxVelocity = baseMaxSpeed;

  // Telemetry game variables
  const [speed, setSpeed] = useState(248);
  const [score, setScore] = useState(453180);
  const [lap, setLap] = useState(2);
  const [energy, setEnergy] = useState(62);
  const [durability, setDurability] = useState(88);
  const [nitro, setNitro] = useState(75);
  const [isNitroActive, setIsNitroActive] = useState(false);
  const [gear, setGear] = useState(5);
  const [isDrifting, setIsDrifting] = useState(false);
  const [engineTemp, setEngineTemp] = useState(82);

  // Feed notifications
  const [messages, setMessages] = useState<string[]>(['DRS SYSTEM ACTIVE', 'SECTOR 3 CLEAR']);

  // Controls telemetry state for visual keyboard display
  const [keyPressed, setKeyPressed] = useState({
    w: false,
    a: false,
    s: false,
    d: false,
    space: false,
  });

  // Racing timing refs
  const elapsedMsRef = useRef<number>(0);
  const lapStartMsRef = useRef<number>(0);
  const lapTimesRef = useRef<string[]>([]);
  const gameLoopId = useRef<number | null>(null);

  // Setup Keyboard Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      const key = e.key.toLowerCase();

      let update = {};
      if (key === 'w' || code === 'ArrowUp') update = { w: true };
      if (key === 'a' || code === 'ArrowLeft') update = { a: true };
      if (key === 's' || code === 'ArrowDown') update = { s: true };
      if (key === 'd' || code === 'ArrowRight') update = { d: true };
      if (code === 'Space') {
        update = { space: true };
        e.preventDefault();
      }

      setKeyPressed(prev => ({ ...prev, ...update }));
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const code = e.code;
      const key = e.key.toLowerCase();

      let update = {};
      if (key === 'w' || code === 'ArrowUp') update = { w: false };
      if (key === 'a' || code === 'ArrowLeft') update = { a: false };
      if (key === 's' || code === 'ArrowDown') update = { s: false };
      if (key === 'd' || code === 'ArrowRight') update = { d: false };
      if (code === 'Space') {
        update = { space: false };
        e.preventDefault();
      }

      setKeyPressed(prev => ({ ...prev, ...update }));
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    // Spark procedural audio engine
    audio.startEngine();

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      audio.stopEngine();
    };
  }, []);

  // Frame Rendering and Game Simulation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Track state parameters
    let carX = canvas.width / 2;
    let curveFactor = 0;
    let speedLocal = 248;
    let scoreLocal = 453180;
    let lapLocal = 2;
    let durabilityLocal = 88;
    let nitroLocal = 75;
    let energyLocal = 62;
    let isNitroActiveLocal = false;
    let isDriftingLocal = false;
    let lastTime = performance.now();
    let lapStartTime = lastTime;

    // Road segments simulation data
    const particles: { x: number; y: number; speed: number; size: number }[] = [];
    const roadStars: { x: number; y: number; size: number; side: number }[] = [];

    // Initialize stars/obstacles on road
    for (let i = 0; i < 25; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        speed: Math.random() * 8 + 4,
        size: Math.random() * 2 + 1,
      });
    }

    const renderFrame = (timestamp: number) => {
      const dt = (timestamp - lastTime) / 1000;
      lastTime = timestamp;

      // Update total elapsed metrics
      elapsedMsRef.current += Math.round(dt * 1000);

      // Width & height setup dynamically (responsive layout)
      const width = canvas.width;
      const height = canvas.height;

      // Clear Frame canvas
      ctx.fillStyle = '#0e0e12';
      ctx.fillRect(0, 0, width, height);

      // Create neon horizon background grid lines
      ctx.strokeStyle = 'rgba(0, 219, 233, 0.08)';
      ctx.lineWidth = 1;
      const horizonY = height * 0.45;

      // Vertical perspective wires
      for (let x = -width; x < width * 2; x += 60) {
        ctx.beginPath();
        ctx.moveTo(x + curveFactor * 100, horizonY);
        ctx.lineTo(x * 3 - width + curveFactor * 300, height);
        ctx.stroke();
      }

      // Horizontal perspective grids
      const totalPerspectiveLines = 15;
      for (let i = 0; i < totalPerspectiveLines; i++) {
        const perspectiveProgress = Math.pow(i / totalPerspectiveLines, 1.8);
        const y = horizonY + (height - horizonY) * perspectiveProgress;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.strokeStyle = `rgba(0, 219, 233, ${0.02 + perspectiveProgress * 0.12})`;
        ctx.stroke();
      }

      // Simulate curved racing track guidelines
      // Compute ongoing road curve oscillation
      const curvePhase = timestamp / 2000;
      const roadCurve = Math.sin(curvePhase) * 1.5;
      curveFactor = horizonY + roadCurve * 40;

      ctx.fillStyle = '#1b1b1f';
      ctx.beginPath();
      // left horizon corner
      ctx.moveTo(width / 2 - 30 + roadCurve * 30, horizonY);
      // right horizon corner
      ctx.lineTo(width / 2 + 30 + roadCurve * 30, horizonY);
      // right boundary corner on screen edge
      ctx.lineTo(width / 2 + 340 + roadCurve * 150, height);
      // left boundary corner on screen edge
      ctx.lineTo(width / 2 - 340 + roadCurve * 150, height);
      ctx.closePath();
      ctx.fill();

      // Side glow track rails
      ctx.strokeStyle = '#00dbe9';
      ctx.lineWidth = 4.5;
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#00dbe9';
      
      // Left rail edge
      ctx.beginPath();
      ctx.moveTo(width / 2 - 30 + roadCurve * 30, horizonY);
      ctx.lineTo(width / 2 - 340 + roadCurve * 150, height);
      ctx.stroke();

      // Right rail edge
      ctx.strokeStyle = carStats.paintPreset.hex;
      ctx.shadowColor = carStats.paintPreset.hex;
      ctx.beginPath();
      ctx.moveTo(width / 2 + 30 + roadCurve * 30, horizonY);
      ctx.lineTo(width / 2 + 340 + roadCurve * 150, height);
      ctx.stroke();

      // Reset neon shadows
      ctx.shadowBlur = 0;

      // Draw road marker dashed line dots approaching player
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      const markerSpeedFactor = (timestamp * (speedLocal / 60)) % 180;
      for (let y = horizonY; y < height; y += 30) {
        const relativeProgress = (y - horizonY) / (height - horizonY);
        const movingY = y + (markerSpeedFactor * relativeProgress) % 30;
        if (movingY < height) {
          const segmentCurveOffset = roadCurve * 100 * Math.pow(relativeProgress, 2);
          const segmentX = width / 2 + segmentCurveOffset;
          const markerWidth = 8 * relativeProgress;
          
          ctx.beginPath();
          ctx.moveTo(segmentX - markerWidth/2, movingY);
          ctx.lineTo(segmentX + markerWidth/2, movingY);
          ctx.stroke();
        }
      }

      // Draw rain droplets flying in perspective
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      particles.forEach((drop) => {
        // droplets speed scale on car velocity
        drop.y += drop.speed * (speedLocal / 150);
        if (drop.y > height) {
          drop.y = horizonY;
          drop.x = Math.random() * width;
        }
        // splash curve perspective line
        ctx.fillRect(drop.x, drop.y, drop.size, drop.size * 5);
      });

      // Track controls inputs and update states
      // Steer factor calculates left/right limits relative to bounds
      const roadCenterAtPlayer = width / 2 + roadCurve * 140;
      
      // Update keys steer
      setKeyPressed((keys) => {
        if (keys.a) {
          carX -= 7 * (speedLocal / maxVelocity) * (1 + handlingBonus * 0.1);
        }
        if (keys.d) {
          carX += 7 * (speedLocal / maxVelocity) * (1 + handlingBonus * 0.1);
        }

        // Spacebar nitro and drift triggers
        if (keys.space) {
          if (nitroLocal >= 100 && !isNitroActiveLocal) {
            isNitroActiveLocal = true;
            audio.playNitro();
            setMessages(prev => [...prev, '⚡ BOOSTER ACTIVATED!']);
            setTimeout(() => {
              isNitroActiveLocal = false;
            }, 3000); // Nitro lasts 3 seconds
          } else if (!isNitroActiveLocal) {
            // Standard drift mode if not full turbo accumulator
            isDriftingLocal = true;
            audio.playDriftScreech();
            // Accrue nitro power during slides
            nitroLocal = Math.min(nitroLocal + 0.45, 100);
          }
        } else {
          isDriftingLocal = false;
        }

        // Core acceleration
        if (keys.w) {
          const accelerationDelta = 1.6 * (1 + accelBonus * 0.15) * (isNitroActiveLocal ? 1.8 : 1);
          speedLocal = Math.min(speedLocal + accelerationDelta, isNitroActiveLocal ? maxVelocity * 1.25 : maxVelocity);
        } else {
          // natural deceleration
          speedLocal = Math.max(speedLocal - 2.5, 40);
        }

        return keys;
      });

      // Speed limits drift
      if (isDriftingLocal) {
        speedLocal = Math.max(speedLocal - 4, 120);
      }

      // Boundary crash check limits
      const trackMarginThreshold = 180;
      const leftTrackBoundaryPoint = roadCenterAtPlayer - trackMarginThreshold;
      const rightTrackBoundaryPoint = roadCenterAtPlayer + trackMarginThreshold;

      if (carX < leftTrackBoundaryPoint || carX > rightTrackBoundaryPoint) {
        // Crash collides on boundaries!
        carX = Math.max(leftTrackBoundaryPoint + 10, Math.min(carX, rightTrackBoundaryPoint - 10));
        durabilityLocal = Math.max(durabilityLocal - 4, 1);
        speedLocal = Math.max(speedLocal - 50, 60);
        audio.playCrash();
        setMessages(prev => [...prev, '⚠️ BOUNDARY EXPLOSION! DAMAGE SUSPENDED']);
      }

      // Drain fuel energy proportionally over operations
      energyLocal = Math.max(energyLocal - dt * 0.45, 10);

      // Accrue dynamic performance scores
      scoreLocal += Math.round(speedLocal * dt * 0.35);

      // Simulate temperature changes
      const tempFactor = (speedLocal / maxVelocity) * 35;
      setEngineTemp(Math.round(70 + tempFactor + (isNitroActiveLocal ? 15 : 0)));

      // Draw the Supercar wireframe HUD preview in center coordinates
      const hoverBounce = Math.sin(timestamp / 120) * 3;
      ctx.save();
      ctx.translate(carX, height * 0.85 + hoverBounce);
      
      // If drifting, warp tilt angle
      if (isDriftingLocal) {
        ctx.rotate((keyPressed.a ? -0.15 : 0.15));
      }

      // Draw vector wireframe underglow
      ctx.fillStyle = isDriftingLocal ? '#fe00fe' : carStats.paintPreset.hex;
      ctx.shadowBlur = 30;
      ctx.shadowColor = ctx.fillStyle;
      ctx.beginPath();
      ctx.ellipse(0, 18, 55, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Draw car chassis silhouette overlay
      ctx.fillStyle = '#131317';
      ctx.strokeStyle = isDriftingLocal ? '#fe00fe' : carStats.paintPreset.hex;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      // main cockpit roof
      ctx.moveTo(-16, -26);
      ctx.lineTo(16, -26);
      ctx.lineTo(28, -12);
      ctx.lineTo(44, -6);
      ctx.lineTo(50, 8);
      ctx.lineTo(-50, 8);
      ctx.lineTo(-44, -6);
      ctx.lineTo(-28, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Rear Spoiler visual block
      ctx.fillStyle = '#1b1b1f';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-45, -34, 90, 6);
      ctx.strokeRect(-45, -34, 90, 6);

      // Tail Lights fluorescent lines
      ctx.strokeStyle = isNitroActiveLocal ? '#eaeaea' : '#fe00fe';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-38, 2);
      ctx.lineTo(-14, 2);
      ctx.moveTo(14, 2);
      ctx.lineTo(38, 2);
      ctx.stroke();

      ctx.restore();

      // Telemetry syncer updates states
      setSpeed(Math.round(speedLocal));
      setScore(Math.round(scoreLocal));
      setDurability(durabilityLocal);
      setNitro(Math.round(nitroLocal));
      setEnergy(Math.round(energyLocal));
      setIsNitroActive(isNitroActiveLocal);
      setIsDrifting(isDriftingLocal);

      // Gear box indicators
      const targetGear = speedLocal > 240 ? 6 : speedLocal > 180 ? 5 : speedLocal > 120 ? 4 : speedLocal > 80 ? 3 : 2;
      setGear(targetGear);

      // Rev pitch calculations in background synthesized loop
      const ratio = speedLocal / maxVelocity;
      audio.updateEnginePitch(ratio, isNitroActiveLocal);

      // Lap simulation progression logic
      // Every 12 seconds, simulated lap turns and is cleared
      const elapsedSinceStart = timestamp - lapStartTime;
      if (elapsedSinceStart > 12000) {
        const lapDoneTime = ((timestamp - lapStartTime) / 1000).toFixed(2);
        lapTimesRef.current.push(`01:${lapDoneTime}`);
        audio.playTrophySuccess();
        
        if (lapLocal >= 3) {
          // Completed Lap 3 (End session)
          audio.stopEngine();
          cancelAnimationFrame(gameLoopId.current!);
          onSubmitResults(scoreLocal, lapTimesRef.current);
          return;
        } else {
          lapLocal += 1;
          setLap(lapLocal);
          lapStartTime = timestamp;
          setMessages(prev => [...prev, `🚀 LAP ${lapLocal} COMMENCED! SECTOR 1 CLEARED`]);
        }
      }

      gameLoopId.current = requestAnimationFrame(renderFrame);
    };

    gameLoopId.current = requestAnimationFrame(renderFrame);

    return () => {
      if (gameLoopId.current) cancelAnimationFrame(gameLoopId.current);
    };
  }, [carStats, speedBonus, accelBonus, handlingBonus, maxVelocity]);

  // Generate formatted timer string
  const getFormattedSector = () => {
    return `00:${(elapsedMsRef.current / 1000).toFixed(2)} SECS`;
  };

  const handleMeltDown = () => {
    audio.playCrash();
    audio.stopEngine();
    onNavigate('LOBBY');
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-brand-dark flex flex-col justify-between">
      
      {/* 2D HTML5 Cinematic game canvas */}
      <div className="absolute inset-0 z-0">
        <canvas
          ref={canvasRef}
          width={800}
          height={600}
          className="w-full h-full object-cover select-none cursor-crosshair"
          title="Tokyo Highway Active Canvas grid"
        />
      </div>

      {/* Top Left: HUD stats display */}
      <div className="fixed top-6 left-6 z-20 flex flex-col gap-2 font-display">
        <div className="glass-panel px-6 py-4 rounded-xl flex items-center gap-6 border border-[#00dbe9]/30">
          <div className="flex flex-col">
            <span className="text-[9px] text-neutral-400 font-bold uppercase tracking-wider">Total Score</span>
            <span className="text-xl font-extrabold text-[#00dbe9] leading-none tracking-widest font-mono">
              {score.toLocaleString('en-US', { minimumIntegerDigits: 8 })}
            </span>
          </div>

          <div className="w-[1px] h-8 bg-[#00dbe9]/20" />

          <div className="flex flex-col">
            <span className="text-[9px] text-neutral-400 font-bold uppercase tracking-wider">Rank Match Pos</span>
            <div className="flex items-baseline leading-none">
              <span className="text-xl font-black text-[#c3f400]">03</span>
              <span className="text-[10px] text-neutral-500 font-bold ml-0.5">/ 12</span>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <span className="glass-panel px-3 py-1 rounded text-[10px] font-bold text-[#00dbe9] border-[#00dbe9]/40 italic uppercase tracking-wider">
            LAP {lap}/3
          </span>
          <span className="glass-panel px-3 py-1 rounded text-[10px] font-bold text-[#c3f400] border-[#c3f400]/40 italic uppercase tracking-wider">
            TIME: {getFormattedSector()}
          </span>
        </div>
      </div>

      {/* Top Center: Track overview blueprint */}
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-20 select-none">
        <div className="glass-panel w-48 h-24 rounded-2xl p-1 relative overflow-hidden group">
          <div className="absolute inset-0 opacity-20 pointer-events-none">
            <img
              alt="tokyo map grid overlay"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCBVLxVrPumyVX_jnxlrawWh6bMbyrKSnilXbc6nSwjudnWA0dMrAI-tQX_oGP7xvvVMiWxwqzU-i1tCDEueZFC0k67uifWOw6zRJoH23A2-juf_DVw5hfrZTrDXbHRbyCLQ4Fo5i4egcSXb3fCPgOuxI61bN90iT85thLISZQL9nplFIIHEeEkJiPbjDnpfVO4yoMNUYTR-tz3L_14K-bDu_eZhPd-TV_4cdVtN75LOYrVqktGuk74BRbIL1q1rk_HsTP2xQ_gt84"
            />
          </div>
          {/* Vector path lines */}
          <svg className="absolute inset-0 w-full h-full p-4" viewBox="0 0 100 50">
            <path
              d="M10,25 C10,12 40,12 50,25 C60,38 90,38 90,25"
              fill="none"
              stroke="rgba(0, 219, 233, 0.55)"
              strokeLinecap="round"
              strokeWidth="2.5"
            />
            {/* Pulsing visual dot indicator */}
            <circle cx="35" cy="18" r="4.5" fill="#c3f400" className="animate-ping" />
            <circle cx="35" cy="18" r="2.5" fill="#c3f400" />
          </svg>
          <div className="absolute bottom-1 right-2 font-display text-neutral-500 text-[8px] tracking-wider uppercase">
            NEO-TOKYO R8
          </div>
        </div>
      </div>

      {/* Top Right: Speedometer metrics readout */}
      <div className="fixed top-6 right-6 z-20 flex flex-col items-end gap-2 text-right">
        <div className="relative flex flex-col items-end">
          <span className="text-7xl font-display font-black text-[#00dbe9] leading-none drop-shadow-[0_0_15px_rgba(0,219,233,0.7)] italic">
            {speed}
          </span>
          <span className="text-xs font-display font-bold tracking-widest text-[#00dbe9] opacity-80 -mt-1 uppercase italic">
            KM/H
          </span>

          {/* Integrated Gear Indicator box */}
          <div className="absolute -left-12 bottom-3 glass-panel w-11 h-11 flex items-center justify-center rounded-lg border-2 border-[#00dbe9]/60">
            <span className="font-display font-extrabold text-sm text-[#00dbe9] leading-none">
              G{gear}
            </span>
          </div>
        </div>

        {/* Engine heat thermometer bar */}
        <div className="glass-panel p-3 rounded-xl flex flex-col gap-1.5 w-60">
          <div className="flex justify-between items-center text-[9px] font-display font-bold uppercase tracking-wide text-neutral-400">
            <span>Engine Core Temp</span>
            <span className="text-[#00dbe9] font-mono">{engineTemp}°C</span>
          </div>
          <div className="w-full h-1 bg-neutral-800 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                engineTemp > 90 ? 'bg-red-500 shadow-[0_0_8px_#ef4444]' : 'bg-[#00dbe9] shadow-[0_0_8px_#00dbe9]'
              }`}
              style={{ width: `${Math.min(((engineTemp - 50) / 70) * 100, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Center: Dashboard slider controllers (Booster bolt + Fuel + Wear states) */}
      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-20 w-full max-w-2xl px-6 flex flex-col items-center gap-4">
        
        {/* Sliders layout */}
        <div className="flex items-end gap-8 w-full justify-center">
          
          {/* Integrity wear on left */}
          <div className="flex-1 flex flex-col gap-1">
            <div className="flex justify-between text-[10px] font-display font-bold uppercase italic text-neutral-400">
              <span>Chassis integrity</span>
              <span className="text-white font-mono font-bold">{durability}%</span>
            </div>
            <div className="h-2.5 w-full bg-neutral-900 border border-neutral-850 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-500 to-[#00dbe9] transition-all duration-200"
                style={{ width: `${durability}%` }}
              />
            </div>
          </div>

          {/* Bolt Booster circular indicator in Center */}
          <div className="flex flex-col items-center mb-[-10px]">
            <button
              onClick={() => {
                if (nitro >= 100) {
                  setKeyPressed(prev => ({ ...prev, space: true }));
                  setTimeout(() => {
                    setKeyPressed(prev => ({ ...prev, space: false }));
                  }, 100);
                }
              }}
              className={`w-20 h-20 rounded-full border-4 ${
                nitro >= 100 ? 'border-[#c3f400] animate-pulse neon-glow-lime' : 'border-neutral-800'
              } flex flex-col items-center justify-center relative cursor-pointer`}
              title="Click or Hold SPACE to drift and gain nitro"
            >
              {/* Rotating gauge ring */}
              <svg className="absolute inset-0 w-full h-full -rotate-90">
                <circle
                  cx="36"
                  cy="36"
                  r="30"
                  fill="none"
                  stroke={nitro >= 100 ? '#c3f400' : '#00dbe9'}
                  strokeDasharray="188"
                  strokeDashoffset={188 - (188 * nitro) / 100}
                  strokeWidth="4"
                  className="transition-all duration-200"
                />
              </svg>

              <div className="flex flex-col items-center text-center z-10 leading-none">
                <span className={`text-md font-bold ${nitro >= 100 ? 'text-[#c3f400]' : 'text-[#00dbe9]'}`}>
                  ⚡
                </span>
                <span className="font-display font-black text-sm text-white mt-0.5">
                  {nitro}%
                </span>
              </div>
            </button>
            <span className="font-display text-[9px] font-bold text-neutral-400 mt-2 uppercase tracking-widest text-[#c3f400]">
              {nitro >= 100 ? 'BOOSTER READY' : isNitroActive ? 'BOOSTING MODE' : 'DRIFT TO SECURE'}
            </span>
          </div>

          {/* energy fuel ratio on right */}
          <div className="flex-1 flex flex-col gap-1">
            <div className="flex justify-between text-[10px] font-display font-bold uppercase italic text-neutral-400">
              <span className="text-white font-mono font-bold">{energy}%</span>
              <span>Power Energy</span>
            </div>
            <div className="h-2.5 w-full bg-neutral-900 border border-neutral-850 rounded-full overflow-hidden flex justify-end">
              <div
                className="h-full bg-gradient-to-l from-purple-500 to-[#fe00fe] transition-all"
                style={{ width: `${energy}%` }}
              />
            </div>
          </div>

        </div>

      </div>

      {/* Bottom Left: keyboard layouts tooltips overlay */}
      <div className="fixed bottom-6 left-6 z-20 flex gap-4 opacity-50 hover:opacity-100 transition-opacity select-none hidden sm:flex">
        
        {/* WASD cluster display */}
        <div className="flex flex-col gap-1 font-display">
          <div className="flex gap-1 justify-center">
            <kbd className={`w-8 h-8 rounded text-xs font-bold flex items-center justify-center border transition-all ${
              keyPressed.w ? 'bg-[#00dbe9]/40 border-[#00dbe9] text-white scale-90' : 'bg-[#131317]/65 border-neutral-800 text-neutral-500'
            }`}>
              W
            </kbd>
          </div>
          <div className="flex gap-1">
            <kbd className={`w-8 h-8 rounded text-xs font-bold flex items-center justify-center border transition-all ${
              keyPressed.a ? 'bg-[#00dbe9]/40 border-[#00dbe9] text-white scale-90' : 'bg-[#131317]/65 border-neutral-800 text-neutral-500'
            }`}>
              A
            </kbd>
            <kbd className={`w-8 h-8 rounded text-xs font-bold flex items-center justify-center border transition-all ${
              keyPressed.s ? 'bg-[#00dbe9]/40 border-[#00dbe9] text-white scale-90' : 'bg-[#131317]/65 border-neutral-800 text-neutral-500'
            }`}>
              S
            </kbd>
            <kbd className={`w-8 h-8 rounded text-xs font-bold flex items-center justify-center border transition-all ${
              keyPressed.d ? 'bg-[#00dbe9]/40 border-[#00dbe9] text-white scale-90' : 'bg-[#131317]/65 border-neutral-800 text-neutral-500'
            }`}>
              D
            </kbd>
          </div>
        </div>

        <div className="w-[1px] h-10 self-center bg-neutral-800" />

        {/* Space check indicator */}
        <div className="flex items-center gap-2 font-display">
          <kbd className={`px-4 h-8 rounded text-xs font-bold flex items-center justify-center border transition-all uppercase ${
            keyPressed.space ? 'bg-[#c3f400]/40 border-[#c3f400] text-white scale-95' : 'bg-[#131317]/80 border-neutral-800 text-neutral-500'
          }`}>
            SPACE
          </kbd>
          <span className="text-[10px] text-neutral-400 font-bold tracking-wider uppercase leading-none">
            {nitro >= 100 ? 'TRIGGER BOOST' : 'HOLD TO DRIFT'}
          </span>
        </div>
      </div>

      {/* Bottom Right: alerts ticker feeds */}
      <div className="fixed bottom-6 right-6 z-20 flex flex-col items-end gap-1.5 font-display text-right w-64">
        {messages.slice(-3).map((msg, idx) => {
          const isWarning = msg.includes('WARM') || msg.includes('DAMAGE') || msg.includes('EXPLOSION');
          return (
            <div
              key={idx}
              className={`py-2 px-4 rounded-lg flex items-center gap-2 text-[10px] font-bold tracking-wide transition-all uppercase ${
                isWarning
                  ? 'bg-red-950/40 border border-red-500/30 text-red-400 animate-pulse'
                  : 'bg-[#131317]/70 border border-[#00dbe9]/30 text-[#c3f400]'
              }`}
            >
              <span>{isWarning ? '⚠️' : '📡'}</span>
              <span>{msg}</span>
            </div>
          );
        })}

        {/* Emergency Emergency Abort button in case of stuck user */}
        <button
          onClick={handleMeltDown}
          className="text-[9px] uppercase font-bold tracking-widest text-[#00dbe9] border border-[#00dbe9]/20 bg-black/60 p-2 py-1 rounded hover:bg-neutral-900 transition-all cursor-pointer mt-1"
        >
          [ Emergency Abort Race ]
        </button>
      </div>

    </div>
  );
}
