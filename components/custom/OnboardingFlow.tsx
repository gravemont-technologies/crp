"use client"

import * as React from "react"
import { useState } from "react"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Chip } from "@/components/custom/Chip"
import { Lightbulb, ChevronRight, ChevronLeft, Check } from "lucide-react"
import { saveOnboardingAction } from "@/app/actions/onboarding"
import { useRouter } from "next/navigation"

const GOAL_OPTIONS = ["Productivity", "Sales", "Learning"]
const INTEREST_OPTIONS = ["Harvard Tactics", "MIT Focus", "Stanford Habits"]

export function OnboardingFlow() {
    const router = useRouter()
    const [step, setStep] = useState(1)
    const [goals, setGoals] = useState<string[]>([])
    const [customGoal, setCustomGoal] = useState("")
    const [interests, setInterests] = useState<string[]>([])
    const [notificationTime, setNotificationTime] = useState("08:00")
    const [isSubmitting, setIsSubmitting] = useState(false)

    const toggleGoal = (goal: string) => {
        setGoals(prev =>
            prev.includes(goal) ? prev.filter(g => g !== goal) : [...prev, goal]
        )
    }

    const toggleInterest = (interest: string) => {
        setInterests(prev =>
            prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest]
        )
    }

    const handleNext = () => setStep(2)
    const handleBack = () => setStep(1)

    const handleSkip = () => {
        if (confirm("Personalize for better results? Skipping might result in less relevant content.")) {
            window.location.href = "/dashboard"
        }
    }

    const handleSubmit = async () => {
        setIsSubmitting(true)
        try {
            const finalGoals = customGoal ? [...goals, customGoal] : goals
            const result = await saveOnboardingAction({
                goals: finalGoals,
                interests,
                notificationTime
            })

            if (result.success) {
                router.push("/dashboard")
            }
        } catch (error) {
            console.error(error)
            alert("Failed to save profile. Please try again.")
        } finally {
            setIsSubmitting(false)
        }
    }

    const progress = (step / 2) * 100

    return (
        <div className="w-full max-w-2xl mx-auto space-y-8">
            <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                    <span>Step {step} of 2</span>
                    <span>{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" />
            </div>

            <Card className="border-2">
                <CardHeader className="text-center">
                    <div className="mx-auto bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                        <Lightbulb className="w-8 h-8 text-primary" />
                    </div>
                    <CardTitle className="text-2xl">
                        {step === 1 ? "What are your goals?" : "Personalize your experience"}
                    </CardTitle>
                    <CardDescription>
                        {step === 1
                            ? "Select the areas you want to improve in."
                            : "Choose your interests and preferred notification time."}
                    </CardDescription>
                </CardHeader>

                <CardContent className="space-y-6">
                    {step === 1 ? (
                        <div className="space-y-6">
                            <div className="flex flex-wrap gap-3">
                                {GOAL_OPTIONS.map(goal => (
                                    <Chip
                                        key={goal}
                                        label={goal}
                                        selected={goals.includes(goal)}
                                        onClick={() => toggleGoal(goal)}
                                    />
                                ))}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="custom-goal">Something else?</Label>
                                <Input
                                    id="custom-goal"
                                    placeholder="Enter a custom goal..."
                                    value={customGoal}
                                    onChange={(e) => setCustomGoal(e.target.value)}
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-8">
                            <div className="space-y-4">
                                <Label>Interests</Label>
                                <div className="flex flex-wrap gap-3">
                                    {INTEREST_OPTIONS.map(interest => (
                                        <Chip
                                            key={interest}
                                            label={interest}
                                            selected={interests.includes(interest)}
                                            onClick={() => toggleInterest(interest)}
                                        />
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-4">
                                <Label htmlFor="notif-time">Notification Time (Doha UTC+3)</Label>
                                <Input
                                    id="notif-time"
                                    type="time"
                                    value={notificationTime}
                                    onChange={(e) => setNotificationTime(e.target.value)}
                                />
                            </div>
                        </div>
                    )}
                </CardContent>

                <CardFooter className="flex justify-between border-t p-6">
                    <Button variant="ghost" onClick={handleSkip}>
                        Skip
                    </Button>
                    <div className="flex gap-3">
                        {step === 2 && (
                            <Button variant="outline" onClick={handleBack}>
                                <ChevronLeft className="w-4 h-4 mr-2" />
                                Back
                            </Button>
                        )}
                        {step === 1 ? (
                            <Button onClick={handleNext} disabled={goals.length === 0 && !customGoal}>
                                Next
                                <ChevronRight className="w-4 h-4 ml-2" />
                            </Button>
                        ) : (
                            <Button onClick={handleSubmit} disabled={isSubmitting}>
                                {isSubmitting ? "Saving..." : "Complete"}
                                <Check className="w-4 h-4 ml-2" />
                            </Button>
                        )}
                    </div>
                </CardFooter>
            </Card>
        </div>
    )
}
