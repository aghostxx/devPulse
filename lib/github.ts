// src/lib/github.ts

import { auth0 } from "./auth0"

export async function getManagementToken() {
  const response = await fetch(`https://${process.env.AUTH0_DOMAIN}/oauth/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      client_id: process.env.AUTH0_CLIENT_ID,
      client_secret: process.env.AUTH0_CLIENT_SECRET,
      audience: `https://${process.env.AUTH0_DOMAIN}/api/v2/`,
      grant_type: "client_credentials",
    }),
  })

  if (!response.ok) {
    throw new Error("Failed to get Auth0 Management API token")
  }

  const data = await response.json()

  return data.access_token
}

export async function getGithubAccessToken() {
  // Get currently logged-in Auth0 user
  const session = await auth0.getSession()

  if (!session?.user) {
    throw new Error("User is not logged in")
  }

  const managementToken = await getManagementToken()

  // Get full Auth0 user profile
  const response = await fetch(
    `https://${process.env.AUTH0_DOMAIN}/api/v2/users/${encodeURIComponent(session.user.sub)}`,
    {
      headers: {
        Authorization: `Bearer ${managementToken}`,
      },
    }
  )

  if (!response.ok) {
    throw new Error("Failed to get Auth0 user")
  }

  const user = await response.json()

  const githubIdentity = user.identities?.find(
    (identity: { provider?: string; access_token?: string }) =>
      identity.provider === "github"
  )

  if (!githubIdentity?.access_token) {
    throw new Error("GitHub access token not found")
  }

  return githubIdentity.access_token;
}

export async function getGithubUser() {
  const githubToken = await getGithubAccessToken()

  const response = await fetch(`${process.env.GITHUB_API_URL}/user`, {
    headers: {
      Authorization: `Bearer ${githubToken}`,
      Accept: "application/vnd.github+json",
    },
  })

  if (!response.ok) {
    throw new Error("Failed to fetch GitHub user")
  }
  
  return response.json()
}

export async function getGithubRepos() {
  const githubToken = await getGithubAccessToken()

  const response = await fetch(
    `${process.env.GITHUB_API_URL}/user/repos`,
    {
      headers: {
        Authorization: `Bearer ${githubToken}`,
        Accept: "application/vnd.github+json",
      },
    }
  )

  if (!response.ok) {
    throw new Error("Failed to fetch GitHub repositories")
  }

  return response.json()
}

export async function getGithubContributions(year?: number) {
  const githubToken = await getGithubAccessToken()

  const now = new Date()
  const currentYear = now.getUTCFullYear()

  let from: Date
  let to: Date

  if (typeof year === "number" && Number.isInteger(year)) {
    from = new Date(Date.UTC(year, 0, 1, 0, 0, 0))
    to =
      year >= currentYear
        ? now
        : new Date(Date.UTC(year, 11, 31, 23, 59, 59))
  } else {
    to = now
    from = new Date(now)
    from.setFullYear(from.getFullYear() - 1)
  }

  const query = `
    query Contributions($from: DateTime!, $to: DateTime!) {
      viewer {
        contributionsCollection(from: $from, to: $to) {
          contributionYears
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
                weekday
              }
            }
          }

          totalCommitContributions
          totalIssueContributions
          totalPullRequestContributions
          totalPullRequestReviewContributions
        }
      }
    }
  `

  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${githubToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query,
      variables: {
        from: from.toISOString(),
        to: to.toISOString(),
      },
    }),
  })

  if (!response.ok) {
    throw new Error("Failed to fetch GitHub contributions")
  }

  const result = await response.json()

  if (result.errors?.length) {
    throw new Error(result.errors[0].message)
  }

  return result.data.viewer.contributionsCollection
}