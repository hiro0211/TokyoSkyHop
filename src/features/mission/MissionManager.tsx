/**
 * Tokyo Sky Hop - MissionManager コンポーネント
 * Canvas内でリング・ビル・衝突判定をまとめて管理する。
 * チャンクベースの動的ワールド生成に対応。
 * エリアシステムによるビルカラーの動的変更に対応。
 */

import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Ring } from '../../components/world/Ring';
import { useCollisionDetection } from './useCollisionDetection';
import { useChunkManager, type BuildingData, type RingData } from '../world/useChunkManager';
import { useGameStore } from '../../stores/useGameStore';
import { AREA_THEMES } from '../../utils/constants';

interface MissionManagerProps {
  aircraftRef: React.RefObject<THREE.Group | null>;
}

// GC回避用
const _pos = new THREE.Vector3();

/** 単一ビルメッシュ（エリア別カラー対応） */
function BuildingMesh({ b, areaIndex }: { b: BuildingData; areaIndex: number }) {
  const area = AREA_THEMES[areaIndex] ?? AREA_THEMES[0];
  const color = area.buildingColors[b.colorIndex % area.buildingColors.length];
  return (
    <group position={[b.x, b.height / 2, b.z]}>
      {/* ビル本体 */}
      <mesh>
        <boxGeometry args={[b.width, b.height, b.depth]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {/* 屋上のアクセント（エリアのアクセントカラー） */}
      <mesh position={[0, b.height / 2 + 0.1, 0]}>
        <boxGeometry args={[b.width + 0.2, 0.2, b.depth + 0.2]} />
        <meshStandardMaterial color={area.accentColor} />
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
  const [currentAreaIndex, setCurrentAreaIndex] = useState(0);

  // 前フレームの配列参照を保持してReact再レンダリングを制御
  const prevBuildingsRef = useRef<BuildingData[]>([]);
  const prevRingsRef = useRef<RingData[]>([]);
  const prevAreaIndexRef = useRef(0);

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
    const { buildings, rings, areaIndex } = updateChunks(_pos.z);

    // キャッシュ参照が変わった時のみReactのstateを更新（毎フレーム再レンダリング防止）
    if (buildings !== prevBuildingsRef.current) {
      prevBuildingsRef.current = buildings;
      setActiveBuildings(buildings);
    }
    if (rings !== prevRingsRef.current) {
      prevRingsRef.current = rings;
      setActiveRings(rings);
    }
    if (areaIndex !== prevAreaIndexRef.current) {
      prevAreaIndexRef.current = areaIndex;
      setCurrentAreaIndex(areaIndex);
      // ゲームストアにもエリア名を反映
      const areaName = AREA_THEMES[areaIndex]?.name ?? 'SHIBUYA';
      useGameStore.getState().setCurrentArea(areaName);
    }

    // 衝突判定（動的配列を渡す）
    checkCollisions(_pos, delta, buildings, rings);
  });

  return (
    <>
      {/* ビル群（動的生成・エリア別カラー） */}
      {activeBuildings.map((b) => (
        <BuildingMesh key={b.id} b={b} areaIndex={currentAreaIndex} />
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
