/**
 * Tokyo Sky Hop - FlightController コンポーネント (Container)
 * ユーザー入力（Joystick）とゲームロジック（useFlightControls）を結合し、
 * GameSceneとUIを統合する画面コンポーネント。
 */

import React, { useCallback, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { GameScene } from '../../components/world/GameScene';
import { Joystick } from '../../components/ui/Joystick';
import { BoostBar } from '../../components/ui/BoostBar';
import { HudOverlay } from '../../components/ui/HudOverlay';
import { useGameStore } from '../../stores/useGameStore';
import type { JoystickInput } from '../../utils/types';

/**
 * フライトゲーム画面
 * 3Dシーン + HUD + ジョイスティックを重ね合わせて表示する
 */
export function FlightController() {
  const updateInputRef = useRef<((input: JoystickInput) => void) | null>(null);
  const endGame = useGameStore((s) => s.endGame);
  const status = useGameStore((s) => s.status);
  const pauseGame = useGameStore((s) => s.pauseGame);
  const resumeGame = useGameStore((s) => s.resumeGame);
  const crashed = useGameStore((s) => s.crashed);
  const score = useGameStore((s) => s.score);
  const reset = useGameStore((s) => s.reset);
  const startGame = useGameStore((s) => s.startGame);
  const returnToMenu = useGameStore((s) => s.returnToMenu);
  const setManualBoost = useGameStore((s) => s.setManualBoost);
  const cleared = useGameStore((s) => s.cleared);
  const startRingChallenge = useGameStore((s) => s.startRingChallenge);
  const selectedChallengeLevel = useGameStore((s) => s.selectedChallengeLevel);
  const missionType = useGameStore((s) => s.missionType);
  const passedRings = useGameStore((s) => s.passedRings);
  const totalRings = useGameStore((s) => s.totalRings);

  const handleRetry = useCallback(() => {
    const currentMission = useGameStore.getState().missionType;
    const savedLevel = useGameStore.getState().selectedChallengeLevel;
    reset();
    if (currentMission === 'ring' && savedLevel) {
      startRingChallenge(savedLevel);
    } else {
      startGame('freeflight');
    }
  }, [reset, startGame, startRingChallenge]);

  const handleMenu = useCallback(() => {
    returnToMenu();
  }, [returnToMenu]);

  const handleFlightControlsReady = useCallback(
    (updateInput: (input: JoystickInput) => void) => {
      updateInputRef.current = updateInput;
    },
    []
  );

  const handleJoystickInput = useCallback((input: JoystickInput) => {
    updateInputRef.current?.(input);
  }, []);

  const handleBoostChange = useCallback((boost: number) => {
    setManualBoost(boost);
  }, [setManualBoost]);

  return (
    <View style={styles.container}>
      {/* 3Dシーン（背面） */}
      <View style={styles.canvasContainer}>
        <GameScene onFlightControlsReady={handleFlightControlsReady} />
      </View>

      {/* HUD（前面・タッチ透過） */}
      <HudOverlay />

      {/* ポーズ中のオーバーレイ */}
      {status === 'paused' && (
        <View style={styles.pauseOverlay}>
          <Text style={styles.pauseText}>PAUSED</Text>
          <TouchableOpacity style={styles.pauseButton} onPress={resumeGame}>
            <Text style={styles.pauseButtonText}>Resume</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.pauseButton, styles.quitButton]}
            onPress={endGame}
          >
            <Text style={styles.pauseButtonText}>Quit</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ゲームオーバー / リザルト画面 */}
      {status === 'result' && (
        <View style={styles.resultOverlay}>
          <Text style={[styles.resultTitle, cleared && { color: '#FFD700' }]}>
            {crashed ? 'GAME OVER' : cleared ? 'CLEAR!' : 'RESULT'}
          </Text>
          {crashed && (
            <Text style={styles.crashedText}>CRASHED!</Text>
          )}
          {cleared && (
            <Text style={styles.clearedText}>ALL RINGS PASSED!</Text>
          )}
          {cleared && (
            <Text style={styles.ringProgress}>{passedRings.size}/{totalRings} RINGS</Text>
          )}
          <Text style={styles.resultScoreLabel}>FINAL SCORE</Text>
          <Text style={styles.resultScore}>{score.toLocaleString()}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
            <Text style={styles.resultButtonText}>Retry</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.retryButton, styles.menuButton]}
            onPress={handleMenu}
          >
            <Text style={styles.resultButtonText}>Menu</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 操作UI（前面・playing時のみ） */}
      {status === 'playing' && (
        <>
          {/* ジョイスティック（左下） */}
          <View style={styles.joystickArea}>
            <Joystick onInput={handleJoystickInput} size={130} />
          </View>

          {/* ブーストバー（ジョイスティックの右側） */}
          <View style={styles.boostBarArea}>
            <BoostBar onBoostChange={handleBoostChange} height={200} width={50} />
          </View>

          {/* ポーズボタン（右上） */}
          <TouchableOpacity style={styles.pauseBtn} onPress={pauseGame}>
            <Text style={styles.pauseBtnText}>II</Text>
          </TouchableOpacity>

          {/* 着陸ボタン（右下） */}
          <TouchableOpacity style={styles.landButton} onPress={endGame}>
            <Text style={styles.landButtonText}>LAND</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  canvasContainer: {
    ...StyleSheet.absoluteFillObject,
  },
  joystickArea: {
    position: 'absolute',
    bottom: 40,
    left: 30,
  },
  boostBarArea: {
    position: 'absolute',
    bottom: 40,
    left: 180,
  },
  pauseBtn: {
    position: 'absolute',
    top: 50,
    right: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pauseBtnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  landButton: {
    position: 'absolute',
    bottom: 50,
    right: 30,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 25,
    backgroundColor: 'rgba(233, 69, 96, 0.8)',
  },
  landButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  pauseOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
  },
  pauseText: {
    color: '#fff',
    fontSize: 36,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  pauseButton: {
    backgroundColor: '#e94560',
    borderRadius: 12,
    paddingHorizontal: 40,
    paddingVertical: 14,
    minWidth: 160,
    alignItems: 'center',
  },
  quitButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  pauseButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  resultOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  resultTitle: {
    color: '#fff',
    fontSize: 40,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  crashedText: {
    color: '#e74c3c',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  clearedText: {
    color: '#4CAF50',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  ringProgress: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 16,
    marginBottom: 8,
  },
  resultScoreLabel: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
    letterSpacing: 2,
  },
  resultScore: {
    color: '#FFD700',
    fontSize: 48,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#e94560',
    borderRadius: 12,
    paddingHorizontal: 40,
    paddingVertical: 14,
    minWidth: 180,
    alignItems: 'center',
  },
  menuButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  resultButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
