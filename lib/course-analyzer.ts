export interface CourseData {
  courseName: string
  provider: string
  courseUrl: string
  price: string
  currency: string
  duration: string
  description: string
  certificationOffered: boolean
  accreditationClaimed: string
  additionalInfo: string
}

export interface AnalysisResult {
  verdict: string
  score: number
  positives: string[]
  redFlags: string[]
  advice: string
  riskLevel: "low" | "medium" | "high" | "critical"
}

export interface ComparisonResult {
  courseA: AnalysisResult & { courseInfo: { name: string; provider: string; price: string } }
  courseB: AnalysisResult & { courseInfo: { name: string; provider: string; price: string } }
  recommendation: {
    winner: "A" | "B" | "tie"
    reason: string
    summary: string
  }
  comparison: {
    trustworthiness: { winner: "A" | "B" | "tie"; reason: string }
    value: { winner: "A" | "B" | "tie"; reason: string }
    redFlags: { winner: "A" | "B" | "tie"; reason: string }
  }
  analyzedAt: string
}

export class CourseAnalyzer {
  private trustedProviders = [
    "coursera",
    "edx",
    "udemy",
    "udacity",
    "khan academy",
    "mit",
    "harvard",
    "stanford",
    "university",
    "college",
    "futurelearn",
    "pluralsight",
    "linkedin learning",
    "skillshare",
  ]

  private trustedAccreditations = [
    "ugc",
    "aicte",
    "ects",
    "coursera",
    "edx",
    "university",
    "college",
    "ieee",
    "acm",
    "microsoft",
    "google",
    "amazon",
    "ibm",
    "cisco",
    "oracle",
  ]

  private redFlagKeywords = [
    "guaranteed job",
    "guaranteed salary",
    "lpa guaranteed",
    "crore package",
    "oxford equivalent",
    "harvard equivalent",
    "mit equivalent",
    "whatsapp only",
    "telegram only",
    "limited seats",
    "offer expires",
    "secret formula",
    "get rich quick",
    "no experience needed",
    "instant success",
  ]

  analyze(courseData: CourseData): AnalysisResult {
    const positives: string[] = []
    const redFlags: string[] = []
    let score = 5 // Start with neutral score

    // Analyze provider credibility
    this.analyzeProvider(courseData, positives, redFlags, score)

    // Analyze pricing transparency
    score = this.analyzePricing(courseData, positives, redFlags, score)

    // Analyze accreditation claims
    score = this.analyzeAccreditation(courseData, positives, redFlags, score)

    // Analyze course description for red flags
    score = this.analyzeDescription(courseData, positives, redFlags, score)

    // Analyze URL and online presence
    score = this.analyzeOnlinePresence(courseData, positives, redFlags, score)

    // Determine verdict and risk level
    const { verdict, riskLevel } = this.determineVerdict(score)

    // Generate advice
    const advice = this.generateAdvice(score, redFlags, positives)

    return {
      verdict,
      score: Math.max(1, Math.min(10, score)),
      positives,
      redFlags,
      advice,
      riskLevel,
    }
  }

  private analyzeProvider(courseData: CourseData, positives: string[], redFlags: string[], score: number): number {
    const provider = courseData.provider.toLowerCase()

    // Check if provider is in trusted list
    const isTrustedProvider = this.trustedProviders.some(
      (trusted) => provider.includes(trusted) || trusted.includes(provider),
    )

    if (isTrustedProvider) {
      positives.push(`Recognized educational provider: ${courseData.provider}`)
      score += 2
    } else if (provider.length < 3) {
      redFlags.push("Provider name is too short or unclear")
      score -= 1
    }

    return score
  }

  private analyzePricing(courseData: CourseData, positives: string[], redFlags: string[], score: number): number {
    if (!courseData.price || courseData.price.trim() === "") {
      redFlags.push("No pricing information provided - potential hidden fees")
      score -= 1
    } else {
      const price = Number.parseFloat(courseData.price)
      if (price === 0) {
        positives.push("Free course - no financial risk")
        score += 1
      } else if (price > 0 && price < 10000) {
        positives.push("Transparent pricing structure")
        score += 1
      } else if (price > 50000) {
        redFlags.push("Extremely high pricing - verify value proposition")
        score -= 1
      }
    }

    return score
  }

