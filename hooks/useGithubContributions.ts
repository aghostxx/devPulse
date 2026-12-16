import { useQuery } from "@tanstack/react-query"

import type { GithubContributionsData } from "@/lib/activity"

export function useGithubContributions(year?: number) {
  return useQuery<GithubContributionsData>({
    queryKey: ["githubContributions", year ?? "rolling"],
    queryFn: async () => {
      const url =
        typeof year === "number"
          ? `/api/github/contributions?year=${year}`
          : "/api/github/contributions"

      const response = await fetch(url)

      if (!response.ok) {
        throw new Error("Failed to fetch contributions")
      }

      return response.json()
    },
    staleTime: 5 * 60 * 1000,
  })
}
