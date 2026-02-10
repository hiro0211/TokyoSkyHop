/**
 * Tokyo Sky Hop - HUD Overlay コンポーネント
 * スコア、残り時間、コンボ、リング進捗、段階的ニアミス、
 * コンボロスト、エリア名などのゲーム情報を表示する。
 */

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useGameStore } from '../../stores/useGameStore';
import type { NearMissLevel } from '../../utils/types';

const DIFFICULTY_COLORS: Record<string, string> = {
  EASY: '#4CAF50',
  NORMAL: '#2196F3',
  HARD: '#FF9800',
  EXTREME: '#F44336',
  INSANE: '#9C27B0',
};

/** ニアミスレベル別の表示設定 */
const NEAR_MISS_CONFIG: Record<NearMissLevel, { text: string; color: string; fontSize: number; duration: number }> = {
  near_miss: { text: 'NEAR MISS!', color: '#00FF88', fontSize: 20, duration: 800 },
  close_call: { text: 'CLOSE CALL!', color: '#FFD700', fontSize: 26, duration: 1000 },
  death_graze: { text: 'DEATH GRAZE!', color: '#FF3333', fontSize: 34, duration: 1200 },
};

/** エリア名の日本語マッピング */
const AREA_DISPLAY_NAMES: Record<string, string> = {
  SHIBUYA: 'SHIBUYA',
  MARUNOUCHI: 'MARUNOUCHI',
  ASAKUSA: 'ASAKUSA',
  ODAIBA: 'ODAIBA',
  SHINJUKU: 'SHINJUKU',
  ROPPONGI: 'ROPPONGI',
};

