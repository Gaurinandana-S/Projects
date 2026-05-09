"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { CheckCircle, AlertTriangle, XCircle, TrendingUp, Trophy, RefreshCw, GitCompare } from "lucide-react"
import Link from "next/link"
import type { ComparisonResult } from "@/lib/course-analyzer"

export function CourseComparisonResults() {
  const searchParams = useSearchParams()
  const [comparison, setComparison] = useState<ComparisonResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const compareFromParams = async () => {
      try {
        const courseAParam = searchParams.get("courseA")
        const courseBParam = searchParams.get("courseB")

        if (!courseAParam || !courseBParam) {
          setError("Missing course data for comparison")
          setLoading(false)
          return
        }

        const courseA = JSON.parse(courseAParam)
        const courseB = JSON.parse(courseBParam)

        const response = await fetch("/api/compare", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ courseA, courseB }),
        })

        if (!response.ok) {
          throw new Error("Comparison failed")
        }

        const result = await response.json()
        setComparison(result)
      } catch (err) {
        setError("Failed to compare courses. Please try again.")
        console.error("Comparison error:", err)
      } finally {
        setLoading(false)
      }
    }

    compareFromParams()
  }, [searchParams])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-lg font-medium">Comparing courses...</p>
          <p className="text-muted-foreground">This may take a few moments</p>
        </div>
      </div>
    )
  }

  if (error || !comparison) {
    return (
      <Alert variant="destructive">
        <XCircle className="h-4 w-4" />
        <AlertDescription>{error || "No comparison results available"}</AlertDescription>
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

  const getWinnerIcon = (winner: "A" | "B" | "tie") => {
    if (winner === "tie") return null
    return <Trophy className="h-4 w-4 text-yellow-600" />
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl md:text-4xl font-bold mb-4 flex items-center justify-center gap-2">
          <GitCompare className="h-8 w-8" />
          Course Comparison Results
        </h1>
      </div>

      {/* Overall Recommendation */}
      <Card className="border-2 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            {comparison.recommendation.winner !== "tie" && <Trophy className="h-6 w-6 text-yellow-600" />}
            Our Recommendation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center space-y-4">
            {comparison.recommendation.winner === "tie" ? (
              <div>
                <h3 className="text-2xl font-bold text-muted-foreground mb-2">It's a Tie!</h3>
                <p className="text-lg">{comparison.recommendation.reason}</p>
              </div>
            ) : (
              <div>
                <h3 className="text-2xl font-bold text-primary mb-2">
                  Course {comparison.recommendation.winner} is the Better Choice
                </h3>
                <p className="text-lg font-medium">{comparison.recommendation.reason}</p>
              </div>
            )}
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-muted-foreground">{comparison.recommendation.summary}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Side-by-Side Comparison */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Course A */}
        <Card className={comparison.recommendation.winner === "A" ? "border-2 border-primary/50" : ""}>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">
                    A
                  </div>
                  {comparison.courseA.courseInfo.name}
                  {comparison.recommendation.winner === "A" && getWinnerIcon("A")}
                </CardTitle>
                <CardDescription className="text-base">
                  by {comparison.courseA.courseInfo.provider} • {comparison.courseA.courseInfo.price}
                </CardDescription>
              </div>
              <Badge className={getRiskColor(comparison.courseA.riskLevel)}>
                {comparison.courseA.riskLevel.toUpperCase()} RISK
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Score */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium flex items-center gap-2">
                  {getScoreIcon(comparison.courseA.score)}
                  Trust Score
                </span>
                <span className="text-xl font-bold">{comparison.courseA.score}/10</span>
              </div>
              <Progress value={comparison.courseA.score * 10} className="h-2" />
            </div>

            {/* Verdict */}
            <div className="p-3 bg-muted rounded-lg">
              <p className="font-medium">{comparison.courseA.verdict}</p>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Positives:</span>
                <span className="ml-2 font-medium text-green-600">{comparison.courseA.positives.length}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Red Flags:</span>
                <span className="ml-2 font-medium text-red-600">{comparison.courseA.redFlags.length}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Course B */}
        <Card className={comparison.recommendation.winner === "B" ? "border-2 border-primary/50" : ""}>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">
                    B
                  </div>
                  {comparison.courseB.courseInfo.name}
                  {comparison.recommendation.winner === "B" && getWinnerIcon("B")}
                </CardTitle>
                <CardDescription className="text-base">
                  by {comparison.courseB.courseInfo.provider} • {comparison.courseB.courseInfo.price}
                </CardDescription>
              </div>
              <Badge className={getRiskColor(comparison.courseB.riskLevel)}>
                {comparison.courseB.riskLevel.toUpperCase()} RISK
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Score */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium flex items-center gap-2">
                  {getScoreIcon(comparison.courseB.score)}
                  Trust Score
                </span>
                <span className="text-xl font-bold">{comparison.courseB.score}/10</span>
              </div>
              <Progress value={comparison.courseB.score * 10} className="h-2" />
            </div>

            {/* Verdict */}
            <div className="p-3 bg-muted rounded-lg">
              <p className="font-medium">{comparison.courseB.verdict}</p>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Positives:</span>
                <span className="ml-2 font-medium text-green-600">{comparison.courseB.positives.length}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Red Flags:</span>
                <span className="ml-2 font-medium text-red-600">{comparison.courseB.redFlags.length}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed Comparison</CardTitle>
          <CardDescription>Side-by-side analysis across key criteria</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Trustworthiness */}
            <div className="grid grid-cols-3 gap-4 items-center">
              <div className="text-sm font-medium">Trustworthiness</div>
              <div className="text-center">
                {comparison.comparison.trustworthiness.winner === "A" && (
                  <Badge variant="secondary" className="bg-green-50 text-green-700">
                    Course A Wins
                  </Badge>
                )}
                {comparison.comparison.trustworthiness.winner === "B" && (
                  <Badge variant="secondary" className="bg-green-50 text-green-700">
                    Course B Wins
                  </Badge>
                )}
                {comparison.comparison.trustworthiness.winner === "tie" && <Badge variant="secondary">Tie</Badge>}
              </div>
              <div className="text-sm text-muted-foreground">{comparison.comparison.trustworthiness.reason}</div>
            </div>

            {/* Value */}
            <div className="grid grid-cols-3 gap-4 items-center">
              <div className="text-sm font-medium">Value for Money</div>
              <div className="text-center">
                {comparison.comparison.value.winner === "A" && (
                  <Badge variant="secondary" className="bg-green-50 text-green-700">
                    Course A Wins
                  </Badge>
                )}
                {comparison.comparison.value.winner === "B" && (
                  <Badge variant="secondary" className="bg-green-50 text-green-700">
                    Course B Wins
                  </Badge>
                )}
                {comparison.comparison.value.winner === "tie" && <Badge variant="secondary">Tie</Badge>}
              </div>
              <div className="text-sm text-muted-foreground">{comparison.comparison.value.reason}</div>
            </div>

            {/* Safety */}
            <div className="grid grid-cols-3 gap-4 items-center">
              <div className="text-sm font-medium">Safety (Fewer Red Flags)</div>
              <div className="text-center">
                {comparison.comparison.redFlags.winner === "A" && (
                  <Badge variant="secondary" className="bg-green-50 text-green-700">
                    Course A Wins
                  </Badge>
                )}
                {comparison.comparison.redFlags.winner === "B" && (
                  <Badge variant="secondary" className="bg-green-50 text-green-700">
                    Course B Wins
                  </Badge>
                )}
                {comparison.comparison.redFlags.winner === "tie" && <Badge variant="secondary">Tie</Badge>}
              </div>
              <div className="text-sm text-muted-foreground">{comparison.comparison.redFlags.reason}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild>
              <Link href="/compare">Compare Different Courses</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/evaluate">Evaluate Single Course</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/">Back to Home</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Analysis Timestamp */}
      <p className="text-center text-sm text-muted-foreground">
        Comparison completed on {new Date(comparison.analyzedAt).toLocaleString()}
      </p>
    </div>
  )
}
