"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { signInWithMagicLink, signInWithGoogle } from "@/app/actions/auth-actions"
import { useToast } from "@/hooks/use-toast"
import { Chrome } from "lucide-react"

export default function SignInForm() {
    const [isLoading, setIsLoading] = useState(false)
    const { toast } = useToast()

    async function handleMagicLink(formData: FormData) {
        setIsLoading(true)
        const result = await signInWithMagicLink(formData)
        setIsLoading(false)

        if (result.error) {
            toast({
                title: "Error",
                description: result.error,
                variant: "destructive",
            })
        } else {
            toast({
                title: "Check your email",
                description: "We sent you a magic link to sign in.",
            })
        }
    }

    return (
        <Card className="w-full max-w-md border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <CardHeader className="space-y-1">
                <CardTitle className="text-2xl font-bold">Sign in</CardTitle>
                <CardDescription>
                    Enter your email to receive a magic link
                </CardDescription>
            </CardHeader>
            <form action={handleMagicLink}>
                <CardContent className="grid gap-4">
                    <div className="grid gap-2">
                        <Input
                            id="email"
                            name="email"
                            type="email"
                            placeholder="name@example.com"
                            required
                            disabled={isLoading}
                            className="bg-muted/50"
                        />
                    </div>
                    <Button className="w-full" type="submit" disabled={isLoading}>
                        {isLoading ? "Sending..." : "Send Magic Link"}
                    </Button>
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-background px-2 text-muted-foreground">
                                Or continue with
                            </span>
                        </div>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                        disabled={isLoading}
                        onClick={() => signInWithGoogle()}
                    >
                        <Chrome className="mr-2 h-4 w-4" />
                        Google
                    </Button>
                </CardContent>
            </form>
            <CardFooter>
                <p className="px-8 text-center text-sm text-muted-foreground">
                    By clicking continue, you agree to our{" "}
                    <a href="#" className="underline underline-offset-4 hover:text-primary">
                        Terms of Service
                    </a>{" "}
                    and{" "}
                    <a href="#" className="underline underline-offset-4 hover:text-primary">
                        Privacy Policy
                    </a>
                    .
                </p>
            </CardFooter>
        </Card>
    )
}
