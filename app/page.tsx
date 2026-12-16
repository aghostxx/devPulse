import { auth0 } from "@/lib/auth0"
import LoginButton from "@/components/LoginButton"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default async function Home() {
  const session = await auth0.getSession()
  const user = session?.user

  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 px-6 py-12">
      <h1 className="text-[3rem] font-bold text-foreground tracking-wider">Welcome to DevPulse, {user ? user.name : "Guest"}!</h1>

        {user ? (
          <div className="flex flex-col items-center gap-4 mt-10">
            <Link href="/dashboard">
              <Button variant='default' className='text-[1rem] px-6 py-6 cursor-pointer'>
                Go to your Dashboard
              </Button>
            </Link>
          </div>
        ) : (
          <div className="mt-8 px-12 py-10 flex flex-col items-center gap-4 shadow-lg rounded-2xl bg-white">
            <p className="text-lg text-accent text-center leading-relaxed -mt-2">
              Get started by logging in to your account
            </p>
            <div className="h-3" />
            <LoginButton />
          </div>
        )}
    </main>
  );
}