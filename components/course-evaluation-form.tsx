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
import { AlertCircle, Loader2, Search } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface CourseData {
  courseName: string
  provider: string
  courseUrl: string
  price: string
  currency: string
  duration: string
  description: string
  syllabus: string // Added syllabus field
  certificationOffered: boolean
  accreditationClaimed: string
  additionalInfo: string
}

export function CourseEvaluationForm() {
  const [formData, setFormData] = useState<CourseData>({
    courseName: "",
    provider: "",
    courseUrl: "",
    price: "",
    currency: "USD",
    duration: "",
    description: "",
    syllabus: "", // Added syllabus to initial state
    certificationOffered: false,
    accreditationClaimed: "",
    additionalInfo: "",
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleInputChange = (field: keyof CourseData, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }))
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.courseName.trim()) {
      newErrors.courseName = "Course name is required"
    }

    if (!formData.provider.trim()) {
      newErrors.provider = "Provider/institution name is required"
    }

    if (!formData.description.trim()) {
      newErrors.description = "Course description is required"
    }

    if (formData.courseUrl && !isValidUrl(formData.courseUrl)) {
      newErrors.courseUrl = "Please enter a valid URL"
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
      // TODO: Implement API call to analyze course
      await new Promise((resolve) => setTimeout(resolve, 2000)) // Simulate API call

      // Redirect to results page with form data
      const searchParams = new URLSearchParams({
        data: JSON.stringify(formData),
      })
      window.location.href = `/results?${searchParams.toString()}`
    } catch (error) {
      console.error("Error submitting form:", error)
      setErrors({ submit: "An error occurred while analyzing the course. Please try again." })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          Course Information
        </CardTitle>
        <CardDescription>
          Fill out the form below with as much detail as possible for the most accurate analysis.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Course Name */}
          <div className="space-y-2">
            <Label htmlFor="courseName">Course Name *</Label>
            <Input
              id="courseName"
              placeholder="e.g., Complete Web Development Bootcamp"
              value={formData.courseName}
              onChange={(e) => handleInputChange("courseName", e.target.value)}
              className={errors.courseName ? "border-destructive" : ""}
            />
            {errors.courseName && <p className="text-sm text-destructive">{errors.courseName}</p>}
          </div>

          {/* Provider */}
          <div className="space-y-2">
            <Label htmlFor="provider">Provider/Institution *</Label>
            <Input
              id="provider"
              placeholder="e.g., Udemy, Coursera, University Name"
              value={formData.provider}
              onChange={(e) => handleInputChange("provider", e.target.value)}
              className={errors.provider ? "border-destructive" : ""}
            />
            {errors.provider && <p className="text-sm text-destructive">{errors.provider}</p>}
          </div>

          {/* Course URL */}
          <div className="space-y-2">
            <Label htmlFor="courseUrl">Course URL (Optional)</Label>
            <Input
              id="courseUrl"
              type="url"
              placeholder="https://example.com/course"
              value={formData.courseUrl}
              onChange={(e) => handleInputChange("courseUrl", e.target.value)}
              className={errors.courseUrl ? "border-destructive" : ""}
            />
            {errors.courseUrl && <p className="text-sm text-destructive">{errors.courseUrl}</p>}
          </div>

          {/* Price and Currency */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price">Price</Label>
              <Input
                id="price"
                placeholder="299"
                value={formData.price}
                onChange={(e) => handleInputChange("price", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Select value={formData.currency} onValueChange={(value) => handleInputChange("currency", value)}>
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
            <Label htmlFor="duration">Course Duration</Label>
            <Input
              id="duration"
              placeholder="e.g., 12 weeks, 40 hours, 6 months"
              value={formData.duration}
              onChange={(e) => handleInputChange("duration", e.target.value)}
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Course Description *</Label>
            <Textarea
              id="description"
              placeholder="Describe what the course covers, learning outcomes, and any promises made..."
              rows={4}
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              className={errors.description ? "border-destructive" : ""}
            />
            {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
          </div>

          {/* Syllabus */}
          <div className="space-y-2">
            <Label htmlFor="syllabus">Course Syllabus (Optional)</Label>
            <Textarea
              id="syllabus"
              placeholder="Paste the course syllabus, curriculum outline, or detailed course content here..."
              rows={5}
              value={formData.syllabus}
              onChange={(e) => handleInputChange("syllabus", e.target.value)}
            />
            <p className="text-sm text-muted-foreground">
              Including the syllabus helps us better evaluate the course structure and content quality.
            </p>
          </div>

          {/* Certification */}
          <div className="p-6 border-2 border-primary/20 rounded-lg bg-primary/5 hover:bg-primary/10 transition-colors">
            <div className="flex items-start space-x-4">
              <Checkbox
                id="certification"
                checked={formData.certificationOffered}
                onCheckedChange={(checked) => handleInputChange("certificationOffered", checked as boolean)}
                className="mt-1 h-6 w-6 data-[state=checked]:bg-primary data-[state=checked]:border-primary border-2 border-primary/40"
              />
              <div className="space-y-2">
                <Label htmlFor="certification" className="text-lg font-semibold cursor-pointer text-foreground">
                  This course offers a certificate or credential
                </Label>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Check this if the course provides any form of certification upon completion. This helps us evaluate
                  the legitimacy of credential claims.
                </p>
              </div>
            </div>
          </div>

          {/* Accreditation */}
          <div className="space-y-2">
            <Label htmlFor="accreditation">Accreditation Claims (Optional)</Label>
            <Input
              id="accreditation"
              placeholder="e.g., Accredited by XYZ Board, University Partnership"
              value={formData.accreditationClaimed}
              onChange={(e) => handleInputChange("accreditationClaimed", e.target.value)}
            />
          </div>

          {/* Additional Info */}
          <div className="space-y-2">
            <Label htmlFor="additionalInfo">Additional Information (Optional)</Label>
            <Textarea
              id="additionalInfo"
              placeholder="Any other details, concerns, or specific aspects you'd like us to evaluate..."
              rows={3}
              value={formData.additionalInfo}
              onChange={(e) => handleInputChange("additionalInfo", e.target.value)}
            />
          </div>

          {/* Error Alert */}
          {errors.submit && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{errors.submit}</AlertDescription>
            </Alert>
          )}

          {/* Submit Button */}
          <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing Course...
              </>
            ) : (
              "Analyze Course"
            )}
          </Button>
        </form>

        {/* Info Box */}
        <div className="mt-6 p-4 bg-muted rounded-lg">
          <h4 className="font-medium mb-2">What happens next?</h4>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Our AI analyzes the course information against our database</li>
            <li>• We check for red flags and verify provider credibility</li>
            <li>• You'll receive a detailed report with our recommendation</li>
            <li>• Analysis typically takes 30-60 seconds</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
