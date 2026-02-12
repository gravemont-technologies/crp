"use client"

import { useState } from "react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Sparkles } from "lucide-react"

interface UpgradeCTAModalProps {
    open: boolean
    onClose: () => void
}

export function UpgradeCTAModal({ open, onClose }: UpgradeCTAModalProps) {
    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-indigo-500" />
                        Unlock Unlimited Actions
                    </DialogTitle>
                    <DialogDescription className="pt-4">
                        You&apos;ve completed your daily action! Upgrade to Premium to unlock:
                        <ul className="list-disc list-inside mt-3 space-y-2">
                            <li>Unlimited daily actions</li>
                            <li>Advanced research snippets</li>
                            <li>Priority support</li>
                            <li>Custom action templates</li>
                        </ul>
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter className="sm:flex-col gap-2">
                    <Button className="w-full bg-gradient-to-r from-indigo-500 to-purple-500">
                        Upgrade to Premium
                    </Button>
                    <Button variant="ghost" onClick={onClose} className="w-full">
                        Maybe Later
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
