/**
 * Tokyo Sky Hop - Buildings コンポーネント
 * 東京風のビル群を描画する。衝突判定とニアミスボーナスの対象。
 * パフォーマンスのためにビルごとに個別メッシュとして描画。
 */

import React, { useMemo } from 'react';
import * as THREE from 'three';
import { BUILDING } from '../../utils/constants';

// ビルのカラーパレット（東京のビル風）
const BUILDING_COLORS = [
  '#4a4a5a',
  '#5a5a6a',
  '#3a3a4a',
  '#6a6a7a',
  '#505060',
];

interface BuildingMeshProps {
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  colorIndex: number;
}

function BuildingMesh({ x, z, width, depth, height, colorIndex }: BuildingMeshProps) {
  const color = BUILDING_COLORS[colorIndex % BUILDING_COLORS.length];

  return (
    <group position={[x, height / 2, z]}>
      {/* ビル本体 */}
      <mesh>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {/* 屋上のアクセント（明るいライン） */}
      <mesh position={[0, height / 2 + 0.1, 0]}>
        <boxGeometry args={[width + 0.2, 0.2, depth + 0.2]} />
        <meshStandardMaterial color="#888899" />
      </mesh>
    </group>
  );
}

export function Buildings() {
  const buildings = useMemo(
    () =>
      BUILDING.PLACEMENTS.map((placement, i) => ({
        x: placement[0],
        z: placement[1],
        width: placement[2],
        depth: placement[3],
        height: placement[4],
        colorIndex: i,
      })),
    []
  );

  return (
    <group>
      {buildings.map((b, i) => (
        <BuildingMesh key={i} {...b} />
      ))}
    </group>
  );
}
