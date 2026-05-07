'use client';

import React, { useMemo, useCallback, useState, useEffect, useRef } from 'react';
import { useGameStore } from '@/game/store';
import { hexToPixel, getHexCorners, HEX_SIZE, getBoardBounds } from '@/game/board';
import { FACTIONS, TerrainType, TileStatus, FactionId } from '@/game/types';

// ─── Terrain Visuals ─────────────────────────────────────────────
const TERRAIN_VISUALS: Record<TerrainType, {
  fill: string;
  stroke: string;
  gradient: [string, string];
}> = {
  plains: {
    fill: '#2D4A2E',
    stroke: '#3D6A3E',
    gradient: ['#2D4A2E', '#1E3520'],
  },
  mountain: {
    fill: '#5C4A3A',
    stroke: '#7A6350',
    gradient: ['#6B5A4A', '#4A3A2A'],
  },
  forest: {
    fill: '#1A5C2A',
    stroke: '#2A7C3A',
    gradient: ['#1A5C2A', '#0E3E1A'],
  },
  chasm: {
    fill: '#0A0A15',
    stroke: '#1A1A30',
    gradient: ['#0A0A15', '#050510'],
  },
  nexus: {
    fill: '#3A2A50',
    stroke: '#6A4A90',
    gradient: ['#4A3A60', '#2A1A40'],
  },
};

// ─── Faction Symbol SVG Component ────────────────────────────────
function FactionSymbol({ factionId, cx, cy, size = 4 }: { factionId: FactionId; cx: number; cy: number; size?: number }) {
  const s = size;
  switch (factionId) {
    case 'ember':
      return (
        <g opacity={0.9}>
          <path
            d={`M${cx},${cy - s * 1.2} C${cx + s * 0.6},${cy - s * 0.4} ${cx + s * 0.5},${cy + s * 0.3} ${cx},${cy + s * 0.8} C${cx - s * 0.5},${cy + s * 0.3} ${cx - s * 0.6},${cy - s * 0.4} ${cx},${cy - s * 1.2}Z`}
            fill="#F97316"
            stroke="#FDBA74"
            strokeWidth={0.5}
          />
          <path
            d={`M${cx},${cy - s * 0.3} C${cx + s * 0.25},${cy} ${cx + s * 0.2},${cy + s * 0.3} ${cx},${cy + s * 0.5} C${cx - s * 0.2},${cy + s * 0.3} ${cx - s * 0.25},${cy} ${cx},${cy - s * 0.3}Z`}
            fill="#FBBF24"
            opacity={0.8}
          />
        </g>
      );
    case 'frost':
      return (
        <g opacity={0.9} stroke="#67E8F9" strokeWidth={0.8} fill="none">
          <line x1={cx} y1={cy - s} x2={cx} y2={cy + s} />
          <line x1={cx - s * 0.87} y1={cy - s * 0.5} x2={cx + s * 0.87} y2={cy + s * 0.5} />
          <line x1={cx - s * 0.87} y1={cy + s * 0.5} x2={cx + s * 0.87} y2={cy - s * 0.5} />
          <line x1={cx} y1={cy - s * 0.5} x2={cx - s * 0.25} y2={cy - s * 0.75} />
          <line x1={cx} y1={cy - s * 0.5} x2={cx + s * 0.25} y2={cy - s * 0.75} />
          <line x1={cx} y1={cy + s * 0.5} x2={cx - s * 0.25} y2={cy + s * 0.75} />
          <line x1={cx} y1={cy + s * 0.5} x2={cx + s * 0.25} y2={cy + s * 0.75} />
          <circle cx={cx} cy={cy} r={s * 0.2} fill="#67E8F9" stroke="none" />
        </g>
      );
    case 'verdant':
      return (
        <g opacity={0.9}>
          <path
            d={`M${cx},${cy - s * 1} C${cx + s * 0.8},${cy - s * 0.5} ${cx + s * 0.6},${cy + s * 0.5} ${cx},${cy + s * 0.8} C${cx - s * 0.6},${cy + s * 0.5} ${cx - s * 0.8},${cy - s * 0.5} ${cx},${cy - s * 1}Z`}
            fill="#22C55E"
            stroke="#86EFAC"
            strokeWidth={0.5}
          />
          <line x1={cx} y1={cy - s * 0.6} x2={cx} y2={cy + s * 0.6} stroke="#15803D" strokeWidth={0.8} />
          <line x1={cx} y1={cy - s * 0.2} x2={cx + s * 0.25} y2={cy - s * 0.4} stroke="#15803D" strokeWidth={0.5} />
          <line x1={cx} y1={cy + s * 0.1} x2={cx - s * 0.25} y2={cy - s * 0.1} stroke="#15803D" strokeWidth={0.5} />
        </g>
      );
    case 'voidwalkers':
      return (
        <g opacity={0.9}>
          <path
            d={`M${cx - s},${cy} C${cx - s * 0.5},${cy - s * 0.6} ${cx + s * 0.5},${cy - s * 0.6} ${cx + s},${cy} C${cx + s * 0.5},${cy + s * 0.6} ${cx - s * 0.5},${cy + s * 0.6} ${cx - s},${cy}Z`}
            fill="none"
            stroke="#D8B4FE"
            strokeWidth={0.8}
          />
          <circle cx={cx} cy={cy} r={s * 0.35} fill="#A855F7" stroke="#D8B4FE" strokeWidth={0.5} />
          <circle cx={cx} cy={cy} r={s * 0.15} fill="#1A0A2E" />
        </g>
      );
    default:
      return null;
  }
}

