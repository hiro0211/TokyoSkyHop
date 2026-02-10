/**
 * Tokyo Sky Hop - 難易度スケーリング
 * スコアに応じた難易度パラメータを管理
 */

export interface DifficultyParams {
  /** チャンクごとのビル数 */
  buildingsPerChunk: number;
  /** チャンクごとのリング数 */
  ringsPerChunk: number;
  /** 障害物速度倍率 */
  obstacleSpeedMultiplier: number;
  /** ビル密度倍率 */
  buildingDensityMultiplier: number;
  /** 難易度ラベル */
  label: string;
}

interface DifficultyEntry extends DifficultyParams {
  minScore: number;
}

/** 難易度テーブル（minScore降順でルックアップ用） */
export const DIFFICULTY_TABLE: readonly DifficultyEntry[] = [
  {
    minScore: 5000,
    buildingsPerChunk: 20,
    ringsPerChunk: 5,
    obstacleSpeedMultiplier: 2.2,
    buildingDensityMultiplier: 2.5,
    label: 'INSANE',
  },
  {
    minScore: 3000,
    buildingsPerChunk: 16,
    ringsPerChunk: 4,
    obstacleSpeedMultiplier: 2.0,
    buildingDensityMultiplier: 2.2,
    label: 'EXTREME',
  },
  {
    minScore: 1500,
    buildingsPerChunk: 14,
    ringsPerChunk: 4,
    obstacleSpeedMultiplier: 1.7,
    buildingDensityMultiplier: 1.8,
    label: 'HARD',
  },
  {
    minScore: 500,
    buildingsPerChunk: 12,
    ringsPerChunk: 3,
    obstacleSpeedMultiplier: 1.4,
    buildingDensityMultiplier: 1.5,
    label: 'NORMAL',
  },
  {
    minScore: 0,
    buildingsPerChunk: 6,
    ringsPerChunk: 2,
    obstacleSpeedMultiplier: 1.0,
    buildingDensityMultiplier: 1.0,
    label: 'EASY',
  },
] as const;

/** リングチャレンジ用の設定 */
export interface RingChallengeConfig {
  chunks: number;
  difficulty: DifficultyParams;
  totalRings: number;
}

export const RING_CHALLENGE_CONFIG: Record<string, RingChallengeConfig> = {
  EASY: {
    chunks: 5,
    difficulty: { buildingsPerChunk: 6, ringsPerChunk: 2, obstacleSpeedMultiplier: 1.0, buildingDensityMultiplier: 1.0, label: 'EASY' },
    totalRings: 10,
  },
  NORMAL: {
    chunks: 6,
    difficulty: { buildingsPerChunk: 12, ringsPerChunk: 3, obstacleSpeedMultiplier: 1.4, buildingDensityMultiplier: 1.5, label: 'NORMAL' },
    totalRings: 18,
  },
  HARD: {
    chunks: 7,
    difficulty: { buildingsPerChunk: 14, ringsPerChunk: 4, obstacleSpeedMultiplier: 1.7, buildingDensityMultiplier: 1.8, label: 'HARD' },
    totalRings: 28,
  },
  INSANE: {
    chunks: 8,
    difficulty: { buildingsPerChunk: 20, ringsPerChunk: 5, obstacleSpeedMultiplier: 2.2, buildingDensityMultiplier: 2.5, label: 'INSANE' },
    totalRings: 40,
  },
};

export function getRingChallengeConfig(level: string): RingChallengeConfig {
  return RING_CHALLENGE_CONFIG[level] ?? RING_CHALLENGE_CONFIG['EASY'];
}

/** スコアに応じた難易度パラメータを返す */
export function getDifficultyForScore(score: number): DifficultyParams {
  for (const entry of DIFFICULTY_TABLE) {
    if (score >= entry.minScore) {
      return {
        buildingsPerChunk: entry.buildingsPerChunk,
        ringsPerChunk: entry.ringsPerChunk,
        obstacleSpeedMultiplier: entry.obstacleSpeedMultiplier,
        buildingDensityMultiplier: entry.buildingDensityMultiplier,
        label: entry.label,
      };
    }
  }
  // フォールバック（到達しないはずだが安全のため）
  const fallback = DIFFICULTY_TABLE[DIFFICULTY_TABLE.length - 1];
  return {
    buildingsPerChunk: fallback.buildingsPerChunk,
    ringsPerChunk: fallback.ringsPerChunk,
    obstacleSpeedMultiplier: fallback.obstacleSpeedMultiplier,
    buildingDensityMultiplier: fallback.buildingDensityMultiplier,
    label: fallback.label,
  };
}
