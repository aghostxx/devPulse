import { useQuery } from "@tanstack/react-query"

export function useGithubUser() {
    return useQuery({
        queryKey: ['githubUser'],
        queryFn: async () => {
            const user = await fetch('/api/github/user')
            if (!user.ok) {
                throw new Error("Failed to fetch GitHub user")
            }
            return user.json()
        },
        throwOnError: true
    })
}