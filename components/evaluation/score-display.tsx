import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"

interface ScoreDisplayProps {
  title: string
  score: number
  maxScore?: number
  showTrend?: boolean
  trend?: "up" | "down" | "neutral"
  description?: string
  color?: "default" | "success" | "warning" | "destructive"
}

export function ScoreDisplay({
  title,
  score,
  maxScore = 100,
  showTrend = false,
  trend = "neutral",
  description,
  color = "default",
}: ScoreDisplayProps) {
  const percentage = (score / maxScore) * 100

  const getScoreColor = () => {
    if (color !== "default") return color
    if (percentage >= 80) return "success"
    if (percentage >= 60) return "warning"
    return "destructive"
  }

  const getScoreLabel = () => {
    if (percentage >= 90) return "Excellent"
    if (percentage >= 80) return "Very Good"
    if (percentage >= 70) return "Good"
    if (percentage >= 60) return "Fair"
    return "Needs Improvement"
  }

  const scoreColor = getScoreColor()
  const progressColor = {
    success: "bg-green-500",
    warning: "bg-yellow-500",
    destructive: "bg-red-500",
    default: "bg-primary",
  }[scoreColor]

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          {showTrend && (
            <div className="flex items-center">
              {trend === "up" && <TrendingUp className="w-4 h-4 text-green-500" />}
              {trend === "down" && <TrendingDown className="w-4 h-4 text-red-500" />}
              {trend === "neutral" && <Minus className="w-4 h-4 text-muted-foreground" />}
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold">{score}</span>
            <Badge
              variant={scoreColor === "success" ? "default" : scoreColor === "warning" ? "secondary" : "destructive"}
            >
              {getScoreLabel()}
            </Badge>
          </div>
          <Progress value={percentage} className="h-2" />
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
      </CardContent>
    </Card>
  )
}
