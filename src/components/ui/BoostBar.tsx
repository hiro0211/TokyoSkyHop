/**
 * Tokyo Sky Hop - BoostBar コンポーネント
 * 縦型スライダーでスピードを制御するブーストバー。
 * 上にスライドするとスピードが上がる。
 */

import React, { useRef, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  PanResponder,
} from 'react-native';

interface BoostBarProps {
  /** ブーストレベルが変化した際のコールバック (0.0 ~ 1.0) */
  onBoostChange: (boost: number) => void;
  /** バーの高さ */
  height?: number;
  /** バーの幅 */
  width?: number;
}

export function BoostBar({ onBoostChange, height = 200, width = 50 }: BoostBarProps) {
  const [boostLevel, setBoostLevel] = useState(0.5); // 初期値は50%

  // 最新のコールバックを常にrefで保持
  const onBoostChangeRef = useRef(onBoostChange);
  onBoostChangeRef.current = onBoostChange;

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (event) => {
          // タッチ開始時、タッチ位置に応じてブーストレベルを設定
          const locationY = event.nativeEvent.locationY;
          const newBoost = Math.max(0, Math.min(1, 1 - locationY / height));
          setBoostLevel(newBoost);
          onBoostChangeRef.current(newBoost);
        },
        onPanResponderMove: (event, gesture) => {
          // スライド中
          const locationY = event.nativeEvent.locationY;
          const newBoost = Math.max(0, Math.min(1, 1 - locationY / height));
          setBoostLevel(newBoost);
          onBoostChangeRef.current(newBoost);
        },
        onPanResponderRelease: () => {
          // リリース時は何もしない（レベルを維持）
        },
      }),
    [height]
  );

  const fillHeight = boostLevel * height;
  const thumbPosition = (1 - boostLevel) * height;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>BOOST</Text>
      <View
        style={[
          styles.barContainer,
          {
            height,
            width,
          },
        ]}
        {...panResponder.panHandlers}
      >
        {/* バックグラウンド */}
        <View style={styles.barBackground} />
        
        {/* 塗りつぶし部分 */}
        <View
          style={[
            styles.barFill,
            {
              height: fillHeight,
            },
          ]}
        />

        {/* スライダーのつまみ */}
        <View
          style={[
            styles.thumb,
            {
              top: thumbPosition - 8,
            },
          ]}
        />

        {/* 目盛り線 */}
        {[0, 0.25, 0.5, 0.75, 1].map((mark) => (
          <View
            key={mark}
            style={[
              styles.mark,
              {
                bottom: mark * height,
              },
            ]}
          />
        ))}
      </View>
      
      {/* パーセント表示 */}
      <Text style={styles.percentage}>{Math.round(boostLevel * 100)}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 8,
  },
  label: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  barContainer: {
    position: 'relative',
    borderRadius: 25,
    overflow: 'hidden',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  barBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(50, 50, 60, 0.6)',
  },
  barFill: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFD700',
    opacity: 0.8,
  },
  thumb: {
    position: 'absolute',
    left: -4,
    right: -4,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#FFD700',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 5,
  },
  mark: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  percentage: {
    color: '#FFD700',
    fontSize: 13,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});