  private analyzeAccreditation(courseData: CourseData, positives: string[], redFlags: string[], score: number): number {
    const accreditation = courseData.accreditationClaimed.toLowerCase()

    if (accreditation) {
      const hasValidAccreditation = this.trustedAccreditations.some((trusted) => accreditation.includes(trusted))

      if (hasValidAccreditation) {
        positives.push(`Valid accreditation claimed: ${courseData.accreditationClaimed}`)
        score += 2
      } else if (accreditation.includes("equivalent") || accreditation.includes("same as")) {
        redFlags.push("Suspicious equivalency claims without verification")
        score -= 2
      }
    } else if (courseData.certificationOffered) {
      redFlags.push("Certificate offered but no accreditation information provided")
      score -= 1
    }

    return score
  }

  private analyzeDescription(courseData: CourseData, positives: string[], redFlags: string[], score: number): number {
    const description = courseData.description.toLowerCase()
    const additionalInfo = courseData.additionalInfo.toLowerCase()
    const fullText = `${description} ${additionalInfo}`

    // Check for red flag keywords
    const foundRedFlags = this.redFlagKeywords.filter((keyword) => fullText.includes(keyword))

    foundRedFlags.forEach((flag) => {
      redFlags.push(`Suspicious promise detected: "${flag}"`)
      score -= 1.5
    })

    // Check for positive indicators
    if (description.length > 100) {
      positives.push("Detailed course description provided")
      score += 0.5
    }

    if (fullText.includes("syllabus") || fullText.includes("curriculum")) {
      positives.push("Course curriculum information available")
      score += 0.5
    }

    return score
  }

  private analyzeOnlinePresence(
    courseData: CourseData,
    positives: string[],
    redFlags: string[],
    score: number,
  ): number {
    if (courseData.courseUrl) {
      try {
        const url = new URL(courseData.courseUrl)
        const domain = url.hostname.toLowerCase()

        // Check for trusted domains
        const trustedDomains = ["coursera.org", "edx.org", "udemy.com", "udacity.com", "edu"]
        const isTrustedDomain = trustedDomains.some((trusted) => domain.includes(trusted) || domain.endsWith(".edu"))

        if (isTrustedDomain) {
          positives.push("Course hosted on reputable platform")
          score += 1.5
        } else if (domain.includes("whatsapp") || domain.includes("telegram")) {
          redFlags.push("Course enrollment through messaging apps only")
          score -= 2
        }
      } catch {
        redFlags.push("Invalid or suspicious course URL")
        score -= 1
      }
    }

    return score
  }

  private determineVerdict(score: number): { verdict: string; riskLevel: "low" | "medium" | "high" | "critical" } {
    if (score >= 9) {
      return { verdict: "Likely Legitimate", riskLevel: "low" }
    } else if (score >= 6) {
      return { verdict: "Legitimate but Marketing-Heavy", riskLevel: "medium" }
    } else if (score >= 3) {
      return { verdict: "Suspicious - Proceed with Caution", riskLevel: "high" }
    } else {
      return { verdict: "Likely Scam - Avoid", riskLevel: "critical" }
    }
  }

  private generateAdvice(score: number, redFlags: string[], positives: string[]): string {
    if (score >= 8) {
      return "This course appears to be from a legitimate provider. Verify the specific outcomes and ensure it aligns with your learning goals."
    } else if (score >= 6) {
      return "The course seems legitimate but may have aggressive marketing. Research independent reviews and verify any job placement claims."
    } else if (score >= 4) {
      return "Several red flags detected. Thoroughly research the provider, read independent reviews, and be cautious of any upfront payments."
    } else {
      return "Multiple serious red flags identified. We strongly recommend avoiding this course and looking for alternatives from established educational providers."
    }
  }

  compare(courseDataA: CourseData, courseDataB: CourseData): ComparisonResult {
    // Analyze both courses individually
    const analysisA = this.analyze(courseDataA)
    const analysisB = this.analyze(courseDataB)

    // Create course info objects
    const courseInfoA = {
      name: courseDataA.courseName,
      provider: courseDataA.provider,
      price: courseDataA.price ? `${courseDataA.price} ${courseDataA.currency}` : "Not specified",
    }

    const courseInfoB = {
      name: courseDataB.courseName,
      provider: courseDataB.provider,
      price: courseDataB.price ? `${courseDataB.price} ${courseDataB.currency}` : "Not specified",
    }

    // Determine comparison results
    const comparison = this.generateComparison(analysisA, analysisB, courseDataA, courseDataB)

    // Determine overall recommendation
    const recommendation = this.generateRecommendation(analysisA, analysisB, courseInfoA, courseInfoB)

    return {
      courseA: { ...analysisA, courseInfo: courseInfoA },
      courseB: { ...analysisB, courseInfo: courseInfoB },
      recommendation,
      comparison,
      analyzedAt: new Date().toISOString(),
    }
  }

