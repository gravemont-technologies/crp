"use client"

import { useState } from "react"
import { Chip } from "./Chip"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { updateProfile } from "@/app/actions/settings"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"

const GOAL_OPTIONS = ["Productivity", "Sales", "Learning", "Health", "Creativity"]
const INTEREST_OPTIONS = ["Tech", "Business", "Science", "Arts", "Sports"]

interface EditGoalsInterestsProps {
    initialGoals: string[]
    initialInterests: string[]
}

export function EditGoalsInterests({ initialGoals, initialInterests }: EditGoalsInterestsProps) {
    const router = useRouter()
    const { toast } = useToast()
    const [goals, setGoals] = useState<string[]>(initialGoals)
    const [interests, setInterests] = useState<string[]>(initialInterests)
    const [customGoal, setCustomGoal] = useState("")
    const [isSaving, setIsSaving] = useState(false)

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

    const handleSave = async () => {
        setIsSaving(true)
        try {
            const finalGoals = customGoal ? [...goals, customGoal] : goals
            await updateProfile({ goals: finalGoals, interests })

            toast({
                title: "Profile Updated",
                description: "Your goals and interests have been saved.",
            })

            router.refresh()
        } catch (error) {
            console.error(error)
            toast({
                title: "Error",
                description: "Failed to update profile. Please try again.",
                variant: "destructive",
            })
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <div className="space-y-6">
            <div className="space-y-3">
                <Label>Goals</Label>
                <div className="flex flex-wrap gap-2">
                    {GOAL_OPTIONS.map(goal => (
                        <Chip
                            key={goal}
                            label={goal}
                            selected={goals.includes(goal)}
                            onClick={() => toggleGoal(goal)}
                        />
                    ))}
                </div>
                <Input
                    placeholder="Add custom goal..."
                    value={customGoal}
                    onChange={(e) => setCustomGoal(e.target.value)}
                />
            </div>

            <div className="space-y-3">
                <Label>Interests</Label>
                <div className="flex flex-wrap gap-2">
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

            <Button onClick={handleSave} disabled={isSaving} className="w-full">
                {isSaving ? "Saving..." : "Save Changes"}
            </Button>
        </div>
    )
}