// ─── Terrain Icon Component ──────────────────────────────────────
function TerrainIcon({ terrain, cx, cy }: { terrain: TerrainType; cx: number; cy: number }) {
  const s = 6;
  switch (terrain) {
    case 'mountain':
      return (
        <g opacity={0.5}>
          <polygon
            points={`${cx},${cy - s} ${cx - s},${cy + s * 0.6} ${cx + s},${cy + s * 0.6}`}
            fill="#8B7355"
            stroke="#A08060"
            strokeWidth={0.5}
          />
          <polygon
            points={`${cx - s * 0.6},${cy} ${cx - s * 1.2},${cy + s * 0.6} ${cx},${cy + s * 0.6}`}
            fill="#7A6345"
            stroke="#907050"
            strokeWidth={0.5}
          />
        </g>
      );
    case 'forest':
      return (
        <g opacity={0.5}>
          <polygon
            points={`${cx},${cy - s * 0.8} ${cx - s * 0.5},${cy + s * 0.3} ${cx + s * 0.5},${cy + s * 0.3}`}
            fill="#2D8B3D"
            stroke="#3DA04D"
            strokeWidth={0.5}
          />
          <line
            x1={cx} y1={cy + s * 0.3} x2={cx} y2={cy + s * 0.7}
            stroke="#6B4226" strokeWidth={1.5}
          />
        </g>
      );
    case 'chasm':
      return (
        <g opacity={0.6}>
          <circle cx={cx} cy={cy} r={s * 0.4} fill="none" stroke="#4A2A6A" strokeWidth={0.8} />
          <circle cx={cx} cy={cy} r={s * 0.15} fill="#2A1A4A" />
        </g>
      );
    case 'nexus':
      return null;
    default:
      return null;
  }
}

// ─── Enhanced Nexus Point ────────────────────────────────────────
function NexusPoint({ cx, cy, charge, owner }: { cx: number; cy: number; charge: number; owner: FactionId | null }) {
  const faction = FACTIONS.find(f => f.id === owner);
  const glowColor = faction ? faction.glowColor : 'rgba(160, 80, 220, 0.6)';
  const coreColor = faction ? faction.color : '#A855F7';
  const lightColor = faction ? faction.colorLight : '#D8B4FE';
  const ringColor = faction ? faction.color : '#A855F7';

  return (
    <g>
      {/* Outer rotating ring 1 - dashed, slow rotation */}
      <circle cx={cx} cy={cy} r={18} fill="none" stroke={ringColor} strokeWidth={0.8} opacity={0.25} strokeDasharray="4 3">
        <animate attributeName="r" values="16;20;16" dur="3s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.25;0.1;0.25" dur="3s" repeatCount="indefinite" />
        <animateTransform attributeName="transform" type="rotate" from={`0 ${cx} ${cy}`} to={`360 ${cx} ${cy}`} dur="12s" repeatCount="indefinite" />
      </circle>

      {/* Outer rotating ring 2 - dashed, reverse rotation */}
      <circle cx={cx} cy={cy} r={14} fill="none" stroke={glowColor} strokeWidth={1.2} opacity={0.35} strokeDasharray="6 4">
        <animate attributeName="r" values="13;16;13" dur="2.2s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.35;0.15;0.35" dur="2.2s" repeatCount="indefinite" />
        <animateTransform attributeName="transform" type="rotate" from={`360 ${cx} ${cy}`} to={`0 ${cx} ${cy}`} dur="8s" repeatCount="indefinite" />
      </circle>

      {/* Middle pulsing ring */}
      <circle cx={cx} cy={cy} r={10} fill="none" stroke={ringColor} strokeWidth={1.5} opacity={0.5}>
        <animate attributeName="r" values="9;12;9" dur="1.8s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.5;0.2;0.5" dur="1.8s" repeatCount="indefinite" />
      </circle>

      {/* Inner bright ring */}
      <circle cx={cx} cy={cy} r={6} fill="none" stroke={lightColor} strokeWidth={1} opacity={0.6}>
        <animate attributeName="r" values="5;7;5" dur="1.2s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.6;0.3;0.6" dur="1.2s" repeatCount="indefinite" />
      </circle>

      {/* Core crystal - centered using group transform for proper scale animation */}
      <g transform={`translate(${cx}, ${cy})`}>
        <polygon
          points="0,-8 6,0 0,8 -6,0"
          fill={coreColor}
          stroke={lightColor}
          strokeWidth={1}
        >
          <animateTransform attributeName="transform" type="scale" values="1;1.15;1" dur="1.5s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="1;0.5;1" dur="1.5s" repeatCount="indefinite" />
        </polygon>
        {/* Inner crystal glow */}
        <polygon
          points="0,-5 3.5,0 0,5 -3.5,0"
          fill={lightColor}
          opacity={0.4}
        >
          <animate attributeName="opacity" values="0.4;0.1;0.4" dur="1s" repeatCount="indefinite" />
        </polygon>
      </g>

      {/* Floating particles around nexus */}
      {[0, 1, 2, 3, 4, 5].map(i => {
        const angle = (i * 60) * Math.PI / 180;
        const dist = 15;
        const px = cx + Math.cos(angle) * dist;
        const py = cy + Math.sin(angle) * dist;
        return (
          <circle key={i} cx={px} cy={py} r={1.2} fill={coreColor} opacity={0.6}>
            <animate attributeName="opacity" values="0.6;0.1;0.6" dur={`${1.5 + i * 0.3}s`} begin={`${i * 0.2}s`} repeatCount="indefinite" />
            <animate attributeName="r" values="1.2;0.5;1.2" dur={`${1.5 + i * 0.3}s`} begin={`${i * 0.2}s`} repeatCount="indefinite" />
          </circle>
        );
      })}

      {/* Charge indicators */}
      {charge >= 1 && (
        <circle cx={cx - 5} cy={cy + 12} r={2} fill={coreColor} opacity={0.9}>
          <animate attributeName="opacity" values="0.9;0.4;0.9" dur="0.8s" repeatCount="indefinite" />
        </circle>
      )}
      {charge >= 2 && (
        <circle cx={cx} cy={cy + 13} r={2} fill={coreColor} opacity={0.9}>
          <animate attributeName="opacity" values="0.9;0.4;0.9" dur="0.8s" begin="0.2s" repeatCount="indefinite" />
        </circle>
      )}
      {charge >= 3 && (
        <circle cx={cx + 5} cy={cy + 12} r={2} fill={coreColor} opacity={0.9}>
          <animate attributeName="opacity" values="0.9;0.4;0.9" dur="0.8s" begin="0.4s" repeatCount="indefinite" />
        </circle>
      )}
    </g>
  );
}

