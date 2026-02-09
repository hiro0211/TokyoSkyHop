/**
 * Tokyo Sky Hop - MissionManager コンポーネント
 * Canvas内でリング・ビル・衝突判定をまとめて管理する。
 * チャンクベースの動的ワールド生成に対応。
 */

import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Ring } from '../../components/world/Ring';
import { useCollisionDetection } from './useCollisionDetection';
import { useChunkManager, type BuildingData, type RingData } from '../world/useChunkManager';
import { useGameStore } from '../../stores/useGameStore';

// ビルのカラーパレット（東京のビル風）
const BUILDING_COLORS = [
  '#4a4a5a',
  '#5a5a6a',
  '#3a3a4a',
  '#6a6a7a',
  '#505060',
];

interface MissionManagerProps {
  aircraftRef: React.RefObject<THREE.Group | null>;
}

// GC回避用
const _pos = new THREE.Vector3();

/** 単一ビルメッシュ */
function BuildingMesh({ b, colorIndex }: { b: BuildingData; colorIndex: number }) {
  const color = BUILDING_COLORS[colorIndex % BUILDING_COLORS.length];
  return (
    <group position={[b.x, b.height / 2, b.z]}>
      {/* ビル本体 */}
      <mesh>
        <boxGeometry args={[b.width, b.height, b.depth]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {/* 屋上のアクセント */}
      <mesh position={[0, b.height / 2 + 0.1, 0]}>
        <boxGeometry args={[b.width + 0.2, 0.2, b.depth + 0.2]} />
        <meshStandardMaterial color="#888899" />
      </mesh>
    </group>
  );
}

export function MissionManager({ aircraftRef }: MissionManagerProps) {
  const passedRings = useGameStore((s) => s.passedRings);
  const status = useGameStore((s) => s.status);
  const { checkCollisions } = useCollisionDetection();
  const { updateChunks, resetChunks } = useChunkManager();

  // アクティブなビル・リングをstateで保持（レンダリング用）
  const [activeBuildings, setActiveBuildings] = useState<BuildingData[]>([]);
  const [activeRings, setActiveRings] = useState<RingData[]>([]);

  // 前フレームの配列参照を保持してReact再レンダリングを制御
  const prevBuildingsRef = useRef<BuildingData[]>([]);
  const prevRingsRef = useRef<RingData[]>([]);

  // ゲームリセット検知
  const prevStatusRef = useRef(status);
  if (prevStatusRef.current !== 'playing' && status === 'playing') {
    resetChunks();
  }
  prevStatusRef.current = status;

  // 毎フレーム衝突判定 + チャンク更新
  useFrame((_state, delta) => {
    if (status !== 'playing') return;

    const aircraft = aircraftRef.current;
    if (!aircraft) return;

    _pos.copy(aircraft.position);

    // チャンク更新（新規生成/破棄）
    const { buildings, rings } = updateChunks(_pos.z);

    // キャッシュ参照が変わった時のみReactのstateを更新（毎フレーム再レンダリング防止）
    if (buildings !== prevBuildingsRef.current) {
      prevBuildingsRef.current = buildings;
      setActiveBuildings(buildings);
    }
    if (rings !== prevRingsRef.current) {
      prevRingsRef.current = rings;
      setActiveRings(rings);
    }

    // 衝突判定（動的配列を渡す）
    checkCollisions(_pos, delta, buildings, rings);
  });

  return (
    <>
      {/* ビル群（動的生成） */}
      {activeBuildings.map((b, i) => (
        <BuildingMesh key={b.id} b={b} colorIndex={i} />
      ))}

      {/* リング群（動的生成） */}
      {activeRings.map((ring) => (
        <Ring
          key={ring.id}
          position={ring.position}
          rotation={ring.rotation}
          passed={passedRings.has(ring.id)}
        />
      ))}
    </>
  );
}
