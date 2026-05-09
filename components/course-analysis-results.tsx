"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { CheckCircle, AlertTriangle, XCircle, TrendingUp, Info, RefreshCw } from "lucide-react"
import Link from "next/link"
import type { AnalysisResult } from "@/lib/course-analyzer"

interface AnalysisResponse extends AnalysisResult {
  analyzedAt: string
  courseInfo: {
    name: string
    provider: string
    price: string
  }
}

export function CourseAnalysisResults() {
  const searchParams = useSearchParams()
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const analyzeFromParams = async () => {
      try {
        const dataParam = searchParams.get("data")
        if (!dataParam) {
          setError("No course data provided")
          setLoading(false)
          return
        }

        const courseData = JSON.parse(dataParam)

        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(courseData),
        })

        if (!response.ok) {
          throw new Error("Analysis failed")
        }

        const result = await response.json()
        setAnalysis(result)
      } catch (err) {
        setError("Failed to analyze course. Please try again.")
        console.error("Analysis error:", err)
      } finally {
        setLoading(false)
      }
    }

    analyzeFromParams()
  }, [searchParams])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-lg font-medium">Analyzing course...</p>
          <p className="text-muted-foreground">This may take a few moments</p>
        </div>
      </div>
    )
  }

  if (error || !analysis) {
    return (
      <Alert variant="destructive">
        <XCircle className="h-4 w-4" />
        <AlertDescription>{error || "No analysis results available"}</AlertDescription>
      </Alert>
    )
  }

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case "low":
        return "text-green-600 bg-green-50 border-green-200"
      case "medium":
        return "text-yellow-600 bg-yellow-50 border-yellow-200"
      case "high":
        return "text-orange-600 bg-orange-50 border-orange-200"
      case "critical":
        return "text-red-600 bg-red-50 border-red-200"
      default:
        return "text-gray-600 bg-gray-50 border-gray-200"
    }
  }

  const getScoreIcon = (score: number) => {
    if (score >= 8) return <CheckCircle className="h-5 w-5 text-green-600" />
    if (score >= 6) return <TrendingUp className="h-5 w-5 text-yellow-600" />
    if (score >= 4) return <AlertTriangle className="h-5 w-5 text-orange-600" />
    return <XCircle className="h-5 w-5 text-red-600" />
  }

  return (
    <div className="space-y-6">
      {/* Course Info Header */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-2xl">{analysis.courseInfo.name}</CardTitle>
              <CardDescription className="text-lg">
                by {analysis.courseInfo.provider} • {analysis.courseInfo.price}
              </CardDescription>
            </div>
            <Badge className={getRiskColor(analysis.riskLevel)}>{analysis.riskLevel.toUpperCase()} RISK</Badge>
          </div>
        </CardHeader>
      </Card>

      {/* Main Analysis Results */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Score and Verdict */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {getScoreIcon(analysis.score)}
              Overall Assessment
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Trust Score</span>
                <span className="text-2xl font-bold">{analysis.score}/10</span>
              </div>
              <Progress value={analysis.score * 10} className="h-3" />
            </div>

            <div className="p-4 bg-muted rounded-lg">
              <h4 className="font-semibold mb-2">Verdict</h4>
              <p className="text-lg font-medium">{analysis.verdict}</p>
            </div>
          </CardContent>
        </Card>

        {/* Advice */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="h-5 w-5" />
              Our Recommendation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed">{analysis.advice}</p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analysis */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Positive Signals */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-700">
              <CheckCircle className="h-5 w-5" />
              Positive Signals ({analysis.positives.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analysis.positives.length > 0 ? (
              <ul className="space-y-2">
                {analysis.positives.map((positive, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">{positive}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground text-sm">No significant positive signals detected.</p>
            )}
          </CardContent>
        </Card>

        {/* Red Flags */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700">
              <AlertTriangle className="h-5 w-5" />
              Red Flags ({analysis.redFlags.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analysis.redFlags.length > 0 ? (
              <ul className="space-y-2">
                {analysis.redFlags.map((flag, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">{flag}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground text-sm">No major red flags detected.</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild>
              <Link href="/evaluate">Analyze Another Course</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/compare">Compare with Another Course</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/">Back to Home</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Analysis Timestamp */}
      <p className="text-center text-sm text-muted-foreground">
        Analysis completed on {new Date(analysis.analyzedAt).toLocaleString()}
      </p>
    </div>
  )
}
