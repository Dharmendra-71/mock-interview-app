"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import {
  Download,
  Share2,
  Brain,
  TrendingUp,
  Target,
  MessageSquare,
  CheckCircle,
  Lightbulb,
  BarChart3,
  FileText,
  RefreshCw,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  evaluateInterview,
  type InterviewEvaluation,
  getScoreInterpretation,
  generateScoreInsights,
} from "@/lib/evaluation"
import { ScoreDisplay } from "@/components/evaluation/score-display"
import { FeedbackCard } from "@/components/evaluation/feedback-card"

export default function ResultsPage() {
  const [evaluation, setEvaluation] = useState<InterviewEvaluation | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [setup, setSetup] = useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    loadResults()
  }, [])

  const loadResults = async () => {
    try {
      // Load data from localStorage
      const savedSetup = localStorage.getItem("interviewSetup")
      const savedQuestions = localStorage.getItem("interviewQuestions")
      const savedAnswers = localStorage.getItem("interviewAnswers")

      if (!savedSetup || !savedQuestions || !savedAnswers) {
        router.push("/setup")
        return
      }

      const parsedSetup = JSON.parse(savedSetup)
      const questions = JSON.parse(savedQuestions)
      const answers = JSON.parse(savedAnswers)

      setSetup(parsedSetup)

      // Evaluate the interview
      const interviewEvaluation = await evaluateInterview(questions, answers, parsedSetup.role, parsedSetup.difficulty)
      setEvaluation(interviewEvaluation)
      setIsLoading(false)

      // Save evaluation for future reference
      localStorage.setItem("lastEvaluation", JSON.stringify(interviewEvaluation))
    } catch (error) {
      console.error("Error loading results:", error)
      setIsLoading(false)
    }
  }

  const downloadReport = () => {
    if (!evaluation || !setup) return

    const reportData = {
      timestamp: new Date().toISOString(),
      setup,
      evaluation,
    }

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `interview-report-${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const shareResults = async () => {
    if (!evaluation) return

    const shareText = `I just completed a mock interview with InterviewAI and scored ${evaluation.overallScore}/100! 🎯`

    if (navigator.share) {
      try {
        await navigator.share({
          title: "My Interview Results",
          text: shareText,
          url: window.location.origin,
        })
      } catch (error) {
        console.log("Error sharing:", error)
      }
    } else {
      // Fallback to clipboard
      navigator.clipboard.writeText(shareText)
      alert("Results copied to clipboard!")
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Brain className="w-6 h-6 text-primary animate-pulse" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Analyzing Your Performance</h2>
            <p className="text-muted-foreground">Our AI is evaluating your responses...</p>
            <Progress value={75} className="mt-4" />
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!evaluation || !setup) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <h2 className="text-xl font-semibold mb-4">No Results Found</h2>
            <p className="text-muted-foreground mb-4">Please complete an interview first to see your results.</p>
            <Link href="/setup">
              <Button>Start New Interview</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  const scoreInterpretation = getScoreInterpretation(evaluation.overallScore)
  const insights = generateScoreInsights(evaluation.scoreBreakdown)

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
            <Button variant="outline" size="sm" onClick={shareResults}>
              <Share2 className="w-4 h-4 mr-2" />
              Share
            </Button>
            <Button variant="outline" size="sm" onClick={downloadReport}>
              <Download className="w-4 h-4 mr-2" />
              Download Report
            </Button>
            <Link href="/setup">
              <Button size="sm">
                <RefreshCw className="w-4 h-4 mr-2" />
                New Interview
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Results Header */}
          <div className="text-center mb-8">
            <Badge variant="secondary" className="mb-4">
              Interview Complete
            </Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">Your Interview Results</h1>
            <p className="text-lg text-muted-foreground">
              {setup.role.replace("-", " ").replace(/\b\w/g, (l: string) => l.toUpperCase())} •{" "}
              {setup.difficulty.charAt(0).toUpperCase() + setup.difficulty.slice(1)} Level
            </p>
          </div>

          {/* Overall Score Card */}
          <Card className="mb-8 border-2">
            <CardContent className="p-8">
              <div className="text-center">
                <div className="flex items-center justify-center mb-4">
                  <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-3xl font-bold text-primary">{evaluation.overallScore}</span>
                  </div>
                </div>
                <h2 className="text-2xl font-bold mb-2">{scoreInterpretation.level}</h2>
                <p className="text-muted-foreground mb-4">{scoreInterpretation.description}</p>
                <Badge
                  variant={
                    scoreInterpretation.color === "success"
                      ? "default"
                      : scoreInterpretation.color === "warning"
                        ? "secondary"
                        : "destructive"
                  }
                  className="text-sm px-4 py-1"
                >
                  Overall Score: {evaluation.overallScore}/100
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview" className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="detailed" className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Question Details
              </TabsTrigger>
              <TabsTrigger value="feedback" className="flex items-center gap-2">
                <Lightbulb className="w-4 h-4" />
                Feedback
              </TabsTrigger>
              <TabsTrigger value="report" className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Full Report
              </TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              {/* Score Breakdown */}
              <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-4">
                <ScoreDisplay
                  title="Content Quality"
                  score={evaluation.scoreBreakdown.contentQuality}
                  description="Technical accuracy and depth"
                />
                <ScoreDisplay
                  title="Communication"
                  score={evaluation.scoreBreakdown.communicationSkills}
                  description="Clarity and structure"
                />
                <ScoreDisplay
                  title="Completeness"
                  score={evaluation.scoreBreakdown.completeness}
                  description="Comprehensive responses"
                />
                <ScoreDisplay
                  title="Confidence"
                  score={evaluation.scoreBreakdown.confidence}
                  description="Delivery and presence"
                />
                <ScoreDisplay
                  title="Relevance"
                  score={evaluation.scoreBreakdown.relevance}
                  description="On-topic responses"
                />
              </div>

              {/* Key Insights */}
              {insights.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-primary" />
                      Key Insights
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {insights.map((insight, index) => (
                        <div key={index} className="flex items-start gap-2">
                          <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0" />
                          <p className="text-sm text-muted-foreground">{insight}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Quick Summary */}
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-green-700">
                      <CheckCircle className="w-5 h-5" />
                      Top Strengths
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {evaluation.summary.strengths.slice(0, 3).map((strength, index) => (
                        <div key={index} className="flex items-start gap-2">
                          <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                          <p className="text-sm">{strength}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-amber-700">
                      <Target className="w-5 h-5" />
                      Focus Areas
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {evaluation.summary.areasForImprovement.slice(0, 3).map((area, index) => (
                        <div key={index} className="flex items-start gap-2">
                          <div className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-2 flex-shrink-0" />
                          <p className="text-sm">{area}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Detailed Question Analysis */}
            <TabsContent value="detailed" className="space-y-6">
              {evaluation.questionEvaluations.map((qEval, index) => (
                <Card key={index}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <span className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">
                          {index + 1}
                        </span>
                        Question {index + 1}
                      </CardTitle>
                      <Badge variant="outline">Score: {qEval.overallScore}/100</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-4 bg-muted rounded-lg">
                      <p className="text-sm font-medium text-muted-foreground mb-2">Your Answer:</p>
                      <p className="text-sm leading-relaxed">{qEval.answer}</p>
                    </div>

                    <div className="grid md:grid-cols-5 gap-2">
                      {Object.entries(qEval.scores).map(([key, value]) => (
                        <div key={key} className="text-center">
                          <div className="text-lg font-bold">{value}</div>
                          <div className="text-xs text-muted-foreground capitalize">
                            {key.replace(/([A-Z])/g, " $1").toLowerCase()}
                          </div>
                        </div>
                      ))}
                    </div>

                    {qEval.feedback.detailedFeedback && (
                      <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                        <p className="text-sm leading-relaxed">{qEval.feedback.detailedFeedback}</p>
                      </div>
                    )}

                    {qEval.keywords.length > 0 && (
                      <div>
                        <p className="text-sm font-medium text-muted-foreground mb-2">Key Terms Used:</p>
                        <div className="flex flex-wrap gap-1">
                          {qEval.keywords.map((keyword, kIndex) => (
                            <Badge key={kIndex} variant="outline" className="text-xs">
                              {keyword}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </TabsContent>

            {/* Feedback Tab */}
            <TabsContent value="feedback" className="space-y-6">
              <FeedbackCard
                title="Overall Interview Feedback"
                strengths={evaluation.summary.strengths}
                improvements={evaluation.summary.areasForImprovement}
                recommendations={evaluation.summary.recommendations}
              />

              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="w-5 h-5 text-blue-600" />
                      Recommendations
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {evaluation.summary.recommendations.map((rec, index) => (
                        <div key={index} className="flex items-start gap-2">
                          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                          <p className="text-sm">{rec}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="w-5 h-5 text-purple-600" />
                      Next Steps
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {evaluation.summary.nextSteps.map((step, index) => (
                        <div key={index} className="flex items-start gap-2">
                          <div className="w-1.5 h-1.5 bg-purple-500 rounded-full mt-2 flex-shrink-0" />
                          <p className="text-sm">{step}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Full Report Tab */}
            <TabsContent value="report" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Interview Summary Report</CardTitle>
                  <CardDescription>Complete analysis of your mock interview performance</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold mb-2">Interview Details</h4>
                      <div className="space-y-1 text-sm text-muted-foreground">
                        <p>Role: {setup.role.replace("-", " ").replace(/\b\w/g, (l: string) => l.toUpperCase())}</p>
                        <p>Level: {setup.difficulty.charAt(0).toUpperCase() + setup.difficulty.slice(1)}</p>
                        <p>Format: {setup.type.charAt(0).toUpperCase() + setup.type.slice(1)}</p>
                        <p>Questions: {evaluation.questionEvaluations.length}</p>
                        <p>Date: {new Date().toLocaleDateString()}</p>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-2">Performance Summary</h4>
                      <div className="space-y-1 text-sm text-muted-foreground">
                        <p>Overall Score: {evaluation.overallScore}/100</p>
                        <p>Performance Level: {scoreInterpretation.level}</p>
                        <p>Strongest Area: Content Quality ({evaluation.scoreBreakdown.contentQuality}/100)</p>
                        <p>Focus Area: Communication ({evaluation.scoreBreakdown.communicationSkills}/100)</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-center pt-4">
                    <Button onClick={downloadReport} size="lg">
                      <Download className="w-5 h-5 mr-2" />
                      Download Full Report
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
            <Link href="/setup">
              <Button size="lg" className="w-full sm:w-auto">
                <RefreshCw className="w-5 h-5 mr-2" />
                Take Another Interview
              </Button>
            </Link>
            <Button variant="outline" size="lg" onClick={shareResults} className="w-full sm:w-auto bg-transparent">
              <Share2 className="w-5 h-5 mr-2" />
              Share Results
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
