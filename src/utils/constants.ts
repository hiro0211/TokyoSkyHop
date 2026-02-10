/**
 * Tokyo Sky Hop - 定数定義
 * 機体パラメータ、マップ境界、ゲーム設定の定数
 */

import type { AreaTheme } from './types';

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
  /** ニアミスレベル別スコア */
  NEAR_MISS_SCORES: {
    near_miss: 50,
    close_call: 150,
    death_graze: 500,
  } as Record<string, number>,
  /** コンボタイマーの基礎値（秒） */
  COMBO_TIMEOUT_BASE: 10.0,
  /** コンボタイマーの最小値（秒） */
  COMBO_TIMEOUT_MIN: 3.0,
  /** コンボ1つあたりのタイマー減少値（秒） */
  COMBO_TIMEOUT_DECAY: 0.3,
  /** コンボマスターボーナスの閾値 */
  COMBO_MASTER_THRESHOLD: 20,
  /** コンボマスターボーナスのスコア */
  COMBO_MASTER_BONUS: 1000,
  /** コンボマスターボーナスの判定間隔（秒） */
  COMBO_MASTER_INTERVAL: 5.0,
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
  /** ニアミス判定の距離（NEAR MISS: 最も遠い段階） */
  NEAR_MISS_DISTANCE: 10,
  /** CLOSE CALL 判定の距離 */
  CLOSE_CALL_DISTANCE: 6,
  /** DEATH GRAZE 判定の距離 */
  DEATH_GRAZE_DISTANCE: 4,
  /** 衝突判定の距離（ビル半径 + 機体半径） */
  COLLISION_DISTANCE: 1.5,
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

/** チャンクパターン倍率（緊張と緩和のリズム） */
export const CHUNK_PATTERNS = {
  /** 導入: 低密度、リング多め（緩和） */
  intro:  { buildingMul: 0.6, ringMul: 1.5, centerBias: 0.2 },
  /** 上昇: 標準密度（緊張上昇） */
  rising:  { buildingMul: 1.0, ringMul: 1.0, centerBias: 0.3 },
  /** クライマックス: 高密度、リング少（最大緊張） */
  climax:  { buildingMul: 1.4, ringMul: 0.6, centerBias: 0.5 },
  /** 解放: ビルほぼなし、ボーナスリング群（報酬） */
  release: { buildingMul: 0.1, ringMul: 2.5, centerBias: 0.0 },
} as const;

/** チャンクパターンの順序 */
export const CHUNK_PATTERN_ORDER = ['intro', 'rising', 'climax', 'release'] as const;

/** 6つの東京エリアテーマ */
export const AREA_THEMES: AreaTheme[] = [
  {
    name: 'SHIBUYA',
    buildingColors: ['#2d1b4e', '#4a1942', '#1a3a5c', '#5c1a4a', '#0d4f4f', '#3d1f6d'],
    accentColor: '#ff00ff',
    groundColor: '#1a1a2e',
    skyColor: '#1a0a2e',
    fogColor: '#2a1a3e',
    fogNear: 150,
    fogFar: 700,
  },
  {
    name: 'MARUNOUCHI',
    buildingColors: ['#8fa8b8', '#a0b0c0', '#c0c8d0', '#6080a0', '#90a8c0', '#b8c8d8'],
    accentColor: '#d0d8e0',
    groundColor: '#3a3a3a',
    skyColor: '#87CEEB',
    fogColor: '#87CEEB',
    fogNear: 200,
    fogFar: 800,
  },
  {
    name: 'ASAKUSA',
    buildingColors: ['#8b4513', '#a0522d', '#cd853f', '#d2691e', '#b8860b', '#6b3410'],
    accentColor: '#daa520',
    groundColor: '#3d2b1f',
    skyColor: '#ff9966',
    fogColor: '#ffcc99',
    fogNear: 180,
    fogFar: 750,
  },
  {
    name: 'ODAIBA',
    buildingColors: ['#e0e8f0', '#b0d0e8', '#88c8e0', '#60b0d0', '#c0d8e8', '#f0f4f8'],
    accentColor: '#00bfff',
    groundColor: '#2a4a3a',
    skyColor: '#b0e0ff',
    fogColor: '#c0e8ff',
    fogNear: 250,
    fogFar: 900,
  },
  {
    name: 'SHINJUKU',
    buildingColors: ['#3a3a4a', '#4a3a3a', '#5a4a4a', '#4a4a3a', '#3a4a4a', '#5a3a4a'],
    accentColor: '#ff3366',
    groundColor: '#2a2a2a',
    skyColor: '#2a1a3a',
    fogColor: '#3a2a4a',
    fogNear: 120,
    fogFar: 600,
  },
  {
    name: 'ROPPONGI',
    buildingColors: ['#2a2a3a', '#3a3040', '#483848', '#3d3040', '#4a3a4a', '#352838'],
    accentColor: '#ffd700',
    groundColor: '#1a1a1a',
    skyColor: '#0a0a2e',
    fogColor: '#1a1a3e',
    fogNear: 150,
    fogFar: 650,
  },
];
