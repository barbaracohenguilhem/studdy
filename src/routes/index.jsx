import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import Brand from "@/components/Brand";
import LandingHero from "@/components/landing/LandingHero";
import LandingModes from "@/components/landing/LandingModes";
import LandingHowItWorks from "@/components/landing/LandingHowItWorks";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Tutorly — AI Whiteboard Tutor" },
      {
        name: "description",
        content:
          "Your AI whiteboard tutor. Type a question, paste your homework or attach your notes, and every step gets written out and explained.",
      },
    ],
  }),
  component: LandingPage,
});

function LandingPage() {
  const { isAuthenticated, isLoadingAuth } = useAuth();
  const signedIn = !isLoadingAuth && isAuthenticated;

  return (
    <div className="min-h-[100dvh] bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-5">
        <Link to="/" aria-label="Tutorly home">
          <Brand />
        </Link>
        <nav className="flex items-center gap-2">
          {signedIn ? (
            <Button asChild size="sm" className="rounded-full font-semibold">
              <Link to="/learn">
                My whiteboard
                <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </Link>
            </Button>
          ) : (
            <>
              <Button asChild size="sm" variant="ghost" className="rounded-full font-semibold">
                <Link to="/login">Sign in</Link>
              </Button>
              <Button asChild size="sm" className="rounded-full font-semibold">
                <Link to="/register">Get started</Link>
              </Button>
            </>
          )}
        </nav>
      </header>

      <LandingHero signedIn={signedIn} />
      <LandingModes />
      <LandingHowItWorks />

      <section className="border-t border-border bg-card/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-5 py-16 text-center">
          <h2 className="max-w-xl font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Bring your hardest question to the board
          </h2>
          <p className="max-w-lg text-base leading-relaxed text-muted-foreground">
            Free to start, and every subject gets the same patient, step-by-step treatment.
          </p>
          <Button
            asChild
            size="lg"
            className="mt-2 rounded-full bg-gradient-to-r from-marker-pink to-marker-blue px-6 text-base font-bold text-white shadow-md hover:opacity-95"
          >
            <Link to={signedIn ? "/learn" : "/register"}>
              {signedIn ? "Open my whiteboard" : "Start learning free"}
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-7 sm:flex-row">
          <Brand />
          <p className="text-sm text-muted-foreground">Built for school and college students.</p>
        </div>
      </footer>
    </div>
  );
}