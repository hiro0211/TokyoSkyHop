/**
 * Tokyo Sky Hop - HUD Overlay コンポーネント
 * スコア、残り時間、コンボ、リング進捗、ニアミスなどのゲーム情報を表示する。
 */

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useGameStore } from '../../stores/useGameStore';

const DIFFICULTY_COLORS: Record<string, string> = {
  EASY: '#4CAF50',
  NORMAL: '#2196F3',
  HARD: '#FF9800',
  EXTREME: '#F44336',
  INSANE: '#9C27B0',
};

export function HudOverlay() {
  const score = useGameStore((s) => s.score);
  const timeRemaining = useGameStore((s) => s.timeRemaining);
  const hasTimeLimit = useGameStore((s) => s.hasTimeLimit);
  const missionType = useGameStore((s) => s.missionType);
  const comboCount = useGameStore((s) => s.comboCount);
  const comboMultiplier = useGameStore((s) => s.comboMultiplier);
  const nearMissFlash = useGameStore((s) => s.nearMissFlash);
  const passedRings = useGameStore((s) => s.passedRings);
  const totalRings = useGameStore((s) => s.totalRings);
  const difficultyLabel = useGameStore((s) => s.difficultyLabel);

  const minutes = Math.floor(timeRemaining / 60);
  const seconds = Math.floor(timeRemaining % 60);
  const timeText = `${minutes}:${seconds.toString().padStart(2, '0')}`;
  const timeLabel = hasTimeLimit ? 'TIME' : 'ELAPSED';

  // コンボアニメーション
  const comboScale = useRef(new Animated.Value(1)).current;
  const nearMissOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (comboCount > 0) {
      comboScale.setValue(1.4);
      Animated.spring(comboScale, {
        toValue: 1,
        friction: 5,
        useNativeDriver: true,
      }).start();
    }
  }, [comboCount, comboScale]);

  useEffect(() => {
    if (nearMissFlash) {
      nearMissOpacity.setValue(1);
      Animated.timing(nearMissOpacity, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }).start();
    }
  }, [nearMissFlash, nearMissOpacity]);

  return (
    <View style={styles.container} pointerEvents="none">
      {/* スコア表示（左上） */}
      <View style={styles.scoreContainer}>
        <Text style={styles.label}>SCORE</Text>
        <Text style={styles.scoreValue}>{score.toLocaleString()}</Text>
        {missionType && (
          <Text style={styles.modeLabel}>
            {missionType === 'freeflight'
              ? 'FREE FLIGHT'
              : missionType === 'ring'
                ? 'RING CHALLENGE'
                : 'TIME ATTACK'}
          </Text>
        )}
        <Text
          style={[
            styles.difficultyLabel,
            { color: DIFFICULTY_COLORS[difficultyLabel] || '#4CAF50' },
          ]}
        >
          {difficultyLabel}
        </Text>
      </View>

      {/* 残り時間 / 経過時間表示（右上） */}
      <View style={styles.timeContainer}>
        <Text style={styles.label}>{timeLabel}</Text>
        <Text
          style={[
            styles.timeValue,
            hasTimeLimit && timeRemaining < 30 && styles.timeCritical,
          ]}
        >
          {timeText}
        </Text>
        {/* リング進捗 */}
        {totalRings > 0 && (
          <Text style={styles.ringProgress}>
            RINGS {passedRings.size}/{totalRings}
          </Text>
        )}
      </View>

      {/* コンボ表示（中央上） */}
      {comboCount > 1 && (
        <Animated.View
          style={[
            styles.comboContainer,
            { transform: [{ scale: comboScale }] },
          ]}
        >
          <Text style={styles.comboText}>
            {comboCount} COMBO
          </Text>
          <Text style={styles.multiplierText}>x{comboMultiplier}</Text>
        </Animated.View>
      )}

      {/* ニアミスボーナス表示（中央） */}
      <Animated.View
        style={[
          styles.nearMissContainer,
          { opacity: nearMissOpacity },
        ]}
      >
        <Text style={styles.nearMissText}>NEAR MISS!</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 50,
  },
  scoreContainer: {
    alignItems: 'flex-start',
  },
  timeContainer: {
    alignItems: 'flex-end',
  },
  label: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 2,
  },
  modeLabel: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 10,
    marginTop: 4,
    letterSpacing: 1,
  },
  difficultyLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 4,
    letterSpacing: 2,
  },
  scoreValue: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: 'bold',
  },
  timeValue: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: 'bold',
  },
  timeCritical: {
    color: '#e74c3c',
  },
  ringProgress: {
    color: '#FFD700',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
    letterSpacing: 1,
  },
  comboContainer: {
    position: 'absolute',
    top: 100,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  comboText: {
    color: '#FFD700',
    fontSize: 24,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.6)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  multiplierText: {
    color: '#FF8C00',
    fontSize: 32,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.6)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  nearMissContainer: {
    position: 'absolute',
    top: 180,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  nearMissText: {
    color: '#00FF88',
    fontSize: 20,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.6)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
});
