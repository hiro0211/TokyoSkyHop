/**
 * Tokyo Sky Hop - Ring コンポーネント
 * 空中に浮かぶリング。通過するとスコア加算。
 * 通過済みリングは色と透明度が変わる。
 */

import React, { useMemo } from 'react';
import * as THREE from 'three';
import { RING } from '../../utils/constants';

interface RingProps {
  position: readonly [number, number, number];
  rotation: readonly [number, number, number];
  passed: boolean;
}

// 通過前後の色
const ACTIVE_COLOR = '#FFD700';
const PASSED_COLOR = '#555555';

export function Ring({ position, rotation, passed }: RingProps) {
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: passed ? PASSED_COLOR : ACTIVE_COLOR,
        emissive: passed ? '#000000' : '#FF8C00',
        emissiveIntensity: passed ? 0 : 0.4,
        transparent: passed,
        opacity: passed ? 0.3 : 1,
        side: THREE.DoubleSide,
      }),
    [passed]
  );

  return (
    <group
      position={[position[0], position[1], position[2]]}
      rotation={[rotation[0], rotation[1], rotation[2]]}
    >
      <mesh material={material}>
        <torusGeometry args={[RING.RADIUS, RING.TUBE, 16, 32]} />
      </mesh>
    </group>
  );
}
