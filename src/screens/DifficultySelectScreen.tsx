/**
 * Tokyo Sky Hop - 難易度選択画面
 * リングチャレンジモードの難易度を選択する
 */

import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useGameStore } from '../stores/useGameStore';
import { RING_CHALLENGE_CONFIG } from '../utils/difficulty';
import type { ChallengeDifficulty } from '../utils/types';

interface DifficultyOption {
  level: ChallengeDifficulty;
  name: string;
  description: string;
  color: string;
}

const DIFFICULTIES: DifficultyOption[] = [
  { level: 'EASY', name: 'Easy', description: '10 rings through calm skies', color: '#4CAF50' },
  { level: 'NORMAL', name: 'Normal', description: '18 rings with more buildings', color: '#2196F3' },
  { level: 'HARD', name: 'Hard', description: '28 rings in dense cityscape', color: '#FF9800' },
  { level: 'INSANE', name: 'Insane', description: '40 rings through madness', color: '#9C27B0' },
];

export function DifficultySelectScreen() {
  const startRingChallenge = useGameStore((s) => s.startRingChallenge);
  const returnToMenu = useGameStore((s) => s.returnToMenu);

  const handleSelect = useCallback(
    (level: ChallengeDifficulty) => {
      startRingChallenge(level);
    },
    [startRingChallenge]
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Ring Challenge</Text>
      <Text style={styles.subtitle}>Select Difficulty</Text>

      <View style={styles.buttonGroup}>
        {DIFFICULTIES.map((diff) => {
          const config = RING_CHALLENGE_CONFIG[diff.level];
          return (
            <TouchableOpacity
              key={diff.level}
              style={[styles.button, { borderColor: diff.color }]}
              onPress={() => handleSelect(diff.level)}
            >
              <Text style={[styles.buttonName, { color: diff.color }]}>
                {diff.name}
              </Text>
              <Text style={styles.buttonDesc}>{diff.description}</Text>
              <Text style={[styles.ringCount, { color: diff.color }]}>
                {config.totalRings} RINGS
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity style={styles.backButton} onPress={returnToMenu}>
        <Text style={styles.backButtonText}>Back</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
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
    color: '#e94560',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 40,
  },
  buttonGroup: {
    width: '100%',
    gap: 14,
  },
  button: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
  },
  buttonName: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  buttonDesc: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 4,
  },
  ringCount: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 6,
  },
  backButton: {
    marginTop: 30,
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    borderRadius: 12,
  },
  backButtonText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
