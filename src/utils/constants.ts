/**
 * Tokyo Sky Hop - 定数定義
 * 機体パラメータ、マップ境界、ゲーム設定の定数
 */

/** 機体パラメータ */
export const AIRCRAFT = {
  /** 基本速度 (units/sec) */
  BASE_SPEED: 35,
  /** 最大速度 (units/sec) */
  MAX_SPEED: 70,
  /** 最小速度 (units/sec) */
  MIN_SPEED: 20,
  /** コンボ1段あたりの速度増加 (units/sec) */
  COMBO_SPEED_BOOST: 5,
  /** ピッチ旋回速度 (rad/sec) */
  PITCH_RATE: 1.2,
  /** ヨー旋回速度 (rad/sec) */
  YAW_RATE: 1.0,
  /** ロール旋回速度 (rad/sec) */
  ROLL_RATE: 1.5,
  /** 最大ピッチ角 (rad) */
  MAX_PITCH: Math.PI / 3,
  /** 最大ロール角 (rad) */
  MAX_ROLL: Math.PI / 4,
  /** 初期高度 */
  INITIAL_ALTITUDE: 50,
} as const;

/** マップ境界（X/Yのみ有効、Z軸は無限スクロール） */
export const MAP_BOUNDS = {
  /** X軸の最小/最大 */
  X_MIN: -500,
  X_MAX: 500,
  /** Y軸（高度）の最小/最大 */
  Y_MIN: 5,
  Y_MAX: 250,
} as const;

/** チャンク生成設定 */
export const CHUNK = {
  /** 1チャンクのZ方向の長さ */
  SIZE: 200,
  /** 機体前方に生成するチャンク数 */
  AHEAD_COUNT: 3,
  /** 機体後方に保持するチャンク数（超えたら破棄） */
  BEHIND_KEEP: 1,
  /** リングの最低高度 */
  RING_Y_MIN: 30,
  /** リングの最大高度 */
  RING_Y_MAX: 90,
  /** リングのX方向の散らばり範囲 */
  RING_X_RANGE: 70,
  /** ビル配置X範囲（左側） */
  BUILDING_X_LEFT_MIN: -100,
  BUILDING_X_LEFT_MAX: -35,
  /** ビル配置X範囲（右側） */
  BUILDING_X_RIGHT_MIN: 35,
  BUILDING_X_RIGHT_MAX: 100,
  /** ビルの最低高さ */
  BUILDING_HEIGHT_MIN: 30,
  /** ビルの最大高さ */
  BUILDING_HEIGHT_MAX: 140,
  /** ビルの最小幅/奥行き */
  BUILDING_SIZE_MIN: 8,
  /** ビルの最大幅/奥行き */
  BUILDING_SIZE_MAX: 16,
} as const;

/** ゲーム設定 */
export const GAME = {
  /** デフォルト制限時間（秒） */
  DEFAULT_TIME_LIMIT: 180,
  /** リング通過時のスコア */
  RING_SCORE: 100,
  /** ニアミスボーナススコア */
  NEAR_MISS_SCORE: 50,
  /** コンボリセットまでの時間（秒） */
  COMBO_TIMEOUT: 10.0,
  /** 最大コンボ倍率 */
  MAX_COMBO_MULTIPLIER: 5,
} as const;

/** リング設定 */
export const RING = {
  /** リングの半径 */
  RADIUS: 6,
  /** リングの管の太さ */
  TUBE: 0.4,
  /** リング通過判定の距離 */
  PASS_DISTANCE: 7,
  /** リングの配置データ（position + rotation） */
  PLACEMENTS: [
    { pos: [0, 50, -80] as const, rot: [0, 0, 0] as const },
    { pos: [30, 55, -160] as const, rot: [0, 0.3, 0] as const },
    { pos: [-20, 45, -240] as const, rot: [0, -0.2, 0] as const },
    { pos: [50, 60, -320] as const, rot: [0, 0.5, 0] as const },
    { pos: [-40, 40, -400] as const, rot: [0.2, -0.4, 0] as const },
    { pos: [10, 70, -480] as const, rot: [0, 0, 0] as const },
    { pos: [60, 50, -560] as const, rot: [0, 0.6, 0] as const },
    { pos: [-50, 55, -640] as const, rot: [-0.1, -0.3, 0] as const },
    { pos: [20, 80, -720] as const, rot: [0.15, 0.2, 0] as const },
    { pos: [-30, 45, -800] as const, rot: [0, -0.5, 0] as const },
    { pos: [40, 65, -880] as const, rot: [0, 0.4, 0] as const },
    { pos: [-10, 50, -960] as const, rot: [0, -0.1, 0] as const },
  ],
} as const;

/** ビル設定 */
export const BUILDING = {
  /** ニアミス判定の距離 */
  NEAR_MISS_DISTANCE: 10,
  /** 衝突判定の距離（ビル半径 + 機体半径） */
  COLLISION_DISTANCE: 2.5,
  /** ビルの配置データ [x, z, width, depth, height] */
  PLACEMENTS: [
    // 左側のビル群
    [-60, -120, 12, 12, 80],
    [-55, -200, 10, 10, 60],
    [-70, -280, 14, 14, 100],
    [-50, -360, 8, 8, 50],
    [-65, -440, 16, 12, 90],
    [-45, -520, 10, 10, 70],
    [-75, -600, 12, 12, 110],
    [-55, -680, 8, 14, 55],
    [-60, -760, 14, 10, 85],
    [-50, -840, 10, 12, 65],
    // 右側のビル群
    [70, -150, 12, 12, 70],
    [65, -230, 10, 14, 90],
    [80, -310, 14, 10, 60],
    [60, -390, 12, 12, 110],
    [75, -470, 8, 8, 50],
    [55, -550, 16, 14, 80],
    [70, -630, 10, 10, 95],
    [85, -710, 12, 12, 75],
    [60, -790, 14, 14, 105],
    [75, -870, 10, 10, 60],
  ] as readonly (readonly [number, number, number, number, number])[],
} as const;

/** カメラ設定 */
export const CAMERA = {
  /** 視野角 */
  FOV: 75,
  /** ニアクリップ */
  NEAR: 0.1,
  /** ファークリップ */
  FAR: 2000,
  /** 追従カメラのオフセット */
  FOLLOW_OFFSET: { x: 0, y: 5, z: 15 },
} as const;
