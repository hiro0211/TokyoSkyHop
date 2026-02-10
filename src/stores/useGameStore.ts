/**
 * Tokyo Sky Hop - ゲーム状態ストア
 * スコア、ゲーム状態、制限時間、コンボなどグローバルなゲーム状態を管理
 */

import { create } from 'zustand';
import type { GameStatus, MissionType, ChallengeDifficulty } from '../utils/types';
import { GAME } from '../utils/constants';
import { getDifficultyForScore, getRingChallengeConfig } from '../utils/difficulty';
import type { DifficultyParams } from '../utils/difficulty';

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
  /** スピードブーストレベル（10の倍数のコンボ達成回数） */
  speedBoostLevel: number;
  /** マニュアルブーストレベル（0.0 ~ 1.0） */
  manualBoost: number;
  /** 現在の速度 */
  currentSpeed: number;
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
  /** スピードブースト達成フラグ（HUD表示用） */
  speedBoostFlash: boolean;
  /** リングチャレンジ用の固定難易度（nullの場合は動的難易度） */
  fixedDifficulty: DifficultyParams | null;
  /** チャンク生成上限（nullの場合は無限） */
  maxChunks: number | null;
  /** 全リング通過によるクリアフラグ */
  cleared: boolean;
  /** 選択中のチャレンジ難易度 */
  selectedChallengeLevel: ChallengeDifficulty | null;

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
  clearSpeedBoostFlash: () => void;
  setManualBoost: (boost: number) => void;
  setCurrentSpeed: (speed: number) => void;
  setCrashed: () => void;
  setTotalRings: (count: number) => void;
  selectRingChallenge: () => void;
  startRingChallenge: (level: ChallengeDifficulty) => void;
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
  speedBoostLevel: 0,
  manualBoost: 0.5,
  currentSpeed: 0,
  passedRings: new Set<string>(),
  totalRings: 0,
  nearMissFlash: false,
  speedBoostFlash: false,
  manualBoost: 0.5,
  currentSpeed: 0,
  crashed: false,
  difficultyLabel: 'EASY',
  fixedDifficulty: null as DifficultyParams | null,
  maxChunks: null as number | null,
  cleared: false,
  selectedChallengeLevel: null as ChallengeDifficulty | null,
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
      speedBoostLevel: 0,
      passedRings: new Set<string>(),
      nearMissFlash: false,
      speedBoostFlash: false,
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

  returnToMenu: () => set({ ...initialState, passedRings: new Set<string>(), fixedDifficulty: null, maxChunks: null, cleared: false, selectedChallengeLevel: null }),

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
        // コンボリセット（スピードブーストは維持）
        set({ comboCount: 0, comboMultiplier: 1, comboTimer: 0 });
      } else {
        set({ comboTimer: newComboTimer });
      }
    }
  },

  passRing: (ringId) => {
    const { passedRings, comboCount, score, speedBoostLevel, fixedDifficulty, totalRings, missionType } = get();
    if (passedRings.has(ringId)) return;

    const newPassed = new Set(passedRings);
    newPassed.add(ringId);

    const newCombo = comboCount + 1;
    const newMultiplier = Math.min(newCombo, GAME.MAX_COMBO_MULTIPLIER);
    const points = GAME.RING_SCORE * newMultiplier;
    const newScore = score + points;

    // 10の倍数のコンボを達成したらスピードブーストレベルを上げる
    let newSpeedBoostLevel = speedBoostLevel;
    let boostFlash = false;
    if (newCombo % 10 === 0 && newCombo > 0) {
      newSpeedBoostLevel = speedBoostLevel + 1;
      boostFlash = true;
    }

    // リングチャレンジ勝利判定
    const isVictory = missionType === 'ring' && totalRings > 0 && newPassed.size >= totalRings;

    set({
      passedRings: newPassed,
      comboCount: newCombo,
      comboMultiplier: newMultiplier,
      comboTimer: GAME.COMBO_TIMEOUT,
      score: newScore,
      speedBoostLevel: newSpeedBoostLevel,
      speedBoostFlash: boostFlash,
      difficultyLabel: fixedDifficulty ? fixedDifficulty.label : getDifficultyForScore(newScore).label,
      ...(isVictory ? { cleared: true, status: 'result' as GameStatus } : {}),
    });
  },

  triggerNearMiss: () => {
    const { score, comboMultiplier, fixedDifficulty } = get();
    const points = GAME.NEAR_MISS_SCORE * comboMultiplier;
    const newScore = score + points;
    set({
      score: newScore,
      nearMissFlash: true,
      difficultyLabel: fixedDifficulty ? fixedDifficulty.label : getDifficultyForScore(newScore).label,
    });
  },

  clearNearMissFlash: () => set({ nearMissFlash: false }),

  clearSpeedBoostFlash: () => set({ speedBoostFlash: false }),

  setManualBoost: (boost) => set({ manualBoost: boost }),

  setCurrentSpeed: (speed) => set({ currentSpeed: speed }),

  setCrashed: () => {
    set({ crashed: true, status: 'result' });
  },

  setTotalRings: (count) => set({ totalRings: count }),

  selectRingChallenge: () => {
    set({ status: 'difficulty_select' });
  },

  startRingChallenge: (level) => {
    const config = getRingChallengeConfig(level);
    set({
      status: 'playing',
      score: 0,
      timeRemaining: 0,
      hasTimeLimit: false,
      missionType: 'ring',
      comboCount: 0,
      comboMultiplier: 1,
      comboTimer: 0,
      speedBoostLevel: 0,
      passedRings: new Set<string>(),
      totalRings: config.totalRings,
      nearMissFlash: false,
      speedBoostFlash: false,
      crashed: false,
      cleared: false,
      fixedDifficulty: config.difficulty,
      maxChunks: config.chunks,
      difficultyLabel: config.difficulty.label,
      selectedChallengeLevel: level,
    });
  },

  reset: () => set({ ...initialState, passedRings: new Set<string>(), fixedDifficulty: null, maxChunks: null, cleared: false, selectedChallengeLevel: null }),
}));
