import { create } from 'zustand';
import {
  Cell, GemType, SpecialType, GamePhase, MatchGroup,
  ScorePopup, Particle, BOARD_SIZE, NUM_GEM_TYPES,
  BASE_SCORE, COMBO_MULTIPLIER, LEVELS,
  BOMB_BONUS, LIGHTNING_BONUS, CROSS_BONUS, RAINBOW_BONUS,
  GEM_COLORS, getChapterForLevel, CHAPTERS, PowerUpType,
  getForgeComboKey, FORGE_COMBOS,
} from './types';
import { playSwap, playMatch, playBomb, playLightning, playRainbow, playCross, playCombo, playShuffle, playInvalidSwap, playLevelComplete, playGameOver, startMusic, stopMusic, changeMusicSeason, playClick, playFrenzyActivate, playBossHit, playBossDefeat, playForgeCombo, playPowerUp } from './sound';

let nextId = 0;
function uid(): string { return `c${++nextId}`; }
function popupId(): string { return `p${++nextId}`; }
function particleId(): string { return `pt${++nextId}`; }

function randGemType(numTypes: number = NUM_GEM_TYPES): GemType {
  return Math.floor(Math.random() * numTypes) as GemType;
}

function createCell(row: number, col: number, type?: GemType): Cell {
  return {
    id: uid(),
    type: type ?? randGemType(),
    special: 'none',
    row,
    col,
    isMatched: false,
    isNew: false,
    isDropping: false,
    dropDistance: 0,
    isBossTile: false,
    isCorrupted: false,
  };
}

// ─── Board Generation (no initial matches) ────────────────────────
function generateBoard(numTypes: number = NUM_GEM_TYPES): Cell[] {
  const board: Cell[] = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      let type = randGemType(numTypes);
      let attempts = 0;
      while (attempts < 50 && hasInitialMatch(board, r, c, type)) {
        type = randGemType(numTypes);
        attempts++;
      }
      board.push(createCell(r, c, type));
    }
  }
  return board;
}

function hasInitialMatch(board: Cell[], row: number, col: number, type: GemType): boolean {
  if (col >= 2) {
    const c1 = board.find(c => c.row === row && c.col === col - 1);
    const c2 = board.find(c => c.row === row && c.col === col - 2);
    if (c1?.type === type && c2?.type === type) return true;
  }
  if (row >= 2) {
    const c1 = board.find(c => c.row === row - 1 && c.col === col);
    const c2 = board.find(c => c.row === row - 2 && c.col === col);
    if (c1?.type === type && c2?.type === type) return true;
  }
  return false;
}

function idx(row: number, col: number): number {
  return row * BOARD_SIZE + col;
}

function getRowCol(index: number): [number, number] {
  return [Math.floor(index / BOARD_SIZE), index % BOARD_SIZE];
}

// ─── Match Detection ──────────────────────────────────────────────
function findMatches(board: Cell[]): MatchGroup[] {
  const matches: MatchGroup[] = [];

  for (let r = 0; r < BOARD_SIZE; r++) {
    let runStart = 0;
    for (let c = 1; c <= BOARD_SIZE; c++) {
      const currentType = c < BOARD_SIZE ? board[idx(r, c)].type : null;
      const runType = board[idx(r, runStart)].type;
      if (currentType === runType && runType !== null) continue;
      const runLen = c - runStart;
      if (runLen >= 3 && runType !== null) {
        const cells: number[] = [];
        for (let k = runStart; k < c; k++) cells.push(idx(r, k));
        matches.push({ cells, isHorizontal: true, length: runLen });
      }
      runStart = c;
    }
  }

  for (let c = 0; c < BOARD_SIZE; c++) {
    let runStart = 0;
    for (let r = 1; r <= BOARD_SIZE; r++) {
      const currentType = r < BOARD_SIZE ? board[idx(r, c)].type : null;
      const runType = board[idx(runStart, c)].type;
      if (currentType === runType && runType !== null) continue;
      const runLen = r - runStart;
      if (runLen >= 3 && runType !== null) {
        const cells: number[] = [];
        for (let k = runStart; k < r; k++) cells.push(idx(k, c));
        matches.push({ cells, isHorizontal: false, length: runLen });
      }
      runStart = r;
    }
  }

  return matches;
}

// ─── Special Gem Creation Logic ───────────────────────────────────
function determineSpecials(matches: MatchGroup[], board: Cell[]): Map<number, SpecialType> {
  const specials = new Map<number, SpecialType>();
  const hMatches = matches.filter(m => m.isHorizontal);
  const vMatches = matches.filter(m => !m.isHorizontal);

  for (const hm of hMatches) {
    for (const vm of vMatches) {
      const overlap = hm.cells.find(c => vm.cells.includes(c));
      if (overlap !== undefined) {
        specials.set(overlap, 'cross');
      }
    }
  }

  for (const m of matches) {
    if (m.length >= 5) {
      const centerIdx = m.cells[Math.floor(m.cells.length / 2)];
      specials.set(centerIdx, 'rainbow');
    }
  }

  for (const m of matches) {
    if (m.length === 4) {
      const centerIdx = m.cells[1];
      if (!specials.has(centerIdx)) {
        specials.set(centerIdx, m.isHorizontal ? 'bomb' : 'lightning');
      }
    }
  }

  return specials;
}

