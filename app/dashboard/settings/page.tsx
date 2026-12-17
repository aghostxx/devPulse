"use client"

import { useState } from "react"
import { useUser } from "@auth0/nextjs-auth0/client"
import { useQueryClient } from "@tanstack/react-query"
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Code2,
  ExternalLink,
  LogOut,
  RefreshCw,
  RotateCcw,
  Trash2,
} from "lucide-react"
import { FaGithub } from "react-icons/fa6"

import { ConnectLeetCodeDialog } from "@/components/ConnectLeetcodeDialog"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { useGithubContributions } from "@/hooks/useGithubContributions"
import { useGithubRepos } from "@/hooks/useGithubRepos"
import { useGithubUser } from "@/hooks/useGithubUser"
import { useConnectedLeetCodeData } from "@/hooks/useLeetCodeData"
import { LEETCODE_CONNECTION_QUERY_KEY } from "@/hooks/useLeetCodeConnection"
import { cn } from "@/lib/utils"

function getInitials(name?: string | null, email?: string | null) {
  if (name) {
    const parts = name.trim().split(/\s+/)
    return parts.length >= 2
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : parts[0].slice(0, 2).toUpperCase()
  }
  if (email) return email.slice(0, 2).toUpperCase()
  return "DP"
}

function formatSyncedAt(timestampMs?: number | string | null) {
  if (!timestampMs) return "Not synced yet"
  const ms =
    typeof timestampMs === "string" ? Date.parse(timestampMs) : timestampMs
  if (!Number.isFinite(ms) || ms <= 0) return "Not synced yet"

  return new Date(ms).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

export default function SettingsPage() {
  const queryClient = useQueryClient()
  const { user: auth0User, isLoading: isAuthLoading } = useUser()
  const githubUserQuery = useGithubUser()
  const githubReposQuery = useGithubRepos()
  const githubContributionsQuery = useGithubContributions()
  const {
    connectionQuery: leetcodeConnectionQuery,
    dataQuery: leetcodeDataQuery,
    isConnected: isLeetCodeConnected,
    username: leetcodeUsername,
  } = useConnectedLeetCodeData()

  const [syncingProfile, setSyncingProfile] = useState(false)
  const [profileSynced, setProfileSynced] = useState(false)
  const [refreshingGithub, setRefreshingGithub] = useState(false)
  const [refreshingLeetCode, setRefreshingLeetCode] = useState(false)

  // Reset App Data modal state
  const [resetOpen, setResetOpen] = useState(false)
  const [resetLoading, setResetLoading] = useState(false)
  const [resetError, setResetError] = useState("")
  const [resetDone, setResetDone] = useState(false)

  // Delete Account modal state
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [confirmUsername, setConfirmUsername] = useState("")
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [deleteError, setDeleteError] = useState("")

  const githubUser = githubUserQuery.data
  const displayName = githubUser?.name ?? auth0User?.name ?? "Developer"
  const handle = githubUser?.login ?? auth0User?.nickname ?? "user"
  const email = auth0User?.email ?? githubUser?.email ?? "No public email"
  const avatarUrl = githubUser?.avatar_url ?? auth0User?.picture ?? undefined
  const profileUrl = githubUser?.html_url ?? `https://github.com/${handle}`

  const githubLastSynced = Math.max(
    githubUserQuery.dataUpdatedAt || 0,
    githubReposQuery.dataUpdatedAt || 0,
    githubContributionsQuery.dataUpdatedAt || 0
  )

  const leetcodeLastSynced =
    leetcodeDataQuery.dataUpdatedAt ||
    leetcodeConnectionQuery.data?.verifiedAt ||
    null

  async function handleSyncProfile() {
    setSyncingProfile(true)
    setProfileSynced(false)
    try {
      await queryClient.invalidateQueries({ queryKey: ["githubUser"] })
      await githubUserQuery.refetch()
      setProfileSynced(true)
      setTimeout(() => setProfileSynced(false), 2000)
    } finally {
      setSyncingProfile(false)
    }
  }

  async function handleRefreshGithub() {
    setRefreshingGithub(true)
    try {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["githubUser"] }),
        queryClient.invalidateQueries({ queryKey: ["githubRepos"] }),
        queryClient.invalidateQueries({ queryKey: ["githubContributions"] }),
      ])
    } finally {
      setRefreshingGithub(false)
    }
  }

  async function handleRefreshLeetCode() {
    setRefreshingLeetCode(true)
    try {
      await queryClient.invalidateQueries({
        queryKey: LEETCODE_CONNECTION_QUERY_KEY,
      })
      if (leetcodeUsername) {
        await queryClient.invalidateQueries({
          queryKey: ["leetcodeData", leetcodeUsername],
        })
      }
    } finally {
      setRefreshingLeetCode(false)
    }
  }

  async function handleResetAppData() {
    setResetLoading(true)
    setResetError("")
    setResetDone(false)

    try {
      const response = await fetch("/api/account/reset", {
        method: "POST",
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Unable to reset app data")
      }

      queryClient.setQueryData(LEETCODE_CONNECTION_QUERY_KEY, {
        connected: false,
        username: null,
        verifiedAt: null,
      })
      queryClient.removeQueries({ queryKey: ["leetcodeData"] })
      await queryClient.invalidateQueries()

      setResetOpen(false)
      setResetDone(true)
      setTimeout(() => setResetDone(false), 3000)
    } catch (err) {
      setResetError(
        err instanceof Error ? err.message : "Something went wrong"
      )
    } finally {
      setResetLoading(false)
    }
  }

  const isDeleteMatch = confirmUsername.trim() === handle

  async function handleDeleteAccount(e: React.FormEvent) {
    e.preventDefault()
    if (!isDeleteMatch) return

    setDeleteLoading(true)
    setDeleteError("")

    try {
      const response = await fetch("/api/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: confirmUsername.trim() }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Unable to delete account")
      }

      queryClient.clear()
      window.location.assign(
        new URL("/auth/logout", window.location.origin).toString()
      )
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "Something went wrong"
      )
    } finally {
      setDeleteLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your synced identity, connected data sources, and account data.
        </p>
      </div>

      {/* 1. Identity & Synced Account */}
      <Card className="shadow-sm">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-1">
              <CardTitle>Identity &amp; Synced Account</CardTitle>
              <CardDescription>
                Account details synchronized from your Auth0 &amp; GitHub
                profile.
              </CardDescription>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
              <FaGithub className="size-3.5 text-foreground" />
              Managed via GitHub
            </span>
          </div>
        </CardHeader>

        <CardContent>
          {isAuthLoading || githubUserQuery.isLoading ? (
            <div className="flex items-center gap-4">
              <Skeleton className="size-14 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-56" />
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <Avatar className="size-14">
                  <AvatarImage src={avatarUrl} alt={displayName} />
                  <AvatarFallback className="text-base font-medium">
                    {getInitials(displayName, email)}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0 space-y-0.5">
                  <div className="truncate text-base font-semibold text-foreground">
                    {displayName}
                  </div>
                  <div className="truncate font-mono text-xs text-muted-foreground">
                    @{handle}
                  </div>
                  <div className="truncate text-xs text-muted-foreground">
                    {email}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleSyncProfile}
                  disabled={syncingProfile}
                  className="cursor-pointer"
                >
                  {profileSynced ? (
                    <>
                      <Check className="size-3.5 text-constructive" />
                      Synced
                    </>
                  ) : (
                    <>
                      <RefreshCw
                        className={cn(
                          "size-3.5",
                          syncingProfile && "animate-spin"
                        )}
                      />
                      Sync Profile
                    </>
                  )}
                </Button>

                <a
                  href={profileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" })
                  )}
                >
                  GitHub Profile
                  <ExternalLink className="size-3.5" />
                </a>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 2. Connected Integrations */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Connected Integrations</CardTitle>
          <CardDescription>
            Manage your connected developer platforms and refresh cached metrics.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* GitHub Integration */}
          <div className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                <FaGithub className="size-5" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-foreground">GitHub</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-constructive/15 px-2 py-0.5 text-xs font-medium text-constructive">
                    <CheckCircle2 className="size-3" />
                    Connected
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Last synced: {formatSyncedAt(githubLastSynced)} · Primary login
                  provider
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleRefreshGithub}
                disabled={refreshingGithub}
                className="cursor-pointer"
              >
                <RefreshCw
                  className={cn("size-3.5", refreshingGithub && "animate-spin")}
                />
                Refresh Data
              </Button>

              <a
                href="/auth/login"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" })
                )}
              >
                Reconnect
              </a>

              <a
                href="/auth/logout"
                title="GitHub is your primary login provider. Signing out ends your session."
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" })
                )}
              >
                <LogOut className="size-3.5" />
                Sign Out
              </a>
            </div>
          </div>

          {/* LeetCode Integration */}
          <div className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                <Code2 className="size-5" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-foreground">LeetCode</span>
                  {leetcodeConnectionQuery.isLoading ? (
                    <Skeleton className="h-5 w-20 rounded-full" />
                  ) : isLeetCodeConnected ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-constructive/15 px-2 py-0.5 text-xs font-medium text-constructive">
                      <CheckCircle2 className="size-3" />
                      Connected (@{leetcodeUsername})
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                      Not connected
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {isLeetCodeConnected
                    ? `Last synced: ${formatSyncedAt(leetcodeLastSynced)}`
                    : "Link your public LeetCode profile to track problem & contest stats"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isLeetCodeConnected && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleRefreshLeetCode}
                  disabled={refreshingLeetCode}
                  className="cursor-pointer"
                >
                  <RefreshCw
                    className={cn(
                      "size-3.5",
                      refreshingLeetCode && "animate-spin"
                    )}
                  />
                  Refresh Data
                </Button>
              )}

              <ConnectLeetCodeDialog
                trigger={
                  isLeetCodeConnected ? (
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="cursor-pointer"
                    >
                      Disconnect
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      className="cursor-pointer"
                    >
                      Connect LeetCode
                    </Button>
                  )
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 3. Danger Zone */}
      <Card className="border-destructive/40 shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="size-4" />
            <CardTitle>Danger Zone</CardTitle>
          </div>
          <CardDescription>
            Irreversible actions affecting your stored integrations and account.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {resetDone && (
            <div className="rounded-md border border-constructive/40 bg-constructive/10 px-3 py-2 text-xs text-constructive">
              Stored integration links and cached analytics have been reset.
            </div>
          )}

          {/* Reset App Data */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-0.5">
              <div className="text-sm font-medium text-foreground">
                Reset App Data
              </div>
              <p className="text-xs text-muted-foreground">
                Clear stored integration links and cached analytics without
                deleting your Auth0 login record.
              </p>
            </div>

            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => {
                setResetError("")
                setResetOpen(true)
              }}
              className="shrink-0 cursor-pointer"
            >
              <RotateCcw className="size-3.5" />
              Reset App Data
            </Button>
          </div>

          <Separator />

          {/* Delete Account */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-0.5">
              <div className="text-sm font-medium text-destructive">
                Delete Account
              </div>
              <p className="text-xs text-muted-foreground">
                Permanently delete your DevPulse account, integration links, and
                Auth0 login record.
              </p>
            </div>

            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => {
                setConfirmUsername("")
                setDeleteError("")
                setDeleteOpen(true)
              }}
              className="shrink-0 cursor-pointer"
            >
              <Trash2 className="size-3.5" />
              Delete Account
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Reset App Data Confirmation Dialog */}
      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reset App Data?</DialogTitle>
            <DialogDescription>
              This clears your stored LeetCode connection and cached analytics.
              Your Auth0 &amp; GitHub login remains intact.
            </DialogDescription>
          </DialogHeader>

          {resetError && (
            <p className="text-sm text-destructive">{resetError}</p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setResetOpen(false)}
              disabled={resetLoading}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleResetAppData}
              disabled={resetLoading}
            >
              {resetLoading ? "Resetting..." : "Reset App Data"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Account Confirmation Dialog */}
      <Dialog
        open={deleteOpen}
        onOpenChange={(value) => {
          setDeleteOpen(value)
          if (!value) {
            setConfirmUsername("")
            setDeleteError("")
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-destructive">
              Delete Account
            </DialogTitle>
            <DialogDescription>
              This permanently deletes your Auth0 user record and all stored
              DevPulse integration data. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleDeleteAccount} className="space-y-4">
            <div className="flex items-center justify-between gap-2 rounded-md border bg-muted px-3 py-2 text-sm">
              <span className="text-muted-foreground">Account</span>
              <span className="min-w-0 truncate font-mono font-medium text-foreground">
                @{handle}
              </span>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="confirm-delete-username"
                className="text-sm font-medium"
              >
                Type <span className="font-mono font-semibold">{handle}</span>{" "}
                to confirm
              </label>

              <Input
                id="confirm-delete-username"
                placeholder={handle}
                value={confirmUsername}
                onChange={(e) => setConfirmUsername(e.target.value)}
                disabled={deleteLoading}
                autoComplete="off"
              />
            </div>

            {deleteError && (
              <p className="text-sm text-destructive">{deleteError}</p>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeleteOpen(false)}
                disabled={deleteLoading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={deleteLoading || !isDeleteMatch}
              >
                {deleteLoading ? "Deleting..." : "Delete Account"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
