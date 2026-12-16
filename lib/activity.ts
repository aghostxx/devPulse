export interface GithubContributionDay {
  date: string
  contributionCount: number
  contributionLevel: string
  weekday: number
}

export interface GithubContributionWeek {
  contributionDays: GithubContributionDay[]
}

export interface GithubContributionsData {
  contributionCalendar: {
    totalContributions: number
    weeks: GithubContributionWeek[]
  }
  contributionYears?: number[]
  totalCommitContributions: number
  totalIssueContributions: number
  totalPullRequestContributions: number
  totalPullRequestReviewContributions: number
}

/**
 * Parse LeetCode's JSON-encoded `submissionCalendar` (UTC second timestamps -> counts)
 * into a `YYYY-MM-DD -> count` map in UTC.
 */
export function parseLeetCodeCalendar(
  submissionCalendar?: string | null
): Record<string, number> {
  if (!submissionCalendar) return {}

  try {
    const parsed = JSON.parse(submissionCalendar) as Record<string, number>
    const dailyCounts: Record<string, number> = {}

    for (const [timestampSec, count] of Object.entries(parsed)) {
      const ms = Number(timestampSec) * 1000
      if (!Number.isFinite(ms) || typeof count !== "number") continue
      const isoDate = new Date(ms).toISOString().slice(0, 10)
      dailyCounts[isoDate] = (dailyCounts[isoDate] ?? 0) + count
    }

    return dailyCounts
  } catch {
    return {}
  }
}

/**
 * Count total LeetCode submissions within the last 30 days (UTC) from a calendar map.
 */
export function countRecentMonthSubmissions(
  dailyCounts: Record<string, number>
): number {
  const cutoff = new Date()
  cutoff.setUTCHours(0, 0, 0, 0)
  cutoff.setUTCDate(cutoff.getUTCDate() - 30)
  const cutoffKey = cutoff.toISOString().slice(0, 10)

  let total = 0
  for (const [date, count] of Object.entries(dailyCounts)) {
    if (date >= cutoffKey) {
      total += count
    }
  }
  return total
}

/**
 * Compute intensity level (1..4) for non-zero daily activity counts.
 */
export function getIntensityLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0
  if (count <= 2) return 1
  if (count <= 5) return 2
  if (count <= 9) return 3
  return 4
}
