import { auth0 } from "@/lib/auth0";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default async function Home() {
  const session = await auth0.getSession();
  const user = session?.user;

  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#0a0a0a] px-6 text-center">
      {/* Subtle radial glow */}
      <div className="pointer-events-none absolute -top-24 h-125 w-125 rounded-full bg-emerald-500/10 blur-3xl" />

      {/* Faint grid */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />

      <div className="relative z-10 flex max-w-2xl flex-col items-center">
        {/* Tightly tracked heading */}
        <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          Welcome to{" "}
          <span className="bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
            DevPulse
          </span>
          {session ? `, ${user?.name}` : ""}
        </h1>

        <p className="mt-4 max-w-md text-sm leading-relaxed text-zinc-400 sm:text-base">
          Your GitHub contributions, repository health, and LeetCode
          progress—unified in one workspace.
        </p>

        {/* Upgraded CTA button */}
        <Link
          href={session ? "/dashboard" : "/auth/login"}
          className="group mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-zinc-950 transition hover:bg-zinc-200"
        >
          {session ? "Go to Dashboard" : "Continue with GitHub"}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </section>
  );
}
