export interface LeetCodeQuestionCount {
  difficulty: "All" | "Easy" | "Medium" | "Hard"
  count: number
}

export interface LeetCodeSubmissionStat {
  difficulty: "All" | "Easy" | "Medium" | "Hard"
  count: number
  submissions: number
}

export interface LeetCodeBeatsStat {
  difficulty: "Easy" | "Medium" | "Hard"
  percentage: number | null
}

export interface LeetCodeTagStat {
  tagName: string
  tagSlug: string
  problemsSolved: number
}

export interface LeetCodeCalendar {
  activeYears: number[]
  streak: number
  totalActiveDays: number
  submissionCalendar: string
}

export interface LeetCodeContestRanking {
  attendedContestsCount: number
  rating: number
  globalRanking: number
  totalParticipants: number
  topPercentage: number
}

export interface LeetCodeContestHistoryItem {
  attended: boolean
  trendDirection: "UP" | "DOWN" | "NONE"
  problemsSolved: number
  totalProblems: number
  finishTimeInSeconds: number
  rating: number
  ranking: number
  contest: {
    title: string
    startTime: number
  }
}

export interface LeetCodeRecentSubmission {
  id: string
  title: string
  titleSlug: string
  timestamp: string
  lang: string
}

export interface LeetCodeUserData {
  username: string
  profile: {
    ranking: number
    realName: string | null
    aboutMe: string | null
    countryName: string | null
    reputation: number
    userAvatar: string | null
  }
  allQuestionsCount: LeetCodeQuestionCount[]
  problemsSolvedBeatsStats: LeetCodeBeatsStat[]
  submitStatsGlobal: {
    acSubmissionNum: LeetCodeSubmissionStat[]
    totalSubmissionNum: LeetCodeSubmissionStat[]
  }
  tagProblemCounts: {
    advanced: LeetCodeTagStat[]
    intermediate: LeetCodeTagStat[]
    fundamental: LeetCodeTagStat[]
  }
  userCalendar: LeetCodeCalendar | null
  userContestRanking: LeetCodeContestRanking | null
  userContestRankingHistory: LeetCodeContestHistoryItem[]
  recentAcSubmissionList: LeetCodeRecentSubmission[]
}
