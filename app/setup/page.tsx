"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { ArrowRight, ArrowLeft, Brain, Code, Users, BarChart3, Briefcase, Stethoscope } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

const roles = [
  {
    id: "web-developer",
    title: "Web Developer",
    icon: Code,
    description: "Frontend, Backend, Full-stack development",
    categories: ["Technical", "Problem Solving", "System Design"],
  },
  {
    id: "data-scientist",
    title: "Data Scientist",
    icon: BarChart3,
    description: "Machine Learning, Analytics, Statistics",
    categories: ["Technical", "Case Studies", "Statistical Analysis"],
  },
  {
    id: "product-manager",
    title: "Product Manager",
    icon: Briefcase,
    description: "Strategy, Roadmaps, User Experience",
    categories: ["Strategic", "Leadership", "Case Studies"],
  },
  {
    id: "marketing-manager",
    title: "Marketing Manager",
    icon: Users,
    description: "Digital Marketing, Brand Strategy, Analytics",
    categories: ["Creative", "Strategic", "Analytical"],
  },
  {
    id: "healthcare",
    title: "Healthcare Professional",
    icon: Stethoscope,
    description: "Medical, Nursing, Healthcare Administration",
    categories: ["Clinical", "Behavioral", "Ethical"],
  },
  {
    id: "general",
    title: "General/Other",
    icon: Brain,
    description: "Common interview questions for any role",
    categories: ["Behavioral", "Situational", "General"],
  },
]

const difficulties = [
  {
    id: "entry",
    title: "Entry Level",
    description: "0-2 years experience",
    questions: "5-7 questions, 15-20 minutes",
  },
  {
    id: "mid",
    title: "Mid Level",
    description: "3-5 years experience",
    questions: "7-10 questions, 20-30 minutes",
  },
  {
    id: "senior",
    title: "Senior Level",
    description: "5+ years experience",
    questions: "8-12 questions, 30-40 minutes",
  },
]

export default function SetupPage() {
  const [selectedRole, setSelectedRole] = useState("")
  const [selectedDifficulty, setSelectedDifficulty] = useState("")
  const [interviewType, setInterviewType] = useState("")
  const router = useRouter()

  const handleStartInterview = () => {
    if (selectedRole && selectedDifficulty && interviewType) {
      // Store selections in localStorage for the interview
      localStorage.setItem(
        "interviewSetup",
        JSON.stringify({
          role: selectedRole,
          difficulty: selectedDifficulty,
          type: interviewType,
        }),
      )
      router.push("/interview")
    }
  }

  const isComplete = selectedRole && selectedDifficulty && interviewType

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
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Progress Header */}
          <div className="text-center mb-8">
            <Badge variant="secondary" className="mb-4">
              Interview Setup
            </Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">Customize Your Mock Interview</h1>
            <p className="text-lg text-muted-foreground">
              Tell us about the role you're preparing for so we can tailor the questions to your needs.
            </p>
          </div>

          {/* Step 1: Role Selection */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">
                  1
                </span>
                Choose Your Target Role
              </CardTitle>
              <CardDescription>Select the position you're interviewing for to get relevant questions.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {roles.map((role) => {
                  const Icon = role.icon
                  return (
                    <Card
                      key={role.id}
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        selectedRole === role.id ? "border-primary bg-primary/5" : "hover:border-primary/50"
                      }`}
                      onClick={() => setSelectedRole(role.id)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                            <Icon className="w-5 h-5 text-primary" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold mb-1">{role.title}</h3>
                            <p className="text-sm text-muted-foreground mb-2">{role.description}</p>
                            <div className="flex flex-wrap gap-1">
                              {role.categories.map((category) => (
                                <Badge key={category} variant="outline" className="text-xs">
                                  {category}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Step 2: Difficulty Level */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">
                  2
                </span>
                Select Experience Level
              </CardTitle>
              <CardDescription>
                Choose your experience level to get appropriately challenging questions.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                {difficulties.map((difficulty) => (
                  <Card
                    key={difficulty.id}
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      selectedDifficulty === difficulty.id ? "border-primary bg-primary/5" : "hover:border-primary/50"
                    }`}
                    onClick={() => setSelectedDifficulty(difficulty.id)}
                  >
                    <CardContent className="p-4 text-center">
                      <h3 className="font-semibold mb-2">{difficulty.title}</h3>
                      <p className="text-sm text-muted-foreground mb-2">{difficulty.description}</p>
                      <Badge variant="outline" className="text-xs">
                        {difficulty.questions}
                      </Badge>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Step 3: Interview Type */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">
                  3
                </span>
                Choose Interview Format
              </CardTitle>
              <CardDescription>Select how you'd like to respond to interview questions.</CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup value={interviewType} onValueChange={setInterviewType}>
                <div className="space-y-4">
                  <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-muted/50">
                    <RadioGroupItem value="video" id="video" />
                    <Label htmlFor="video" className="flex-1 cursor-pointer">
                      <div>
                        <div className="font-medium">Video Recording</div>
                        <div className="text-sm text-muted-foreground">
                          Record yourself answering questions with camera and microphone
                        </div>
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-muted/50">
                    <RadioGroupItem value="audio" id="audio" />
                    <Label htmlFor="audio" className="flex-1 cursor-pointer">
                      <div>
                        <div className="font-medium">Audio Only</div>
                        <div className="text-sm text-muted-foreground">Record voice responses without video</div>
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-muted/50">
                    <RadioGroupItem value="text" id="text" />
                    <Label htmlFor="text" className="flex-1 cursor-pointer">
                      <div>
                        <div className="font-medium">Text Responses</div>
                        <div className="text-sm text-muted-foreground">Type your answers in text format</div>
                      </div>
                    </Label>
                  </div>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          {/* Start Button */}
          <div className="text-center">
            <Button size="lg" className="text-lg px-8" onClick={handleStartInterview} disabled={!isComplete}>
              Start Mock Interview
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            {!isComplete && (
              <p className="text-sm text-muted-foreground mt-2">Please complete all steps above to continue</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
