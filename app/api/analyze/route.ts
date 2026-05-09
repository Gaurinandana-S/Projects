import { type NextRequest, NextResponse } from "next/server"
import { CourseAnalyzer, type CourseData } from "@/lib/course-analyzer"

export async function POST(request: NextRequest) {
  try {
    const courseData: CourseData = await request.json()

    // Validate required fields
    if (!courseData.courseName || !courseData.provider || !courseData.description) {
      return NextResponse.json(
        { error: "Missing required fields: courseName, provider, and description are required" },
        { status: 400 },
      )
    }

    // Initialize analyzer and perform analysis
    const analyzer = new CourseAnalyzer()
    const result = analyzer.analyze(courseData)

    // Add timestamp and course info to result
    const response = {
      ...result,
      analyzedAt: new Date().toISOString(),
      courseInfo: {
        name: courseData.courseName,
        provider: courseData.provider,
        price: courseData.price ? `${courseData.price} ${courseData.currency}` : "Not specified",
      },
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("Analysis error:", error)
    return NextResponse.json({ error: "Failed to analyze course. Please try again." }, { status: 500 })
  }
}
