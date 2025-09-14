"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts"
import type { EvaluationCriteria } from "@/lib/evaluation"

interface PerformanceChartProps {
  scores: EvaluationCriteria
  type?: "radar" | "bar"
}

export function PerformanceChart({ scores, type = "radar" }: PerformanceChartProps) {
  const data = [
    {
      subject: "Content Quality",
      score: scores.contentQuality,
      fullMark: 100,
    },
    {
      subject: "Communication",
      score: scores.communicationSkills,
      fullMark: 100,
    },
    {
      subject: "Completeness",
      score: scores.completeness,
      fullMark: 100,
    },
    {
      subject: "Confidence",
      score: scores.confidence,
      fullMark: 100,
    },
    {
      subject: "Relevance",
      score: scores.relevance,
      fullMark: 100,
    },
  ]

  if (type === "radar") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Performance Radar</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={data}>
              <PolarGrid />
              <PolarAngleAxis dataKey="subject" />
              <PolarRadiusAxis angle={90} domain={[0, 100]} />
              <Radar
                name="Score"
                dataKey="score"
                stroke="hsl(var(--primary))"
                fill="hsl(var(--primary))"
                fillOpacity={0.1}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Score Breakdown</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="subject" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Bar dataKey="score" fill="hsl(var(--primary))" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
