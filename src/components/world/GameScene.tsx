/**
 * Tokyo Sky Hop - GameScene コンポーネント (Container)
 * R3F Canvasを配置し、3Dシーン全体を管理する。
 * Aircraft、Ground、照明、カメラ、MissionManagerを統合する。
 * エリアシステムによる動的sky/fog色の遷移に対応。
 */

import React, { useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber/native';
import * as THREE from 'three';
import { Aircraft } from './Aircraft';
import { Ground } from './Ground';
import { useFlightControls } from '../../features/flight/useFlightControls';
import { MissionManager } from '../../features/mission/MissionManager';
import { CAMERA, AIRCRAFT, AREA_THEMES } from '../../utils/constants';
import { useGameStore } from '../../stores/useGameStore';
import type { JoystickInput } from '../../utils/types';

/** 動的空色・フォグを管理するコンポーネント */
function DynamicEnvironment() {
  const { scene } = useThree();
  const currentColorRef = useRef(new THREE.Color(AREA_THEMES[0].skyColor));
  const currentFogColorRef = useRef(new THREE.Color(AREA_THEMES[0].fogColor));
  const currentFogNearRef = useRef(AREA_THEMES[0].fogNear);
  const currentFogFarRef = useRef(AREA_THEMES[0].fogFar);

  useFrame((_, delta) => {
    const areaName = useGameStore.getState().currentArea;
    const area = AREA_THEMES.find((a) => a.name === areaName) ?? AREA_THEMES[0];

    const targetSky = new THREE.Color(area.skyColor);
    const targetFog = new THREE.Color(area.fogColor);

    // 滑らかな色遷移
    const lerpSpeed = delta * 0.8;
    currentColorRef.current.lerp(targetSky, lerpSpeed);
    currentFogColorRef.current.lerp(targetFog, lerpSpeed);
    currentFogNearRef.current += (area.fogNear - currentFogNearRef.current) * lerpSpeed;
    currentFogFarRef.current += (area.fogFar - currentFogFarRef.current) * lerpSpeed;

    // シーンに適用
    scene.background = currentColorRef.current.clone();
    scene.fog = new THREE.Fog(
      currentFogColorRef.current.clone(),
      currentFogNearRef.current,
      currentFogFarRef.current
    );
  });

  return null;
}

interface SceneContentProps {
  onFlightControlsReady: (updateInput: (input: JoystickInput) => void) => void;
}

/** シーン内部コンポーネント（Canvas内で使用） */
function SceneContent({ onFlightControlsReady }: SceneContentProps) {
  const { aircraftRef, updateInput } = useFlightControls();

  React.useEffect(() => {
    onFlightControlsReady(updateInput);
  }, [updateInput, onFlightControlsReady]);

  return (
    <>
      {/* 照明 */}
      <ambientLight intensity={0.6} />
      <directionalLight position={[50, 100, 50]} intensity={1.0} />
      <pointLight position={[0, 100, 0]} intensity={0.3} />

      {/* 初期値（DynamicEnvironmentが毎フレーム上書きする） */}
      <color attach="background" args={[AREA_THEMES[0].skyColor]} />
      <fog attach="fog" args={[AREA_THEMES[0].fogColor, AREA_THEMES[0].fogNear, AREA_THEMES[0].fogFar]} />

      {/* 動的環境（sky/fog色の遷移） */}
      <DynamicEnvironment />

      {/* 機体 */}
      <Aircraft ref={aircraftRef} />

      {/* 地面（機体追従型の無限地面・エリア対応） */}
      <Ground aircraftRef={aircraftRef} />

      {/* ミッション管理（リング・ビル・衝突判定） */}
      <MissionManager aircraftRef={aircraftRef} />
    </>
  );
}

interface GameSceneProps {
  onFlightControlsReady: (updateInput: (input: JoystickInput) => void) => void;
}

export function GameScene({ onFlightControlsReady }: GameSceneProps) {
  return (
    <Canvas
      camera={{
        fov: CAMERA.FOV,
        near: CAMERA.NEAR,
        far: CAMERA.FAR,
        position: [0, AIRCRAFT.INITIAL_ALTITUDE + 5, 15],
      }}
      style={{ flex: 1 }}
    >
      <SceneContent onFlightControlsReady={onFlightControlsReady} />
    </Canvas>
  );
}