// ─── Capture Effect Component ────────────────────────────────────
function CaptureEffect({ x, y, faction }: { x: number; y: number; faction: FactionId }) {
  const factionData = FACTIONS.find(f => f.id === faction)!;
  const particles = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => ({
        angle: (i * 45) * Math.PI / 180,
        dist: 4 + Math.random() * 4,
        size: 1 + Math.random() * 1.5,
      })),
    [],
  );

  return (
    <g>
      {/* Expanding ring 1 */}
      <circle cx={x} cy={y} r={5} fill="none" stroke={factionData.color} strokeWidth={3} opacity={0.8}>
        <animate attributeName="r" from="5" to="35" dur="0.8s" fill="freeze" />
        <animate attributeName="opacity" from="0.8" to="0" dur="0.8s" fill="freeze" />
        <animate attributeName="stroke-width" from="3" to="0.5" dur="0.8s" fill="freeze" />
      </circle>

      {/* Expanding ring 2 - lighter, delayed */}
      <circle cx={x} cy={y} r={3} fill="none" stroke={factionData.colorLight} strokeWidth={2} opacity={0.6}>
        <animate attributeName="r" from="3" to="25" dur="0.6s" begin="0.1s" fill="freeze" />
        <animate attributeName="opacity" from="0.6" to="0" dur="0.6s" begin="0.1s" fill="freeze" />
      </circle>

      {/* Center color flash */}
      <circle cx={x} cy={y} r={HEX_SIZE * 0.6} fill={factionData.color} opacity={0.4}>
        <animate attributeName="opacity" from="0.4" to="0" dur="0.5s" fill="freeze" />
        <animate attributeName="r" from={`${HEX_SIZE * 0.6}`} to={`${HEX_SIZE * 0.3}`} dur="0.5s" fill="freeze" />
      </circle>

      {/* Particle burst */}
      {particles.map((p, i) => {
        const endX = x + Math.cos(p.angle) * p.dist * 4;
        const endY = y + Math.sin(p.angle) * p.dist * 4;
        return (
          <circle key={i} cx={x} cy={y} r={p.size} fill={factionData.colorLight} opacity={0.9}>
            <animate attributeName="cx" from={`${x}`} to={`${endX}`} dur="0.6s" fill="freeze" />
            <animate attributeName="cy" from={`${y}`} to={`${endY}`} dur="0.6s" fill="freeze" />
            <animate attributeName="opacity" from="0.9" to="0" dur="0.6s" fill="freeze" />
            <animate attributeName="r" from={`${p.size}`} to="0" dur="0.6s" fill="freeze" />
          </circle>
        );
      })}
    </g>
  );
}

