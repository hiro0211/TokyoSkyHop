/**
 * Tokyo Sky Hop - GameScene コンポーネント (Container)
 * R3F Canvasを配置し、3Dシーン全体を管理する。
 * Aircraft、Ground、照明、カメラ、MissionManagerを統合する。
 */

import React from 'react';
import { Canvas } from '@react-three/fiber/native';
import { Aircraft } from './Aircraft';
import { Ground } from './Ground';
import { useFlightControls } from '../../features/flight/useFlightControls';
import { MissionManager } from '../../features/mission/MissionManager';
import { CAMERA, AIRCRAFT } from '../../utils/constants';
import type { JoystickInput } from '../../utils/types';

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

      {/* 空の色 + フォグ */}
      <color attach="background" args={['#87CEEB']} />
      <fog attach="fog" args={['#87CEEB', 200, 800]} />

      {/* 機体 */}
      <Aircraft ref={aircraftRef} />

      {/* 地面（機体追従型の無限地面） */}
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
