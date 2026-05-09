"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { AlertCircle, Loader2, GitCompare } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import type { CourseData } from "@/lib/course-analyzer"

export function CourseComparisonForm() {
  const [courseA, setCourseA] = useState<CourseData>({
    courseName: "",
    provider: "",
    courseUrl: "",
    price: "",
    currency: "USD",
    duration: "",
    description: "",
    certificationOffered: false,
    accreditationClaimed: "",
    additionalInfo: "",
  })

  const [courseB, setCourseB] = useState<CourseData>({
    courseName: "",
    provider: "",
    courseUrl: "",
    price: "",
    currency: "USD",
    duration: "",
    description: "",
    certificationOffered: false,
    accreditationClaimed: "",
    additionalInfo: "",
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleInputChange = (course: "A" | "B", field: keyof CourseData, value: string | boolean) => {
    const setCourse = course === "A" ? setCourseA : setCourseB
    setCourse((prev) => ({ ...prev, [field]: value }))

    // Clear error when user starts typing
    const errorKey = `${course.toLowerCase()}_${field}`
    if (errors[errorKey]) {
      setErrors((prev) => ({ ...prev, [errorKey]: "" }))
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    // Validate Course A
    if (!courseA.courseName.trim()) {
      newErrors.a_courseName = "Course A name is required"
    }
    if (!courseA.provider.trim()) {
      newErrors.a_provider = "Course A provider is required"
    }
    if (!courseA.description.trim()) {
      newErrors.a_description = "Course A description is required"
    }

    // Validate Course B
    if (!courseB.courseName.trim()) {
      newErrors.b_courseName = "Course B name is required"
    }
    if (!courseB.provider.trim()) {
      newErrors.b_provider = "Course B provider is required"
    }
    if (!courseB.description.trim()) {
      newErrors.b_description = "Course B description is required"
    }

    // Validate URLs if provided
    if (courseA.courseUrl && !isValidUrl(courseA.courseUrl)) {
      newErrors.a_courseUrl = "Please enter a valid URL for Course A"
    }
    if (courseB.courseUrl && !isValidUrl(courseB.courseUrl)) {
      newErrors.b_courseUrl = "Please enter a valid URL for Course B"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const isValidUrl = (url: string): boolean => {
    try {
      new URL(url)
      return true
    } catch {
      return false
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)

    try {
      // Redirect to comparison results page with both courses data
      const searchParams = new URLSearchParams({
        courseA: JSON.stringify(courseA),
        courseB: JSON.stringify(courseB),
      })
      window.location.href = `/comparison-results?${searchParams.toString()}`
    } catch (error) {
      console.error("Error submitting comparison:", error)
      setErrors({ submit: "An error occurred while comparing courses. Please try again." })
    } finally {
      setIsSubmitting(false)
    }
  }

  const renderCourseForm = (course: "A" | "B", data: CourseData, label: string) => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">
            {course}
          </div>
          {label}
        </CardTitle>
        <CardDescription>Enter details for the {course === "A" ? "first" : "second"} course</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Course Name */}
        <div className="space-y-2">
          <Label htmlFor={`${course.toLowerCase()}_courseName`}>Course Name *</Label>
          <Input
            id={`${course.toLowerCase()}_courseName`}
            placeholder="e.g., Complete Web Development Bootcamp"
            value={data.courseName}
            onChange={(e) => handleInputChange(course, "courseName", e.target.value)}
            className={errors[`${course.toLowerCase()}_courseName`] ? "border-destructive" : ""}
          />
          {errors[`${course.toLowerCase()}_courseName`] && (
            <p className="text-sm text-destructive">{errors[`${course.toLowerCase()}_courseName`]}</p>
          )}
        </div>

        {/* Provider */}
        <div className="space-y-2">
          <Label htmlFor={`${course.toLowerCase()}_provider`}>Provider/Institution *</Label>
          <Input
            id={`${course.toLowerCase()}_provider`}
            placeholder="e.g., Udemy, Coursera, University Name"
            value={data.provider}
            onChange={(e) => handleInputChange(course, "provider", e.target.value)}
            className={errors[`${course.toLowerCase()}_provider`] ? "border-destructive" : ""}
          />
          {errors[`${course.toLowerCase()}_provider`] && (
            <p className="text-sm text-destructive">{errors[`${course.toLowerCase()}_provider`]}</p>
          )}
        </div>

        {/* Course URL */}
        <div className="space-y-2">
          <Label htmlFor={`${course.toLowerCase()}_courseUrl`}>Course URL (Optional)</Label>
          <Input
            id={`${course.toLowerCase()}_courseUrl`}
            type="url"
            placeholder="https://example.com/course"
            value={data.courseUrl}
            onChange={(e) => handleInputChange(course, "courseUrl", e.target.value)}
            className={errors[`${course.toLowerCase()}_courseUrl`] ? "border-destructive" : ""}
          />
          {errors[`${course.toLowerCase()}_courseUrl`] && (
            <p className="text-sm text-destructive">{errors[`${course.toLowerCase()}_courseUrl`]}</p>
          )}
        </div>

        {/* Price and Currency */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor={`${course.toLowerCase()}_price`}>Price</Label>
            <Input
              id={`${course.toLowerCase()}_price`}
              placeholder="299"
              value={data.price}
              onChange={(e) => handleInputChange(course, "price", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor={`${course.toLowerCase()}_currency`}>Currency</Label>
            <Select value={data.currency} onValueChange={(value) => handleInputChange(course, "currency", value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USD">USD ($)</SelectItem>
                <SelectItem value="EUR">EUR (€)</SelectItem>
                <SelectItem value="GBP">GBP (£)</SelectItem>
                <SelectItem value="CAD">CAD (C$)</SelectItem>
                <SelectItem value="AUD">AUD (A$)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Duration */}
        <div className="space-y-2">
          <Label htmlFor={`${course.toLowerCase()}_duration`}>Course Duration</Label>
          <Input
            id={`${course.toLowerCase()}_duration`}
            placeholder="e.g., 12 weeks, 40 hours, 6 months"
            value={data.duration}
            onChange={(e) => handleInputChange(course, "duration", e.target.value)}
          />
        </div>

        {/* Description */}
        <div className="space-y-2">
          <Label htmlFor={`${course.toLowerCase()}_description`}>Course Description *</Label>
          <Textarea
            id={`${course.toLowerCase()}_description`}
            placeholder="Describe what the course covers, learning outcomes, and any promises made..."
            rows={3}
            value={data.description}
            onChange={(e) => handleInputChange(course, "description", e.target.value)}
            className={errors[`${course.toLowerCase()}_description`] ? "border-destructive" : ""}
          />
          {errors[`${course.toLowerCase()}_description`] && (
            <p className="text-sm text-destructive">{errors[`${course.toLowerCase()}_description`]}</p>
          )}
        </div>

        {/* Certification */}
        <div className="border-2 border-primary/20 bg-primary/5 rounded-lg p-4 hover:border-primary/30 transition-colors">
          <div className="flex items-center space-x-3">
            <Checkbox
              id={`${course.toLowerCase()}_certification`}
              checked={data.certificationOffered}
              onCheckedChange={(checked) => handleInputChange(course, "certificationOffered", checked as boolean)}
              className="w-6 h-6 border-2 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
            />
            <div>
              <Label
                htmlFor={`${course.toLowerCase()}_certification`}
                className="text-base font-semibold cursor-pointer"
              >
                This course offers a certificate or credential
              </Label>
              <p className="text-sm text-muted-foreground mt-1">
                Check this if the course provides any form of certification upon completion
              </p>
            </div>
          </div>
        </div>

        {/* Accreditation */}
        <div className="space-y-2">
          <Label htmlFor={`${course.toLowerCase()}_accreditation`}>Accreditation Claims (Optional)</Label>
          <Input
            id={`${course.toLowerCase()}_accreditation`}
            placeholder="e.g., Accredited by XYZ Board, University Partnership"
            value={data.accreditationClaimed}
            onChange={(e) => handleInputChange(course, "accreditationClaimed", e.target.value)}
          />
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-2 gap-8">
        {renderCourseForm("A", courseA, "Course A")}
        {renderCourseForm("B", courseB, "Course B")}
      </div>

      {/* Error Alert */}
      {errors.submit && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{errors.submit}</AlertDescription>
        </Alert>
      )}

      {/* Submit Button */}
      <div className="text-center">
        <Button onClick={handleSubmit} size="lg" disabled={isSubmitting} className="min-w-48">
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Comparing Courses...
            </>
          ) : (
            <>
              <GitCompare className="mr-2 h-4 w-4" />
              Compare Courses
            </>
          )}
        </Button>
      </div>

      {/* Info Box */}
      <div className="max-w-2xl mx-auto p-4 bg-muted rounded-lg">
        <h4 className="font-medium mb-2">What happens next?</h4>
        <ul className="text-sm text-muted-foreground space-y-1">
          <li>• Both courses will be analyzed using our AI evaluation system</li>
          <li>• We'll compare them side by side across multiple criteria</li>
          <li>• You'll get a recommendation on which course is more trustworthy</li>
          <li>• Comparison analysis typically takes 30-60 seconds</li>
        </ul>
      </div>
    </div>
  )
}
