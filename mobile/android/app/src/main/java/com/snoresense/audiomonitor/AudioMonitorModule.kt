package com.snoresense.audiomonitor

import android.content.Intent
import android.content.Context
import android.os.Build
import com.facebook.react.bridge.*
import com.facebook.react.modules.core.DeviceEventManagerModule

/**
 * React Native Module for Audio Monitoring
 *
 * Provides JavaScript interface to start/stop audio recording
 * via a foreground service that runs even when screen is off
 */
class AudioMonitorModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private val context: ReactApplicationContext = reactContext

    override fun getName(): String {
        return "AudioMonitor"
    }

    /**
     * Start audio recording session
     * Launches foreground service
     */
    @ReactMethod
    fun startSession(config: ReadableMap, promise: Promise) {
        try {
            val intent = Intent(context, AudioMonitorService::class.java).apply {
                action = AudioMonitorService.ACTION_START_RECORDING

                // Pass configuration
                putExtra("sampleRate", config.getInt("sampleRate"))
                putExtra("channels", config.getInt("channels"))
                putExtra("maxDuration", config.getInt("maxDuration"))
            }

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                context.startForegroundService(intent)
            } else {
                context.startService(intent)
            }

            val response = Arguments.createMap().apply {
                putString("status", "started")
                putString("message", "Recording service started")
            }

            promise.resolve(response)
        } catch (e: Exception) {
            promise.reject("START_ERROR", "Failed to start recording: ${e.message}", e)
        }
    }

    /**
     * Stop audio recording session
     */
    @ReactMethod
    fun stopSession(promise: Promise) {
        try {
            val intent = Intent(context, AudioMonitorService::class.java).apply {
                action = AudioMonitorService.ACTION_STOP_RECORDING
            }
            context.startService(intent)

            val response = Arguments.createMap().apply {
                putString("status", "stopped")
                putString("message", "Recording service stopped")
            }

            promise.resolve(response)
        } catch (e: Exception) {
            promise.reject("STOP_ERROR", "Failed to stop recording: ${e.message}", e)
        }
    }

    /**
     * Get current recording status
     */
    @ReactMethod
    fun getStatus(promise: Promise) {
        try {
            val isRunning = AudioMonitorService.isServiceRunning
            val startTime = AudioMonitorService.recordingStartTime

            val response = Arguments.createMap().apply {
                putBoolean("isRecording", isRunning)
                if (startTime > 0) {
                    putDouble("startTime", startTime.toDouble())
                    putDouble("duration", (System.currentTimeMillis() - startTime).toDouble() / 1000)
                }
            }

            promise.resolve(response)
        } catch (e: Exception) {
            promise.reject("STATUS_ERROR", "Failed to get status: ${e.message}", e)
        }
    }

    /**
     * Add event listener
     * Allows JS to listen to events from the service
     */
    @ReactMethod
    fun addListener(eventName: String) {
        // Required for events
    }

    @ReactMethod
    fun removeListeners(count: Int) {
        // Required for events
    }

    /**
     * Send event to JavaScript
     */
    fun sendEvent(eventName: String, params: WritableMap?) {
        context
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit(eventName, params)
    }

    companion object {
        const val EVENT_RECORDING_STARTED = "AudioMonitor:RecordingStarted"
        const val EVENT_RECORDING_STOPPED = "AudioMonitor:RecordingStopped"
        const val EVENT_RECORDING_ERROR = "AudioMonitor:RecordingError"
        const val EVENT_AMPLITUDE_UPDATE = "AudioMonitor:AmplitudeUpdate"
    }
}
