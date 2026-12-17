import Link from "next/link";
import { ArrowLeft, Home } from "lucide-react";
 
export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6 py-16 text-foreground">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />
      <div className="pointer-events-none absolute -top-40 h-125 w-125 rounded-full bg-emerald-500/10 blur-3xl" />

      <section className="relative z-10 mx-auto max-w-xl text-center">
        <p className="mb-4 text-sm font-medium tracking-[0.25em] text-emerald-500 uppercase">
          Error 404
        </p>
        <h1 className="text-7xl font-semibold tracking-tight sm:text-8xl">404</h1>
        <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
          This page wandered off
        </h2>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          The page you requested does not exist or may have been moved.
          Check the address or head back to a familiar place.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Home className="size-4" />
            Back to home
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border bg-background px-4 text-sm font-medium transition-colors hover:bg-muted"
          >
            <ArrowLeft className="size-4" />
            Go to dashboard
          </Link>
        </div>
      </section>
    </main>
  );
}