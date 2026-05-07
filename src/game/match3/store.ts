import { create } from 'zustand';
import {
  Cell, GemType, SpecialType, GamePhase, MatchGroup,
  ScorePopup, Particle, BOARD_SIZE, NUM_GEM_TYPES,
  BASE_SCORE, COMBO_MULTIPLIER, LEVELS, LevelDef,
  BOMB_BONUS, LIGHTNING_BONUS, CROSS_BONUS, RAINBOW_BONUS,
  GEM_COLORS,
} from './types';

let nextId = 0;
function uid(): string { return `c${++nextId}`; }
function popupId(): string { return `p${++nextId}`; }
function particleId(): string { return `pt${++nextId}`; }

function randGemType(): GemType {
  return Math.floor(Math.random() * NUM_GEM_TYPES) as GemType;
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
  };
}

// ─── Board Generation (no initial matches) ────────────────────────
function generateBoard(): Cell[] {
  const board: Cell[] = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      let type = randGemType();
      // Avoid creating initial matches of 3+
      let attempts = 0;
      while (attempts < 50 && hasInitialMatch(board, r, c, type)) {
        type = randGemType();
        attempts++;
      }
      board.push(createCell(r, c, type));
    }
  }
  return board;
}

function hasInitialMatch(board: Cell[], row: number, col: number, type: GemType): boolean {
  // Check horizontal (look left)
  if (col >= 2) {
    const c1 = board.find(c => c.row === row && c.col === col - 1);
    const c2 = board.find(c => c.row === row && c.col === col - 2);
    if (c1?.type === type && c2?.type === type) return true;
  }
  // Check vertical (look up)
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

  // Horizontal matches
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

  // Vertical matches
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

  // Merge overlapping matches
  const matchedCells = new Set<number>();
  for (const m of matches) {
    for (const i of m.cells) matchedCells.add(i);
  }

  // Check for cross/L/T patterns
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

  // Check for 5+ in a row → rainbow
  for (const m of matches) {
    if (m.length >= 5) {
      // Place at center of match
      const centerIdx = m.cells[Math.floor(m.cells.length / 2)];
      if (!specials.has(centerIdx)) {
        specials.set(centerIdx, 'rainbow');
      } else {
        // If already cross, upgrade to rainbow
        specials.set(centerIdx, 'rainbow');
      }
    }
  }

  // Check for 4 in a row → lightning (vertical) or bomb (horizontal)
  for (const m of matches) {
    if (m.length === 4) {
      const centerIdx = m.cells[1]; // second cell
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
      // Explode 3x3 area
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
      // Clear entire row AND column
      for (let c = 0; c < BOARD_SIZE; c++) additionalMatched.add(idx(row, c));
      for (let r = 0; r < BOARD_SIZE; r++) additionalMatched.add(idx(r, col));
      break;
    }
    case 'cross': {
      // Clear cross pattern (5 cells up/down/left/right)
      for (let d = -2; d <= 2; d++) {
        if (row + d >= 0 && row + d < BOARD_SIZE) additionalMatched.add(idx(row + d, col));
        if (col + d >= 0 && col + d < BOARD_SIZE) additionalMatched.add(idx(row, col + d));
      }
      break;
    }
    case 'rainbow': {
      // Remove all gems of a random type (or the most common type)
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

// ─── Store Interface ──────────────────────────────────────────────
interface GameState {
  // Core state
  board: Cell[];
  phase: GamePhase;
  level: number;
  score: number;
  movesLeft: number;
  targetScore: number;
  combo: number;
  totalStars: number;
  levelStars: Record<number, number>;  // level -> stars earned
  maxLevelUnlocked: number;
  highScores: Record<number, number>;

  // Selection
  selectedCell: number | null;

  // Animation
  scorePopups: ScorePopup[];
  particles: Particle[];
  screenShake: boolean;
  lastMatchedIndices: number[];
  shuffleNotification: boolean;

  // Hint
  hintCells: number[] | null;
  hintTimer: number;

  // Actions
  startLevel: (levelId: number) => void;
  selectCell: (index: number) => void;
  resetGame: () => void;
  goToMenu: () => void;
  goToTitle: () => void;
  nextLevel: () => void;
  retryLevel: () => void;
  clearPopups: () => void;
  updateParticles: () => void;

  // Internal
  processMatches: () => boolean;
  removeMatchedAndDrop: () => void;
  applyGravity: () => void;
  checkWinLose: () => void;
  findHint: () => number[] | null;
}

export const useGameStore = create<GameState>((set, get) => {
  // ─── Process all current matches ──────────────────────────────
  function processMatches(): boolean {
    const { board, combo } = get();
    const matches = findMatches(board);

    if (matches.length === 0) {
      // No more matches - reset combo
      set({ combo: 0 });
      return false;
    }

    // Determine specials
    const specials = determineSpecials(matches, board);

    // Collect all matched cells
    const matchedSet = new Set<number>();
    for (const m of matches) {
      for (const i of m.cells) matchedSet.add(i);
    }

    // Activate specials from matched cells
    const additionalMatched = new Set<number>();
    for (const i of matchedSet) {
      if (board[i].special !== 'none') {
        activateSpecial(i, board, additionalMatched);
      }
    }
    // Also activate specials that were triggered by special activations (chain reaction)
    for (const i of additionalMatched) {
      if (board[i].special !== 'none' && !matchedSet.has(i)) {
        activateSpecial(i, board, additionalMatched);
      }
    }

    // Combine all matched
    const allMatched = new Set([...matchedSet, ...additionalMatched]);

    // Calculate score
    const newCombo = combo + 1;
    const matchedCount = allMatched.size;
    let scoreGain = matchedCount * BASE_SCORE;
    scoreGain = Math.floor(scoreGain * (1 + (newCombo - 1) * COMBO_MULTIPLIER));

    // Add special bonuses
    for (const i of matchedSet) {
      const s = specials.get(i);
      if (s === 'bomb') scoreGain += BOMB_BONUS;
      else if (s === 'lightning') scoreGain += LIGHTNING_BONUS;
      else if (s === 'cross') scoreGain += CROSS_BONUS;
      else if (s === 'rainbow') scoreGain += RAINBOW_BONUS;
    }

    // Create score popups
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

    // Create particles
    const newParticles: Particle[] = [];
    for (const i of allMatched) {
      const [r, c] = getRowCol(i);
      const cell = board[i];
      const color = cell.type !== null ? GEM_COLORS[cell.type].color : '#ffffff';
      for (let p = 0; p < 4; p++) {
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

    // Mark matched cells and place specials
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

    // Mark all matched cells
    for (const i of allMatched) {
      newBoard[i] = { ...newBoard[i], isMatched: true };
    }

    set(state => ({
      board: newBoard,
      combo: newCombo,
      score: state.score + scoreGain,
      scorePopups: [...state.scorePopups, ...popups],
      particles: [...state.particles, ...newParticles],
      screenShake: newCombo >= 2 || allMatched.size >= 8,
      lastMatchedIndices: [...allMatched],
      phase: 'animating',
    }));

    // After animation delay, remove matched and drop
    setTimeout(() => {
      removeMatchedAndDrop(specialPlacements);
    }, 300);

    return true;
  }

  function removeMatchedAndDrop(
    specialPlacements?: Map<number, { type: GemType; special: SpecialType }>
  ) {
    const { board } = get();
    const newBoard = board.map(c => ({ ...c }));

    // Remove matched cells (set to null)
    for (let i = 0; i < newBoard.length; i++) {
      if (newBoard[i].isMatched) {
        newBoard[i].type = null;
        newBoard[i].isMatched = false;
        newBoard[i].special = 'none';
      }
    }

    // Place specials before dropping (at their original position)
    if (specialPlacements) {
      for (const [idx, spec] of specialPlacements) {
        if (newBoard[idx].type === null) {
          newBoard[idx].type = spec.type;
          newBoard[idx].special = spec.special;
        }
      }
    }

    // Apply gravity
    for (let c = 0; c < BOARD_SIZE; c++) {
      // Collect non-null cells in this column from bottom to top
      const column: Cell[] = [];
      for (let r = BOARD_SIZE - 1; r >= 0; r--) {
        const i = idx(r, c);
        if (newBoard[i].type !== null) {
          column.push(newBoard[i]);
        }
      }

      // Fill column from bottom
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
          // Fill with new gem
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
          };
        }
      }
    }

    set({ board: newBoard });

    // After drop animation, clear flags and check for cascading matches
    setTimeout(() => {
      const clearedBoard = get().board.map(c => ({
        ...c,
        isDropping: false,
        dropDistance: 0,
        isNew: false,
      }));
      set({ board: clearedBoard });

      // Check for cascade matches
      const hasMore = processMatches();
      if (!hasMore) {
        // No more cascades - check for hint or win/lose
        const hint = get().findHint();
        if (hint === null) {
          // No possible moves - shuffle the board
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
    // Try swapping each adjacent pair and check for matches
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        const i = idx(r, c);
        // Try swap right
        if (c < BOARD_SIZE - 1) {
          const j = idx(r, c + 1);
          if (swapAndCheck(board, i, j)) return [i, j];
        }
        // Try swap down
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
    // Swap types
    const tmpType = testBoard[i].type;
    const tmpSpecial = testBoard[i].special;
    testBoard[i].type = testBoard[j].type;
    testBoard[i].special = testBoard[j].special;
    testBoard[j].type = tmpType;
    testBoard[j].special = tmpSpecial;
    return findMatches(testBoard).length > 0;
  }

  function shuffleBoard() {
    // Shuffle all gem types on the board until valid moves exist
    const { board } = get();
    let attempts = 0;
    let newBoard = board.map(c => ({ ...c }));

    do {
      // Fisher-Yates shuffle of gem types (only non-null)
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

      // Remove any immediate matches by randomizing conflicting cells
      for (let pass = 0; pass < 3; pass++) {
        let changed = false;
        for (let i = 0; i < newBoard.length; i++) {
          if (newBoard[i].type === null) continue;
          const r = newBoard[i].row;
          const c = newBoard[i].col;
          if (r >= 2 && newBoard[idx(r-1, c)].type === newBoard[i].type && newBoard[idx(r-2, c)].type === newBoard[i].type) {
            newBoard[i] = { ...newBoard[i], type: randGemType() };
            changed = true;
          }
          if (c >= 2 && newBoard[idx(r, c-1)].type === newBoard[i].type && newBoard[idx(r, c-2)].type === newBoard[i].type) {
            newBoard[i] = { ...newBoard[i], type: randGemType() };
            changed = true;
          }
        }
        if (!changed) break;
      }

      attempts++;
      // Check if the shuffled board has valid moves
      const hasValidMove = checkBoardForMoves(newBoard);
      if (hasValidMove) break;
    } while (attempts < 20);

    set({
      board: newBoard.map(c => ({ ...c, id: uid() })),
      phase: 'playing',
      shuffleNotification: true,
    });

    // Clear shuffle notification after a delay
    setTimeout(() => {
      set({ shuffleNotification: false });
    }, 1500);

    // Find hint for the new board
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
    const { score, targetScore, movesLeft, level } = get();
    if (score >= targetScore) {
      // Win! Calculate stars
      const levelDef = LEVELS.find(l => l.id === level)!;
      const ratio = score / targetScore;
      let stars = 1;
      if (ratio >= 2) stars = 3;
      else if (ratio >= 1.5) stars = 2;

      set(state => {
        const newLevelStars = { ...state.levelStars };
        newLevelStars[level] = Math.max(newLevelStars[level] || 0, stars);

        const newHighScores = { ...state.highScores };
        newHighScores[level] = Math.max(newHighScores[level] || 0, score);

        const totalStars = Object.values(newLevelStars).reduce((a, b) => a + b, 0);
        const maxLevel = Math.min(level + 1, LEVELS.length);

        return {
          phase: 'levelComplete',
          levelStars: newLevelStars,
          highScores: newHighScores,
          totalStars,
          maxLevelUnlocked: Math.max(state.maxLevelUnlocked, maxLevel),
        };
      });
    } else if (movesLeft <= 0) {
      set({ phase: 'gameOver' });
    }
  }

  // ─── Store ────────────────────────────────────────────────────
  return {
    // Initial state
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

    startLevel: (levelId: number) => {
      const levelDef = LEVELS.find(l => l.id === levelId);
      if (!levelDef) return;
      const board = generateBoard();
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
      });
      // Find initial hint
      setTimeout(() => {
        const hint = get().findHint();
        set({ hintCells: hint });
      }, 100);
    },

    selectCell: (index: number) => {
      const { phase, selectedCell, board, movesLeft } = get();
      if (phase !== 'playing') return;

      const [row, col] = getRowCol(index);
      if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) return;
      if (board[index].type === null) return;

      if (selectedCell === null) {
        set({ selectedCell: index, hintCells: null });
        return;
      }

      if (selectedCell === index) {
        set({ selectedCell: null });
        return;
      }

      // Check adjacency
      const [sRow, sCol] = getRowCol(selectedCell);
      const isAdjacent =
        (Math.abs(sRow - row) === 1 && sCol === col) ||
        (Math.abs(sCol - col) === 1 && sRow === row);

      if (!isAdjacent) {
        // Select new cell instead
        set({ selectedCell: index });
        return;
      }

      // Attempt swap
      const newBoard = board.map(c => ({ ...c }));

      // Swap cells
      const tmpType = newBoard[selectedCell].type;
      const tmpSpecial = newBoard[selectedCell].special;
      newBoard[selectedCell].type = newBoard[index].type;
      newBoard[selectedCell].special = newBoard[index].special;
      newBoard[index].type = tmpType;
      newBoard[index].special = tmpSpecial;

      // Check for matches
      const matches = findMatches(newBoard);
      if (matches.length === 0) {
        // Invalid swap - swap back (visual feedback)
        set({ selectedCell: null });
        return;
      }

      // Valid swap
      set({
        board: newBoard,
        selectedCell: null,
        movesLeft: movesLeft - 1,
        combo: 0,
        hintCells: null,
      });

      // Process matches
      setTimeout(() => {
        processMatches();
      }, 150);
    },

    resetGame: () => {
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
      });
    },

    goToMenu: () => {
      set({ phase: 'levelSelect', selectedCell: null });
    },

    goToTitle: () => {
      set({ phase: 'menu', selectedCell: null });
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

    processMatches,
    removeMatchedAndDrop,
    applyGravity: () => {},
    checkWinLose,
    findHint,
  };
});