// ─── Enhanced Status Overlay ─────────────────────────────────────
function StatusOverlay({ cx, cy, status }: { cx: number; cy: number; status: TileStatus }) {
  if (status === 'normal') return null;

  return (
    <g>
      {status === 'scorched' && (
        <g>
          {/* Red/orange overlay */}
          <circle cx={cx} cy={cy} r={HEX_SIZE * 0.75} fill="#EF4444" opacity={0.2} />

          {/* Enhanced flame particles */}
          {[
            { ox: -6, oy: -2, color: '#EF4444', r: 2.5, dur: '0.7s' },
            { ox: 2, oy: 0, color: '#F97316', r: 2, dur: '0.5s' },
            { ox: 7, oy: -3, color: '#EF4444', r: 2.2, dur: '0.9s' },
            { ox: -3, oy: -5, color: '#FBBF24', r: 1.5, dur: '0.6s' },
            { ox: 5, oy: 2, color: '#F97316', r: 1.8, dur: '0.8s' },
            { ox: 0, oy: -4, color: '#FBBF24', r: 1.3, dur: '0.55s' },
          ].map((flame, i) => (
            <circle key={`flame-${i}`} cx={cx + flame.ox} cy={cy + flame.oy} r={flame.r} fill={flame.color} opacity={0.8}>
              <animate attributeName="cy" values={`${cy + flame.oy};${cy + flame.oy - 10};${cy + flame.oy}`} dur={flame.dur} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.8;0.1;0.8" dur={flame.dur} repeatCount="indefinite" />
              <animate attributeName="r" values={`${flame.r};${flame.r * 0.4};${flame.r}`} dur={flame.dur} repeatCount="indefinite" />
            </circle>
          ))}

          {/* Smoke wisps */}
          <circle cx={cx - 2} cy={cy - 8} r={3} fill="#666" opacity={0.15}>
            <animate attributeName="cy" values={`${cy - 8};${cy - 16};${cy - 8}`} dur="1.5s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.15;0;0.15" dur="1.5s" repeatCount="indefinite" />
            <animate attributeName="r" values="3;5;3" dur="1.5s" repeatCount="indefinite" />
          </circle>
          <circle cx={cx + 4} cy={cy - 6} r={2.5} fill="#555" opacity={0.1}>
            <animate attributeName="cy" values={`${cy - 6};${cy - 14};${cy - 6}`} dur="1.8s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.1;0;0.1" dur="1.8s" repeatCount="indefinite" />
          </circle>
        </g>
      )}

      {status === 'frozen' && (
        <g>
          {/* Ice blue overlay */}
          <circle cx={cx} cy={cy} r={HEX_SIZE * 0.75} fill="#67E8F9" opacity={0.15} />

          {/* Hexagonal ice crystal pattern */}
          <g opacity={0.6} stroke="#A5F3FC" strokeWidth={0.6} fill="none">
            {/* Main 6-point star lines */}
            {[0, 60, 120].map(deg => {
              const rad = (deg * Math.PI) / 180;
              const x1 = cx + Math.cos(rad) * 10;
              const y1 = cy + Math.sin(rad) * 10;
              const x2 = cx - Math.cos(rad) * 10;
              const y2 = cy - Math.sin(rad) * 10;
              return <line key={`ice-line-${deg}`} x1={x1} y1={y1} x2={x2} y2={y2} />;
            })}
            {/* Branch details at tips */}
            {[0, 60, 120, 180, 240, 300].map(deg => {
              const rad = (deg * Math.PI) / 180;
              const bx = cx + Math.cos(rad) * 7;
              const by = cy + Math.sin(rad) * 7;
              const branchRad = ((deg + 45) * Math.PI) / 180;
              return (
                <line key={`ice-branch-${deg}`}
                  x1={bx} y1={by}
                  x2={bx + Math.cos(branchRad) * 3} y2={by + Math.sin(branchRad) * 3}
                />
              );
            })}
          </g>

          {/* Sparkle dots */}
          {[
            { ox: -7, oy: -5 }, { ox: 6, oy: -4 }, { ox: -4, oy: 6 },
            { ox: 8, oy: 3 }, { ox: 0, oy: -8 }, { ox: -8, oy: 1 },
          ].map((sp, i) => (
            <circle key={`sparkle-${i}`} cx={cx + sp.ox} cy={cy + sp.oy} r={1} fill="#E0F2FE" opacity={0.7}>
              <animate attributeName="opacity" values="0.7;0.2;0.7" dur={`${1 + i * 0.2}s`} repeatCount="indefinite" />
              <animate attributeName="r" values="1;1.5;1" dur={`${1 + i * 0.2}s`} repeatCount="indefinite" />
            </circle>
          ))}

          {/* Frost hex border glow */}
          <polygon
            points={getHexCorners(cx, cy, HEX_SIZE * 0.85)}
            fill="none"
            stroke="#A5F3FC"
            strokeWidth={1}
            opacity={0.3}
          >
            <animate attributeName="opacity" values="0.3;0.1;0.3" dur="2s" repeatCount="indefinite" />
          </polygon>
        </g>
      )}

      {status === 'fortified' && (
        <g>
          {/* Golden overlay */}
          <circle cx={cx} cy={cy} r={HEX_SIZE * 0.75} fill="#FBBF24" opacity={0.12} />

          {/* Large shield with cross detail */}
          <g opacity={0.85}>
            <path
              d={`M${cx},${cy - 10} L${cx + 9},${cy - 4} L${cx + 7},${cy + 6} L${cx},${cy + 10} L${cx - 7},${cy + 6} L${cx - 9},${cy - 4} Z`}
              fill="none"
              stroke="#FBBF24"
              strokeWidth={2}
            >
              <animate attributeName="opacity" values="1;0.5;1" dur="2s" repeatCount="indefinite" />
            </path>
            {/* Cross inside shield */}
            <line x1={cx} y1={cy - 6} x2={cx} y2={cy + 6} stroke="#FBBF24" strokeWidth={1.5} opacity={0.6} />
            <line x1={cx - 5} y1={cy} x2={cx + 5} y2={cy} stroke="#FBBF24" strokeWidth={1.5} opacity={0.6} />
            {/* Shield inner glow */}
            <path
              d={`M${cx},${cy - 10} L${cx + 9},${cy - 4} L${cx + 7},${cy + 6} L${cx},${cy + 10} L${cx - 7},${cy + 6} L${cx - 9},${cy - 4} Z`}
              fill="#FBBF24"
              opacity={0.08}
            />
          </g>
        </g>
      )}
    </g>
  );
}

