'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useGameStore } from '@/game/store';
import { ProtocolType } from '@/game/types';

// ---- Wire Connect Mini-game ----
function WireConnectGame({ data, onComplete }: { data: Record<string, unknown>; onComplete: (success: boolean) => void }) {
  const leftColors = data.leftColors as string[];
  const rightColors = data.rightColors as string[];
  const [connections, setConnections] = useState<number[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);

  const handleLeftClick = (index: number) => {
    setSelectedLeft(index);
  };

  const handleRightClick = (index: number) => {
    if (selectedLeft === null) return;
    // Check if this right color matches the left color
    if (leftColors[selectedLeft] === rightColors[index]) {
      const newConnections = [...connections];
      newConnections[selectedLeft] = index;
      setConnections(newConnections);
      setSelectedLeft(null);

      // Check if all connected
      if (newConnections.filter(c => c !== undefined).length === leftColors.length) {
        setTimeout(() => onComplete(true), 300);
      }
    } else {
      setSelectedLeft(null);
    }
  };

  return (
    <div className="flex items-center justify-center gap-12 p-6">
      <div className="flex flex-col gap-3">
        {leftColors.map((color, i) => (
          <button
            key={`l${i}`}
            onClick={() => handleLeftClick(i)}
            className="w-10 h-10 rounded-full border-2 transition-all"
            style={{
              backgroundColor: color,
              borderColor: selectedLeft === i ? 'white' : 'rgba(255,255,255,0.2)',
              boxShadow: selectedLeft === i ? `0 0 15px ${color}` : 'none',
            }}
          />
        ))}
      </div>

      {/* Connection lines */}
      <svg width="80" height={leftColors.length * 52} className="absolute">
        {connections.map((rightIdx, leftIdx) => {
          if (rightIdx === undefined) return null;
          return (
            <line
              key={`conn-${leftIdx}`}
              x1={0} y1={leftIdx * 52 + 20}
              x2={80} y2={rightIdx * 52 + 20}
              stroke={leftColors[leftIdx]}
              strokeWidth={3}
            />
          );
        })}
      </svg>

      <div className="flex flex-col gap-3">
        {rightColors.map((color, i) => (
          <button
            key={`r${i}`}
            onClick={() => handleRightClick(i)}
            className="w-10 h-10 rounded-full border-2 transition-all"
            style={{
              backgroundColor: color,
              borderColor: connections.includes(i) ? 'rgba(0,255,100,0.6)' : 'rgba(255,255,255,0.2)',
            }}
          />
        ))}
      </div>
    </div>
  );
}

// ---- Data Download Mini-game ----
function DataDownloadGame({ onComplete }: { onComplete: (success: boolean) => void }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => onComplete(true), 300);
          return 100;
        }
        return prev + 2;
      });
    }, 60);
    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className="p-8 text-center">
      <div className="text-cyan-300 font-mono text-sm mb-4">Downloading data...</div>
      <div className="w-64 h-4 rounded-full bg-slate-800 overflow-hidden mx-auto">
        <div
          className="h-full rounded-full transition-all duration-100"
          style={{
            width: `${progress}%`,
            background: 'linear-gradient(90deg, #06b6d4, #22d3ee)',
          }}
        />
      </div>
      <div className="text-xs text-cyan-400/60 font-mono mt-2">{progress}%</div>
    </div>
  );
}

