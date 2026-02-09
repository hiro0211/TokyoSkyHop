/**
 * Tokyo Sky Hop - Ground コンポーネント
 * 機体に追従する無限地面。useFrameでZ座標を同期する。
 */

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface GroundProps {
  /** 機体の参照（追従用） */
  aircraftRef: React.RefObject<THREE.Group | null>;
  /** 地面のサイズ */
  size?: number;
}

export function Ground({ aircraftRef, size = 4000 }: GroundProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  // 機体のZ座標に追従して地面を移動させる（無限スクロール）
  useFrame(() => {
    const aircraft = aircraftRef.current;
    const mesh = meshRef.current;
    if (!aircraft || !mesh) return;

    mesh.position.z = aircraft.position.z;
  });

  return (
    <mesh
      ref={meshRef}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, 0]}
    >
      <planeGeometry args={[size, size, 50, 50]} />
      <meshStandardMaterial color="#2d5016" wireframe={false} />
    </mesh>
  );
}
