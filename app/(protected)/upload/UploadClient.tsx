"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Chip } from "@/components/custom/Chip"
import { submitSnippetAction } from "@/app/actions/upload"
import { useToast } from "@/hooks/use-toast"
import { AlertCircle, CheckCircle2, DollarSign, Loader2 } from "lucide-react"

const TAG_OPTIONS = ["Productivity", "Sales", "Learning", "Focus", "Health", "Creativity", "Business", "Tech"]
const MIN_WORDS = 50

export function UploadClient() {
    const router = useRouter()
    const { toast } = useToast()
    const [text, setText] = useState("")
    const [source, setSource] = useState("")
    const [tags, setTags] = useState<string[]>([])
    const [isSubmitting, setIsSubmitting] = useState(false)

    // Load draft from localStorage
    useEffect(() => {
        const savedDraft = localStorage.getItem("expert_snippet_draft")
        if (savedDraft) {
            const { text: t, source: s, tags: tg } = JSON.parse(savedDraft)
            setText(t || "")
            setSource(s || "")
            setTags(tg || [])
            toast({
                title: "Draft loaded",
                description: "Your previous work has been restored.",
            })
        }
    }, [toast])

    // Auto-save draft
    useEffect(() => {
        const draft = { text, source, tags }
        localStorage.setItem("expert_snippet_draft", JSON.stringify(draft))
    }, [text, source, tags])

    const wordCount = text.trim().split(/\s+/).filter(Boolean).length
    const isWordCountMet = wordCount >= MIN_WORDS

    const toggleTag = (tag: string) => {
        setTags(prev =>
            prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
        )
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!isWordCountMet) {
            toast({
                title: "Validation Error",
                description: `Please write at least ${MIN_WORDS} words. Current count: ${wordCount}`,
                variant: "destructive",
            })
            return
        }

        if (!source.trim()) {
            toast({
                title: "Validation Error",
                description: "Please provide a source for your research.",
                variant: "destructive",
            })
            return
        }

        setIsSubmitting(true)
        try {
            await submitSnippetAction({ text, source, tags })

            // Clear draft
            localStorage.removeItem("expert_snippet_draft")

            toast({
                title: "Submitted for review!",
                description: "Our curators will verify your snippet soon.",
            })

            router.push("/settings")
        } catch (error) {
            console.error(error)
            toast({
                title: "Submission failed",
                description: "Please try again later.",
                variant: "destructive",
            })
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="min-h-screen bg-secondary/30 p-4 md:p-8 space-y-8">
            <div className="max-w-4xl mx-auto space-y-8 pb-12">
                <div>
                    <h1 className="text-3xl font-bold">Expert Upload</h1>
                    <p className="text-muted-foreground mt-2">
                        Share research-backed insights to power the Praxis engine.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Upload Form */}
                    <div className="lg:col-span-2 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>New Research Snippet</CardTitle>
                                <CardDescription>
                                    Write a clear, actionable insight citing credible sources.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-end">
                                            <Label htmlFor="text">Insight Text</Label>
                                            <span className={`text-xs font-medium ${isWordCountMet ? "text-green-600" : "text-amber-600"}`}>
                                                {wordCount} / {MIN_WORDS} words
                                            </span>
                                        </div>
                                        <Textarea
                                            id="text"
                                            placeholder="Example: Recent meta-analysis from Stanford suggests that..."
                                            className="min-h-[250px] resize-none"
                                            value={text}
                                            onChange={(e) => setText(e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="source">Source (Link or Citation)</Label>
                                        <Input
                                            id="source"
                                            placeholder="e.g., Nature Human Behaviour (2023) / https://..."
                                            value={source}
                                            onChange={(e) => setSource(e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div className="space-y-3">
                                        <Label>Relevant Tags</Label>
                                        <div className="flex flex-wrap gap-2">
                                            {TAG_OPTIONS.map(tag => (
                                                <Chip
                                                    key={tag}
                                                    label={tag}
                                                    selected={tags.includes(tag)}
                                                    onClick={() => toggleTag(tag)}
                                                />
                                            ))}
                                        </div>
                                    </div>

                                    <Button
                                        type="submit"
                                        className="w-full"
                                        disabled={isSubmitting || !isWordCountMet}
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Submitting...
                                            </>
                                        ) : (
                                            "Submit for Review"
                                        )}
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Status Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Guidelines</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4 text-sm text-muted-foreground">
                                <div className="flex gap-3">
                                    <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
                                    <p>Cite specific peer-reviewed research or clinical trials.</p>
                                </div>
                                <div className="flex gap-3">
                                    <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
                                    <p>Ensure the advice is actionable in under 10 minutes.</p>
                                </div>
                                <div className="flex gap-3">
                                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                                    <p>Avoid generic productivity &quot;hacks&quot; without scientific backing.</p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Earnings Stub */}
                        <Card className="bg-gradient-to-br from-indigo-500/5 to-purple-500/5">
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <DollarSign className="w-4 h-4" />
                                    Earnings
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="text-center py-6">
                                <p className="text-sm font-medium">Dashboard coming soon</p>
                                <p className="text-xs text-muted-foreground mt-1">
                                    Track revenue from your approved contributions.
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    )
}
