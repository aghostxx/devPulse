"use client"

import { useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { CheckCircle2 } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { SidebarMenuButton } from "@/components/ui/sidebar"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { LEETCODE_CONNECTION_QUERY_KEY } from "@/hooks/useLeetCodeConnection"

interface DisconnectLeetCodeDialogProps {
  username: string
  trigger?: React.ReactElement
}

export function DisconnectLeetCodeDialog({
  username,
  trigger,
}: DisconnectLeetCodeDialogProps) {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [confirmUsername, setConfirmUsername] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const isMatch = confirmUsername.trim() === username

  function handleOpenChange(value: boolean) {
    setOpen(value)
    if (!value) {
      setConfirmUsername("")
      setError("")
    }
  }

  async function handleDisconnect(e: React.FormEvent) {
    e.preventDefault()
    if (!isMatch) return

    setLoading(true)
    setError("")

    try {
      const response = await fetch("/api/leetcode/connection", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: confirmUsername.trim() }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Unable to disconnect LeetCode")
      }

      handleOpenChange(false)

      queryClient.setQueryData(LEETCODE_CONNECTION_QUERY_KEY, {
        connected: false,
        username: null,
        verifiedAt: null,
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

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {trigger ? (
        <DialogTrigger render={trigger} />
      ) : (
        <DialogTrigger
          render={
            <SidebarMenuButton
              tooltip={`LeetCode Connected: (${username})`}
              className="flex items-center justify-center gap-2 rounded-full border border-border bg-background hover:bg-muted text-foreground py-5 px-3 cursor-pointer group-data-[collapsible=icon]:gap-0"
            />
          }
        >
          <CheckCircle2 className="text-constructive" />
          <span className="group-data-[collapsible=icon]:hidden">
            LeetCode Connected
          </span>
        </DialogTrigger>
      )}

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Disconnect LeetCode</DialogTitle>
          <DialogDescription>
            Disconnecting unlinks your LeetCode profile from DevPulse. You can
            reconnect it anytime.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleDisconnect} className="space-y-4">
          <div className="flex items-center justify-between gap-2 rounded-md border bg-muted px-3 py-2 text-sm">
            <span className="text-muted-foreground">Connected account</span>
            <span className="min-w-0 truncate font-mono font-medium text-foreground">
              {username}
            </span>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="confirm-leetcode-username"
              className="text-sm font-medium"
            >
              Type <span className="font-mono font-semibold italic">{username}</span> to
              confirm
            </label>

            <Input
              id="confirm-leetcode-username"
              placeholder={username}
              value={confirmUsername}
              onChange={(e) => setConfirmUsername(e.target.value)}
              disabled={loading}
              autoComplete="off"
              className="mt-2"
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={loading || !isMatch}
            >
              {loading ? "Disconnecting..." : "Disconnect"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
