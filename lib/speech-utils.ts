// Speech-to-text and text-to-speech utilities
export class SpeechManager {
  private recognition: any | null = null
  private synthesis: SpeechSynthesis | null = null
  private isListening = false

  constructor() {
    if (typeof window !== "undefined") {
      // Initialize speech recognition
      const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition()
        this.recognition.continuous = true
        this.recognition.interimResults = true
        this.recognition.lang = "en-US"
      }

      // Initialize speech synthesis
      this.synthesis = window.speechSynthesis
    }
  }

  // Text-to-Speech
  speak(text: string, options: { rate?: number; pitch?: number; volume?: number } = {}) {
    if (!this.synthesis) return

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = options.rate || 0.9
    utterance.pitch = options.pitch || 1
    utterance.volume = options.volume || 0.8

    // Use a professional-sounding voice if available
    const voices = this.synthesis.getVoices()
    const preferredVoice = voices.find((voice) => voice.name.includes("Google") || voice.name.includes("Microsoft"))
    if (preferredVoice) {
      utterance.voice = preferredVoice
    }

    this.synthesis.speak(utterance)
  }

  stopSpeaking() {
    if (this.synthesis) {
      this.synthesis.cancel()
    }
  }

  // Speech-to-Text
  startListening(onResult: (transcript: string, isFinal: boolean) => void, onError?: (error: string) => void) {
    if (!this.recognition || this.isListening) return

    this.recognition.onresult = (event) => {
      let transcript = ""
      let isFinal = false

      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript
        if (event.results[i].isFinal) {
          isFinal = true
        }
      }

      onResult(transcript, isFinal)
    }

    this.recognition.onerror = (event) => {
      onError?.(event.error)
    }

    this.recognition.start()
    this.isListening = true
  }

  stopListening() {
    if (this.recognition && this.isListening) {
      this.recognition.stop()
      this.isListening = false
    }
  }

  isSupported() {
    return !!(this.recognition && this.synthesis)
  }
}
