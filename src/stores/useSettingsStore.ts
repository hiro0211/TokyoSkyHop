/**
 * Tokyo Sky Hop - 設定ストア
 * 音量、操作感度、画質設定を管理
 */

import { create } from 'zustand';
import type { GameSettings, QualityPreset } from '../utils/types';

interface SettingsState extends GameSettings {
  /** 音量を設定する (0.0 ~ 1.0) */
  setVolume: (volume: number) => void;
  /** 操作感度を設定する (0.1 ~ 2.0) */
  setSensitivity: (sensitivity: number) => void;
  /** 画質プリセットを設定する */
  setQuality: (quality: QualityPreset) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  volume: 0.7,
  sensitivity: 1.0,
  quality: 'balanced',

  setVolume: (volume) =>
    set({ volume: Math.max(0, Math.min(1, volume)) }),

  setSensitivity: (sensitivity) =>
    set({ sensitivity: Math.max(0.1, Math.min(2.0, sensitivity)) }),

  setQuality: (quality) => set({ quality }),
}));