  private generateComparison(
    analysisA: AnalysisResult,
    analysisB: AnalysisResult,
    courseDataA: CourseData,
    courseDataB: CourseData,
  ) {
    // Compare trustworthiness (based on scores)
    const trustworthiness = this.compareScores(
      analysisA.score,
      analysisB.score,
      "trustworthiness",
      courseDataA.courseName,
      courseDataB.courseName,
    )

    // Compare value (price vs score ratio)
    const priceA = Number.parseFloat(courseDataA.price) || 0
    const priceB = Number.parseFloat(courseDataB.price) || 0
    const valueA = priceA > 0 ? analysisA.score / (priceA / 100) : analysisA.score
    const valueB = priceB > 0 ? analysisB.score / (priceB / 100) : analysisB.score

    const value = this.compareScores(valueA, valueB, "value", courseDataA.courseName, courseDataB.courseName)

    // Compare red flags (fewer is better)
    const redFlags = this.compareScores(
      10 - analysisA.redFlags.length,
      10 - analysisB.redFlags.length,
      "safety",
      courseDataA.courseName,
      courseDataB.courseName,
    )

    return { trustworthiness, value, redFlags }
  }

  private compareScores(
    scoreA: number,
    scoreB: number,
    category: string,
    nameA: string,
    nameB: string,
  ): { winner: "A" | "B" | "tie"; reason: string } {
    const difference = Math.abs(scoreA - scoreB)

    if (difference < 0.5) {
      return {
        winner: "tie",
        reason: `Both courses are very similar in terms of ${category}`,
      }
    }

    if (scoreA > scoreB) {
      return {
        winner: "A",
        reason: `${nameA} has better ${category} indicators`,
      }
    }

    return {
      winner: "B",
      reason: `${nameB} has better ${category} indicators`,
    }
  }

  private generateRecommendation(
    analysisA: AnalysisResult,
    analysisB: AnalysisResult,
    courseInfoA: { name: string; provider: string; price: string },
    courseInfoB: { name: string; provider: string; price: string },
  ): { winner: "A" | "B" | "tie"; reason: string; summary: string } {
    const scoreDifference = analysisA.score - analysisB.score

    // If scores are very close (within 1 point), consider it a tie
    if (Math.abs(scoreDifference) <= 1) {
      return {
        winner: "tie",
        reason: "Both courses have similar trust scores and risk levels",
        summary: `Both ${courseInfoA.name} and ${courseInfoB.name} appear to be legitimate options. Consider factors like price, duration, and specific learning outcomes to make your final decision.`,
      }
    }

    // Determine winner based on score
    const winner = scoreDifference > 0 ? "A" : "B"
    const winnerInfo = winner === "A" ? courseInfoA : courseInfoB
    const loserInfo = winner === "A" ? courseInfoB : courseInfoA
    const winnerAnalysis = winner === "A" ? analysisA : analysisB
    const loserAnalysis = winner === "A" ? analysisB : analysisA

    let reason = `${winnerInfo.name} has a significantly higher trust score (${winnerAnalysis.score}/10 vs ${loserAnalysis.score}/10)`

    // Add specific reasons based on risk levels
    if (winnerAnalysis.riskLevel === "low" && loserAnalysis.riskLevel !== "low") {
      reason += " and lower risk level"
    }

    if (loserAnalysis.redFlags.length > winnerAnalysis.redFlags.length + 1) {
      reason += ` with fewer red flags (${winnerAnalysis.redFlags.length} vs ${loserAnalysis.redFlags.length})`
    }

    const summary = `We recommend ${winnerInfo.name} by ${winnerInfo.provider}. ${reason}. However, we still suggest researching both options thoroughly and reading independent reviews before making your final decision.`

    return { winner, reason, summary }
  }
}