// ─── Activate Special Gems ────────────────────────────────────────
function activateSpecial(
  cellIdx: number,
  board: Cell[],
  additionalMatched: Set<number>
): void {
  const cell = board[cellIdx];
  if (!cell || cell.type === null) return;

  const [row, col] = getRowCol(cellIdx);

  switch (cell.special) {
    case 'bomb': {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = row + dr;
          const nc = col + dc;
          if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE) {
            additionalMatched.add(idx(nr, nc));
          }
        }
      }
      break;
    }
    case 'lightning': {
      for (let c = 0; c < BOARD_SIZE; c++) additionalMatched.add(idx(row, c));
      for (let r = 0; r < BOARD_SIZE; r++) additionalMatched.add(idx(r, col));
      break;
    }
    case 'cross': {
      for (let d = -2; d <= 2; d++) {
        if (row + d >= 0 && row + d < BOARD_SIZE) additionalMatched.add(idx(row + d, col));
        if (col + d >= 0 && col + BOARD_SIZE) additionalMatched.add(idx(row, col + d));
      }
      break;
    }
    case 'rainbow': {
      const targetType = cell.type;
      for (let i = 0; i < board.length; i++) {
        if (board[i].type === targetType) {
          additionalMatched.add(i);
        }
      }
      break;
    }
  }
}

// ─── Gem Forge: Combine two specials ──────────────────────────────
function activateForgeCombo(
  comboKey: string,
  board: Cell[],
  fromIdx: number,
  toIdx: number,
  additionalMatched: Set<number>
): void {
  const [fromRow, fromCol] = getRowCol(fromIdx);
  const [toRow, toCol] = getRowCol(toIdx);
  const centerRow = Math.floor((fromRow + toRow) / 2);
  const centerCol = Math.floor((fromCol + toCol) / 2);

  switch (comboKey) {
    case 'bomb+bomb': {
      // MEGA BOMB: 5×5 explosion centered between the two
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const nr = centerRow + dr;
          const nc = centerCol + dc;
          if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE) {
            additionalMatched.add(idx(nr, nc));
          }
        }
      }
      break;
    }
    case 'lightning+lightning': {
      // THUNDERSTORM: Clear 2 rows + 2 columns around both cells
      for (let c = 0; c < BOARD_SIZE; c++) {
        additionalMatched.add(idx(fromRow, c));
        additionalMatched.add(idx(toRow, c));
      }
      for (let r = 0; r < BOARD_SIZE; r++) {
        additionalMatched.add(idx(r, fromCol));
        additionalMatched.add(idx(r, toCol));
      }
      break;
    }
    case 'bomb+cross': {
      // ANNIHILATE: 5×5 bomb + extended cross
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const nr = centerRow + dr;
          const nc = centerCol + dc;
          if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE) {
            additionalMatched.add(idx(nr, nc));
          }
        }
      }
      for (let d = -3; d <= 3; d++) {
        if (centerRow + d >= 0 && centerRow + d < BOARD_SIZE) additionalMatched.add(idx(centerRow + d, centerCol));
        if (centerCol + d >= 0 && centerCol + d < BOARD_SIZE) additionalMatched.add(idx(centerRow, centerCol + d));
      }
      break;
    }
    case 'bomb+lightning': {
      // CHAIN NOVA: Bomb radius + lightning cross from bomb position
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = toRow + dr;
          const nc = toCol + dc;
          if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE) {
            additionalMatched.add(idx(nr, nc));
          }
        }
      }
      for (let c = 0; c < BOARD_SIZE; c++) additionalMatched.add(idx(toRow, c));
      for (let r = 0; r < BOARD_SIZE; r++) additionalMatched.add(idx(r, toCol));
      break;
    }
    case 'lightning+cross': {
      // PLASMA FIELD: Full row + column + cross pattern
      for (let c = 0; c < BOARD_SIZE; c++) additionalMatched.add(idx(centerRow, c));
      for (let r = 0; r < BOARD_SIZE; r++) additionalMatched.add(idx(r, centerCol));
      for (let d = -3; d <= 3; d++) {
        if (centerRow + d >= 0 && centerRow + d < BOARD_SIZE) additionalMatched.add(idx(centerRow + d, centerCol));
        if (centerCol + d >= 0 && centerCol + d < BOARD_SIZE) additionalMatched.add(idx(centerRow, centerCol + d));
      }
      break;
    }
    case 'cross+cross': {
      // HYPER CROSS: Double-wide cross pattern
      for (let d = -3; d <= 3; d++) {
        if (centerRow + d >= 0 && centerRow + d < BOARD_SIZE) {
          additionalMatched.add(idx(centerRow + d, centerCol));
          if (centerCol - 1 >= 0) additionalMatched.add(idx(centerRow + d, centerCol - 1));
          if (centerCol + 1 < BOARD_SIZE) additionalMatched.add(idx(centerRow + d, centerCol + 1));
        }
        if (centerCol + d >= 0 && centerCol + d < BOARD_SIZE) {
          additionalMatched.add(idx(centerRow, centerCol + d));
          if (centerRow - 1 >= 0) additionalMatched.add(idx(centerRow - 1, centerCol + d));
          if (centerRow + 1 < BOARD_SIZE) additionalMatched.add(idx(centerRow + 1, centerCol + d));
        }
      }
      break;
    }
    case 'rainbow+any': {
      // PRISMATIC SURGE: Clear the most common gem type + 3×3 around both cells
      const typeCounts = new Map<GemType, number>();
      for (const cell of board) {
        if (cell.type !== null) {
          typeCounts.set(cell.type, (typeCounts.get(cell.type) || 0) + 1);
        }
      }
      let mostCommon: GemType = 0 as GemType;
      let maxCount = 0;
      typeCounts.forEach((count, type) => {
        if (count > maxCount) { mostCommon = type; maxCount = count; }
      });
      for (let i = 0; i < board.length; i++) {
        if (board[i].type === mostCommon) additionalMatched.add(i);
      }
      // Also 3×3 around both cells
      for (const [r, c] of [[fromRow, fromCol], [toRow, toCol]]) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE) {
              additionalMatched.add(idx(nr, nc));
            }
          }
        }
      }
      break;
    }
  }
}

