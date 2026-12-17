'use client'

import { AppSidebar } from "@/components/AppSidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import LoginButton from "@/components/LoginButton";
import LogoutButton from "@/components/LogoutButton";
import ThemeToggle from "@/components/ThemeToggle";
import { useUser } from "@auth0/nextjs-auth0/client";
import { Button } from "@/components/ui/button";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {

    const { user, isLoading, error } = useUser()

  return (
    <SidebarProvider>
      <AppSidebar />

      <SidebarInset className="relative flex min-h-screen flex-col">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b bg-background px-4">
            <div className="leftGroup flex items-center gap-2">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="-ml-1 h-8" />

          <span className="text-xs md:text-sm font-medium">Welcome, {user?.name}</span>
            </div>

            <div className="rightGroup flex items-center gap-2">
          <ThemeToggle />
          {isLoading ? (
            <Button variant="outline">Loading...</Button>
          ) : user ? (
            <LogoutButton />
          ) : (
            <LoginButton />
          )}
          </div>
        </header>

        <main className="relative flex-1 p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
