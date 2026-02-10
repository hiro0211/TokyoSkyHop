/**
 * Tokyo Sky Hop - 衝突判定フック
 * リング通過判定、ビル衝突判定、段階的ニアミスボーナス判定を行う。
 * useFrameから呼ばれる純関数として実装。
 * 動的に生成されたビル・リング配列を受け取る。
 */

import { useRef, useCallback } from 'react';
import * as THREE from 'three';
import { RING, BUILDING } from '../../utils/constants';
import { useGameStore } from '../../stores/useGameStore';
import type { NearMissLevel } from '../../utils/types';
import type { BuildingData, RingData } from '../world/useChunkManager';

// GC回避用の一時オブジェクト
const _ringPos = new THREE.Vector3();
const _aircraftPos = new THREE.Vector3();
const _diff = new THREE.Vector3();

/** ニアミスフラッシュ時間（レベル別） */
const NEAR_MISS_FLASH_DURATION: Record<NearMissLevel, number> = {
  near_miss: 0.8,
  close_call: 1.0,
  death_graze: 1.2,
};

/** ニアミス判定済みビルを追跡（フレームごとの重複防止） */
interface NearMissState {
  /** 直近でニアミスしたビルのID */
  activeNearMiss: Set<string>;
  /** ニアミスフラッシュ解除タイマー */
  flashTimer: number;
}

export function useCollisionDetection() {
  const nearMissState = useRef<NearMissState>({
    activeNearMiss: new Set(),
    flashTimer: 0,
  });

  /**
   * フレーム毎の衝突判定を実行する
   * 動的ビル・リング配列を引数で受け取る
   */
  const checkCollisions = useCallback(
    (
      aircraftPosition: THREE.Vector3,
      delta: number,
      buildings: BuildingData[],
      rings: RingData[]
    ) => {
      const store = useGameStore.getState();
      if (store.status !== 'playing') return;

      _aircraftPos.copy(aircraftPosition);
      const nmState = nearMissState.current;

      // --- リング通過判定 ---
      for (let i = 0; i < rings.length; i++) {
        const ring = rings[i];
        if (store.passedRings.has(ring.id)) continue;

        _ringPos.set(ring.position[0], ring.position[1], ring.position[2]);
        const dist = _aircraftPos.distanceTo(_ringPos);

        if (dist < RING.PASS_DISTANCE) {
          store.passRing(ring.id);
        }
      }

      // --- ビル衝突 & 段階的ニアミス判定 ---
      const newActiveNearMiss = new Set<string>();

      for (let i = 0; i < buildings.length; i++) {
        const b = buildings[i];

        // 機体がビルの高さ範囲外なら判定スキップ
        if (_aircraftPos.y > b.height + 5 || _aircraftPos.y < -3) continue;

        // XZ平面での距離（ビル中心からの距離）
        _diff.set(
          _aircraftPos.x - b.x,
          0,
          _aircraftPos.z - b.z
        );

        // 矩形の最も近い点までの距離（AABB）
        const halfW = b.width / 2;
        const halfD = b.depth / 2;
        const clampedX = THREE.MathUtils.clamp(_diff.x, -halfW, halfW);
        const clampedZ = THREE.MathUtils.clamp(_diff.z, -halfD, halfD);
        const closestDist = Math.sqrt(
          (_diff.x - clampedX) ** 2 + (_diff.z - clampedZ) ** 2
        );

        // 衝突判定 → ゲームオーバー
        if (closestDist < BUILDING.COLLISION_DISTANCE) {
          store.setCrashed();
          return;
        }

        // 段階的ニアミス判定（近い順にチェック）
        if (closestDist < BUILDING.NEAR_MISS_DISTANCE && closestDist >= BUILDING.COLLISION_DISTANCE) {
          let level: NearMissLevel;
          if (closestDist < BUILDING.DEATH_GRAZE_DISTANCE) {
            level = 'death_graze';
          } else if (closestDist < BUILDING.CLOSE_CALL_DISTANCE) {
            level = 'close_call';
          } else {
            level = 'near_miss';
          }

          newActiveNearMiss.add(b.id);
          // 新規ニアミスの場合のみボーナス
          if (!nmState.activeNearMiss.has(b.id)) {
            store.triggerNearMiss(level);
            nmState.flashTimer = NEAR_MISS_FLASH_DURATION[level];
          }
        }
      }

      nmState.activeNearMiss = newActiveNearMiss;

      // ニアミスフラッシュタイマー
      if (nmState.flashTimer > 0) {
        nmState.flashTimer -= delta;
        if (nmState.flashTimer <= 0) {
          store.clearNearMissFlash();
        }
      }
    },
    []
  );

  return { checkCollisions };
}
