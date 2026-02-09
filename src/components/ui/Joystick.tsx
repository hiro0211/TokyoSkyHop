/**
 * Tokyo Sky Hop - Joystick コンポーネント
 * 片手操作用バーチャルジョイスティック。
 * タッチ入力から -1.0 ~ 1.0 の正規化された値を出力する。
 */

import React, { useRef, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  PanResponder,
} from 'react-native';
import type { JoystickInput } from '../../utils/types';

interface JoystickProps {
  /** ジョイスティックの入力値が変化した際のコールバック */
  onInput: (input: JoystickInput) => void;
  /** ジョイスティックのサイズ（直径） */
  size?: number;
}

/** ジョイスティックの最大移動半径 */
const MAX_RADIUS_RATIO = 0.4;

export function Joystick({ onInput, size = 120 }: JoystickProps) {
  const maxRadius = size * MAX_RADIUS_RATIO;
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });

  // 最新のコールバックを常にrefで保持（PanResponderのクロージャ問題を回避）
  const onInputRef = useRef(onInput);
  onInputRef.current = onInput;

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderMove: (_event, gesture) => {
          const dx = Math.max(-maxRadius, Math.min(maxRadius, gesture.dx));
          const dy = Math.max(-maxRadius, Math.min(maxRadius, gesture.dy));

          const horizontal = dx / maxRadius;
          const vertical = -dy / maxRadius; // 上がプラス

          onInputRef.current({ horizontal, vertical });
          setKnobOffset({ x: dx, y: dy });
        },
        onPanResponderRelease: () => {
          onInputRef.current({ horizontal: 0, vertical: 0 });
          setKnobOffset({ x: 0, y: 0 });
        },
        onPanResponderTerminate: () => {
          onInputRef.current({ horizontal: 0, vertical: 0 });
          setKnobOffset({ x: 0, y: 0 });
        },
      }),
    [maxRadius]
  );

  const knobSize = size * 0.4;

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
      ]}
      {...panResponder.panHandlers}
    >
      <View
        style={[
          styles.knob,
          {
            width: knobSize,
            height: knobSize,
            borderRadius: knobSize / 2,
            transform: [
              { translateX: knobOffset.x },
              { translateY: knobOffset.y },
            ],
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  knob: {
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
});
