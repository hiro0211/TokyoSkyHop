/**
 * Tokyo Sky Hop - チャンクマネージャー
 * 機体の進行方向に応じてビル・リングを動的生成/破棄する。
 * シード付き疑似乱数で同じチャンクIndexなら同じ配置を再現する。
 */

import { useRef, useCallback } from 'react';
import { CHUNK, BUILDING } from '../../utils/constants';
import { getDifficultyForScore } from '../../utils/difficulty';
import { useGameStore } from '../../stores/useGameStore';

// --- 型定義 ---

export interface BuildingData {
  id: string;
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
}

export interface RingData {
  id: string;
  position: [number, number, number];
  rotation: [number, number, number];
}

interface ChunkData {
  index: number;
  buildings: BuildingData[];
  rings: RingData[];
}

// --- シード付き疑似乱数（mulberry32） ---

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** min以上max未満のランダムな浮動小数点 */
function randRange(rng: () => number, min: number, max: number): number {
  return min + rng() * (max - min);
}

// --- チャンク生成ロジック ---

function generateChunk(chunkIndex: number, score: number): ChunkData {
  const rng = mulberry32(chunkIndex * 73856093);
  const difficulty = getDifficultyForScore(score);

  // チャンクのZ範囲: [zStart, zEnd] （-Z方向に進むのでzStart > zEnd）
  const zStart = -(chunkIndex * CHUNK.SIZE);
  const zEnd = -(chunkIndex * CHUNK.SIZE + CHUNK.SIZE);

  // --- ビル生成 ---
  const buildingCount = difficulty.buildingsPerChunk;
  const buildings: BuildingData[] = [];

  // Z方向のスペーシング（密度倍率で狭める）
  const availableZ = CHUNK.SIZE / difficulty.buildingDensityMultiplier;
  const halfLeft = Math.ceil(buildingCount / 2);
  const halfRight = buildingCount - halfLeft;

  // 左側ビル
  for (let i = 0; i < halfLeft; i++) {
    const zFrac = (i + 0.5) / halfLeft;
    const z = zStart - zFrac * availableZ + randRange(rng, -10, 10);
    buildings.push({
      id: `c${chunkIndex}_bL${i}`,
      x: randRange(rng, CHUNK.BUILDING_X_LEFT_MIN, CHUNK.BUILDING_X_LEFT_MAX),
      z,
      width: randRange(rng, CHUNK.BUILDING_SIZE_MIN, CHUNK.BUILDING_SIZE_MAX),
      depth: randRange(rng, CHUNK.BUILDING_SIZE_MIN, CHUNK.BUILDING_SIZE_MAX),
      height: randRange(rng, CHUNK.BUILDING_HEIGHT_MIN, CHUNK.BUILDING_HEIGHT_MAX),
    });
  }

  // 右側ビル
  for (let i = 0; i < halfRight; i++) {
    const zFrac = (i + 0.5) / halfRight;
    const z = zStart - zFrac * availableZ + randRange(rng, -10, 10);
    buildings.push({
      id: `c${chunkIndex}_bR${i}`,
      x: randRange(rng, CHUNK.BUILDING_X_RIGHT_MIN, CHUNK.BUILDING_X_RIGHT_MAX),
      z,
      width: randRange(rng, CHUNK.BUILDING_SIZE_MIN, CHUNK.BUILDING_SIZE_MAX),
      depth: randRange(rng, CHUNK.BUILDING_SIZE_MIN, CHUNK.BUILDING_SIZE_MAX),
      height: randRange(rng, CHUNK.BUILDING_HEIGHT_MIN, CHUNK.BUILDING_HEIGHT_MAX),
    });
  }

  // --- リング生成 ---
  const ringCount = difficulty.ringsPerChunk;
  const rings: RingData[] = [];

  for (let i = 0; i < ringCount; i++) {
    const zFrac = (i + 0.5) / ringCount;
    const z = zStart - zFrac * CHUNK.SIZE;
    rings.push({
      id: `c${chunkIndex}_r${i}`,
      position: [
        randRange(rng, -CHUNK.RING_X_RANGE, CHUNK.RING_X_RANGE),
        randRange(rng, CHUNK.RING_Y_MIN, CHUNK.RING_Y_MAX),
        z,
      ],
      rotation: [
        randRange(rng, -0.2, 0.2),
        randRange(rng, -0.6, 0.6),
        0,
      ],
    });
  }

  return { index: chunkIndex, buildings, rings };
}

// --- キャッシュ型 ---

interface CachedResult {
  buildings: BuildingData[];
  rings: RingData[];
}

// --- フック本体 ---

export function useChunkManager() {
  const chunksRef = useRef<Map<number, ChunkData>>(new Map());
  const lastChunkIndexRef = useRef<number>(-999);
  // チャンクが変わらない限り同じ配列参照を返す（React再レンダリング抑制）
  const cachedResultRef = useRef<CachedResult>({ buildings: [], rings: [] });
  const dirtyRef = useRef(true);

  /**
   * 機体のZ座標を受け取り、必要に応じてチャンクを生成/破棄する。
   * チャンク変更がない限りキャッシュ済み配列を返す。
   */
  const updateChunks = useCallback(
    (aircraftZ: number): CachedResult => {
      // 現在のチャンクインデックス（-Z方向に進むのでZ座標を反転）
      const currentChunk = Math.floor(-aircraftZ / CHUNK.SIZE);
      const chunks = chunksRef.current;
      const score = useGameStore.getState().score;

      // チャンクインデックスが変わった時のみ更新処理
      if (currentChunk !== lastChunkIndexRef.current) {
        lastChunkIndexRef.current = currentChunk;
        dirtyRef.current = true;

        // 必要なチャンク範囲
        const minChunk = currentChunk - CHUNK.BEHIND_KEEP;
        const maxChunk = currentChunk + CHUNK.AHEAD_COUNT;

        // 範囲外チャンクを破棄
        for (const [idx] of chunks) {
          if (idx < minChunk || idx > maxChunk) {
            chunks.delete(idx);
          }
        }

        // 新しいチャンクを生成
        for (let i = minChunk; i <= maxChunk; i++) {
          if (i < 0) continue;
          if (!chunks.has(i)) {
            chunks.set(i, generateChunk(i, score));
          }
        }
      }

      // キャッシュが有効ならそのまま返す
      if (!dirtyRef.current) {
        return cachedResultRef.current;
      }

      // キャッシュを再構築
      dirtyRef.current = false;
      const allBuildings: BuildingData[] = [];
      const allRings: RingData[] = [];

      for (const [, chunk] of chunks) {
        allBuildings.push(...chunk.buildings);
        allRings.push(...chunk.rings);
      }

      cachedResultRef.current = { buildings: allBuildings, rings: allRings };
      return cachedResultRef.current;
    },
    []
  );

  /** ゲームリセット時にチャンクをクリア */
  const resetChunks = useCallback(() => {
    chunksRef.current.clear();
    lastChunkIndexRef.current = -999;
    dirtyRef.current = true;
    cachedResultRef.current = { buildings: [], rings: [] };
  }, []);

  return { updateChunks, resetChunks };
}
