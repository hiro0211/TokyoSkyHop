/**
 * Tokyo Sky Hop - 共通型定義
 * ゲーム全体で使用するインターフェースと型を定義
 */

import * as THREE from 'three';

/** 3D空間上の位置 */
export interface Position {
  x: number;
  y: number;
  z: number;
}

/** 3D空間上の回転（オイラー角: ラジアン） */
export interface Rotation {
  /** ピッチ（機首上げ下げ） */
  pitch: number;
  /** ヨー（左右旋回） */
  yaw: number;
  /** ロール（横転） */
  roll: number;
}

/** ゲームの状態 */
export type GameStatus = 'menu' | 'difficulty_select' | 'playing' | 'paused' | 'result';

/** ミッションの種類 */
export type MissionType = 'ring' | 'timeattack' | 'freeflight';

/** リングチャレンジの選択可能な難易度 */
export type ChallengeDifficulty = 'EASY' | 'NORMAL' | 'HARD' | 'INSANE';

/** ミッション情報 */
export interface Mission {
  id: string;
  type: MissionType;
  name: string;
  description: string;
  timeLimitSec: number;
}

/** ジョイスティック入力値（-1.0 ~ 1.0） */
export interface JoystickInput {
  /** 水平方向（左: -1, 右: 1） */
  horizontal: number;
  /** 垂直方向（下: -1, 上: 1） */
  vertical: number;
}

/** 機体の状態 */
export interface AircraftState {
  position: THREE.Vector3;
  rotation: THREE.Euler;
  velocity: THREE.Vector3;
  speed: number;
}

/** ニアミスのレベル（距離が近いほど高レベル） */
export type NearMissLevel = 'near_miss' | 'close_call' | 'death_graze';

/** チャンクパターン（緊張と緩和のリズム） */
export type ChunkPattern = 'intro' | 'rising' | 'climax' | 'release';

/** エリアテーマ定義 */
export interface AreaTheme {
  name: string;
  buildingColors: string[];
  accentColor: string;
  groundColor: string;
  skyColor: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
}

/** 画質設定 */
export type QualityPreset = 'performance' | 'balanced' | 'quality';

/** ゲーム設定 */
export interface GameSettings {
  /** 音量 (0.0 ~ 1.0) */
  volume: number;
  /** 操作感度 (0.1 ~ 2.0) */
  sensitivity: number;
  /** 画質プリセット */
  quality: QualityPreset;
}
