import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
    let response = NextResponse.next({
        request: {
            headers: request.headers,
        },
    })

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll()
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
                    response = NextResponse.next({
                        request,
                    })
                    cookiesToSet.forEach(({ name, value, options }) =>
                        response.cookies.set(name, value, options)
                    )
                },
            },
        }
    )

    const {
        data: { user },
    } = await supabase.auth.getUser()

    // 1. If not logged in and trying to access protected routes, redirect to login
    const isProtectedRoute = request.nextUrl.pathname.startsWith('/dashboard') ||
        request.nextUrl.pathname.startsWith('/onboarding')

    if (isProtectedRoute && !user) {
        return NextResponse.redirect(new URL('/login', request.url))
    }

    // 2. If logged in, check onboarding status
    if (user) {
        const { data: profile } = await supabase
            .from('profiles')
            .select('goals, interests')
            .eq('id', user.id)
            .single()

        const hasCompletedOnboarding = profile?.goals && profile.goals.length > 0
        const isOnboardingPage = request.nextUrl.pathname === '/onboarding'

        if (!hasCompletedOnboarding && !isOnboardingPage && !request.nextUrl.pathname.startsWith('/auth')) {
            // Force onboarding if not completed
            return NextResponse.redirect(new URL('/onboarding', request.url))
        }

        if (hasCompletedOnboarding && isOnboardingPage) {
            // Redirect away from onboarding if already completed
            return NextResponse.redirect(new URL('/dashboard', request.url))
        }
    }

    return response
}

export const config = {
    matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}
