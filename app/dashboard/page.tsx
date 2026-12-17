"use client"

import { Award, Code, Trophy } from "lucide-react"
import { FaGithub } from "react-icons/fa6"

import type { GithubRepoType } from "@/app/types/githubTypes"
import { ActivityHeatmap } from "@/components/ActivityHeatmap"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { useGithubContributions } from "@/hooks/useGithubContributions"
import { useGithubRepos } from "@/hooks/useGithubRepos"
import { useConnectedLeetCodeData } from "@/hooks/useLeetCodeData"
import {
  countRecentMonthSubmissions,
  parseLeetCodeCalendar,
} from "@/lib/activity"
import { Skeleton } from "@/components/ui/skeleton"

type CardDescriptionType = "positive" | "negative" | "neutral"

interface OverviewCard {
  title: string
  icon: React.ElementType
  type: "Github" | "Leetcode"
  value: number | string
  description: string
  descriptionType: CardDescriptionType
}

export default function DashboardOverview() {
  const reposQuery = useGithubRepos()
  const contributionsQuery = useGithubContributions()
  const { dataQuery: leetcodeQuery, isConnected: isLeetCodeConnected } =
    useConnectedLeetCodeData()

  const pastMonthRepos = (reposQuery.data ?? []).filter(
    (repo: GithubRepoType) => {
      const createdAt = new Date(repo.created_at)
      const oneMonthAgo = new Date()
      oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1)
      return createdAt >= oneMonthAgo
    }
  )

  const leetcodeSolvedTotal =
    leetcodeQuery.data?.submitStatsGlobal?.acSubmissionNum?.find(
      (item) => item.difficulty === "All"
    )?.count ?? 0

  const leetcodeMonthlySubmissions = countRecentMonthSubmissions(
    parseLeetCodeCalendar(leetcodeQuery.data?.userCalendar?.submissionCalendar)
  )

  const contestRanking = leetcodeQuery.data?.userContestRanking
  const contestRatingValue = !isLeetCodeConnected
    ? "—"
    : contestRanking
      ? Math.round(contestRanking.rating)
      : "Unrated"

  const contestDescription = !isLeetCodeConnected
    ? "Connect LeetCode to view"
    : contestRanking
      ? `Top ${contestRanking.topPercentage.toFixed(1)}% · ${contestRanking.attendedContestsCount} contests`
      : "No contests attended"

  const cards: OverviewCard[] = [
    {
      title: "Repositories",
      icon: FaGithub,
      type: "Github",
      value: reposQuery.data?.length ?? 0,
      description:
        pastMonthRepos.length > 0
          ? `↑ ${pastMonthRepos.length} this month`
          : "0 created this month",
      descriptionType: pastMonthRepos.length > 0 ? "positive" : "neutral",
    },
    {
      title: "Github Contributions",
      icon: Award,
      type: "Github",
      value:
        contributionsQuery.data?.contributionCalendar.totalContributions ?? 0,
      description: "This year",
      descriptionType: "neutral",
    },
    {
      title: "Leetcode Problems Solved",
      icon: Code,
      type: "Leetcode",
      value: isLeetCodeConnected ? leetcodeSolvedTotal : "—",
      description: !isLeetCodeConnected
        ? "Connect LeetCode to view"
        : leetcodeMonthlySubmissions > 0
          ? `↑ ${leetcodeMonthlySubmissions} submissions this month`
          : "0 submissions this month",
      descriptionType:
        isLeetCodeConnected && leetcodeMonthlySubmissions > 0
          ? "positive"
          : "neutral",
    },
    {
      title: "Leetcode Contest Rating",
      icon: Trophy,
      type: "Leetcode",
      value: contestRatingValue,
      description: contestDescription,
      descriptionType: "neutral",
    },
  ]

  if(reposQuery.isLoading || contributionsQuery.isLoading || leetcodeQuery.isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((idx) => (
            <Skeleton key={idx} className="h-32 w-full rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1">
          <Skeleton className="h-80 w-full rounded-xl" />
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col items-center justify-start gap-4 px-6 py-8 pt-5">
      <div className="grid w-full max-w-6xl grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Card
            key={card.title}
            className="w-full shadow-lg transition-all duration-300 ease-in-out hover:scale-[1.02] hover:border-primary/50"
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-3">
                <card.icon size={24} />
                <span className="shrink-0 rounded-full bg-accent px-2 py-1 text-xs">
                  {card.type}
                </span>
              </div>
            </CardHeader>

            <CardContent>
              <div className="flex flex-col items-start gap-4">
                <span className="flex items-center text-[1.5rem] font-medium text-foreground">
                  {card.value}
                </span>

                <span className="flex items-center text-sm text-muted-foreground">
                  {card.title}
                </span>
              </div>

              <div
                className={`flex items-center gap-3 text-sm ${
                  card.descriptionType === "positive"
                    ? "text-constructive"
                    : card.descriptionType === "negative"
                      ? "text-destructive"
                      : "text-muted-foreground"
                }`}
              >
                <span>{card.description}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <ActivityHeatmap />
    </main>
  )
}