package com.snoresense.audiomonitor

import android.app.*
import android.content.Context
import android.content.Intent
import android.media.MediaRecorder
import android.os.Build
import android.os.IBinder
import android.os.PowerManager
import androidx.core.app.NotificationCompat
import java.io.File
import java.io.IOException

/**
 * Foreground Service for Audio Recording
 *
 * This service runs in the foreground (with notification) to record
 * audio even when the screen is off and the app is in the background.
 *
 * IMPORTANT: Requires RECORD_AUDIO and FOREGROUND_SERVICE permissions
 */
class AudioMonitorService : Service() {

    private var mediaRecorder: MediaRecorder? = null
    private var wakeLock: PowerManager.WakeLock? = null
    private var outputFile: String? = null
    private var isRecording = false

    companion object {
        const val ACTION_START_RECORDING = "START_RECORDING"
        const val ACTION_STOP_RECORDING = "STOP_RECORDING"

        const val NOTIFICATION_ID = 1001
        const val CHANNEL_ID = "AudioMonitorChannel"

        var isServiceRunning = false
        var recordingStartTime: Long = 0
    }

    override fun onBind(intent: Intent?): IBinder? {
        return null
    }

    override fun onCreate() {
        super.onCreate()
        createNotificationChannel()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_START_RECORDING -> {
                val sampleRate = intent.getIntExtra("sampleRate", 44100)
                val channels = intent.getIntExtra("channels", 1)
                val maxDuration = intent.getIntExtra("maxDuration", 36000)

                startRecording(sampleRate, channels, maxDuration)
            }
            ACTION_STOP_RECORDING -> {
                stopRecording()
                stopSelf()
            }
        }

        return START_STICKY
    }

    private fun startRecording(sampleRate: Int, channels: Int, maxDuration: Int) {
        try {
            // Acquire wake lock to keep CPU running
            val powerManager = getSystemService(Context.POWER_SERVICE) as PowerManager
            wakeLock = powerManager.newWakeLock(
                PowerManager.PARTIAL_WAKE_LOCK,
                "SnoreSense::AudioRecording"
            ).apply {
                acquire(maxDuration * 1000L + 10000L) // Add 10 seconds buffer
            }

            // Create output file
            val recordingsDir = File(getExternalFilesDir(null), "snoresense_recordings")
            if (!recordingsDir.exists()) {
                recordingsDir.mkdirs()
            }

            val timestamp = System.currentTimeMillis()
            outputFile = File(recordingsDir, "recording_$timestamp.aac").absolutePath

            // Initialize MediaRecorder
            mediaRecorder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                MediaRecorder(this)
            } else {
                @Suppress("DEPRECATION")
                MediaRecorder()
            }.apply {
                setAudioSource(MediaRecorder.AudioSource.MIC)
                setOutputFormat(MediaRecorder.OutputFormat.AAC_ADTS)
                setAudioEncoder(MediaRecorder.AudioEncoder.AAC)
                setAudioSamplingRate(sampleRate)
                setAudioChannels(channels)
                setAudioEncodingBitRate(128000)
                setOutputFile(outputFile)
                setMaxDuration(maxDuration * 1000) // Convert to milliseconds

                // Set callback for max duration reached
                setOnInfoListener { _, what, _ ->
                    if (what == MediaRecorder.MEDIA_RECORDER_INFO_MAX_DURATION_REACHED) {
                        stopRecording()
                    }
                }

                prepare()
                start()
            }

            isRecording = true
            isServiceRunning = true
            recordingStartTime = System.currentTimeMillis()

            // Start foreground service with notification
            startForeground(NOTIFICATION_ID, createNotification())

        } catch (e: IOException) {
            e.printStackTrace()
            stopRecording()
        }
    }

    private fun stopRecording() {
        try {
            mediaRecorder?.apply {
                if (isRecording) {
                    stop()
                    reset()
                }
                release()
            }
            mediaRecorder = null

            wakeLock?.let {
                if (it.isHeld) {
                    it.release()
                }
            }
            wakeLock = null

            isRecording = false
            isServiceRunning = false
            recordingStartTime = 0

        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        stopRecording()
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val name = "Audio Monitor"
            val descriptionText = "Sleep monitoring audio recording"
            val importance = NotificationManager.IMPORTANCE_LOW
            val channel = NotificationChannel(CHANNEL_ID, name, importance).apply {
                description = descriptionText
                setSound(null, null) // Silent notifications
            }

            val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            notificationManager.createNotificationChannel(channel)
        }
    }

    private fun createNotification(): Notification {
        val notificationIntent = Intent(this, packageManager.getLaunchIntentForPackage(packageName)?.component?.className?.let { Class.forName(it) })
        val pendingIntent = PendingIntent.getActivity(
            this,
            0,
            notificationIntent,
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
            } else {
                PendingIntent.FLAG_UPDATE_CURRENT
            }
        )

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("SnoreSense")
            .setContentText("Monitoring your sleep...")
            .setSmallIcon(android.R.drawable.ic_btn_speak_now)
            .setContentIntent(pendingIntent)
            .setOngoing(true)
            .setSilent(true)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .build()
    }
}
