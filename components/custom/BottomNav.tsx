"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Bookmark, Settings } from "lucide-react"
import { cn } from "@/lib/utils"

const navItems = [
    { label: "Home", icon: Home, href: "/dashboard" },
    { label: "Vault", icon: Bookmark, href: "/vault" },
    { label: "Settings", icon: Settings, href: "/settings" },
]

export function BottomNav() {
    const pathname = usePathname()

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-t border-border flex justify-around items-center h-16 px-4 pb-safe md:h-20">
            {navItems.map((item) => {
                const isActive = pathname === item.href
                const Icon = item.icon

                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                            "flex flex-col items-center justify-center w-full h-full gap-1 transition-colors",
                            isActive ? "text-primary" : "text-muted-foreground hover:text-primary"
                        )}
                    >
                        <Icon className={cn("w-6 h-6", isActive && "scale-110")} />
                        <span className="text-[10px] md:text-xs font-medium">{item.label}</span>
                        {isActive && (
                            <div className="absolute top-0 w-12 h-1 bg-primary rounded-full transition-all" />
                        )}
                    </Link>
                )
            })}
        </nav>
    )
}
