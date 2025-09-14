"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Mic, Square, Play, Pause, RotateCcw } from "lucide-react"

interface AudioRecorderProps {
  onRecordingComplete: (blob: Blob, transcript?: string) => void
  onTranscriptUpdate?: (transcript: string) => void
  isActive: boolean
}

export function AudioRecorder({ onRecordingComplete, onTranscriptUpdate, isActive }: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [hasPermission, setHasPermission] = useState(false)
  const [audioLevel, setAudioLevel] = useState(0)
  const [transcript, setTranscript] = useState("")

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const recognitionRef = useRef<any>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const animationFrameRef = useRef<number | null>(null)

  useEffect(() => {
    if (isActive) {
      setupAudioDevices()
      setupSpeechRecognition()
    }

    return () => {
      cleanup()
    }
  }, [isActive])

  const setupAudioDevices = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        },
      })

      streamRef.current = stream
      setHasPermission(true)

      // Setup audio visualization
      setupAudioVisualization(stream)
    } catch (error) {
      console.error("Error accessing microphone:", error)
      setHasPermission(false)
    }
  }

  const setupAudioVisualization = (stream: MediaStream) => {
    audioContextRef.current = new AudioContext()
    analyserRef.current = audioContextRef.current.createAnalyser()
    const source = audioContextRef.current.createMediaStreamSource(stream)

    analyserRef.current.fftSize = 256
    source.connect(analyserRef.current)

    const updateAudioLevel = () => {
      if (analyserRef.current) {
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount)
        analyserRef.current.getByteFrequencyData(dataArray)

        const average = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length
        setAudioLevel(average)
      }

      animationFrameRef.current = requestAnimationFrame(updateAudioLevel)
    }

    updateAudioLevel()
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

  const startRecording = () => {
    if (!streamRef.current) return

    chunksRef.current = []
    const mediaRecorder = new MediaRecorder(streamRef.current, {
      mimeType: "audio/webm;codecs=opus",
    })

    mediaRecorderRef.current = mediaRecorder

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunksRef.current.push(event.data)
      }
    }

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: "audio/webm" })
      onRecordingComplete(blob, transcript)
    }

    mediaRecorder.start(1000)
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
    if (audioContextRef.current) {
      audioContextRef.current.close()
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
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
            <Mic className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Microphone Access Required</h3>
          <p className="text-muted-foreground mb-4">
            Please allow access to your microphone to record your interview responses.
          </p>
          <Button onClick={setupAudioDevices}>Grant Access</Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Audio Visualization */}
      <Card>
        <CardContent className="p-8">
          <div className="flex flex-col items-center space-y-4">
            {/* Microphone Icon with Audio Level */}
            <div className="relative">
              <div
                className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-200 ${
                  isRecording ? "bg-destructive text-destructive-foreground" : "bg-primary/10 text-primary"
                }`}
                style={{
                  transform: `scale(${1 + (audioLevel / 255) * 0.3})`,
                }}
              >
                <Mic className="w-12 h-12" />
              </div>

              {/* Recording Status */}
              {isRecording && (
                <div className="absolute -top-2 -right-2">
                  <div className="w-6 h-6 bg-destructive rounded-full flex items-center justify-center">
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                  </div>
                </div>
              )}
            </div>

            {/* Audio Level Bars */}
            <div className="flex items-center space-x-1">
              {Array.from({ length: 20 }).map((_, i) => (
                <div
                  key={i}
                  className={`w-1 h-8 rounded-full transition-all duration-100 ${
                    audioLevel > (i * 255) / 20 ? "bg-primary" : "bg-muted"
                  }`}
                />
              ))}
            </div>

            {/* Recording Time */}
            {isRecording && (
              <div className="flex items-center space-x-2">
                <Badge variant="destructive">REC {formatTime(recordingTime)}</Badge>
                {isPaused && <Badge variant="secondary">PAUSED</Badge>}
              </div>
            )}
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
