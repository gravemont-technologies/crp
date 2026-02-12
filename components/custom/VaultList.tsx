"use client"

import { useState } from "react"
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Search, RotateCcw, Bookmark, Info } from "lucide-react"
import { useRouter } from "next/navigation"
import ReactMarkdown from "react-markdown"
import { DailyAction } from "@/app/actions/dashboard"

interface VaultListProps {
    actions: DailyAction[]
}

export function VaultList({ actions }: VaultListProps) {
    const [search, setSearch] = useState("")
    const router = useRouter()

    const filteredActions = actions.filter((action) =>
        action.action_text.toLowerCase().includes(search.toLowerCase()) ||
        (action.reflection && action.reflection.toLowerCase().includes(search.toLowerCase()))
    )

    const handleRedo = (actionText: string) => {
        // Navigate to dashboard with pre-filled action
        // We'll use a session storage or simple query param for now
        localStorage.setItem("redoAction", actionText)
        router.push("/dashboard")
    }

    if (actions.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 px-4 text-center space-y-4">
                <div className="bg-secondary/50 p-6 rounded-full">
                    <Bookmark className="w-12 h-12 text-muted-foreground" />
                </div>
                <h2 className="text-2xl font-bold">Save your favorites!</h2>
                <p className="text-muted-foreground max-w-sm">
                    Actions with reflections or those you manually save will appear here in your vault.
                </p>
                <Button variant="outline" onClick={() => router.push("/dashboard")}>
                    Go to Dashboard
                </Button>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                    placeholder="Search by action text or reflection..."
                    className="pl-9"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <Accordion type="single" collapsible className="w-full space-y-4">
                {filteredActions.map((action) => (
                    <AccordionItem
                        key={action.id}
                        value={`item-${action.id}`}
                        className="bg-card border rounded-lg px-4"
                    >
                        <AccordionTrigger className="hover:no-underline">
                            <div className="flex flex-col items-start text-left gap-1">
                                <span className="text-sm font-semibold line-clamp-1">
                                    {action.action_text.substring(0, 50)}...
                                </span>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-muted-foreground">
                                        {action.completed_at ? new Date(action.completed_at).toLocaleDateString() : "—"}
                                    </span>
                                    {action.saved_to_vault && (
                                        <Badge variant="secondary" className="text-[10px] h-4 py-0">
                                            Vault
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent className="pt-2 pb-4 space-y-4">
                            <div className="prose prose-sm dark:prose-invert bg-secondary/20 p-4 rounded-md">
                                <ReactMarkdown>{action.action_text}</ReactMarkdown>
                            </div>

                            {action.reflection && (
                                <div className="space-y-2">
                                    <h4 className="text-xs font-bold uppercase text-muted-foreground flex items-center gap-1">
                                        <Info className="w-3 h-3" />
                                        Reflection
                                    </h4>
                                    <p className="text-sm italic border-l-2 border-primary pl-3 pb-1">
                                        {action.reflection}
                                    </p>
                                </div>
                            )}

                            <div className="flex justify-end border-t pt-4">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleRedo(action.action_text)}
                                >
                                    <RotateCcw className="w-3 h-3 mr-2" />
                                    Re-do
                                </Button>
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                ))}
            </Accordion>

            {filteredActions.length === 0 && search && (
                <div className="text-center py-10 text-muted-foreground">
                    No results found for &quot;{search}&quot;
                </div>
            )}
        </div>
    )
}
