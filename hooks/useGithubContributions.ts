import { useQuery } from "@tanstack/react-query"

export function useGithubContributions() {
  return useQuery({
    queryKey: ["githubContributions"],
    queryFn: async () => {
      const response = await fetch("/api/github/contributions")

      if (!response.ok) {
        throw new Error("Failed to fetch contributions")
      }

      return response.json()
    },
    staleTime: 5 * 60 * 1000,
  })
}