// ─── Store Interface ──────────────────────────────────────────────
interface GameState {
  board: Cell[];
  phase: GamePhase;
  level: number;
  score: number;
  movesLeft: number;
  targetScore: number;
  combo: number;
  totalStars: number;
  levelStars: Record<number, number>;
  maxLevelUnlocked: number;
  highScores: Record<number, number>;
  selectedCell: number | null;
  scorePopups: ScorePopup[];
  particles: Particle[];
  screenShake: boolean;
  lastMatchedIndices: number[];
  shuffleNotification: boolean;
  hintCells: number[] | null;
  hintTimer: number;
  currentSeason: string;
  characterMessage: string | null;
  musicEnabled: boolean;
  sfxEnabled: boolean;

  // ─── UNIQUE FEATURES ──────────────────────────
  // Frenzy Mode
  frenzyMode: boolean;
  frenzyTimer: number;
  frenzyMultiplier: number;

  // Boss Battles
  bossHp: number;
  bossMaxHp: number;
  bossName: string;
  bossEmoji: string;
  isBossLevel: boolean;
  bossDefeated: boolean;

  // Power-Ups
  powerUps: Record<PowerUpType, number>;
  hammerTarget: boolean;

  // Gem Forge
  lastForgeCombo: string | null;
  forgeComboDisplay: string | null;

  // Daily Challenge
  dailyCompleted: boolean;
  dailyBestScore: number;

  // Corruption
  corruptionActive: boolean;

  // Actions
  startLevel: (levelId: number, isDaily?: boolean) => void;
  selectCell: (index: number) => void;
  swapCells: (fromIndex: number, toIndex: number) => void;
  resetGame: () => void;
  goToMenu: () => void;
  goToTitle: () => void;
  nextLevel: () => void;
  retryLevel: () => void;
  clearPopups: () => void;
  updateParticles: () => void;
  setCharacterMessage: (msg: string | null) => void;
  toggleMusic: () => void;
  toggleSfx: () => void;

  // Unique feature actions
  usePowerUp: (type: PowerUpType) => void;
  hammerCell: (index: number) => void;
  setHammerTarget: (active: boolean) => void;
  tickFrenzy: () => void;
  clearForgeCombo: () => void;

  processMatches: () => boolean;
  removeMatchedAndDrop: () => void;
  applyGravity: () => void;
  checkWinLose: () => void;
  findHint: () => number[] | null;
}

