// AI evaluation and scoring system
export interface EvaluationCriteria {
  contentQuality: number // 0-100
  communicationSkills: number // 0-100
  completeness: number // 0-100
  confidence: number // 0-100
  relevance: number // 0-100
}

export interface QuestionEvaluation {
  questionId: string
  answer: string
  scores: EvaluationCriteria
  overallScore: number // 0-100
  feedback: {
    strengths: string[]
    improvements: string[]
    detailedFeedback: string
  }
  keywords: string[]
  duration?: number
}

export interface InterviewEvaluation {
  overallScore: number
  questionEvaluations: QuestionEvaluation[]
  summary: {
    strengths: string[]
    areasForImprovement: string[]
    recommendations: string[]
    nextSteps: string[]
  }
  scoreBreakdown: EvaluationCriteria
}

// Mock AI evaluation function - in production this would call OpenAI/Gemini
export async function evaluateAnswer(
  questionText: string,
  answer: string,
  questionCategory: string,
  role: string,
  difficulty: string,
): Promise<QuestionEvaluation> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 1500))

  // Mock evaluation logic based on answer content
  const answerLength = answer.length
  const wordCount = answer.split(" ").length
  const hasStructure = answer.includes("first") || answer.includes("second") || answer.includes("finally")
  const hasExamples = answer.includes("example") || answer.includes("for instance") || answer.includes("such as")

  // Calculate scores based on mock criteria
  const contentQuality = Math.min(100, Math.max(20, (wordCount / 50) * 100 + (hasExamples ? 20 : 0)))
  const communicationSkills = Math.min(100, Math.max(30, (answerLength / 500) * 100 + (hasStructure ? 25 : 0)))
  const completeness = Math.min(100, Math.max(25, (wordCount / 30) * 100))
  const confidence = Math.min(100, Math.max(40, 60 + Math.random() * 30))
  const relevance = Math.min(100, Math.max(35, 70 + Math.random() * 25))

  const overallScore = Math.round((contentQuality + communicationSkills + completeness + confidence + relevance) / 5)

  // Generate feedback based on scores and content
  const strengths: string[] = []
  const improvements: string[] = []

  if (contentQuality >= 70) strengths.push("Strong technical knowledge demonstrated")
  if (communicationSkills >= 70) strengths.push("Clear and well-structured communication")
  if (completeness >= 70) strengths.push("Comprehensive answer covering key points")
  if (hasExamples) strengths.push("Good use of specific examples")
  if (hasStructure) strengths.push("Well-organized response structure")

  if (contentQuality < 60) improvements.push("Provide more detailed technical explanations")
  if (communicationSkills < 60) improvements.push("Work on structuring your responses more clearly")
  if (completeness < 60) improvements.push("Ensure you address all aspects of the question")
  if (wordCount < 20) improvements.push("Provide more comprehensive answers")
  if (!hasExamples) improvements.push("Include specific examples to support your points")

  // Generate role-specific feedback
  let detailedFeedback = ""
  if (role === "web-developer") {
    detailedFeedback = generateTechnicalFeedback(questionCategory, overallScore, hasExamples)
  } else if (role === "product-manager") {
    detailedFeedback = generateProductFeedback(questionCategory, overallScore, hasStructure)
  } else {
    detailedFeedback = generateGeneralFeedback(questionCategory, overallScore)
  }

  // Extract keywords (mock implementation)
  const keywords = extractKeywords(answer, role)

  return {
    questionId: `q-${Date.now()}`,
    answer,
    scores: {
      contentQuality: Math.round(contentQuality),
      communicationSkills: Math.round(communicationSkills),
      completeness: Math.round(completeness),
      confidence: Math.round(confidence),
      relevance: Math.round(relevance),
    },
    overallScore,
    feedback: {
      strengths,
      improvements,
      detailedFeedback,
    },
    keywords,
  }
}

function generateTechnicalFeedback(category: string, score: number, hasExamples: boolean): string {
  if (score >= 80) {
    return "Excellent technical response! You demonstrated strong understanding of the concepts and provided clear explanations. Your answer shows deep knowledge and practical experience."
  } else if (score >= 60) {
    return hasExamples
      ? "Good technical foundation with relevant examples. Consider expanding on the implementation details and potential challenges you might face."
      : "Solid technical understanding shown. Adding specific examples or code snippets would strengthen your response and demonstrate practical experience."
  } else {
    return "Your response shows basic understanding, but could benefit from more technical depth. Consider discussing specific technologies, methodologies, or real-world applications to strengthen your answer."
  }
}

