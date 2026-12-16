import type { LeetCodeUserData } from "@/app/types/leetcodeTypes"

export async function fetchLeetCodeUser(
  username: string,
  year?: number
): Promise<LeetCodeUserData | null> {
  const query = `
    query getUserProfile($username: String!, $year: Int) {
      allQuestionsCount {
        difficulty
        count
      }
      matchedUser(username: $username) {
        username
        profile {
          ranking
          realName
          aboutMe
          countryName
          reputation
          userAvatar
        }
        problemsSolvedBeatsStats {
          difficulty
          percentage
        }
        submitStatsGlobal {
          acSubmissionNum {
            difficulty
            count
            submissions
          }
          totalSubmissionNum {
            difficulty
            count
            submissions
          }
        }
        tagProblemCounts {
          advanced {
            tagName
            tagSlug
            problemsSolved
          }
          intermediate {
            tagName
            tagSlug
            problemsSolved
          }
          fundamental {
            tagName
            tagSlug
            problemsSolved
          }
        }
        userCalendar(year: $year) {
          activeYears
          streak
          totalActiveDays
          submissionCalendar
        }
      }
      userContestRanking(username: $username) {
        attendedContestsCount
        rating
        globalRanking
        totalParticipants
        topPercentage
      }
      userContestRankingHistory(username: $username) {
        attended
        trendDirection
        problemsSolved
        totalProblems
        finishTimeInSeconds
        rating
        ranking
        contest {
          title
          startTime
        }
      }
      recentAcSubmissionList(username: $username, limit: 20) {
        id
        title
        titleSlug
        timestamp
        lang
      }
    }
  `

  const res = await fetch("https://leetcode.com/graphql", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Referer: "https://leetcode.com/",
      "User-Agent": "Mozilla/5.0",
    },
    body: JSON.stringify({
      query,
      variables: year ? { username, year } : { username },
    }),
    cache: "no-store",
  })

  if (!res.ok) {
    throw new Error(`LeetCode GraphQL request failed with status ${res.status}`)
  }

  const json = await res.json()
  const matchedUser = json.data?.matchedUser

  if (!matchedUser) {
    return null
  }

  return {
    ...matchedUser,
    allQuestionsCount: json.data?.allQuestionsCount ?? [],
    userContestRanking: json.data?.userContestRanking ?? null,
    userContestRankingHistory: json.data?.userContestRankingHistory ?? [],
    recentAcSubmissionList: json.data?.recentAcSubmissionList ?? [],
  }
}