export const useGameStore = create<GameState>((set, get) => {
  let frenzyInterval: ReturnType<typeof setInterval> | null = null;

  function startFrenzyTimer() {
    if (frenzyInterval) clearInterval(frenzyInterval);
    frenzyInterval = setInterval(() => {
      const { frenzyMode, frenzyTimer } = get();
      if (!frenzyMode) {
        if (frenzyInterval) clearInterval(frenzyInterval);
        return;
      }
      const newTimer = frenzyTimer - 1;
      if (newTimer <= 0) {
        set({ frenzyMode: false, frenzyTimer: 0, frenzyMultiplier: 1 });
        if (frenzyInterval) clearInterval(frenzyInterval);
      } else {
        set({ frenzyTimer: newTimer });
      }
    }, 1000);
  }

  function processMatches(): boolean {
    const { board, combo, sfxEnabled, frenzyMode, frenzyMultiplier, isBossLevel, bossHp } = get();
    const matches = findMatches(board);

    if (matches.length === 0) {
      set({ combo: 0 });
      return false;
    }

    const specials = determineSpecials(matches, board);
    const matchedSet = new Set<number>();
    for (const m of matches) {
      for (const i of m.cells) matchedSet.add(i);
    }

    const additionalMatched = new Set<number>();
    for (const i of matchedSet) {
      if (board[i].special !== 'none') {
        activateSpecial(i, board, additionalMatched);
        if (sfxEnabled) {
          if (board[i].special === 'bomb') playBomb();
          else if (board[i].special === 'lightning') playLightning();
          else if (board[i].special === 'rainbow') playRainbow();
          else if (board[i].special === 'cross') playCross();
        }
      }
    }
    for (const i of additionalMatched) {
      if (board[i].special !== 'none' && !matchedSet.has(i)) {
        activateSpecial(i, board, additionalMatched);
      }
    }

    const allMatched = new Set([...matchedSet, ...additionalMatched]);
    const newCombo = combo + 1;
    const matchedCount = allMatched.size;

    // ─── UNIQUE: Frenzy Mode activation ────────────────────────
    let newFrenzyMode = frenzyMode;
    let newFrenzyTimer = get().frenzyTimer;
    let newFrenzyMultiplier = frenzyMultiplier;

    if (newCombo >= 5 && !frenzyMode) {
      newFrenzyMode = true;
      newFrenzyTimer = 8;
      newFrenzyMultiplier = 3;
      if (sfxEnabled) playFrenzyActivate();
      startFrenzyTimer();
    }

    // Score calculation with frenzy multiplier
    let scoreGain = matchedCount * BASE_SCORE;
    scoreGain = Math.floor(scoreGain * (1 + (newCombo - 1) * COMBO_MULTIPLIER));
    if (newFrenzyMode) scoreGain = Math.floor(scoreGain * newFrenzyMultiplier);

    for (const i of matchedSet) {
      const s = specials.get(i);
      if (s === 'bomb') scoreGain += BOMB_BONUS;
      else if (s === 'lightning') scoreGain += LIGHTNING_BONUS;
      else if (s === 'cross') scoreGain += CROSS_BONUS;
      else if (s === 'rainbow') scoreGain += RAINBOW_BONUS;
    }
    if (newFrenzyMode) scoreGain = Math.floor(scoreGain * 1.5);

    const popups: ScorePopup[] = [];
    if (allMatched.size > 0) {
      const avgIdx = [...allMatched].reduce((a, b) => a + b, 0) / allMatched.size;
      const [avgRow, avgCol] = getRowCol(Math.floor(avgIdx));
      popups.push({
        id: popupId(),
        x: avgCol,
        y: avgRow,
        value: scoreGain,
        combo: newCombo,
      });
    }

    const newParticles: Particle[] = [];
    for (const i of allMatched) {
      const [r, c] = getRowCol(i);
      const cell = board[i];
      const color = cell.type !== null ? GEM_COLORS[cell.type].color : '#ffffff';
      const particleCount = newFrenzyMode ? 6 : 4;
      for (let p = 0; p < particleCount; p++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1 + Math.random() * 3;
        newParticles.push({
          id: particleId(),
          x: c,
          y: r,
          color,
          dx: Math.cos(angle) * speed,
          dy: Math.sin(angle) * speed,
          life: 1,
          size: 2 + Math.random() * 4,
        });
      }
    }

    if (sfxEnabled) {
      playMatch(newCombo);
      if (newCombo >= 2) playCombo(newCombo);
    }

    // ─── UNIQUE: Boss damage ──────────────────────────────────
    let newBossHp = bossHp;
    let bossDefeated = false;
    if (isBossLevel && !get().bossDefeated) {
      // Each matched cell near a boss tile deals 50 damage
      // Special matches deal extra
      for (const i of allMatched) {
        const [r, c] = getRowCol(i);
        if (board[i].isBossTile) {
          newBossHp -= 100;
        }
        // Adjacent to boss tiles
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE) {
              const ni = idx(nr, nc);
              if (board[ni].isBossTile) {
                newBossHp -= 50;
              }
            }
          }
        }
      }
      // Special gems do extra boss damage
      for (const i of matchedSet) {
        const s = specials.get(i);
        if (s === 'bomb') newBossHp -= 150;
        else if (s === 'lightning') newBossHp -= 200;
        else if (s === 'cross') newBossHp -= 250;
        else if (s === 'rainbow') newBossHp -= 300;
      }
      if (newFrenzyMode) newBossHp -= newCombo * 30;

      newBossHp = Math.max(0, newBossHp);
      if (newBossHp <= 0) {
        bossDefeated = true;
        if (sfxEnabled) playBossDefeat();
      } else if (sfxEnabled) {
        playBossHit();
      }
    }

    const newBoard = [...board];
    const specialPlacements: Map<number, { type: GemType; special: SpecialType }> = new Map();

    for (const [idx, special] of specials) {
      if (newBoard[idx].type !== null) {
        specialPlacements.set(idx, {
          type: newBoard[idx].type!,
          special,
        });
      }
    }

    for (const i of allMatched) {
      newBoard[i] = { ...newBoard[i], isMatched: true };
    }

    // Clear corrupted tiles that were matched
    for (const i of allMatched) {
      if (newBoard[i].isCorrupted) {
        newBoard[i] = { ...newBoard[i], isCorrupted: false };
      }
    }

    set(state => ({
      board: newBoard,
      combo: newCombo,
      score: state.score + scoreGain,
      scorePopups: [...state.scorePopups, ...popups],
      particles: [...state.particles, ...newParticles],
      screenShake: newCombo >= 2 || allMatched.size >= 8 || newFrenzyMode,
      lastMatchedIndices: [...allMatched],
      phase: 'animating',
      frenzyMode: newFrenzyMode,
      frenzyTimer: newFrenzyTimer,
      frenzyMultiplier: newFrenzyMultiplier,
      bossHp: newBossHp,
      bossDefeated: bossDefeated || get().bossDefeated,
    }));

    setTimeout(() => {
      removeMatchedAndDrop(specialPlacements);
    }, 300);

    return true;
  }

  function removeMatchedAndDrop(
    specialPlacements?: Map<number, { type: GemType; special: SpecialType }>
  ) {
    const { board, corruptionActive } = get();
    const newBoard = board.map(c => ({ ...c }));

    for (let i = 0; i < newBoard.length; i++) {
      if (newBoard[i].isMatched) {
        newBoard[i].type = null;
        newBoard[i].isMatched = false;
        newBoard[i].special = 'none';
      }
    }

    if (specialPlacements) {
      for (const [idx, spec] of specialPlacements) {
        if (newBoard[idx].type === null) {
          newBoard[idx].type = spec.type;
          newBoard[idx].special = spec.special;
        }
      }
    }

    for (let c = 0; c < BOARD_SIZE; c++) {
      const column: Cell[] = [];
      for (let r = BOARD_SIZE - 1; r >= 0; r--) {
        const i = idx(r, c);
        if (newBoard[i].type !== null) {
          column.push(newBoard[i]);
        }
      }

      for (let r = BOARD_SIZE - 1; r >= 0; r--) {
        const i = idx(r, c);
        const colIdx = BOARD_SIZE - 1 - r;
        if (colIdx < column.length) {
          const existingCell = column[colIdx];
          const dropDist = r - existingCell.row;
          newBoard[i] = {
            ...existingCell,
            row: r,
            col: c,
            isDropping: dropDist > 0,
            dropDistance: dropDist,
          };
        } else {
          const newType = randGemType();
          const emptyCount = BOARD_SIZE - column.length;
          newBoard[i] = {
            id: uid(),
            type: newType,
            special: 'none',
            row: r,
            col: c,
            isMatched: false,
            isNew: true,
            isDropping: true,
            dropDistance: emptyCount,
            isBossTile: false,
            isCorrupted: false,
          };
        }
      }
    }

    set({ board: newBoard });

    setTimeout(() => {
      const clearedBoard = get().board.map(c => ({
        ...c,
        isDropping: false,
        dropDistance: 0,
        isNew: false,
      }));
      set({ board: clearedBoard });

      const hasMore = processMatches();
      if (!hasMore) {
        const hint = get().findHint();
        if (hint === null) {
          shuffleBoard();
        } else {
          set({ phase: 'playing', hintCells: hint, hintTimer: 0 });
        }
        get().checkWinLose();
      }
    }, 350);
  }

  function findHint(): number[] | null {
    const { board } = get();
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        const i = idx(r, c);
        if (c < BOARD_SIZE - 1) {
          const j = idx(r, c + 1);
          if (swapAndCheck(board, i, j)) return [i, j];
        }
        if (r < BOARD_SIZE - 1) {
          const j = idx(r + 1, c);
          if (swapAndCheck(board, i, j)) return [i, j];
        }
      }
    }
    return null;
  }

  function swapAndCheck(board: Cell[], i: number, j: number): boolean {
    const testBoard = board.map(c => ({ ...c }));
    const tmpType = testBoard[i].type;
    const tmpSpecial = testBoard[i].special;
    testBoard[i].type = testBoard[j].type;
    testBoard[i].special = testBoard[j].special;
    testBoard[j].type = tmpType;
    testBoard[j].special = tmpSpecial;
    return findMatches(testBoard).length > 0;
  }

  function shuffleBoard() {
    const { board, sfxEnabled } = get();
    if (sfxEnabled) playShuffle();
    let attempts = 0;
    let newBoard = board.map(c => ({ ...c }));

    do {
      const types = newBoard.filter(c => c.type !== null).map(c => c.type!);
      for (let i = types.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [types[i], types[j]] = [types[j], types[i]];
      }
      let typeIdx = 0;
      newBoard = newBoard.map(c => {
        if (c.type === null) return c;
        return { ...c, type: types[typeIdx++] };
      });

      for (let pass = 0; pass < 3; pass++) {
        for (let i = 0; i < newBoard.length; i++) {
          if (newBoard[i].type === null) continue;
          const r = newBoard[i].row;
          const c = newBoard[i].col;
          if (r >= 2 && newBoard[idx(r-1, c)].type === newBoard[i].type && newBoard[idx(r-2, c)].type === newBoard[i].type) {
            newBoard[i] = { ...newBoard[i], type: randGemType() };
          }
          if (c >= 2 && newBoard[idx(r, c-1)].type === newBoard[i].type && newBoard[idx(r, c-2)].type === newBoard[i].type) {
            newBoard[i] = { ...newBoard[i], type: randGemType() };
          }
        }
      }

      attempts++;
      const hasValidMove = checkBoardForMoves(newBoard);
      if (hasValidMove) break;
    } while (attempts < 20);

    set({
      board: newBoard.map(c => ({ ...c, id: uid() })),
      phase: 'playing',
      shuffleNotification: true,
    });

    setTimeout(() => {
      set({ shuffleNotification: false });
    }, 1500);

    const hint = get().findHint();
    set({ hintCells: hint });
  }

  function checkBoardForMoves(board: Cell[]): boolean {
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        const i = idx(r, c);
        if (c < BOARD_SIZE - 1 && swapAndCheck(board, i, idx(r, c + 1))) return true;
        if (r < BOARD_SIZE - 1 && swapAndCheck(board, i, idx(r + 1, c))) return true;
      }
    }
    return false;
  }

  function checkWinLose() {
    const { score, targetScore, movesLeft, level, sfxEnabled, isBossLevel, bossHp, bossDefeated } = get();

    // Boss levels: win by defeating boss OR reaching target score
    const bossWin = isBossLevel && bossDefeated;
    const scoreWin = score >= targetScore;

    if (bossWin || scoreWin) {
      const levelDef = LEVELS.find(l => l.id === level)!;
      let ratio = score / targetScore;
      if (bossWin) ratio = Math.max(ratio, 2); // Boss defeat guarantees 3 stars

      let stars = 1;
      if (ratio >= 2) stars = 3;
      else if (ratio >= 1.5) stars = 2;

      if (sfxEnabled) playLevelComplete();

      set(state => {
        const newLevelStars = { ...state.levelStars };
        newLevelStars[level] = Math.max(newLevelStars[level] || 0, stars);

        const newHighScores = { ...state.highScores };
        newHighScores[level] = Math.max(newHighScores[level] || 0, score);

        const totalStars = Object.values(newLevelStars).reduce((a, b) => a + b, 0);
        const maxLevel = Math.min(level + 1, LEVELS.length);

        // ─── UNIQUE: Earn power-ups from stars ──────────────────
        const newPowerUps = { ...state.powerUps };
        // Every 3 stars earned, get 1 hammer. Every 2 stars, 1 shuffle. Every 5, 1 extra moves
        const prevStars = state.totalStars;
        const starGain = totalStars - prevStars;
        if (starGain >= 3) newPowerUps.hammer = (newPowerUps.hammer || 0) + 1;
        if (starGain >= 2) newPowerUps.shuffle = (newPowerUps.shuffle || 0) + 1;
        if (starGain >= 5) newPowerUps.extraMoves = (newPowerUps.extraMoves || 0) + 1;

        // Boss defeat bonus
        if (bossWin) {
          newPowerUps.hammer = (newPowerUps.hammer || 0) + 1;
          newPowerUps.extraMoves = (newPowerUps.extraMoves || 0) + 1;
        }

        return {
          phase: 'levelComplete',
          levelStars: newLevelStars,
          highScores: newHighScores,
          totalStars,
          maxLevelUnlocked: Math.max(state.maxLevelUnlocked, maxLevel),
          powerUps: newPowerUps,
          frenzyMode: false,
          frenzyTimer: 0,
          frenzyMultiplier: 1,
        };
      });

      if (frenzyInterval) clearInterval(frenzyInterval);
    } else if (movesLeft <= 0) {
      if (sfxEnabled) playGameOver();
      set({
        phase: 'gameOver',
        frenzyMode: false,
        frenzyTimer: 0,
        frenzyMultiplier: 1,
      });
      if (frenzyInterval) clearInterval(frenzyInterval);
    }
  }

  // ─── Place boss tiles on the board ────────────────────────────
  function placeBossTiles(board: Cell[], bossHp: number, bossMaxHp: number): Cell[] {
    const newBoard = board.map(c => ({ ...c }));
    const bossTileCount = Math.max(3, Math.min(8, Math.floor(bossHp / (bossMaxHp / 6))));
    let placed = 0;
    const positions: [number, number][] = [];
    // Place in a cluster near center
    const centerR = 3 + Math.floor(Math.random() * 2);
    const centerC = 3 + Math.floor(Math.random() * 2);

    for (let dr = -2; dr <= 2 && placed < bossTileCount; dr++) {
      for (let dc = -2; dc <= 2 && placed < bossTileCount; dc++) {
        const r = centerR + dr;
        const c = centerC + dc;
        if (r >= 1 && r < BOARD_SIZE - 1 && c >= 1 && c < BOARD_SIZE - 1) {
          if (Math.random() < 0.6) {
            positions.push([r, c]);
            placed++;
          }
        }
      }
    }

    for (const [r, c] of positions) {
      const i = idx(r, c);
      newBoard[i] = { ...newBoard[i], isBossTile: true };
    }

    return newBoard;
  }

  // ─── Spread corruption ────────────────────────────────────────
  function spreadCorruption(board: Cell[]): Cell[] {
    const newBoard = board.map(c => ({ ...c }));
    const corrupted: number[] = [];

    for (let i = 0; i < newBoard.length; i++) {
      if (newBoard[i].isCorrupted) corrupted.push(i);
    }

    // Each corrupted tile has a chance to spread
    for (const ci of corrupted) {
      const [r, c] = getRowCol(ci);
      const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE) {
          const ni = idx(nr, nc);
          if (!newBoard[ni].isCorrupted && !newBoard[ni].isBossTile && Math.random() < 0.3) {
            newBoard[ni] = { ...newBoard[ni], isCorrupted: true };
          }
        }
      }
    }

    return newBoard;
  }

  // ─── Place initial corruption ─────────────────────────────────
  function placeInitialCorruption(board: Cell[]): Cell[] {
    const newBoard = board.map(c => ({ ...c }));
    const count = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
      const r = Math.floor(Math.random() * BOARD_SIZE);
      const c = Math.floor(Math.random() * BOARD_SIZE);
      const idx_ = idx(r, c);
      if (!newBoard[idx_].isBossTile) {
        newBoard[idx_] = { ...newBoard[idx_], isCorrupted: true };
      }
    }
    return newBoard;
  }

  // ─── Store ────────────────────────────────────────────────────
  return {
    board: [],
    phase: 'menu',
    level: 1,
    score: 0,
    movesLeft: 0,
    targetScore: 0,
    combo: 0,
    totalStars: 0,
    levelStars: {},
    maxLevelUnlocked: 1,
    highScores: {},
    selectedCell: null,
    scorePopups: [],
    particles: [],
    screenShake: false,
    lastMatchedIndices: [],
    shuffleNotification: false,
    hintCells: null,
    hintTimer: 0,
    currentSeason: 'spring',
    characterMessage: null,
    musicEnabled: true,
    sfxEnabled: true,

    // Unique features
    frenzyMode: false,
    frenzyTimer: 0,
    frenzyMultiplier: 1,
    bossHp: 0,
    bossMaxHp: 0,
    bossName: '',
    bossEmoji: '',
    isBossLevel: false,
    bossDefeated: false,
    powerUps: { hammer: 2, shuffle: 2, extraMoves: 1 },
    hammerTarget: false,
    lastForgeCombo: null,
    forgeComboDisplay: null,
    dailyCompleted: false,
    dailyBestScore: 0,
    corruptionActive: false,

    startLevel: (levelId: number, isDaily?: boolean) => {
      const levelDef = LEVELS.find(l => l.id === levelId);
      if (!levelDef) return;
      const chapter = getChapterForLevel(levelId);
      let board = generateBoard();

      // Place boss tiles if boss level
      if (levelDef.isBossLevel) {
        board = placeBossTiles(board, levelDef.bossHp, levelDef.bossHp);
      }

      // Place corruption if applicable
      if (levelDef.hasCorruption) {
        board = placeInitialCorruption(board);
      }

      if (get().musicEnabled) {
        changeMusicSeason(chapter.season);
      }

      if (frenzyInterval) clearInterval(frenzyInterval);

      set({
        board,
        phase: 'playing',
        level: levelId,
        score: 0,
        movesLeft: levelDef.moves,
        targetScore: levelDef.targetScore,
        combo: 0,
        selectedCell: null,
        scorePopups: [],
        particles: [],
        screenShake: false,
        lastMatchedIndices: [],
        hintCells: null,
        hintTimer: 0,
        currentSeason: chapter.season,
        characterMessage: null,
        frenzyMode: false,
        frenzyTimer: 0,
        frenzyMultiplier: 1,
        bossHp: levelDef.isBossLevel ? levelDef.bossHp : 0,
        bossMaxHp: levelDef.isBossLevel ? levelDef.bossHp : 0,
        bossName: levelDef.bossName,
        bossEmoji: levelDef.bossEmoji,
        isBossLevel: levelDef.isBossLevel,
        bossDefeated: false,
        hammerTarget: false,
        lastForgeCombo: null,
        forgeComboDisplay: null,
        corruptionActive: levelDef.hasCorruption,
      });

      setTimeout(() => {
        const hint = get().findHint();
        set({ hintCells: hint });
      }, 100);
    },

    selectCell: (index: number) => {
      const { phase, selectedCell, board, movesLeft, sfxEnabled, hammerTarget } = get();
      if (phase !== 'playing') return;

      // ─── UNIQUE: Hammer power-up targeting ──────────────────
      if (hammerTarget) {
        get().hammerCell(index);
        return;
      }

      const [row, col] = getRowCol(index);
      if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) return;
      if (board[index].type === null) return;

      if (selectedCell === null) {
        if (sfxEnabled) playClick();
        set({ selectedCell: index, hintCells: null });
        return;
      }

      if (selectedCell === index) {
        set({ selectedCell: null });
        return;
      }

      const [sRow, sCol] = getRowCol(selectedCell);
      const isAdjacent =
        (Math.abs(sRow - row) === 1 && sCol === col) ||
        (Math.abs(sCol - col) === 1 && sRow === row);

      if (!isAdjacent) {
        if (sfxEnabled) playClick();
        set({ selectedCell: index });
        return;
      }

      // Attempt swap
      get().swapCells(selectedCell, index);
    },

    swapCells: (fromIndex: number, toIndex: number) => {
      const { phase, board, movesLeft, sfxEnabled, corruptionActive } = get();
      if (phase !== 'playing') return;

      const [fromRow, fromCol] = getRowCol(fromIndex);
      const [toRow, toCol] = getRowCol(toIndex);

      // Check adjacency
      const isAdjacent =
        (Math.abs(fromRow - toRow) === 1 && fromCol === toCol) ||
        (Math.abs(fromCol - toCol) === 1 && fromRow === toRow);

      if (!isAdjacent) return;
      if (board[fromIndex].type === null || board[toIndex].type === null) return;

      // ─── UNIQUE: Gem Forge - combining two specials ──────────
      if (board[fromIndex].special !== 'none' && board[toIndex].special !== 'none') {
        const forgeKey = getForgeComboKey(board[fromIndex].special, board[toIndex].special);
        if (forgeKey) {
          const forgeCombo = FORGE_COMBOS[forgeKey];
          if (sfxEnabled) playForgeCombo();

          const additionalMatched = new Set<number>();
          activateForgeCombo(forgeKey, board, fromIndex, toIndex, additionalMatched);

          // Also add the two swapped cells
          additionalMatched.add(fromIndex);
          additionalMatched.add(toIndex);

          const newCombo = get().combo + 1;
          let scoreGain = additionalMatched.size * BASE_SCORE * 3; // Forge combos are powerful!
          if (get().frenzyMode) scoreGain = Math.floor(scoreGain * get().frenzyMultiplier);

          const popups: ScorePopup[] = [{
            id: popupId(),
            x: Math.floor((fromCol + toCol) / 2),
            y: Math.floor((fromRow + toRow) / 2),
            value: scoreGain,
            combo: newCombo,
          }];

          const newParticles: Particle[] = [];
          for (const i of additionalMatched) {
            const [r, c] = getRowCol(i);
            const color = board[i].type !== null ? GEM_COLORS[board[i].type].color : '#ffffff';
            for (let p = 0; p < 8; p++) {
              const angle = Math.random() * Math.PI * 2;
              const speed = 2 + Math.random() * 4;
              newParticles.push({
                id: particleId(),
                x: c, y: r,
                color,
                dx: Math.cos(angle) * speed,
                dy: Math.sin(angle) * speed,
                life: 1,
                size: 3 + Math.random() * 5,
              });
            }
          }

          const newBoard = board.map(c => ({ ...c }));
          for (const i of additionalMatched) {
            newBoard[i] = { ...newBoard[i], isMatched: true, isCorrupted: false };
          }

          set(state => ({
            board: newBoard,
            selectedCell: null,
            movesLeft: state.movesLeft - 1,
            combo: newCombo,
            hintCells: null,
            score: state.score + scoreGain,
            scorePopups: [...state.scorePopups, ...popups],
            particles: [...state.particles, ...newParticles],
            screenShake: true,
            lastMatchedIndices: [...additionalMatched],
            phase: 'animating',
            forgeComboDisplay: forgeCombo.name,
            lastForgeCombo: forgeKey,
          }));

          setTimeout(() => get().clearForgeCombo(), 2000);
          setTimeout(() => removeMatchedAndDrop(), 300);
          return;
        }
      }

      // Normal swap
      const newBoard = board.map(c => ({ ...c }));
      const tmpType = newBoard[fromIndex].type;
      const tmpSpecial = newBoard[fromIndex].special;
      newBoard[fromIndex].type = newBoard[toIndex].type;
      newBoard[fromIndex].special = newBoard[toIndex].special;
      newBoard[toIndex].type = tmpType;
      newBoard[toIndex].special = tmpSpecial;

      const matches = findMatches(newBoard);
      if (matches.length === 0) {
        if (sfxEnabled) playInvalidSwap();
        set({ selectedCell: null });
        return;
      }

      if (sfxEnabled) playSwap();

      // ─── UNIQUE: Spread corruption after each move ──────────
      let boardAfterSpread = newBoard;
      if (corruptionActive) {
        boardAfterSpread = spreadCorruption(newBoard);
      }

      set({
        board: boardAfterSpread,
        selectedCell: null,
        movesLeft: movesLeft - 1,
        combo: 0,
        hintCells: null,
      });

      setTimeout(() => {
        processMatches();
      }, 150);
    },

    resetGame: () => {
      stopMusic();
      if (frenzyInterval) clearInterval(frenzyInterval);
      set({
        board: [],
        phase: 'menu',
        level: 1,
        score: 0,
        movesLeft: 0,
        targetScore: 0,
        combo: 0,
        selectedCell: null,
        scorePopups: [],
        particles: [],
        screenShake: false,
        lastMatchedIndices: [],
        hintCells: null,
        hintTimer: 0,
        characterMessage: null,
        frenzyMode: false,
        frenzyTimer: 0,
        frenzyMultiplier: 1,
        bossHp: 0,
        bossDefeated: false,
        hammerTarget: false,
        lastForgeCombo: null,
        forgeComboDisplay: null,
        corruptionActive: false,
      });
    },

    goToMenu: () => {
      set({ phase: 'levelSelect', selectedCell: null, characterMessage: null, hammerTarget: false });
    },

    goToTitle: () => {
      stopMusic();
      if (frenzyInterval) clearInterval(frenzyInterval);
      set({ phase: 'menu', selectedCell: null, characterMessage: null, frenzyMode: false, frenzyTimer: 0 });
    },

    nextLevel: () => {
      const { level } = get();
      const nextLvl = Math.min(level + 1, LEVELS.length);
      get().startLevel(nextLvl);
    },

    retryLevel: () => {
      const { level } = get();
      get().startLevel(level);
    },

    clearPopups: () => {
      set({ scorePopups: [], screenShake: false });
    },

    updateParticles: () => {
      set(state => ({
        particles: state.particles
          .map(p => ({
            ...p,
            x: p.x + p.dx * 0.03,
            y: p.y + p.dy * 0.03,
            dy: p.dy + 0.1,
            life: p.life - 0.03,
            size: p.size * 0.97,
          }))
          .filter(p => p.life > 0),
      }));
    },

    setCharacterMessage: (msg: string | null) => {
      set({ characterMessage: msg });
    },

    toggleMusic: () => {
      const enabled = !get().musicEnabled;
      if (!enabled) {
        stopMusic();
      } else {
        const season = get().currentSeason;
        startMusic(season);
      }
      set({ musicEnabled: enabled });
    },

    toggleSfx: () => {
      set({ sfxEnabled: !get().sfxEnabled });
    },

    // ─── UNIQUE: Power-Up Actions ──────────────────────────────
    usePowerUp: (type: PowerUpType) => {
      const { powerUps, phase, sfxEnabled } = get();
      if (phase !== 'playing') return;
      if ((powerUps[type] || 0) <= 0) return;

      if (sfxEnabled) playPowerUp();

      const newPowerUps = { ...powerUps };

      switch (type) {
        case 'hammer':
          // Activate hammer targeting mode
          set({ hammerTarget: true });
          return; // Don't consume yet - consume on cell selection
        case 'shuffle':
          newPowerUps.shuffle = (newPowerUps.shuffle || 0) - 1;
          set({ powerUps: newPowerUps });
          shuffleBoard();
          return;
        case 'extraMoves':
          newPowerUps.extraMoves = (newPowerUps.extraMoves || 0) - 1;
          set(state => ({
            powerUps: newPowerUps,
            movesLeft: state.movesLeft + 5,
          }));
          return;
      }
    },

    hammerCell: (index: number) => {
      const { board, sfxEnabled, powerUps } = get();
      if (board[index].type === null) {
        set({ hammerTarget: false });
        return;
      }

      const newPowerUps = { ...powerUps, hammer: (powerUps.hammer || 0) - 1 };
      const newBoard = board.map(c => ({ ...c }));
      newBoard[index] = { ...newBoard[index], isMatched: true, isCorrupted: false };

      // Score for hammered gem
      let scoreGain = BASE_SCORE * 2;
      if (newBoard[index].special === 'bomb') scoreGain += BOMB_BONUS;
      else if (newBoard[index].special === 'lightning') scoreGain += LIGHTNING_BONUS;
      else if (newBoard[index].special === 'cross') scoreGain += CROSS_BONUS;
      else if (newBoard[index].special === 'rainbow') scoreGain += RAINBOW_BONUS;

      if (sfxEnabled) playBomb();

      // Boss damage if hammering a boss tile
      let newBossHp = get().bossHp;
      if (newBoard[index].isBossTile) {
        newBossHp = Math.max(0, newBossHp - 200);
      }

      const [r, c] = getRowCol(index);
      const newParticles: Particle[] = [];
      for (let p = 0; p < 8; p++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 4;
        newParticles.push({
          id: particleId(),
          x: c, y: r,
          color: '#ffffff',
          dx: Math.cos(angle) * speed,
          dy: Math.sin(angle) * speed,
          life: 1,
          size: 3 + Math.random() * 5,
        });
      }

      set(state => ({
        board: newBoard,
        powerUps: newPowerUps,
        hammerTarget: false,
        selectedCell: null,
        score: state.score + scoreGain,
        particles: [...state.particles, ...newParticles],
        bossHp: newBossHp,
        bossDefeated: newBossHp <= 0 || state.bossDefeated,
      }));

      setTimeout(() => removeMatchedAndDrop(), 300);
    },

    setHammerTarget: (active: boolean) => {
      set({ hammerTarget: active, selectedCell: null });
    },

    tickFrenzy: () => {
      const { frenzyMode, frenzyTimer } = get();
      if (!frenzyMode) return;
      const newTimer = frenzyTimer - 1;
      if (newTimer <= 0) {
        set({ frenzyMode: false, frenzyTimer: 0, frenzyMultiplier: 1 });
      } else {
        set({ frenzyTimer: newTimer });
      }
    },

    clearForgeCombo: () => {
      set({ forgeComboDisplay: null });
    },

    processMatches,
    removeMatchedAndDrop,
    applyGravity: () => {},
    checkWinLose,
    findHint,
  };
});