function generateProductFeedback(category: string, score: number, hasStructure: boolean): string {
  if (score >= 80) {
    return "Outstanding product thinking! You demonstrated strategic mindset, user-centric approach, and clear prioritization framework. Your structured response shows strong PM capabilities."
  } else if (score >= 60) {
    return hasStructure
      ? "Good product sense with clear structure. Consider adding more details about metrics, user research, or stakeholder management to enhance your response."
      : "Solid product understanding. Structuring your response with clear frameworks (like prioritization matrices or user journey mapping) would make it more compelling."
  } else {
    return "Your response touches on product concepts but could be more strategic. Focus on user needs, business impact, and data-driven decision making to strengthen your product management approach."
  }
}

function generateGeneralFeedback(category: string, score: number): string {
  if (score >= 80) {
    return "Excellent response! You provided a comprehensive, well-structured answer that directly addresses the question. Your communication is clear and demonstrates strong professional capabilities."
  } else if (score >= 60) {
    return "Good response with relevant points covered. Consider adding more specific examples or expanding on key concepts to make your answer more compelling and memorable."
  } else {
    return "Your response addresses the question but could be more detailed and structured. Focus on providing specific examples, clear reasoning, and demonstrating your relevant experience."
  }
}

function extractKeywords(answer: string, role: string): string[] {
  const commonKeywords = ["experience", "team", "project", "challenge", "solution", "result"]
  const roleKeywords: Record<string, string[]> = {
    "web-developer": ["javascript", "react", "api", "database", "frontend", "backend", "performance", "testing"],
    "data-scientist": ["data", "analysis", "model", "python", "machine learning", "statistics", "visualization"],
    "product-manager": ["user", "feature", "roadmap", "stakeholder", "metrics", "strategy", "market", "requirements"],
    "marketing-manager": ["campaign", "brand", "audience", "conversion", "analytics", "content", "social media"],
    healthcare: ["patient", "care", "safety", "protocol", "treatment", "clinical", "medical", "health"],
  }

  const relevantKeywords = [...commonKeywords, ...(roleKeywords[role] || [])]
  const answerLower = answer.toLowerCase()

  return relevantKeywords.filter((keyword) => answerLower.includes(keyword.toLowerCase())).slice(0, 8)
}

export async function evaluateInterview(
  questions: any[],
  answers: string[],
  role: string,
  difficulty: string,
): Promise<InterviewEvaluation> {
  // Evaluate each question-answer pair
  const questionEvaluations: QuestionEvaluation[] = []

  for (let i = 0; i < questions.length; i++) {
    if (answers[i] && answers[i].trim()) {
      const evaluation = await evaluateAnswer(questions[i].text, answers[i], questions[i].category, role, difficulty)
      questionEvaluations.push(evaluation)
    }
  }

  // Calculate overall scores
  const overallScore = Math.round(
    questionEvaluations.reduce((sum, qEval) => sum + qEval.overallScore, 0) / questionEvaluations.length,
  )

  const scoreBreakdown: EvaluationCriteria = {
    contentQuality: Math.round(
      questionEvaluations.reduce((sum, qEval) => sum + qEval.scores.contentQuality, 0) / questionEvaluations.length,
    ),
    communicationSkills: Math.round(
      questionEvaluations.reduce((sum, qEval) => sum + qEval.scores.communicationSkills, 0) /
        questionEvaluations.length,
    ),
    completeness: Math.round(
      questionEvaluations.reduce((sum, qEval) => sum + qEval.scores.completeness, 0) / questionEvaluations.length,
    ),
    confidence: Math.round(
      questionEvaluations.reduce((sum, qEval) => sum + qEval.scores.confidence, 0) / questionEvaluations.length,
    ),
    relevance: Math.round(
      questionEvaluations.reduce((sum, qEval) => sum + qEval.scores.relevance, 0) / questionEvaluations.length,
    ),
  }

  // Generate overall summary
  const allStrengths = questionEvaluations.flatMap((qEval) => qEval.feedback.strengths)
  const allImprovements = questionEvaluations.flatMap((qEval) => qEval.feedback.improvements)

  const uniqueStrengths = [...new Set(allStrengths)].slice(0, 5)
  const uniqueImprovements = [...new Set(allImprovements)].slice(0, 5)

  const recommendations = generateRecommendations(role, scoreBreakdown, overallScore)
  const nextSteps = generateNextSteps(role, overallScore, uniqueImprovements)

  return {
    overallScore,
    questionEvaluations,
    summary: {
      strengths: uniqueStrengths,
      areasForImprovement: uniqueImprovements,
      recommendations,
      nextSteps,
    },
    scoreBreakdown,
  }
}

