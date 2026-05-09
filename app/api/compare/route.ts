import { type NextRequest, NextResponse } from "next/server"
import { CourseAnalyzer, type CourseData } from "@/lib/course-analyzer"

export async function POST(request: NextRequest) {
  try {
    const { courseA, courseB }: { courseA: CourseData; courseB: CourseData } = await request.json()

    // Validate required fields for both courses
    if (!courseA.courseName || !courseA.provider || !courseA.description) {
      return NextResponse.json(
        { error: "Missing required fields for Course A: courseName, provider, and description are required" },
        { status: 400 },
      )
    }

    if (!courseB.courseName || !courseB.provider || !courseB.description) {
      return NextResponse.json(
        { error: "Missing required fields for Course B: courseName, provider, and description are required" },
        { status: 400 },
      )
    }

    // Initialize analyzer and perform comparison
    const analyzer = new CourseAnalyzer()
    const result = analyzer.compare(courseA, courseB)

    return NextResponse.json(result)
  } catch (error) {
    console.error("Comparison error:", error)
    return NextResponse.json({ error: "Failed to compare courses. Please try again." }, { status: 500 })
  }
}