// ---- Calibration Mini-game ----
function CalibrationGame({ data, onComplete }: { data: Record<string, unknown>; onComplete: (success: boolean) => void }) {
  const targets = [data.target1, data.target2, data.target3] as number[];
  const [values, setValues] = useState([
    data.current1 as number,
    data.current2 as number,
    data.current3 as number,
  ]);

  const handleAdjust = (index: number, delta: number) => {
    setValues(prev => {
      const newVals = [...prev];
      newVals[index] = Math.max(0, Math.min(100, newVals[index] + delta));
      return newVals;
    });
  };

  const tolerance = 5;
  const allCalibrated = values.every((v, i) => Math.abs(v - targets[i]) < tolerance);

  useEffect(() => {
    if (allCalibrated) {
      setTimeout(() => onComplete(true), 300);
    }
  }, [allCalibrated, onComplete]);

  return (
    <div className="p-6 space-y-4">
      <div className="text-cyan-300 font-mono text-sm text-center mb-4">Calibrate sensors to target values</div>
      {targets.map((target, i) => (
        <div key={i} className="flex items-center gap-3">
          <span className="text-xs font-mono text-cyan-400/60 w-8">S{i + 1}</span>
          <div className="flex-1 relative h-6 rounded bg-slate-800">
            {/* Target marker */}
            <div className="absolute top-0 h-full w-0.5 bg-amber-400" style={{ left: `${target}%` }}>
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-[9px] font-mono text-amber-400">
                {Math.round(target)}
              </div>
            </div>
            {/* Current value */}
            <div
              className="h-full rounded transition-all duration-100"
              style={{
                width: `${values[i]}%`,
                background: Math.abs(values[i] - target) < tolerance ? '#22c55e' : '#06b6d4',
                opacity: 0.6,
              }}
            />
          </div>
          <div className="flex flex-col gap-0.5">
            <button onClick={() => handleAdjust(i, 3)} className="text-xs px-2 py-0.5 bg-slate-700 rounded hover:bg-slate-600 text-white">+</button>
            <button onClick={() => handleAdjust(i, -3)} className="text-xs px-2 py-0.5 bg-slate-700 rounded hover:bg-slate-600 text-white">−</button>
          </div>
        </div>
      ))}
      {allCalibrated && <div className="text-emerald-400 text-center font-mono text-sm">Calibrated! ✓</div>}
    </div>
  );
}

// ---- Code Entry Mini-game ----
function CodeEntryGame({ data, onComplete }: { data: Record<string, unknown>; onComplete: (success: boolean) => void }) {
  const code = data.code as string;
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);

  const handleKey = (key: string) => {
    if (input.length >= code.length) return;
    const newInput = input + key;
    setInput(newInput);
    setError(false);

    if (newInput.length === code.length) {
      if (newInput === code) {
        setTimeout(() => onComplete(true), 300);
      } else {
        setError(true);
        setTimeout(() => setInput(''), 500);
      }
    }
  };

  return (
    <div className="p-6 text-center">
      <div className="text-cyan-300 font-mono text-sm mb-3">Enter the code:</div>
      <div className="text-2xl font-mono tracking-[0.3em] text-amber-400 mb-4">{code}</div>
      <div className="flex gap-1 justify-center mb-4">
        {code.split('').map((_, i) => (
          <div key={i} className="w-8 h-10 rounded border border-cyan-700/50 bg-slate-800 flex items-center justify-center text-lg font-mono text-white">
            {input[i] || ''}
          </div>
        ))}
      </div>
      {error && <div className="text-red-400 text-xs font-mono mb-2">Incorrect code!</div>}
      <div className="grid grid-cols-5 gap-1 max-w-[200px] mx-auto">
        {'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'.split('').slice(0, 15).map(key => (
          <button
            key={key}
            onClick={() => handleKey(key)}
            className="w-8 h-8 rounded bg-slate-700 hover:bg-slate-600 text-white text-xs font-mono transition-colors"
          >
            {key}
          </button>
        ))}
      </div>
    </div>
  );
}

