import AuthForm from "@/components/custom/auth-form"

export default function SignInPage() {
    return (
        <div className="container relative flex min-h-screen flex-col items-center justify-center lg:px-0">
            <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
                <AuthForm />
            </div>
        </div>
    )
}
