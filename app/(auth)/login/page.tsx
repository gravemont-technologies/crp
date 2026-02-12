import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

export default function LoginPage() {
    return (
        <div className="flex items-center justify-center min-h-screen p-4">
            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle>Login to Praxis</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Input type="email" placeholder="Email" />
                    <Input type="password" placeholder="Password" />
                    <Button className="w-full">Sign In</Button>
                </CardContent>
            </Card>
        </div>
    )
}
