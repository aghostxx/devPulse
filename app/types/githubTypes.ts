export type GithubRepoType = {
    id: number
    name: string
    description: string | null
    private: boolean
    language: string | null
    stargazers_count: number
    forks_count: number
    updated_at: string
    created_at: string
    html_url: string
}

export type GithubUserType = {
    login: string
    id: number
    avatar_url: string
}