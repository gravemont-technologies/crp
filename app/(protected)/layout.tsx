import { BottomNav } from "@/components/custom/BottomNav"

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen relative pb-20 md:pb-24">
            <main>{children}</main>
            <BottomNav />
        </div>
    )
}
