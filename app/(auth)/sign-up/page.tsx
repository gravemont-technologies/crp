import SignUpForm from "@/components/custom/sign-up-form"

export default function SignUpPage() {
    return (
        <div className="container relative flex min-h-screen flex-col items-center justify-center lg:px-0">
            <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
                <SignUpForm />
            </div>
        </div>
    )
}
