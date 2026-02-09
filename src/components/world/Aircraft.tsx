/**
 * Tokyo Sky Hop - Aircraft コンポーネント (Presentational)
 * ロジックを持たず、propsで受け取った位置と回転を表示するだけの機体モデル。
 * 現段階ではConeGeometryのダミーモデルを使用。
 * 将来的にはGLBモデルに差し替え可能。
 */

import React, { forwardRef } from 'react';
import * as THREE from 'three';
import { AIRCRAFT } from '../../utils/constants';

interface AircraftProps {
  /** 機体の色 */
  color?: string;
}

/**
 * 機体の3Dモデル（Presentational Component）
 * refでTHREE.Groupへの参照を外部から受け取る
 * C-3: 初期位置を直接設定してマウント時の位置ズレを防ぐ
 */
export const Aircraft = forwardRef<THREE.Group, AircraftProps>(
  function Aircraft({ color = '#e74c3c' }, ref) {
    return (
      <group ref={ref} position={[0, AIRCRAFT.INITIAL_ALTITUDE, 0]}>
        {/* 機体本体（コーン）: M-2修正 -PI/2で先端を-Z方向（前進方向）に向ける */}
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.5, 2, 8]} />
          <meshStandardMaterial color={color} />
        </mesh>

        {/* 主翼（左右の薄い板） */}
        <mesh position={[0, 0, 0.3]}>
          <boxGeometry args={[3, 0.05, 0.6]} />
          <meshStandardMaterial color={color} />
        </mesh>

        {/* 尾翼（垂直） */}
        <mesh position={[0, 0.3, 0.9]}>
          <boxGeometry args={[0.05, 0.5, 0.4]} />
          <meshStandardMaterial color={color} />
        </mesh>

        {/* 尾翼（水平） */}
        <mesh position={[0, 0, 0.9]}>
          <boxGeometry args={[1, 0.05, 0.3]} />
          <meshStandardMaterial color={color} />
        </mesh>
      </group>
    );
  }
);
