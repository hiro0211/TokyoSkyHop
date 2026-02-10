/**
 * Tokyo Sky Hop - フライト制御フック
 * 仮想ジョイスティックの入力値から機体のposition/rotationを計算する。
 * 物理エンジンは使わず、簡易的な速度ベクトルと回転で実装。
 */

import { useRef, useCallback } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { JoystickInput, AircraftState } from '../../utils/types';
import { AIRCRAFT, MAP_BOUNDS, CAMERA } from '../../utils/constants';
import { useGameStore } from '../../stores/useGameStore';

/** useFlightControlsの戻り値 */
interface FlightControlsResult {
  /** 機体の参照（Object3Dにアタッチ） */
  aircraftRef: React.RefObject<THREE.Group | null>;
  /** 現在の機体状態 */
  state: React.RefObject<AircraftState>;
  /** ジョイスティック入力を更新する */
  updateInput: (input: JoystickInput) => void;
}

// フレーム毎のGC回避：再利用する一時オブジェクト
const _forward = new THREE.Vector3();
const _quaternion = new THREE.Quaternion();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');
const _cameraOffset = new THREE.Vector3();
const _cameraTarget = new THREE.Vector3();

/**
 * フライト制御カスタムフック
 * useFrameで毎フレーム機体の位置・回転・カメラ追従・タイマーを更新する
 */
export function useFlightControls(): FlightControlsResult {
  const aircraftRef = useRef<THREE.Group | null>(null);
  const { camera } = useThree();

  const inputRef = useRef<JoystickInput>({ horizontal: 0, vertical: 0 });

  const stateRef = useRef<AircraftState>({
    position: new THREE.Vector3(0, AIRCRAFT.INITIAL_ALTITUDE, 0),
    rotation: new THREE.Euler(0, 0, 0, 'YXZ'),
    velocity: new THREE.Vector3(0, 0, -AIRCRAFT.BASE_SPEED),
    speed: AIRCRAFT.BASE_SPEED,
  });

  const updateInput = useCallback((input: JoystickInput) => {
    inputRef.current = input;
  }, []);

  useFrame((_rootState, delta) => {
    const aircraft = aircraftRef.current;
    if (!aircraft) return;

    const clampedDelta = Math.min(delta, 0.05);

    // --- ゲーム状態チェック（H-1: ポーズ中は停止） ---
    const gameState = useGameStore.getState();
    if (gameState.status !== 'playing') return;

    // --- タイマー更新（C-2: updateTimeをフレーム毎に呼ぶ） ---
    gameState.updateTime(clampedDelta);

    const input = inputRef.current;
    const state = stateRef.current;

    // --- スピード計算：コンボブースト + マニュアルブースト ---
    // コンボによる最低速度の底上げ
    const comboBaseSpeed = AIRCRAFT.BASE_SPEED + gameState.speedBoostLevel * AIRCRAFT.COMBO_SPEED_BOOST;
    
    // マニュアルブーストによる速度範囲（最低速度～最大速度）
    const minSpeed = Math.min(comboBaseSpeed, AIRCRAFT.MAX_SPEED);
    const speedRange = AIRCRAFT.MAX_SPEED - minSpeed;
    const targetSpeed = minSpeed + speedRange * gameState.manualBoost;
    
    const speedSmooth = 1 - Math.exp(-2.0 * clampedDelta);
    state.speed = THREE.MathUtils.lerp(state.speed, targetSpeed, speedSmooth);
    
    // 現在の速度をストアに反映（HUD表示用）
    gameState.setCurrentSpeed(state.speed);

    // --- 回転の更新（H-2: フレームレート独立の指数減衰） ---
    const pitchSmooth = 1 - Math.exp(-3.0 * clampedDelta);
    const rollSmooth = 1 - Math.exp(-4.0 * clampedDelta);

    // ピッチ: 垂直入力で機首上げ下げ
    const targetPitch = -input.vertical * AIRCRAFT.MAX_PITCH;
    state.rotation.x = THREE.MathUtils.lerp(
      state.rotation.x,
      targetPitch,
      pitchSmooth
    );

    // ヨー: 水平入力で左右旋回
    state.rotation.y -= input.horizontal * AIRCRAFT.YAW_RATE * clampedDelta;

    // ロール: 旋回時に自然な傾き
    const targetRoll = -input.horizontal * AIRCRAFT.MAX_ROLL;
    state.rotation.z = THREE.MathUtils.lerp(
      state.rotation.z,
      targetRoll,
      rollSmooth
    );

    // --- 速度ベクトルの計算（M-4: オブジェクト再利用） ---
    _forward.set(0, 0, -1);
    _euler.set(state.rotation.x, state.rotation.y, 0, 'YXZ');
    _quaternion.setFromEuler(_euler);
    _forward.applyQuaternion(_quaternion);
    _forward.multiplyScalar(state.speed);

    state.velocity.copy(_forward);

    // --- 位置の更新 ---
    state.position.x += state.velocity.x * clampedDelta;
    state.position.y += state.velocity.y * clampedDelta;
    state.position.z += state.velocity.z * clampedDelta;

    // --- マップ境界のクランプ（X/Yのみ。Z軸は無限スクロール） ---
    state.position.x = THREE.MathUtils.clamp(
      state.position.x,
      MAP_BOUNDS.X_MIN,
      MAP_BOUNDS.X_MAX
    );
    state.position.y = THREE.MathUtils.clamp(
      state.position.y,
      MAP_BOUNDS.Y_MIN,
      MAP_BOUNDS.Y_MAX
    );

    // --- Object3Dに適用 ---
    aircraft.position.copy(state.position);
    aircraft.rotation.set(
      state.rotation.x,
      state.rotation.y,
      state.rotation.z,
      'YXZ'
    );

    // --- カメラ追従（C-1: FollowCamera） ---
    // 機体の後方にオフセットを適用（ヨー回転のみ考慮）
    _cameraOffset.set(
      CAMERA.FOLLOW_OFFSET.x,
      CAMERA.FOLLOW_OFFSET.y,
      CAMERA.FOLLOW_OFFSET.z
    );
    _euler.set(0, state.rotation.y, 0, 'YXZ');
    _quaternion.setFromEuler(_euler);
    _cameraOffset.applyQuaternion(_quaternion);

    _cameraTarget.copy(state.position).add(_cameraOffset);

    // カメラ位置をスムーズに追従
    const camSmooth = 1 - Math.exp(-5.0 * clampedDelta);
    camera.position.lerp(_cameraTarget, camSmooth);
    camera.lookAt(state.position);
  });

  return { aircraftRef, state: stateRef, updateInput };
}