// ─── Single Hex Tile (Enhanced) ──────────────────────────────────
function HexTile({
  tile,
  isSelected,
  isHighlighted,
  isCurrentPlayerOwned,
  isHovered,
  onClick,
  onHover,
}: {
  tile: ReturnType<typeof useGameStore.getState>['tiles'][0];
  isSelected: boolean;
  isHighlighted: boolean;
  isCurrentPlayerOwned: boolean;
  isHovered: boolean;
  onClick: () => void;
  onHover: (hovered: boolean) => void;
}) {
  const { x, y } = hexToPixel(tile.q, tile.r);
  const corners = getHexCorners(x, y, HEX_SIZE - 1);
  const innerCorners = getHexCorners(x, y, HEX_SIZE - 3);
  const visual = TERRAIN_VISUALS[tile.terrain];
  const faction = FACTIONS.find(f => f.id === tile.owner);

  const gradId = `grad_${tile.id}`;
  const ownerGradId = `owner_${tile.id}`;
  const hoverGradId = `hover_${tile.id}`;

  return (
    <g
      onClick={onClick}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      style={{
        cursor: isHighlighted || isCurrentPlayerOwned ? 'pointer' : 'default',
        transform: isHovered ? `translate(${x}px, ${y}px) scale(1.05) translate(${-x}px, ${-y}px)` : undefined,
        transition: 'transform 0.15s ease-out',
      }}
    >
      <defs>
        <radialGradient id={gradId} cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor={visual.gradient[0]} />
          <stop offset="100%" stopColor={visual.gradient[1]} />
        </radialGradient>
        {faction && (
          <radialGradient id={ownerGradId} cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor={faction.color} stopOpacity={0.35} />
            <stop offset="60%" stopColor={faction.color} stopOpacity={0.15} />
            <stop offset="100%" stopColor={faction.colorDark} stopOpacity={0.05} />
          </radialGradient>
        )}
        {isHovered && (
          <radialGradient id={hoverGradId} cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.12)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </radialGradient>
        )}
      </defs>

      {/* Shadow */}
      <polygon
        points={getHexCorners(x + 2, y + 2, HEX_SIZE - 1)}
        fill="rgba(0,0,0,0.3)"
      />

      {/* Main tile */}
      <polygon
        points={corners}
        fill={`url(#${gradId})`}
        stroke={visual.stroke}
        strokeWidth={1.5}
      />

      {/* Inner highlight */}
      <polygon
        points={innerCorners}
        fill="none"
        stroke="rgba(255,255,255,0.05)"
        strokeWidth={0.5}
      />

      {/* Owner overlay with enhanced gradient */}
      {faction && (
        <g>
          <polygon
            points={corners}
            fill={`url(#${ownerGradId})`}
            stroke={faction.color}
            strokeWidth={2.5}
            opacity={0.85}
          />
          {/* Inner glow border */}
          <polygon
            points={getHexCorners(x, y, HEX_SIZE - 4)}
            fill="none"
            stroke={faction.colorLight}
            strokeWidth={0.5}
            opacity={0.3}
          />
        </g>
      )}

      {/* Hover overlay (bright fill) */}
      {isHovered && (
        <polygon
          points={corners}
          fill={`url(#${hoverGradId})`}
        />
      )}

      {/* Hover glow outline */}
      {isHovered && (
        <polygon
          points={corners}
          fill="none"
          stroke="rgba(180, 200, 255, 0.7)"
          strokeWidth={2.5}
          opacity={0.8}
        >
          <animate attributeName="opacity" values="0.8;0.4;0.8" dur="1.2s" repeatCount="indefinite" />
        </polygon>
      )}

      {/* Elevation effect */}
      {tile.elevation > 0 && (
        <polygon
          points={getHexCorners(x, y - tile.elevation * 2, HEX_SIZE - 5)}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={0.5}
        />
      )}

      {/* Terrain icon */}
      <TerrainIcon terrain={tile.terrain} cx={x} cy={y} />

      {/* Status effects */}
      <StatusOverlay cx={x} cy={y} status={tile.status} />

      {/* Nexus point */}
      {tile.hasNexus && (
        <NexusPoint cx={x} cy={y} charge={tile.nexusCharge} owner={tile.owner} />
      )}

      {/* Selection highlight */}
      {isSelected && (
        <polygon
          points={corners}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={3}
          opacity={0.8}
        >
          <animate attributeName="opacity" values="0.8;0.4;0.8" dur="1s" repeatCount="indefinite" />
        </polygon>
      )}

      {/* Valid target highlight - with pulsing glow */}
      {isHighlighted && (
        <g>
          <polygon
            points={corners}
            fill="rgba(255,255,100,0.1)"
            stroke="#FFD700"
            strokeWidth={2.5}
            opacity={0.7}
          >
            <animate attributeName="opacity" values="0.7;0.3;0.7" dur="0.8s" repeatCount="indefinite" />
          </polygon>
          {/* Pulsing glow behind the hex */}
          <polygon
            points={getHexCorners(x, y, HEX_SIZE + 2)}
            fill="none"
            stroke="#FFD700"
            strokeWidth={1}
            opacity={0.3}
          >
            <animate attributeName="opacity" values="0.3;0;0.3" dur="0.8s" repeatCount="indefinite" />
            <animate attributeName="stroke-width" values="1;4;1" dur="0.8s" repeatCount="indefinite" />
          </polygon>
        </g>
      )}

      {/* Owner faction symbol (replaces simple dot) */}
      {faction && !tile.hasNexus && (
        <FactionSymbol factionId={faction.id} cx={x} cy={y + 11} size={4} />
      )}
    </g>
  );
}

