/**
 * Tokyo Sky Hop - ゲーム状態ストア
 * スコア、ゲーム状態、制限時間、コンボなどグローバルなゲーム状態を管理
 */

import { create } from 'zustand';
import type { GameStatus, MissionType } from '../utils/types';
import { GAME } from '../utils/constants';
import { getDifficultyForScore } from '../utils/difficulty';

interface GameState {
  /** 現在のゲーム状態 */
  status: GameStatus;
  /** 現在のスコア */
  score: number;
  /** 残り時間（秒） */
  timeRemaining: number;
  /** タイマーが有効か */
  hasTimeLimit: boolean;
  /** 現在のミッションタイプ */
  missionType: MissionType | null;
  /** コンボカウント（連続リング通過数） */
  comboCount: number;
  /** コンボ倍率 */
  comboMultiplier: number;
  /** コンボタイマー（残り秒） */
  comboTimer: number;
  /** 通過済みリングのIDセット（チャンクベースの文字列ID） */
  passedRings: Set<string>;
  /** リング総数 */
  totalRings: number;
  /** ニアミスフラグ（HUD表示用、一定時間で消える） */
  nearMissFlash: boolean;
  /** ビル衝突フラグ */
  crashed: boolean;
  /** 現在の難易度ラベル */
  difficultyLabel: string;

  startGame: (missionType: MissionType, timeLimit?: number) => void;
  pauseGame: () => void;
  resumeGame: () => void;
  endGame: () => void;
  returnToMenu: () => void;
  addScore: (points: number) => void;
  updateTime: (delta: number) => void;
  passRing: (ringId: string) => void;
  triggerNearMiss: () => void;
  clearNearMissFlash: () => void;
  setCrashed: () => void;
  setTotalRings: (count: number) => void;
  reset: () => void;
}

const initialState = {
  status: 'menu' as GameStatus,
  score: 0,
  timeRemaining: GAME.DEFAULT_TIME_LIMIT,
  hasTimeLimit: true,
  missionType: null as MissionType | null,
  comboCount: 0,
  comboMultiplier: 1,
  comboTimer: 0,
  passedRings: new Set<string>(),
  totalRings: 0,
  nearMissFlash: false,
  crashed: false,
  difficultyLabel: 'EASY',
};

export const useGameStore = create<GameState>((set, get) => ({
  ...initialState,

  startGame: (missionType, timeLimit = GAME.DEFAULT_TIME_LIMIT) => {
    const isFreefly = missionType === 'freeflight';
    set({
      status: 'playing',
      score: 0,
      timeRemaining: isFreefly ? 0 : timeLimit,
      hasTimeLimit: !isFreefly,
      missionType,
      comboCount: 0,
      comboMultiplier: 1,
      comboTimer: 0,
      passedRings: new Set<string>(),
      nearMissFlash: false,
      crashed: false,
      difficultyLabel: 'EASY',
    });
  },

  pauseGame: () => {
    if (get().status === 'playing') {
      set({ status: 'paused' });
    }
  },

  resumeGame: () => {
    if (get().status === 'paused') {
      set({ status: 'playing' });
    }
  },

  endGame: () => set({ status: 'result' }),

  returnToMenu: () => set({ ...initialState, passedRings: new Set<string>() }),

  addScore: (points) =>
    set((state) => ({ score: state.score + points })),

  updateTime: (delta) => {
    const { hasTimeLimit, timeRemaining, status, comboTimer, comboCount } = get();
    if (status !== 'playing') return;

    // フリーフライトではタイマーを加算（経過時間表示用）
    if (!hasTimeLimit) {
      set({ timeRemaining: timeRemaining + delta });
    } else {
      // 制限時間モードではカウントダウン
      const newTime = Math.max(0, timeRemaining - delta);
      set({ timeRemaining: newTime });
      if (newTime <= 0) {
        get().endGame();
        return;
      }
    }

    // コンボタイマーの減少
    if (comboCount > 0 && comboTimer > 0) {
      const newComboTimer = comboTimer - delta;
      if (newComboTimer <= 0) {
        // コンボリセット
        set({ comboCount: 0, comboMultiplier: 1, comboTimer: 0 });
      } else {
        set({ comboTimer: newComboTimer });
      }
    }
  },

  passRing: (ringId) => {
    const { passedRings, comboCount, score } = get();
    if (passedRings.has(ringId)) return;

    const newPassed = new Set(passedRings);
    newPassed.add(ringId);

    const newCombo = comboCount + 1;
    const newMultiplier = Math.min(newCombo, GAME.MAX_COMBO_MULTIPLIER);
    const points = GAME.RING_SCORE * newMultiplier;
    const newScore = score + points;

    set({
      passedRings: newPassed,
      comboCount: newCombo,
      comboMultiplier: newMultiplier,
      comboTimer: GAME.COMBO_TIMEOUT,
      score: newScore,
      difficultyLabel: getDifficultyForScore(newScore).label,
    });
  },

  triggerNearMiss: () => {
    const { score, comboMultiplier } = get();
    const points = GAME.NEAR_MISS_SCORE * comboMultiplier;
    const newScore = score + points;
    set({
      score: newScore,
      nearMissFlash: true,
      difficultyLabel: getDifficultyForScore(newScore).label,
    });
  },

  clearNearMissFlash: () => set({ nearMissFlash: false }),

  setCrashed: () => {
    set({ crashed: true, status: 'result' });
  },

  setTotalRings: (count) => set({ totalRings: count }),

  reset: () => set({ ...initialState, passedRings: new Set<string>() }),
}));
