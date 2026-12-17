"use client"

import { useEffect, useRef, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { Check, Copy, Link } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { SidebarMenuButton } from "@/components/ui/sidebar"
import { Skeleton } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { DisconnectLeetCodeDialog } from "@/components/DisconnectLeetcodeDialog"
import {
  LEETCODE_CONNECTION_QUERY_KEY,
  useLeetCodeConnection,
} from "@/hooks/useLeetCodeConnection"

interface ConnectLeetCodeDialogProps {
  trigger?: React.ReactElement
}

export function ConnectLeetCodeDialog({
  trigger,
}: ConnectLeetCodeDialogProps = {}) {
  const queryClient = useQueryClient()
  const { data: connection, isLoading: isCheckingConnection } =
    useLeetCodeConnection()

  const [open, setOpen] = useState(false)
  const [username, setUsername] = useState("")
  const [challenge, setChallenge] = useState<{
    id: string
    code: string
  } | null>(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [copied, setCopied] = useState(false)
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current)
      }
    }
  }, [])

  function clearCopyFeedback() {
    if (copyTimeoutRef.current) {
      clearTimeout(copyTimeoutRef.current)
      copyTimeoutRef.current = null
    }
    setCopied(false)
  }

  async function handleCopyCode() {
    if (!challenge) return

    try {
      await navigator.clipboard.writeText(challenge.code)
      clearCopyFeedback()
      setCopied(true)
      copyTimeoutRef.current = setTimeout(() => {
        setCopied(false)
        copyTimeoutRef.current = null
      }, 2000)
    } catch {
      setError("Unable to copy code to clipboard")
    }
  }

  async function startVerification(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const response = await fetch("/api/leetcode/connect/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Unable to verify username")
      }

      setChallenge({
        id: data.challengeId,
        code: data.verificationCode,
      })
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      )
    } finally {
      setLoading(false)
    }
  }

  async function confirmVerification() {
    if (!challenge) return

    setLoading(true)
    setError("")

    try {
      const response = await fetch("/api/leetcode/connect/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ challengeId: challenge.id }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Verification failed")
      }

      const connectedUsername = data.username ?? username.trim()

      handleOpenChange(false)

      queryClient.setQueryData(LEETCODE_CONNECTION_QUERY_KEY, {
        connected: true,
        username: connectedUsername,
        verifiedAt: new Date().toISOString(),
      })
      await queryClient.invalidateQueries({
        queryKey: LEETCODE_CONNECTION_QUERY_KEY,
      })
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      )
    } finally {
      setLoading(false)
    }
  }

  function handleOpenChange(value: boolean) {
    setOpen(value)

    if (!value) {
      setUsername("")
      setChallenge(null)
      setError("")
      clearCopyFeedback()
    }
  }

  if (isCheckingConnection) {
    return trigger ? (
      <Skeleton className="h-8 w-28 rounded-md" />
    ) : (
      <Skeleton className="h-10 w-full rounded-full group-data-[collapsible=icon]:size-8" />
    )
  }

  if (connection?.connected && connection.username) {
    return (
      <DisconnectLeetCodeDialog
        username={connection.username}
        trigger={trigger}
      />
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {trigger ? (
        <DialogTrigger render={trigger} />
      ) : (
        <DialogTrigger
          render={
            <SidebarMenuButton
              tooltip="Connect LeetCode"
              className="flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-background hover:text-background/90 rounded-full py-5 px-3 cursor-pointer group-data-[collapsible=icon]:gap-0"
            />
          }
        >
          <Link size={8} />
          <span className="group-data-[collapsible=icon]:hidden">
            Connect LeetCode
          </span>
        </DialogTrigger>
      )}

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Connect LeetCode</DialogTitle>
          <DialogDescription>
            Connect your public LeetCode profile to view your
            problem-solving statistics.
          </DialogDescription>
        </DialogHeader>

        {!challenge ? (
          <form onSubmit={startVerification} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="leetcode-username" className="text-sm font-medium">
                LeetCode username
              </label>

              <Input
                id="leetcode-username"
                placeholder="Enter your LeetCode username"
                className="mt-4"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <p className="text-xs text-muted-foreground">
              You&apos;ll need to temporarily add a verification code
              to your public LeetCode profile.
            </p>

            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}

            <Button type="submit" disabled={loading || !username.trim()} className="w-full">
              {loading ? "Checking..." : "Continue"}
            </Button>
          </form>
        ) : (
          <div className="space-y-4">
            <p className="text-sm">
              Log in to LeetCode and add this temporary code to
              your profile&apos;s Read Me section:
            </p>

            <div className="flex items-center justify-between gap-2 rounded-md border bg-muted p-3">
              <code className="min-w-0 flex-1 break-all text-left font-mono text-xs font-semibold">
                {challenge.code}
              </code>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleCopyCode}
                aria-label={
                  copied
                    ? "Verification code copied"
                    : "Copy verification code"
                }
                className="shrink-0 cursor-pointer"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-constructive" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>

            <p className="text-xs text-muted-foreground">
              Return here after saving your profile. We&apos;ll check
              that the code appears on the profile belonging to
              <strong> {username}</strong>.
            </p>

            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}

            <Button
              onClick={confirmVerification}
              disabled={loading}
              className="w-full"
            >
              {loading ? "Verifying..." : "Verify and Connect"}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}