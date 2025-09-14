"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, ArrowRight, Brain, Volume2, VolumeX, Clock, CheckCircle } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { generateQuestions, type Question } from "@/lib/interview-data"
import { SpeechManager } from "@/lib/speech-utils"
import { VideoRecorder } from "@/components/recording/video-recorder"
import { AudioRecorder } from "@/components/recording/audio-recorder"

interface InterviewSetup {
  role: string
  difficulty: string
  type: string
}

export default function InterviewPage() {
  const [setup, setSetup] = useState<InterviewSetup | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [textAnswer, setTextAnswer] = useState("")
  const [answers, setAnswers] = useState<string[]>([])
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [timeLeft, setTimeLeft] = useState(0)
  const [currentTranscript, setCurrentTranscript] = useState("")

  const router = useRouter()
  const questionTimerRef = useRef<NodeJS.Timeout | null>(null)
  const speechManagerRef = useRef<SpeechManager | null>(null)

  useEffect(() => {
    // Initialize speech manager
    speechManagerRef.current = new SpeechManager()

    // Load interview setup from localStorage
    const savedSetup = localStorage.getItem("interviewSetup")
    if (!savedSetup) {
      router.push("/setup")
      return
    }

    const parsedSetup: InterviewSetup = JSON.parse(savedSetup)
    setSetup(parsedSetup)

    // Generate questions
    generateQuestions(parsedSetup.role, parsedSetup.difficulty, 5).then((generatedQuestions) => {
      setQuestions(generatedQuestions)
      setAnswers(new Array(generatedQuestions.length).fill(""))
      setIsLoading(false)

      // Start timer for first question
      if (generatedQuestions[0]?.timeLimit) {
        setTimeLeft(generatedQuestions[0].timeLimit)
        startQuestionTimer(generatedQuestions[0].timeLimit)
      }
    })

    return () => {
      // Cleanup
      if (questionTimerRef.current) clearInterval(questionTimerRef.current)
      speechManagerRef.current?.stopSpeaking()
      speechManagerRef.current?.stopListening()
    }
  }, [router])

  const startQuestionTimer = (duration: number) => {
    if (questionTimerRef.current) clearInterval(questionTimerRef.current)

    questionTimerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(questionTimerRef.current!)
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }

  const speakQuestion = (question: string) => {
    if (speechManagerRef.current) {
      setIsSpeaking(true)
      speechManagerRef.current.speak(question)

      // Reset speaking state after estimated time
      setTimeout(() => {
        setIsSpeaking(false)
      }, question.length * 50) // Rough estimate
    }
  }

  const handleRecordingComplete = (blob: Blob, transcript?: string) => {
    // Save the answer
    const answer = transcript || "Recording completed"
    const newAnswers = [...answers]
    newAnswers[currentQuestionIndex] = answer
    setAnswers(newAnswers)
    setCurrentTranscript("")
  }

  const handleTranscriptUpdate = (transcript: string) => {
    setCurrentTranscript(transcript)
  }

  const nextQuestion = () => {
    // Save text answer if in text mode
    if (setup?.type === "text" && textAnswer.trim()) {
      const newAnswers = [...answers]
      newAnswers[currentQuestionIndex] = textAnswer
      setAnswers(newAnswers)
    }

    if (currentQuestionIndex < questions.length - 1) {
      const nextIndex = currentQuestionIndex + 1
      setCurrentQuestionIndex(nextIndex)
      setTextAnswer("")
      setCurrentTranscript("")

      // Start timer for next question
      if (questions[nextIndex]?.timeLimit) {
        setTimeLeft(questions[nextIndex].timeLimit)
        startQuestionTimer(questions[nextIndex].timeLimit)
      }
    } else {
      // Interview complete - save results and go to results page
      const finalAnswers = [...answers]
      if (setup?.type === "text" && textAnswer.trim()) {
        finalAnswers[currentQuestionIndex] = textAnswer
      }

      localStorage.setItem("interviewAnswers", JSON.stringify(finalAnswers))
      localStorage.setItem("interviewQuestions", JSON.stringify(questions))
      router.push("/results")
    }
  }

  const previousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
      setTextAnswer(answers[currentQuestionIndex - 1] || "")
      setCurrentTranscript("")
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Brain className="w-6 h-6 text-primary animate-pulse" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Preparing Your Interview</h2>
            <p className="text-muted-foreground">Generating personalized questions...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!setup || questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <h2 className="text-xl font-semibold mb-4">Setup Required</h2>
            <p className="text-muted-foreground mb-4">Please complete the interview setup first.</p>
            <Link href="/setup">
              <Button>Go to Setup</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  const currentQuestion = questions[currentQuestionIndex]
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100
  const hasAnswer = answers[currentQuestionIndex] || (setup.type === "text" && textAnswer.trim())

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Brain className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">InterviewAI</span>
          </Link>

          <div className="flex items-center space-x-4">
            <Badge variant="secondary">
              Question {currentQuestionIndex + 1} of {questions.length}
            </Badge>
            {timeLeft > 0 && (
              <div className="flex items-center space-x-2 text-sm">
                <Clock className="w-4 h-4" />
                <span className={timeLeft <= 30 ? "text-destructive font-medium" : ""}>{formatTime(timeLeft)}</span>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Interview Progress</span>
              <span className="text-sm text-muted-foreground">{Math.round(progress)}% Complete</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Question Panel */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <span className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">
                      {currentQuestionIndex + 1}
                    </span>
                    Interview Question
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="capitalize">
                      {currentQuestion.category}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => speakQuestion(currentQuestion.text)}
                      disabled={isSpeaking}
                    >
                      {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-lg leading-relaxed">{currentQuestion.text}</p>

                  {currentQuestion.followUp && (
                    <div className="p-4 bg-muted rounded-lg">
                      <p className="text-sm font-medium text-muted-foreground mb-1">Follow-up:</p>
                      <p className="text-sm">{currentQuestion.followUp}</p>
                    </div>
                  )}

                  {/* Answer Status */}
                  {hasAnswer && (
                    <div className="flex items-center space-x-2 text-sm text-green-600">
                      <CheckCircle className="w-4 h-4" />
                      <span>Answer recorded</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-4">
                    <Button variant="outline" onClick={previousQuestion} disabled={currentQuestionIndex === 0}>
                      <ArrowLeft className="w-4 h-4 mr-2" />
                      Previous
                    </Button>

                    <Button onClick={nextQuestion}>
                      {currentQuestionIndex === questions.length - 1 ? "Finish Interview" : "Next Question"}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recording/Response Panel */}
            <Card>
              <CardHeader>
                <CardTitle>Your Response</CardTitle>
                <CardDescription>
                  {setup.type === "video" && "Record your video response"}
                  {setup.type === "audio" && "Record your audio response"}
                  {setup.type === "text" && "Type your response"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Video Recording */}
                {setup.type === "video" && (
                  <VideoRecorder
                    onRecordingComplete={handleRecordingComplete}
                    onTranscriptUpdate={handleTranscriptUpdate}
                    isActive={true}
                  />
                )}

                {/* Audio Recording */}
                {setup.type === "audio" && (
                  <AudioRecorder
                    onRecordingComplete={handleRecordingComplete}
                    onTranscriptUpdate={handleTranscriptUpdate}
                    isActive={true}
                  />
                )}

                {/* Text Input */}
                {setup.type === "text" && (
                  <Textarea
                    placeholder="Type your answer here..."
                    value={textAnswer}
                    onChange={(e) => setTextAnswer(e.target.value)}
                    className="min-h-32"
                  />
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