// ─── Background Stars ────────────────────────────────────────────
function StarField() {
  const stars = useMemo(
    () =>
      Array.from({ length: 120 }, (_, i) => ({
        id: i,
        x: Math.random() * 1200 - 200,
        y: Math.random() * 800 - 100,
        r: Math.random() * 1.5 + 0.3,
        opacity: Math.random() * 0.6 + 0.2,
        animDur: (Math.random() * 3 + 2).toFixed(1),
      })),
    [],
  );

  return (
    <g>
      {stars.map(star => (
        <circle key={star.id} cx={star.x} cy={star.y} r={star.r} fill="white" opacity={star.opacity}>
          <animate
            attributeName="opacity"
            values={`${star.opacity};${star.opacity * 0.3};${star.opacity}`}
            dur={`${star.animDur}s`}
            repeatCount="indefinite"
          />
        </circle>
      ))}
    </g>
  );
}

// ─── Floating Particles (dust / ambient) ─────────────────────────
function FloatingParticles() {
  const particles = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => ({
        id: i,
        x: Math.random() * 1000 - 100,
        y: Math.random() * 700 - 50,
        r: Math.random() * 1.2 + 0.3,
        opacity: Math.random() * 0.3 + 0.05,
        dx: (Math.random() - 0.5) * 40,
        dy: (Math.random() - 0.5) * 30,
        dur: (Math.random() * 8 + 6).toFixed(1),
      })),
    [],
  );

  return (
    <g>
      {particles.map(p => (
        <circle key={p.id} cx={p.x} cy={p.y} r={p.r} fill="#8B7FC7" opacity={p.opacity}>
          <animate attributeName="cx" values={`${p.x};${p.x + p.dx};${p.x}`} dur={`${p.dur}s`} repeatCount="indefinite" />
          <animate attributeName="cy" values={`${p.y};${p.y + p.dy};${p.y}`} dur={`${p.dur}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values={`${p.opacity};${p.opacity * 2};${p.opacity}`} dur={`${p.dur}s`} repeatCount="indefinite" />
        </circle>
      ))}
    </g>
  );
}

// ─── Animated Nebula Background ──────────────────────────────────
function NebulaField({ bounds }: { bounds: { minX: number; maxX: number; minY: number; maxY: number } }) {
  return (
    <g>
      <defs>
        <radialGradient id="nebula1" cx="30%" cy="40%" r="45%">
          <stop offset="0%" stopColor="#4A1A6A" stopOpacity={0.18} />
          <stop offset="100%" stopColor="transparent" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="nebula2" cx="70%" cy="60%" r="40%">
          <stop offset="0%" stopColor="#1A3A6A" stopOpacity={0.15} />
          <stop offset="100%" stopColor="transparent" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="nebula3" cx="50%" cy="30%" r="35%">
          <stop offset="0%" stopColor="#2A1A4A" stopOpacity={0.12} />
          <stop offset="100%" stopColor="transparent" stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* Animated nebula clouds */}
      <rect x={bounds.minX - 200} y={bounds.minY - 200} width="1200" height="1000" fill="url(#nebula1)" opacity={0.8}>
        <animate attributeName="opacity" values="0.8;0.5;0.8" dur="10s" repeatCount="indefinite" />
      </rect>
      <rect x={bounds.minX - 200} y={bounds.minY - 200} width="1200" height="1000" fill="url(#nebula2)" opacity={0.7}>
        <animate attributeName="opacity" values="0.7;0.4;0.7" dur="8s" begin="2s" repeatCount="indefinite" />
      </rect>
      <rect x={bounds.minX - 200} y={bounds.minY - 200} width="1200" height="1000" fill="url(#nebula3)" opacity={0.6}>
        <animate attributeName="opacity" values="0.6;0.3;0.6" dur="12s" begin="4s" repeatCount="indefinite" />
      </rect>
    </g>
  );
}

// ─── Enhanced Grid Lines ─────────────────────────────────────────
function GridLines({ tiles }: { tiles: ReturnType<typeof useGameStore.getState>['tiles'] }) {
  return (
    <g>
      <defs>
        <filter id="gridGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {tiles.map(tile => {
        const { x, y } = hexToPixel(tile.q, tile.r);
        const neighbors = [
          { q: tile.q + 1, r: tile.r },
          { q: tile.q, r: tile.r + 1 },
          { q: tile.q + 1, r: tile.r - 1 },
        ];

        return neighbors.map(n => {
          const neighbor = tiles.find(t => t.q === n.q && t.r === n.r);
          if (!neighbor) return null;
          const { x: nx, y: ny } = hexToPixel(n.q, n.r);
          return (
            <line
              key={`line_${tile.id}_${neighbor.id}`}
              x1={x} y1={y} x2={nx} y2={ny}
              stroke="rgba(120, 100, 180, 0.2)"
              strokeWidth={0.8}
              filter="url(#gridGlow)"
            />
          );
        });
      })}
    </g>
  );
}

// ─── Tile Tooltip ────────────────────────────────────────────────
function TileTooltip({
  tile,
  containerRect,
  mouseX,
  mouseY,
}: {
  tile: ReturnType<typeof useGameStore.getState>['tiles'][0];
  containerRect: DOMRect | null;
  mouseX: number;
  mouseY: number;
}) {
  if (!containerRect) return null;

  const faction = FACTIONS.find(f => f.id === tile.owner);
  const terrainNames: Record<TerrainType, string> = {
    plains: 'Plains',
    mountain: 'Mountain',
    forest: 'Forest',
    chasm: 'Chasm',
    nexus: 'Nexus Point',
  };
  const statusNames: Record<TileStatus, string> = {
    normal: 'Normal',
    fortified: 'Fortified',
    scorched: 'Scorched',
    frozen: 'Frozen',
  };

  const tooltipX = mouseX - containerRect.left + 15;
  const tooltipY = mouseY - containerRect.top - 10;

  return (
    <div
      className="absolute pointer-events-none z-50 bg-black/85 border border-purple-500/40 rounded-lg px-3 py-2 text-xs shadow-xl shadow-purple-900/30 backdrop-blur-sm"
      style={{
        left: tooltipX,
        top: tooltipY,
        transform: 'translateY(-100%)',
        maxWidth: 200,
      }}
    >
      <div className="font-bold text-purple-300 text-sm mb-1">{terrainNames[tile.terrain]}</div>
      {faction && (
        <div className="flex items-center gap-1 mb-0.5">
          <span>{faction.emoji}</span>
          <span style={{ color: faction.color }}>{faction.name}</span>
        </div>
      )}
      {!faction && <div className="text-gray-500 mb-0.5">Unclaimed</div>}
      {tile.status !== 'normal' && (
        <div className="text-yellow-400">{statusNames[tile.status]} ({tile.statusTurns} turns)</div>
      )}
      {tile.elevation !== 0 && (
        <div className="text-gray-400">Elevation: {tile.elevation > 0 ? '+' : ''}{tile.elevation}</div>
      )}
      {tile.hasNexus && (
        <div className="text-purple-400">⚡ Charge: {tile.nexusCharge}/3</div>
      )}
    </div>
  );
}

// ─── Main HexBoard Component ─────────────────────────────────────
export default function HexBoard() {
  const tiles = useGameStore(s => s.tiles);
  const selectedTileId = useGameStore(s => s.selectedTileId);
  const highlightedTileIds = useGameStore(s => s.highlightedTileIds);
  const selectTile = useGameStore(s => s.selectTile);
  const players = useGameStore(s => s.players);
  const currentPlayerIndex = useGameStore(s => s.currentPlayerIndex);

  const currentPlayer = players[currentPlayerIndex];

  const bounds = useMemo(() => getBoardBounds(tiles), [tiles]);

  // ── Zoom state ──
  const [zoom, setZoom] = useState(1);

  // ── Hover state ──
  const [hoveredTileId, setHoveredTileId] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // ── Container ref for tooltip positioning ──
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerRect, setContainerRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    const updateRect = () => {
      if (containerRef.current) {
        setContainerRect(containerRef.current.getBoundingClientRect());
      }
    };
    updateRect();
    window.addEventListener('resize', updateRect);
    return () => window.removeEventListener('resize', updateRect);
  }, []);

  // ── Capture animation state ──
  const [captureEffects, setCaptureEffects] = useState<Array<{
    id: string;
    tileId: string;
    x: number;
    y: number;
    owner: FactionId;
  }>>([]);
  const prevOwnersRef = useRef<Record<string, FactionId | null>>({});
  const captureIdRef = useRef(0);

  // Detect tile captures for animation via store subscription
  useEffect(() => {
    // Initialize owner tracking from current state
    const initialTiles = useGameStore.getState().tiles;
    const initialOwnerMap: Record<string, FactionId | null> = {};
    for (const tile of initialTiles) {
      initialOwnerMap[tile.id] = tile.owner;
    }
    prevOwnersRef.current = initialOwnerMap;

    // Subscribe to store changes and detect captures in the callback
    const unsub = useGameStore.subscribe((state) => {
      const currentTiles = state.tiles;
      const prevOwners = prevOwnersRef.current;
      const newCaptures: typeof captureEffects = [];

      for (const tile of currentTiles) {
        const prevOwner = prevOwners[tile.id];
        if (prevOwner !== undefined && prevOwner !== tile.owner && tile.owner !== null) {
          const { x, y } = hexToPixel(tile.q, tile.r);
          newCaptures.push({
            id: `capture_${captureIdRef.current++}`,
            tileId: tile.id,
            x,
            y,
            owner: tile.owner,
          });
        }
      }

      // Update owner ref with current state
      const newOwnerMap: Record<string, FactionId | null> = {};
      for (const tile of currentTiles) {
        newOwnerMap[tile.id] = tile.owner;
      }
      prevOwnersRef.current = newOwnerMap;

      if (newCaptures.length > 0) {
        setCaptureEffects(prev => [...prev, ...newCaptures]);

        // Remove after animation completes
        const captureIds = newCaptures.map(c => c.id);
        setTimeout(() => {
          setCaptureEffects(prev => prev.filter(c => !captureIds.includes(c.id)));
        }, 1200);
      }
    });

    return unsub;
  }, []);

  // ── ViewBox calculation with zoom ──
  const baseViewBox = useMemo(() => {
    const padding = 60;
    const width = bounds.maxX - bounds.minX + padding * 2;
    const height = bounds.maxY - bounds.minY + padding * 2;
    const offsetX = bounds.minX - padding;
    const offsetY = bounds.minY - padding;
    return { x: offsetX, y: offsetY, width, height };
  }, [bounds]);

  const viewBox = useMemo(() => {
    const { x, y, width, height } = baseViewBox;
    const zoomedWidth = width / zoom;
    const zoomedHeight = height / zoom;
    const zoomedX = x + (width - zoomedWidth) / 2;
    const zoomedY = y + (height - zoomedHeight) / 2;
    return `${zoomedX} ${zoomedY} ${zoomedWidth} ${zoomedHeight}`;
  }, [baseViewBox, zoom]);

  const handleTileClick = useCallback((tileId: string) => {
    if (highlightedTileIds.includes(tileId)) {
      const store = useGameStore.getState();
      if (store.selectedAction) {
        store.executeAction(tileId);
      }
    } else {
      selectTile(tileId);
    }
  }, [highlightedTileIds, selectTile]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    setMousePos({ x: e.clientX, y: e.clientY });
  }, []);

  const handleTileHover = useCallback((tileId: string | null, hovered: boolean) => {
    setHoveredTileId(hovered ? tileId : null);
  }, []);

  const hoveredTile = hoveredTileId ? tiles.find(t => t.id === hoveredTileId) : null;

  return (
    <div
      ref={containerRef}
      className="w-full h-full flex items-center justify-center relative"
      onMouseMove={handleMouseMove}
    >
      {/* Atmospheric glow behind board */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div
          className="w-[600px] h-[600px] rounded-full blur-3xl animate-nebula-pulse"
          style={{ background: 'radial-gradient(circle, rgba(88,28,135,0.25) 0%, rgba(30,10,60,0.1) 50%, transparent 70%)' }}
        />
      </div>

      <svg
        viewBox={viewBox}
        className="w-full h-full md:max-w-[850px] md:max-h-[650px]"
        style={{ filter: 'drop-shadow(0 0 25px rgba(100, 50, 150, 0.2))' }}
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Background layers */}
        <StarField />
        <FloatingParticles />
        <NebulaField bounds={bounds} />

        {/* Grid connection lines */}
        <GridLines tiles={tiles} />

        {/* Hex tiles */}
        {tiles.map(tile => (
          <HexTile
            key={tile.id}
            tile={tile}
            isSelected={selectedTileId === tile.id}
            isHighlighted={highlightedTileIds.includes(tile.id)}
            isCurrentPlayerOwned={tile.owner === currentPlayer?.faction}
            isHovered={hoveredTileId === tile.id}
            onClick={() => handleTileClick(tile.id)}
            onHover={(h) => handleTileHover(tile.id, h)}
          />
        ))}

        {/* Capture effects (rendered on top of tiles) */}
        {captureEffects.map(effect => (
          <CaptureEffect key={effect.id} x={effect.x} y={effect.y} faction={effect.owner} />
        ))}
      </svg>

      {/* Tooltip overlay */}
      {hoveredTile && containerRect && (
        <TileTooltip
          tile={hoveredTile}
          containerRect={containerRect}
          mouseX={mousePos.x}
          mouseY={mousePos.y}
        />
      )}

      {/* Zoom Controls */}
      <div className="absolute bottom-3 right-3 flex flex-col gap-1 z-10">
        <button
          onClick={() => setZoom(z => Math.min(z + 0.2, 2.5))}
          className="w-9 h-9 rounded-lg bg-black/60 border border-purple-500/30 text-white hover:bg-purple-900/50 flex items-center justify-center text-lg font-bold transition-colors"
          aria-label="Zoom in"
        >
          +
        </button>
        <button
          onClick={() => setZoom(z => Math.max(z - 0.2, 0.5))}
          className="w-9 h-9 rounded-lg bg-black/60 border border-purple-500/30 text-white hover:bg-purple-900/50 flex items-center justify-center text-lg font-bold transition-colors"
          aria-label="Zoom out"
        >
          −
        </button>
        <button
          onClick={() => setZoom(1)}
          className="w-9 h-9 rounded-lg bg-black/60 border border-purple-500/30 text-purple-300 hover:bg-purple-900/50 flex items-center justify-center text-[10px] font-bold transition-colors"
          aria-label="Reset zoom"
        >
          1:1
        </button>
      </div>
    </div>
  );
}