export function HudOverlay() {
  const score = useGameStore((s) => s.score);
  const timeRemaining = useGameStore((s) => s.timeRemaining);
  const hasTimeLimit = useGameStore((s) => s.hasTimeLimit);
  const missionType = useGameStore((s) => s.missionType);
  const comboCount = useGameStore((s) => s.comboCount);
  const comboMultiplier = useGameStore((s) => s.comboMultiplier);
  const nearMissLevel = useGameStore((s) => s.nearMissLevel);
  const passedRings = useGameStore((s) => s.passedRings);
  const totalRings = useGameStore((s) => s.totalRings);
  const difficultyLabel = useGameStore((s) => s.difficultyLabel);
  const speedBoostLevel = useGameStore((s) => s.speedBoostLevel);
  const speedBoostFlash = useGameStore((s) => s.speedBoostFlash);
  const currentSpeed = useGameStore((s) => s.currentSpeed);
  const comboLostFlash = useGameStore((s) => s.comboLostFlash);
  const comboLostCount = useGameStore((s) => s.comboLostCount);
  const currentArea = useGameStore((s) => s.currentArea);
  const comboTimer = useGameStore((s) => s.comboTimer);

  const minutes = Math.floor(timeRemaining / 60);
  const seconds = Math.floor(timeRemaining % 60);
  const timeText = `${minutes}:${seconds.toString().padStart(2, '0')}`;
  const timeLabel = hasTimeLimit ? 'TIME' : 'ELAPSED';

  // コンボアニメーション
  const comboScale = useRef(new Animated.Value(1)).current;
  const nearMissOpacity = useRef(new Animated.Value(0)).current;
  const speedBoostOpacity = useRef(new Animated.Value(0)).current;
  const comboLostOpacity = useRef(new Animated.Value(0)).current;

  // 現在のニアミスレベルの表示設定
  const nearMissConfig = nearMissLevel ? NEAR_MISS_CONFIG[nearMissLevel] : null;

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
    if (nearMissLevel && nearMissConfig) {
      nearMissOpacity.setValue(1);
      Animated.timing(nearMissOpacity, {
        toValue: 0,
        duration: nearMissConfig.duration,
        useNativeDriver: true,
      }).start();
    }
  }, [nearMissLevel, nearMissOpacity, nearMissConfig]);

  useEffect(() => {
    if (speedBoostFlash) {
      speedBoostOpacity.setValue(1);
      Animated.sequence([
        Animated.timing(speedBoostOpacity, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(speedBoostOpacity, {
          toValue: 0,
          duration: 1200,
          useNativeDriver: true,
        }),
      ]).start(() => {
        useGameStore.getState().clearSpeedBoostFlash();
      });
    }
  }, [speedBoostFlash, speedBoostOpacity]);

  useEffect(() => {
    if (comboLostFlash) {
      comboLostOpacity.setValue(1);
      Animated.timing(comboLostOpacity, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true,
      }).start(() => {
        useGameStore.getState().clearComboLostFlash();
      });
    }
  }, [comboLostFlash, comboLostOpacity]);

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
        {/* エリア名表示 */}
        <Text style={styles.areaLabel}>
          {AREA_DISPLAY_NAMES[currentArea] || currentArea}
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
          {/* コンボタイマーバー */}
          <View style={styles.comboTimerBarBg}>
            <View
              style={[
                styles.comboTimerBarFill,
                {
                  width: `${Math.max(0, Math.min(100, (comboTimer / 10) * 100))}%`,
                  backgroundColor: comboTimer < 3 ? '#FF3333' : comboTimer < 5 ? '#FFD700' : '#00FF88',
                },
              ]}
            />
          </View>
        </Animated.View>
      )}

      {/* スピードブーストレベル表示（左下） */}
      {speedBoostLevel > 0 && (
        <View style={styles.speedBoostContainer}>
          <Text style={styles.speedBoostLabel}>SPEED BOOST</Text>
          <Text style={styles.speedBoostValue}>
            {Array(speedBoostLevel).fill('\u26A1').join('')}
          </Text>
          <Text style={styles.speedBoostText}>LV.{speedBoostLevel}</Text>
        </View>
      )}

      {/* 現在の速度表示（右下） */}
      <View style={styles.speedContainer}>
        <Text style={styles.speedLabel}>SPEED</Text>
        <Text style={styles.speedValue}>{Math.round(currentSpeed)}</Text>
        <Text style={styles.speedUnit}>km/h</Text>
      </View>

      {/* 段階的ニアミスボーナス表示（中央） */}
      {nearMissConfig && (
        <Animated.View
          style={[
            styles.nearMissContainer,
            { opacity: nearMissOpacity },
          ]}
        >
          <Text
            style={[
              styles.nearMissText,
              {
                color: nearMissConfig.color,
                fontSize: nearMissConfig.fontSize,
              },
            ]}
          >
            {nearMissConfig.text}
          </Text>
        </Animated.View>
      )}

      {/* コンボロスト表示（中央） */}
      {comboLostFlash && comboLostCount > 1 && (
        <Animated.View
          style={[
            styles.comboLostContainer,
            { opacity: comboLostOpacity },
          ]}
        >
          <Text style={styles.comboLostText}>
            COMBO LOST x{comboLostCount}
          </Text>
        </Animated.View>
      )}

      {/* スピードブースト達成表示（中央） */}
      <Animated.View
        style={[
          styles.speedBoostAchievedContainer,
          { opacity: speedBoostOpacity },
        ]}
      >
        <Text style={styles.speedBoostAchievedText}>{'\u26A1'} SPEED BOOST! {'\u26A1'}</Text>
        <Text style={styles.speedBoostAchievedSubtext}>10 COMBO ACHIEVED!</Text>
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
  areaLabel: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
    letterSpacing: 1,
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
  comboTimerBarBg: {
    width: 120,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 2,
    marginTop: 6,
    overflow: 'hidden',
  },
  comboTimerBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  nearMissContainer: {
    position: 'absolute',
    top: 180,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  nearMissText: {
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  comboLostContainer: {
    position: 'absolute',
    top: 220,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  comboLostText: {
    color: '#FF4444',
    fontSize: 22,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  speedBoostContainer: {
    position: 'absolute',
    bottom: 140,
    left: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  speedBoostLabel: {
    color: 'rgba(255, 215, 0, 0.7)',
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1,
  },
  speedBoostValue: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: 'bold',
    marginVertical: 2,
  },
  speedBoostText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  speedBoostAchievedContainer: {
    position: 'absolute',
    top: 260,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  speedBoostAchievedText: {
    color: '#FFD700',
    fontSize: 28,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  speedBoostAchievedSubtext: {
    color: '#FFA500',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.6)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  speedContainer: {
    position: 'absolute',
    bottom: 140,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#00BFFF',
    alignItems: 'center',
  },
  speedLabel: {
    color: 'rgba(0, 191, 255, 0.7)',
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1,
  },
  speedValue: {
    color: '#00BFFF',
    fontSize: 32,
    fontWeight: 'bold',
    marginVertical: 2,
  },
  speedUnit: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 11,
    fontWeight: '600',
  },
});
