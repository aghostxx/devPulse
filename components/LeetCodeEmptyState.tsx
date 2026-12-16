"use client"

import { Code2 } from "lucide-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function LeetCodeLoadingState() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((idx) => (
          <Skeleton key={idx} className="h-32 w-full rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Skeleton className="h-80 w-full rounded-xl" />
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    </div>
  )
}

export function LeetCodeEmptyState({
  title = "LeetCode Not Connected",
  description = "Connect your LeetCode account from the sidebar to view your problem statistics, submissions, and contest history.",
}: {
  title?: string
  description?: string
}) {
  return (
    <Card className="mx-auto max-w-lg shadow-sm">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Code2 className="size-5 text-muted-foreground" />
          <CardTitle>{title}</CardTitle>
        </div>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-xs text-muted-foreground">
          Use the <strong>Connect LeetCode</strong> button under Integrations in
          the sidebar to link your profile.
        </p>
      </CardContent>
    </Card>
  )
}
