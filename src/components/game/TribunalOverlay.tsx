'use client';

import React, { useState } from 'react';
import { useGameStore } from '@/game/store';
import { CHARACTERS } from '@/game/types';

export default function TribunalOverlay() {
  const tribunal = useGameStore(s => s.tribunal);
  const players = useGameStore(s => s.players);
  const localPlayerId = useGameStore(s => s.localPlayerId);
  const castVote = useGameStore(s => s.castVote);
  const phase = useGameStore(s => s.phase);
  const screen = useGameStore(s => s.screen);

  const [chatInput, setChatInput] = useState('');
  const [hasVoted, setHasVoted] = useState(false);
  const [selectedVote, setSelectedVote] = useState<string | 'skip' | null>(null);

  if (!tribunal.isActive || screen !== 'tribunal') return null;

  const alivePlayers = players.filter(p => p.state === 'alive');
  const localPlayer = players.find(p => p.id === localPlayerId);
  const ejectedPlayer = tribunal.ejectedPlayerId
    ? players.find(p => p.id === tribunal.ejectedPlayerId)
    : null;

  const handleVote = (targetId: string | 'skip') => {
    if (hasVoted) return;
    setSelectedVote(targetId);
    setHasVoted(true);
    castVote(localPlayerId, targetId);
  };

  const handleSendMessage = () => {
    if (!chatInput.trim()) return;
    // Add local player message to chat (in a real game this would go through server)
    const state = useGameStore.getState();
    const newMessages = [...state.tribunal.chatMessages, {
      playerId: localPlayerId,
      playerName: localPlayer?.name || 'Unknown',
      playerColor: localPlayer?.colorHex || '#ffffff',
      message: chatInput.trim(),
      timestamp: Date.now(),
      isSystem: false,
    }];
    useGameStore.setState(s => ({
      tribunal: { ...s.tribunal, chatMessages: newMessages },
    }));
    setChatInput('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-3xl mx-4 bg-slate-900/95 border border-cyan-900/40 rounded-xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-cyan-900/30"
          style={{
            background: tribunal.callerReason === 'emergency'
              ? 'linear-gradient(90deg, rgba(127,29,29,0.3), transparent)'
              : 'linear-gradient(90deg, rgba(120,53,15,0.3), transparent)',
          }}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black text-white uppercase tracking-wider">
                {tribunal.callerReason === 'emergency' ? '⚠️ EMERGENCY TRIBUNAL' : '💀 BODY REPORTED'}
              </h2>
              <p className="text-sm text-cyan-300/50 font-mono mt-0.5">
                Called by {players.find(p => p.id === tribunal.callerId)?.name || 'Unknown'}
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-black font-mono"
                style={{ color: tribunal.timer <= 10 ? '#ef4444' : '#22d3ee' }}>
                {Math.ceil(tribunal.timer)}s
              </div>
              <div className="text-xs font-mono text-slate-400 uppercase">
                {tribunal.phase === 'discussion' ? 'Discussion' : tribunal.phase === 'voting' ? 'Voting' : 'Results'}
              </div>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="flex" style={{ height: '420px' }}>
          {/* Chat */}
          <div className="flex-1 flex flex-col border-r border-cyan-900/20">
            <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
              {tribunal.chatMessages.map((msg, i) => (
                <div key={i} className={`flex gap-2 ${msg.isSystem ? '' : ''}`}>
                  <div
                    className="w-5 h-5 rounded-full flex-shrink-0 mt-0.5"
                    style={{ backgroundColor: msg.playerColor }}
                  />
                  <div>
                    <span className="text-xs font-bold" style={{ color: msg.isSystem ? '#ef4444' : msg.playerColor }}>
                      {msg.playerName}
                    </span>
                    <span className="text-xs text-slate-300/70 ml-1">{msg.message}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Chat input (only during discussion) */}
            {tribunal.phase === 'discussion' && (
              <div className="p-3 border-t border-cyan-900/20 flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Type your message..."
                  className="flex-1 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700/40 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-600/50"
                  maxLength={100}
                />
                <button
                  onClick={handleSendMessage}
                  className="px-3 py-1.5 rounded-lg bg-cyan-900/60 border border-cyan-700/40 text-cyan-200 text-sm font-semibold hover:bg-cyan-800/60 transition-colors"
                >
                  Send
                </button>
              </div>
            )}
          </div>

          {/* Voting Panel */}
          <div className="w-72 flex flex-col p-4">
            {tribunal.phase === 'discussion' && (
              <div className="text-center text-cyan-300/50 text-sm py-8">
                Discussion phase...
                <br />
                <span className="text-xs">Voting begins soon</span>
              </div>
            )}

            {tribunal.phase === 'voting' && (
              <div className="space-y-1.5 overflow-y-auto flex-1 custom-scrollbar">
                <div className="text-xs font-mono text-cyan-300/50 uppercase mb-2">Vote to Eject</div>
                {alivePlayers.map(p => (
                  <button
                    key={p.id}
                    onClick={() => handleVote(p.id)}
                    disabled={hasVoted || p.id === localPlayerId}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-all text-left ${
                      selectedVote === p.id
                        ? 'bg-red-900/50 border-2 border-red-500/60'
                        : p.id === localPlayerId
                          ? 'bg-slate-800/30 border border-slate-700/20 opacity-50 cursor-not-allowed'
                          : 'bg-slate-800/40 border border-slate-700/30 hover:bg-slate-700/40 hover:border-cyan-600/30'
                    }`}
                  >
                    <div className="w-6 h-6 rounded-full flex-shrink-0" style={{ backgroundColor: p.colorHex }} />
                    <span className="text-xs font-semibold text-white/80 truncate">
                      {p.name.split('.').pop()?.trim() || p.name}
                    </span>
                  </button>
                ))}

                {/* Skip vote */}
                <button
                  onClick={() => handleVote('skip')}
                  disabled={hasVoted}
                  className={`w-full px-3 py-2 rounded-lg transition-all text-center ${
                    selectedVote === 'skip'
                      ? 'bg-amber-900/50 border-2 border-amber-500/60'
                      : 'bg-slate-800/40 border border-slate-700/30 hover:bg-slate-700/40'
                  }`}
                >
                  <span className="text-xs font-semibold text-amber-300/80">Skip Vote</span>
                </button>

                {hasVoted && (
                  <div className="text-center text-xs text-emerald-400/70 mt-2 font-mono">
                    Vote cast ✓
                  </div>
                )}
              </div>
            )}

            {tribunal.phase === 'results' && (
              <div className="flex-1 flex flex-col items-center justify-center text-center">
                {ejectedPlayer ? (
                  <>
                    <div
                      className="w-16 h-16 rounded-full mb-3 border-4"
                      style={{
                        backgroundColor: ejectedPlayer.colorHex,
                        borderColor: ejectedPlayer.role === 'thrall' ? '#ef4444' : '#22c55e',
                      }}
                    />
                    <div className="text-white font-bold text-lg">
                      {ejectedPlayer.name}
                    </div>
                    <div className={`text-sm font-mono mt-1 ${
                      ejectedPlayer.role === 'thrall' ? 'text-red-400' : 'text-emerald-400'
                    }`}>
                      was a {ejectedPlayer.role === 'thrall' ? 'THRALL' : 'RESEARCHER'}
                    </div>
                    <div className="text-xs text-slate-400 mt-2">
                      Ejected from the station
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-white font-bold text-lg">No One Was Ejected</div>
                    <div className="text-xs text-slate-400 mt-2">Tie vote or majority skipped</div>
                  </>
                )}
              </div>
            )}

            {/* Vote count display */}
            {tribunal.phase === 'voting' && (
              <div className="mt-3 pt-3 border-t border-cyan-900/20">
                <div className="text-[10px] font-mono text-slate-500 uppercase">Votes Cast</div>
                <div className="text-lg font-bold text-cyan-300/70">{tribunal.votes.size}/{alivePlayers.length}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,200,255,0.2); border-radius: 2px; }
      `}} />
    </div>
  );
}
