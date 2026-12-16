import { useQuery } from "@tanstack/react-query"

import type { LeetCodeUserData } from "@/app/types/leetcodeTypes"
import { useLeetCodeConnection } from "@/hooks/useLeetCodeConnection"

export function useLeetCodeData(username?: string | null, year?: number) {
  return useQuery<LeetCodeUserData>({
    queryKey: ["leetcodeData", username ?? null, year ?? "default"],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (username) {
        params.set("username", username)
      }
      if (typeof year === "number") {
        params.set("year", String(year))
      }

      const response = await fetch(`/api/leetcode/userData?${params.toString()}`)
      if (!response.ok) {
        throw new Error("Failed to fetch LeetCode data")
      }
      return response.json()
    },
    staleTime: 5 * 60 * 1000,
    enabled: Boolean(username),
  })
}

export function useConnectedLeetCodeData(year?: number) {
  const connectionQuery = useLeetCodeConnection()
  const username = connectionQuery.data?.connected
    ? connectionQuery.data.username
    : null

  const dataQuery = useLeetCodeData(username, year)

  return {
    connectionQuery,
    dataQuery,
    isConnected: Boolean(connectionQuery.data?.connected && username),
    username,
  }
}