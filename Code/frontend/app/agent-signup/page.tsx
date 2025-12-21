"use client";
import { AgentSignupForm } from "@/components/agent-signup-form";
import { Navigation } from "@/components/navigation";

export default function AgentSignupPage() {
  return (
    <div className="min-h-screen">
      <Navigation />
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
        <AgentSignupForm />
      </main>
    </div>
  );
}
