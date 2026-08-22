"use client"

import LogoutButton from "@/components/LogoutButton"
import { useQuery } from "@tanstack/react-query"
import type { GithubRepoType } from "../types/githubTypes"
import Profile from "@/components/Profile"
import { useGithubUser } from "@/hooks/useGithubUser"
import ThemeToggle from "../../components/ThemeToggle"

let count = 0

export default function DashboardClient() {

    const userQuery = useGithubUser()
    console.log('Page rendered', ++count)

    const reposQuery = useQuery({
        queryKey: ['githubRepos'],
        queryFn: async () => {
            const repos = await fetch('/api/github/repos')
            console.log('repos', repos.status)
            if (!repos.ok) {
                throw new Error("Failed to fetch GitHub repositories")
            }

            return repos.json()
        },
        refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
    })

    return (
        <main className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center gap-4 px-6 py-12">
            <ThemeToggle/>

            <h1>Welcome, {userQuery.data?.login}</h1>

            <h2>Repositories</h2>
            {reposQuery.isLoading && <p>Loading repositories...</p>}
            {reposQuery.isError && <p>Error loading repositories: {reposQuery.error?.message}</p>}
            {reposQuery.data?.map((repo: GithubRepoType) => (
                <div key={repo.id}>
                {repo.name}
                </div>
            ))}
            <button>
            <LogoutButton />
            </button>
        </main>
    )
}