function generateRecommendations(role: string, scores: EvaluationCriteria, overallScore: number): string[] {
  const recommendations: string[] = []

  if (scores.contentQuality < 70) {
    recommendations.push(`Study ${role} fundamentals and industry best practices`)
  }

  if (scores.communicationSkills < 70) {
    recommendations.push("Practice the STAR method (Situation, Task, Action, Result) for behavioral questions")
  }

  if (scores.completeness < 70) {
    recommendations.push("Take time to fully understand questions before answering")
  }

  if (overallScore >= 80) {
    recommendations.push("Continue practicing with advanced scenarios and case studies")
  } else if (overallScore >= 60) {
    recommendations.push("Focus on providing more specific examples and quantifiable results")
  } else {
    recommendations.push("Consider additional preparation and practice before your actual interview")
  }

  // Role-specific recommendations
  if (role === "web-developer") {
    recommendations.push("Review system design concepts and coding best practices")
  } else if (role === "product-manager") {
    recommendations.push("Study product frameworks like Jobs-to-be-Done and OKRs")
  }

  return recommendations.slice(0, 4)
}

function generateNextSteps(role: string, overallScore: number, improvements: string[]): string[] {
  const nextSteps: string[] = []

  if (overallScore < 60) {
    nextSteps.push("Schedule additional mock interviews to build confidence")
    nextSteps.push("Research common interview questions for your target role")
  }

  if (improvements.includes("Provide more detailed technical explanations")) {
    nextSteps.push("Review technical concepts and practice explaining them simply")
  }

  if (improvements.includes("Include specific examples to support your points")) {
    nextSteps.push("Prepare 3-5 STAR format stories from your experience")
  }

  nextSteps.push("Research the company and role-specific requirements")
  nextSteps.push("Practice with a friend or mentor for additional feedback")

  return nextSteps.slice(0, 4)
}

export function getScoreInterpretation(score: number): {
  level: string
  color: "success" | "warning" | "destructive"
  description: string
} {
  if (score >= 85) {
    return {
      level: "Excellent",
      color: "success",
      description: "Outstanding performance! You're well-prepared for interviews.",
    }
  } else if (score >= 75) {
    return {
      level: "Very Good",
      color: "success",
      description: "Strong performance with minor areas for improvement.",
    }
  } else if (score >= 65) {
    return {
      level: "Good",
      color: "warning",
      description: "Solid foundation with room for enhancement.",
    }
  } else if (score >= 50) {
    return {
      level: "Fair",
      color: "warning",
      description: "Basic competency shown, but significant improvement needed.",
    }
  } else {
    return {
      level: "Needs Improvement",
      color: "destructive",
      description: "Requires substantial preparation before interviewing.",
    }
  }
}

export function generateScoreInsights(scores: EvaluationCriteria): string[] {
  const insights: string[] = []
  const scoreEntries = Object.entries(scores) as [keyof EvaluationCriteria, number][]

  // Find highest and lowest scoring areas
  const sortedScores = scoreEntries.sort((a, b) => b[1] - a[1])
  const highest = sortedScores[0]
  const lowest = sortedScores[sortedScores.length - 1]

  if (highest[1] >= 80) {
    insights.push(`Your ${highest[0].replace(/([A-Z])/g, " $1").toLowerCase()} is a key strength`)
  }

  if (lowest[1] < 60) {
    insights.push(`Focus on improving your ${lowest[0].replace(/([A-Z])/g, " $1").toLowerCase()}`)
  }

  // Check for balanced performance
  const scoreRange = highest[1] - lowest[1]
  if (scoreRange < 15) {
    insights.push("You show consistent performance across all areas")
  } else if (scoreRange > 30) {
    insights.push("Consider balancing your skills across different areas")
  }

  return insights
}
