"use client"

import { useState, useEffect } from "react"
import { Textarea } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"

interface ReflectionTextareaProps {
    value: string
    onChange: (value: string) => void
    onSave: (value: string, saveToVault: boolean) => void
    saveToVault: boolean
    onVaultChange: (checked: boolean) => void
}

export function ReflectionTextarea({
    value,
    onChange,
    onSave,
    saveToVault,
    onVaultChange,
}: ReflectionTextareaProps) {
    const [localValue, setLocalValue] = useState(value)
    const maxChars = 500

    useEffect(() => {
        setLocalValue(value)
    }, [value])

    const handleBlur = () => {
        if (localValue !== value) {
            onSave(localValue, saveToVault)
        }
    }

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const newValue = e.target.value
        if (newValue.length <= maxChars) {
            setLocalValue(newValue)
            onChange(newValue)
        }
    }

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <Label htmlFor="reflection">Reflection (optional)</Label>
                <span className="text-xs text-muted-foreground">
                    {localValue.length}/{maxChars}
                </span>
            </div>
            <textarea
                id="reflection"
                className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                placeholder="How did this action impact you? What did you learn?"
                value={localValue}
                onChange={handleChange}
                onBlur={handleBlur}
            />
            <div className="flex items-center space-x-2">
                <Checkbox
                    id="save-vault"
                    checked={saveToVault}
                    onCheckedChange={(checked) => onVaultChange(checked === true)}
                />
                <label
                    htmlFor="save-vault"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                    Save to Vault
                </label>
            </div>
        </div>
    )
}
