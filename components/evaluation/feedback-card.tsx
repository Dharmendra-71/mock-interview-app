import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, AlertCircle, Lightbulb } from "lucide-react"

interface FeedbackCardProps {
  title: string
  strengths: string[]
  improvements: string[]
  recommendations?: string[]
  detailedFeedback?: string
}

export function FeedbackCard({ title, strengths, improvements, recommendations, detailedFeedback }: FeedbackCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-primary" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {detailedFeedback && (
          <div className="p-4 bg-muted rounded-lg">
            <p className="text-sm leading-relaxed">{detailedFeedback}</p>
          </div>
        )}

        {strengths.length > 0 && (
          <div>
            <h4 className="flex items-center gap-2 text-sm font-semibold text-green-700 mb-3">
              <CheckCircle className="w-4 h-4" />
              Strengths
            </h4>
            <div className="space-y-2">
              {strengths.map((strength, index) => (
                <div key={index} className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                  <p className="text-sm text-muted-foreground">{strength}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {improvements.length > 0 && (
          <div>
            <h4 className="flex items-center gap-2 text-sm font-semibold text-amber-700 mb-3">
              <AlertCircle className="w-4 h-4" />
              Areas for Improvement
            </h4>
            <div className="space-y-2">
              {improvements.map((improvement, index) => (
                <div key={index} className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-2 flex-shrink-0" />
                  <p className="text-sm text-muted-foreground">{improvement}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {recommendations && recommendations.length > 0 && (
          <div>
            <h4 className="flex items-center gap-2 text-sm font-semibold text-blue-700 mb-3">
              <Lightbulb className="w-4 h-4" />
              Recommendations
            </h4>
            <div className="space-y-2">
              {recommendations.map((recommendation, index) => (
                <Badge key={index} variant="outline" className="mr-2 mb-2">
                  {recommendation}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
