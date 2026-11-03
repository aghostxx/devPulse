import { useQuery } from "@tanstack/react-query";

export function useGithubRepos() {
  return useQuery({
    queryKey: ["githubRepos"],
    queryFn: async () => {
      const repos = await fetch("/api/github/repos");
      console.log("repos", repos.status);
      if (!repos.ok) {
        throw new Error("Failed to fetch GitHub repositories");
      }

      return repos.json();
    },
    refetchInterval: 60 * 60 * 1000, // Refetch every 60 minutes
  });
}
