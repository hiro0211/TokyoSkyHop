/**
 * Tokyo Sky Hop - GameScreen
 * ゲームプレイ画面のエントリーポイント。
 * AppState変更によるオートポーズ機能を含む。
 */

import React, { useEffect } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { FlightController } from '../features/flight/FlightController';
import { useGameStore } from '../stores/useGameStore';

/**
 * ゲームプレイ画面
 * アプリがバックグラウンドに回った際に自動でポーズする
 */
export function GameScreen() {
  const pauseGame = useGameStore((s) => s.pauseGame);

  useEffect(() => {
    const handleAppStateChange = (nextState: AppStateStatus) => {
      if (nextState !== 'active') {
        pauseGame();
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription.remove();
  }, [pauseGame]);

  return <FlightController />;
}
