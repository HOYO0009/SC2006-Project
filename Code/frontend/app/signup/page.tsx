import { Navigation } from "@/components/navigation"
import { SignupForm } from "@/components/signup-form"
import { Toaster } from "@/components/ui/toaster"

export default function SignupPage() {
  return (
    <div className="min-h-screen">
      <Navigation />
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
        <SignupForm />
      </main>
      <Toaster />
    </div>
  )
}
