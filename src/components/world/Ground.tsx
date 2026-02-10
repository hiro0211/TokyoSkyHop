/**
 * Tokyo Sky Hop - Ground コンポーネント
 * 機体に追従する無限地面。useFrameでZ座標を同期する。
 * エリアシステムに連動して地面色を滑らかに遷移させる。
 */

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../stores/useGameStore';
import { AREA_THEMES } from '../../utils/constants';

interface GroundProps {
  /** 機体の参照（追従用） */
  aircraftRef: React.RefObject<THREE.Group | null>;
  /** 地面のサイズ */
  size?: number;
}

export function Ground({ aircraftRef, size = 4000 }: GroundProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const currentColorRef = useRef(new THREE.Color(AREA_THEMES[0].groundColor));

  // 機体のZ座標に追従して地面を移動させる（無限スクロール）+ エリア別地面色
  useFrame(() => {
    const aircraft = aircraftRef.current;
    const mesh = meshRef.current;
    if (!aircraft || !mesh) return;

    mesh.position.z = aircraft.position.z;

    // エリアに応じて地面色を滑らかに遷移
    const areaName = useGameStore.getState().currentArea;
    const area = AREA_THEMES.find((a) => a.name === areaName) ?? AREA_THEMES[0];
    const targetColor = new THREE.Color(area.groundColor);
    currentColorRef.current.lerp(targetColor, 0.02);

    const material = mesh.material as THREE.MeshStandardMaterial;
    material.color.copy(currentColorRef.current);
  });

  return (
    <mesh
      ref={meshRef}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, 0]}
    >
      <planeGeometry args={[size, size, 50, 50]} />
      <meshStandardMaterial color={AREA_THEMES[0].groundColor} wireframe={false} />
    </mesh>
  );
}
