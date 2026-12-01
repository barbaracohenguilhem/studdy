import { Link } from "@tanstack/react-router";
import Brand from "@/components/Brand";

// Full-screen card shared by the auth pages; it sets its own color tokens so it stays readable under any theme.
export function AuthLayout({ title, subtitle, footer, children }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10 text-foreground">
      <div className="w-full max-w-md">
        <div className="mb-7 flex flex-col items-center text-center">
          <Link to="/" aria-label="Studdy — página inicial" className="mb-5">
            <Brand />
          </Link>
          <h1 className="font-heading text-3xl font-extrabold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-2 text-muted-foreground">{subtitle}</p>}
        </div>
        <div className="rounded-3xl border border-border bg-card p-7 text-card-foreground shadow-xl shadow-ink/[0.06] sm:p-8">
          {children}
        </div>
        {footer && <p className="mt-6 text-center text-sm text-muted-foreground">{footer}</p>}
      </div>
    </div>
  );
}