import { useQuery } from "@tanstack/react-query"

export interface LeetCodeConnectionStatus {
  connected: boolean
  username: string | null
  verifiedAt: string | null
}

export const LEETCODE_CONNECTION_QUERY_KEY = ["leetcodeConnection"] as const

export function useLeetCodeConnection() {
  return useQuery<LeetCodeConnectionStatus>({
    queryKey: LEETCODE_CONNECTION_QUERY_KEY,
    queryFn: async () => {
      const response = await fetch("/api/leetcode/connection", {
        cache: "no-store",
      })

      if (response.status === 401) {
        return {
          connected: false,
          username: null,
          verifiedAt: null,
        }
      }

      if (!response.ok) {
        throw new Error("Failed to fetch LeetCode connection status")
      }

      return response.json()
    },
  })
}
