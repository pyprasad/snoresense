/**
 * Audio Monitor Module - JavaScript Interface
 *
 * Provides TypeScript interface to the native Kotlin audio recording module
 */

import { NativeModules, NativeEventEmitter, Platform } from 'react-native';
import Config from '../config';

interface AudioMonitorInterface {
  startSession(config: AudioConfig): Promise<{ status: string; message: string }>;
  stopSession(): Promise<{ status: string; message: string }>;
  getStatus(): Promise<AudioStatus>;
  addListener(eventName: string): void;
  removeListeners(count: number): void;
}

const { AudioMonitor: NativeAudioMonitor } = NativeModules;

if (!NativeAudioMonitor) {
  console.warn('AudioMonitor native module not found. Audio recording will not work.');
}

const audioMonitorEmitter = new NativeEventEmitter(NativeAudioMonitor);

// Types
export interface AudioConfig {
  sampleRate: number;
  channels: number;
  maxDuration: number;
}

export interface AudioStatus {
  isRecording: boolean;
  startTime?: number;
  duration?: number;
}

export interface AmplitudeUpdate {
  amplitude: number;
  timestamp: number;
}

// Event Types
export const AudioMonitorEvents = {
  RECORDING_STARTED: 'AudioMonitor:RecordingStarted',
  RECORDING_STOPPED: 'AudioMonitor:RecordingStopped',
  RECORDING_ERROR: 'AudioMonitor:RecordingError',
  AMPLITUDE_UPDATE: 'AudioMonitor:AmplitudeUpdate',
};

/**
 * Audio Monitor Module
 */
class AudioMonitorModule {
  private nativeModule: AudioMonitorInterface;

  constructor() {
    this.nativeModule = NativeAudioMonitor as AudioMonitorInterface;
  }

  /**
   * Start audio recording session
   */
  async startSession(config?: Partial<AudioConfig>): Promise<{ status: string; message: string }> {
    if (Platform.OS !== 'android') {
      throw new Error('Audio monitoring is currently only supported on Android');
    }

    const fullConfig: AudioConfig = {
      sampleRate: config?.sampleRate || Config.AUDIO_CONFIG.sampleRate,
      channels: config?.channels || Config.AUDIO_CONFIG.channels,
      maxDuration: config?.maxDuration || Config.AUDIO_CONFIG.maxSessionDuration,
    };

    return this.nativeModule.startSession(fullConfig);
  }

  /**
   * Stop audio recording session
   */
  async stopSession(): Promise<{ status: string; message: string }> {
    if (Platform.OS !== 'android') {
      throw new Error('Audio monitoring is currently only supported on Android');
    }

    return this.nativeModule.stopSession();
  }

  /**
   * Get current recording status
   */
  async getStatus(): Promise<AudioStatus> {
    if (Platform.OS !== 'android') {
      return { isRecording: false };
    }

    return this.nativeModule.getStatus();
  }

  /**
   * Add event listener
   */
  addEventListener(
    eventName: string,
    callback: (data: any) => void
  ): { remove: () => void } {
    const subscription = audioMonitorEmitter.addListener(eventName, callback);
    this.nativeModule.addListener(eventName);

    return {
      remove: () => {
        subscription.remove();
      },
    };
  }

  /**
   * Remove all listeners
   */
  removeAllListeners(eventName: string) {
    audioMonitorEmitter.removeAllListeners(eventName);
    this.nativeModule.removeListeners(1);
  }
}

// Export singleton instance
export default new AudioMonitorModule();