// ---- Main MiniGame Overlay ----
export default function MiniGameOverlay() {
  const miniGame = useGameStore(s => s.miniGame);
  const completeMiniGame = useGameStore(s => s.completeMiniGame);
  const closeMiniGame = useGameStore(s => s.closeMiniGame);

  const handleComplete = useCallback((success: boolean) => {
    completeMiniGame(success);
    if (!success) {
      setTimeout(() => closeMiniGame(), 1000);
    }
  }, [completeMiniGame, closeMiniGame]);

  if (!miniGame.isActive) return null;

  const taskTitles: Record<ProtocolType, string> = {
    wire_connect: 'Reconnect Cables',
    calibration: 'Sensor Calibration',
    data_download: 'Data Download',
    sample_analysis: 'Sample Analysis',
    engine_prime: 'Engine Prime Sequence',
    comms_relay: 'Communications Relay',
    pressure_seal: 'Pressure Seal',
    filter_replace: 'Filter Replacement',
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-slate-900/95 border border-cyan-900/50 rounded-xl w-full max-w-md mx-4 overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 border-b border-cyan-900/30 flex items-center justify-between bg-slate-800/40">
          <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider">
            {taskTitles[miniGame.taskType] || 'Protocol Task'}
          </h3>
          <button
            onClick={closeMiniGame}
            className="text-slate-400 hover:text-white text-lg transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Game area */}
        <div className="min-h-[200px] flex items-center justify-center">
          {miniGame.taskType === 'wire_connect' && (
            <WireConnectGame data={miniGame.data} onComplete={handleComplete} />
          )}
          {miniGame.taskType === 'data_download' && (
            <DataDownloadGame onComplete={handleComplete} />
          )}
          {miniGame.taskType === 'calibration' && (
            <CalibrationGame data={miniGame.data} onComplete={handleComplete} />
          )}
          {(miniGame.taskType === 'comms_relay' || miniGame.taskType === 'engine_prime') && (
            <CodeEntryGame data={miniGame.data} onComplete={handleComplete} />
          )}
          {/* Generic progress bar for other tasks */}
          {!['wire_connect', 'data_download', 'calibration', 'comms_relay', 'engine_prime'].includes(miniGame.taskType) && (
            <GenericTaskGame taskType={miniGame.taskType} onComplete={handleComplete} />
          )}
        </div>

        {/* Footer */}
        {miniGame.completed && (
          <div className="px-4 py-2 text-center text-emerald-400 font-mono text-sm">
            Protocol completed! ✓
          </div>
        )}
        {miniGame.failed && (
          <div className="px-4 py-2 text-center text-red-400 font-mono text-sm">
            Protocol failed. Try again.
          </div>
        )}
      </div>
    </div>
  );
}

// ---- Generic Task (fallback) ----
function GenericTaskGame({ taskType, onComplete }: { taskType: ProtocolType; onComplete: (success: boolean) => void }) {
  const [progress, setProgress] = useState(0);
  const [clicks, setClicks] = useState(0);
  const needed = 5;

  const handleClick = () => {
    const newClicks = clicks + 1;
    setClicks(newClicks);
    setProgress((newClicks / needed) * 100);

    if (newClicks >= needed) {
      setTimeout(() => onComplete(true), 300);
    }
  };

  return (
    <div className="p-8 text-center">
      <div className="text-cyan-300 font-mono text-sm mb-4">
        {taskType === 'sample_analysis' ? 'Click to analyze samples' :
         taskType === 'pressure_seal' ? 'Click to seal pressure hull' :
         taskType === 'filter_replace' ? 'Click to replace filters' :
         'Click to complete protocol'}
      </div>
      <button
        onClick={handleClick}
        className="w-20 h-20 rounded-full bg-cyan-900/60 border-2 border-cyan-500/50 text-cyan-200 font-bold text-2xl
          hover:bg-cyan-800/60 hover:border-cyan-400/60 active:scale-95 transition-all"
      >
        {needed - clicks > 0 ? needed - clicks : '✓'}
      </button>
      <div className="w-48 h-2 rounded-full bg-slate-800 overflow-hidden mx-auto mt-4">
        <div
          className="h-full rounded-full transition-all duration-200"
          style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #06b6d4, #22d3ee)' }}
        />
      </div>
    </div>
  );
}
