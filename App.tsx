/**
 * Tokyo Sky Hop - エントリーポイント
 * ゲーム状態に応じてメニュー画面・ゲーム画面・リザルト画面を切り替える
 */

import React, { useCallback } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { useGameStore } from './src/stores/useGameStore';
import { GameScreen } from './src/screens/GameScreen';
import { DifficultySelectScreen } from './src/screens/DifficultySelectScreen';
import type { MissionType } from './src/utils/types';

/** メニュー画面 */
function MenuScreen() {
  const startGame = useGameStore((s) => s.startGame);
  const selectRingChallenge = useGameStore((s) => s.selectRingChallenge);

  const handleStart = useCallback(
    (type: MissionType) => {
      startGame(type);
    },
    [startGame]
  );

  return (
    <View style={menuStyles.container}>
      <Text style={menuStyles.title}>Tokyo Sky Hop</Text>
      <Text style={menuStyles.subtitle}>東京の空を飛ぼう</Text>

      <View style={menuStyles.buttonGroup}>
        <TouchableOpacity
          style={menuStyles.button}
          onPress={() => handleStart('freeflight')}
        >
          <Text style={menuStyles.buttonText}>Free Flight</Text>
          <Text style={menuStyles.buttonDesc}>自由に東京の空を散歩</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={menuStyles.button}
          onPress={selectRingChallenge}
        >
          <Text style={menuStyles.buttonText}>Ring Challenge</Text>
          <Text style={menuStyles.buttonDesc}>リングをくぐってスコアを稼ごう</Text>
        </TouchableOpacity>

        {/* Time Attack モード - 現在開発中のためコメントアウト */}
        {/* <TouchableOpacity
          style={menuStyles.button}
          onPress={() => handleStart('timeattack')}
        >
          <Text style={menuStyles.buttonText}>Time Attack</Text>
          <Text style={menuStyles.buttonDesc}>タイムアタックに挑戦</Text>
        </TouchableOpacity> */}
      </View>
    </View>
  );
}

/** リザルト画面 */
function ResultScreen() {
  const score = useGameStore((s) => s.score);
  const returnToMenu = useGameStore((s) => s.returnToMenu);
  const crashed = useGameStore((s) => s.crashed);
  const cleared = useGameStore((s) => s.cleared);
  const passedRings = useGameStore((s) => s.passedRings);
  const totalRings = useGameStore((s) => s.totalRings);
  const difficultyLabel = useGameStore((s) => s.difficultyLabel);

  const titleText = cleared
    ? 'CLEAR!'
    : crashed
      ? 'CRASHED!'
      : 'Flight Complete!';

  const titleColor = cleared
    ? '#FFD700'
    : crashed
      ? '#e74c3c'
      : '#ffffff';

  return (
    <View style={resultStyles.container}>
      <Text style={[resultStyles.title, { color: titleColor }]}>{titleText}</Text>
      {cleared && (
        <>
          <Text style={resultStyles.clearSubtitle}>{difficultyLabel} COMPLETE</Text>
          <Text style={resultStyles.ringResult}>
            {passedRings.size} / {totalRings} Rings
          </Text>
        </>
      )}
      <Text style={resultStyles.scoreLabel}>SCORE</Text>
      <Text style={resultStyles.scoreValue}>{score.toLocaleString()}</Text>
      <TouchableOpacity style={resultStyles.button} onPress={returnToMenu}>
        <Text style={resultStyles.buttonText}>Back to Menu</Text>
      </TouchableOpacity>
    </View>
  );
}

/** アプリルート */
export default function App() {
  const status = useGameStore((s) => s.status);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      {status === 'menu' && <MenuScreen />}
      {status === 'difficulty_select' && <DifficultySelectScreen />}
      {(status === 'playing' || status === 'paused') && <GameScreen />}
      {status === 'result' && <ResultScreen />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
});

const menuStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#e94560',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 50,
  },
  buttonGroup: {
    width: '100%',
    gap: 16,
  },
  button: {
    backgroundColor: 'rgba(233, 69, 96, 0.15)',
    borderWidth: 1,
    borderColor: '#e94560',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  buttonDesc: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 12,
    marginTop: 4,
  },
});

const resultStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 30,
  },
  clearSubtitle: {
    fontSize: 18,
    color: '#ffffff',
    marginBottom: 8,
  },
  ringResult: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 16,
  },
  scoreLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: 3,
  },
  scoreValue: {
    fontSize: 56,
    fontWeight: 'bold',
    color: '#e94560',
    marginBottom: 50,
  },
  button: {
    backgroundColor: '#e94560',
    borderRadius: 12,
    paddingHorizontal: 40,
    paddingVertical: 16,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
