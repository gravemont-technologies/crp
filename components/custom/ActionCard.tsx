"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import ReactMarkdown from "react-markdown"
import { motion, AnimatePresence } from "framer-motion"
import { Check, Play, Sparkles } from "lucide-react"
import confetti from "canvas-confetti"

interface ActionCardProps {
    title: string
    content: string
    onComplete: () => void
    isCompleted?: boolean
}

export function ActionCard({ title, content, onComplete, isCompleted = false }: ActionCardProps) {
    const [status, setStatus] = useState<"idle" | "started" | "done">(
        isCompleted ? "done" : "idle"
    )
    const [timer, setTimer] = useState(0)
    const [timerActive, setTimerActive] = useState(false)

    useEffect(() => {
        let interval: NodeJS.Timeout
        if (timerActive && status === "started") {
            interval = setInterval(() => {
                setTimer((prev) => prev + 1)
            }, 1000)
        }
        return () => clearInterval(interval)
    }, [timerActive, status])

    const handleStart = () => {
        setStatus("started")
        setTimerActive(true)
    }

    const handleDone = () => {
        setStatus("done")
        setTimerActive(false)

        // Confetti animation
        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: ["#6366f1", "#8b5cf6", "#ec4899"]
        })

        onComplete()
    }

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return `${mins}:${secs.toString().padStart(2, "0")}`
    }

    return (
        <Card className="border-2 relative overflow-hidden">
            <AnimatePresence>
                {status === "done" && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 pointer-events-none"
                    />
                )}
            </AnimatePresence>

            <CardHeader>
                <CardTitle className="flex items-center justify-between">
                    <span>{title}</span>
                    {status === "started" && (
                        <span className="text-sm font-mono text-muted-foreground">
                            {formatTime(timer)}
                        </span>
                    )}
                </CardTitle>
            </CardHeader>

            <CardContent className="prose prose-sm max-w-none dark:prose-invert">
                <ReactMarkdown>{content}</ReactMarkdown>
            </CardContent>

            <CardFooter>
                {status === "idle" && (
                    <Button onClick={handleStart} className="w-full" size="lg">
                        <Play className="w-4 h-4 mr-2" />
                        Start
                    </Button>
                )}
                {status === "started" && (
                    <Button onClick={handleDone} className="w-full" size="lg" variant="default">
                        <Check className="w-4 h-4 mr-2" />
                        Mark as Done
                    </Button>
                )}
                {status === "done" && (
                    <div className="w-full flex items-center justify-center text-primary font-semibold">
                        <Sparkles className="w-5 h-5 mr-2" />
                        Completed!
                    </div>
                )}
            </CardFooter>
        </Card>
    )
}
