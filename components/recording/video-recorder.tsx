"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Mic, Square, Play, Pause, RotateCcw, Camera, CameraOff } from "lucide-react"

interface VideoRecorderProps {
  onRecordingComplete: (blob: Blob, transcript?: string) => void
  onTranscriptUpdate?: (transcript: string) => void
  isActive: boolean
}

export function VideoRecorder({ onRecordingComplete, onTranscriptUpdate, isActive }: VideoRecorderProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [hasPermission, setHasPermission] = useState(false)
  const [cameraEnabled, setCameraEnabled] = useState(true)
  const [micEnabled, setMicEnabled] = useState(true)
  const [transcript, setTranscript] = useState("")

  const videoRef = useRef<HTMLVideoElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const recognitionRef = useRef<any>(null)

  useEffect(() => {
    if (isActive) {
      setupMediaDevices()
      setupSpeechRecognition()
    }

    return () => {
      cleanup()
    }
  }, [isActive])

  const setupMediaDevices = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      })

      streamRef.current = stream
      setHasPermission(true)

      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
    } catch (error) {
      console.error("Error accessing media devices:", error)
      setHasPermission(false)
    }
  }

  const setupSpeechRecognition = () => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition()
        recognitionRef.current.continuous = true
        recognitionRef.current.interimResults = true
        recognitionRef.current.lang = "en-US"

        recognitionRef.current.onresult = (event: any) => {
          let currentTranscript = ""
          for (let i = event.resultIndex; i < event.results.length; i++) {
            currentTranscript += event.results[i][0].transcript
          }
          setTranscript(currentTranscript)
          onTranscriptUpdate?.(currentTranscript)
        }
      }
    }
  }

  const toggleCamera = () => {
    if (streamRef.current) {
      const videoTrack = streamRef.current.getVideoTracks()[0]
      if (videoTrack) {
        videoTrack.enabled = !cameraEnabled
        setCameraEnabled(!cameraEnabled)
      }
    }
  }

  const toggleMic = () => {
    if (streamRef.current) {
      const audioTrack = streamRef.current.getAudioTracks()[0]
      if (audioTrack) {
        audioTrack.enabled = !micEnabled
        setMicEnabled(!micEnabled)
      }
    }
  }

  const startRecording = () => {
    if (!streamRef.current) return

    chunksRef.current = []
    const mediaRecorder = new MediaRecorder(streamRef.current, {
      mimeType: "video/webm;codecs=vp9",
    })

    mediaRecorderRef.current = mediaRecorder

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunksRef.current.push(event.data)
      }
    }

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: "video/webm" })
      onRecordingComplete(blob, transcript)
    }

    mediaRecorder.start(1000) // Collect data every second
    setIsRecording(true)
    setRecordingTime(0)

    // Start speech recognition
    if (recognitionRef.current) {
      recognitionRef.current.start()
    }

    // Start timer
    recordingTimerRef.current = setInterval(() => {
      setRecordingTime((prev) => prev + 1)
    }, 1000)
  }

  const pauseRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      if (isPaused) {
        mediaRecorderRef.current.resume()
        if (recordingTimerRef.current) {
          recordingTimerRef.current = setInterval(() => {
            setRecordingTime((prev) => prev + 1)
          }, 1000)
        }
      } else {
        mediaRecorderRef.current.pause()
        if (recordingTimerRef.current) {
          clearInterval(recordingTimerRef.current)
        }
      }
      setIsPaused(!isPaused)
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      setIsPaused(false)

      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current)
      }

      // Stop speech recognition
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }

  const resetRecording = () => {
    setRecordingTime(0)
    setTranscript("")
    chunksRef.current = []
  }

  const cleanup = () => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current)
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
    }
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  if (!hasPermission) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Camera className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Camera & Microphone Access Required</h3>
          <p className="text-muted-foreground mb-4">
            Please allow access to your camera and microphone to record your interview responses.
          </p>
          <Button onClick={setupMediaDevices}>Grant Access</Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Video Preview */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <video
              ref={videoRef}
              autoPlay
              muted
              className={`w-full h-64 bg-black rounded-lg object-cover ${!cameraEnabled ? "opacity-50" : ""}`}
            />

            {/* Recording Status Overlay */}
            {isRecording && (
              <div className="absolute top-4 left-4 flex items-center space-x-2 bg-destructive text-destructive-foreground px-3 py-1 rounded-full text-sm">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                <span>REC {formatTime(recordingTime)}</span>
                {isPaused && <Badge variant="secondary">PAUSED</Badge>}
              </div>
            )}

            {/* Camera Off Overlay */}
            {!cameraEnabled && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg">
                <div className="text-center text-white">
                  <CameraOff className="w-12 h-12 mx-auto mb-2" />
                  <p>Camera Off</p>
                </div>
              </div>
            )}

            {/* Controls Overlay */}
            <div className="absolute bottom-4 right-4 flex items-center space-x-2">
              <Button size="sm" variant="secondary" onClick={toggleCamera}>
                {cameraEnabled ? <Camera className="w-4 h-4" /> : <CameraOff className="w-4 h-4" />}
              </Button>
              <Button size="sm" variant="secondary" onClick={toggleMic}>
                <Mic className={`w-4 h-4 ${!micEnabled ? "text-destructive" : ""}`} />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recording Controls */}
      <div className="flex justify-center space-x-4">
        {!isRecording ? (
          <>
            <Button onClick={startRecording} size="lg" className="bg-destructive hover:bg-destructive/90">
              <Mic className="w-5 h-5 mr-2" />
              Start Recording
            </Button>
            {recordingTime > 0 && (
              <Button onClick={resetRecording} size="lg" variant="outline">
                <RotateCcw className="w-5 h-5 mr-2" />
                Reset
              </Button>
            )}
          </>
        ) : (
          <>
            <Button onClick={pauseRecording} size="lg" variant="outline">
              {isPaused ? <Play className="w-5 h-5 mr-2" /> : <Pause className="w-5 h-5 mr-2" />}
              {isPaused ? "Resume" : "Pause"}
            </Button>
            <Button onClick={stopRecording} size="lg" variant="outline">
              <Square className="w-5 h-5 mr-2" />
              Stop Recording
            </Button>
          </>
        )}
      </div>

      {/* Live Transcript */}
      {transcript && (
        <Card>
          <CardContent className="p-4">
            <h4 className="text-sm font-medium text-muted-foreground mb-2">Live Transcript:</h4>
            <p className="text-sm leading-relaxed">{transcript}</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
