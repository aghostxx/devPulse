"use client"

import { useMemo } from "react"
import { Award, Medal, TrendingDown, TrendingUp, Trophy } from "lucide-react"
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"

import {
  LeetCodeEmptyState,
  LeetCodeLoadingState,
} from "@/components/LeetCodeEmptyState"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { useConnectedLeetCodeData } from "@/hooks/useLeetCodeData"

const ratingChartConfig = {
  rating: {
    label: "Contest Rating",
    color: "var(--heatmap-both-3)",
  },
} satisfies ChartConfig

function formatContestDate(startTimeSec: number) {
  return new Date(startTimeSec * 1000).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export default function LeetCodeContestsPage() {
  const { connectionQuery, dataQuery, isConnected, username } =
    useConnectedLeetCodeData()

  const contestData = useMemo(() => {
    const data = dataQuery.data
    if (!data) return null

    const attendedHistory = (data.userContestRankingHistory ?? [])
      .filter((item) => item.attended)
      .map((item) => ({
        title: item.contest.title,
        shortDate: new Date(item.contest.startTime * 1000).toLocaleDateString(
          "en-US",
          { month: "short", year: "2-digit" }
        ),
        fullDate: formatContestDate(item.contest.startTime),
        rating: Math.round(item.rating),
        ranking: item.ranking,
        problemsSolved: item.problemsSolved,
        totalProblems: item.totalProblems,
        trendDirection: item.trendDirection,
      }))

    const peakRating = attendedHistory.reduce(
      (max, item) => Math.max(max, item.rating),
      0
    )

    return {
      ranking: data.userContestRanking,
      attendedHistory,
      recentContests: [...attendedHistory].reverse(),
      peakRating,
    }
  }, [dataQuery.data])

  if (connectionQuery.isLoading || (isConnected && dataQuery.isLoading)) {
    return <LeetCodeLoadingState />
  }

  if (!isConnected) {
    return <LeetCodeEmptyState />
  }

  if (dataQuery.isError || !contestData) {
    return (
      <LeetCodeEmptyState
        title="Unable to load contest data"
        description="LeetCode contest metrics could not be loaded right now."
      />
    )
  }

  const summary = contestData.ranking
  const kpis = [
    {
      title: "Current Rating",
      value: summary ? Math.round(summary.rating) : "Unrated",
      subtitle:
        contestData.peakRating > 0
          ? `Peak rating: ${contestData.peakRating}`
          : "No rated contests yet",
      icon: Trophy,
    },
    {
      title: "Global Ranking",
      value: summary ? `#${summary.globalRanking.toLocaleString()}` : "—",
      subtitle: summary
        ? `of ${summary.totalParticipants.toLocaleString()} participants`
        : "Attend a contest to rank",
      icon: Medal,
    },
    {
      title: "Top Percentage",
      value: summary ? `${summary.topPercentage.toFixed(1)}%` : "—",
      subtitle: "Global contest percentile",
      icon: Award,
    },
    {
      title: "Contests Attended",
      value: summary?.attendedContestsCount ?? 0,
      subtitle: `Profile: ${username}`,
      icon: TrendingUp,
    },
  ]

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Contests</h1>
        <p className="text-sm text-muted-foreground">
          Contest rating progression and participation history for{" "}
          <span className="font-mono font-medium text-foreground">
            {username}
          </span>
        </p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((item) => (
          <Card key={item.title} className="shadow-sm">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardDescription>{item.title}</CardDescription>
                <item.icon className="size-4 text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent className="gap-1">
              <div className="text-2xl font-semibold">{item.value}</div>
              <p className="text-xs text-muted-foreground">{item.subtitle}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Rating trend chart */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Contest Rating History</CardTitle>
          <CardDescription>
            Rating progression across attended LeetCode contests
          </CardDescription>
        </CardHeader>
        <CardContent>
          {contestData.attendedHistory.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              No attended contests recorded for this account yet.
            </p>
          ) : (
            <ChartContainer
              config={ratingChartConfig}
              className="h-[300px] w-full aspect-auto"
            >
              <LineChart
                data={contestData.attendedHistory}
                margin={{ top: 10, right: 16, left: 4, bottom: 0 }}
              >
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="shortDate"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  domain={["auto", "auto"]}
                  width={48}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      labelFormatter={(_value, payload) =>
                        String(payload?.[0]?.payload?.title ?? "")
                      }
                    />
                  }
                />
                <Line
                  type="monotone"
                  dataKey="rating"
                  stroke="var(--color-rating)"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      {/* Attended contests list */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Attended Contests</CardTitle>
          <CardDescription>
            Recent contest placements and problems solved
          </CardDescription>
        </CardHeader>
        <CardContent>
          {contestData.recentContests.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Participate in a LeetCode Weekly or Biweekly contest to see
              detailed results here.
            </p>
          ) : (
            <div className="divide-y">
              {contestData.recentContests.slice(0, 15).map((item) => (
                <div
                  key={`${item.title}-${item.fullDate}`}
                  className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="font-medium text-foreground">
                      {item.title}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {item.fullDate} · Solved {item.problemsSolved}/
                      {item.totalProblems}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="font-mono text-xs text-muted-foreground">
                      Rank #{item.ranking.toLocaleString()}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono font-semibold">
                      {item.rating}
                      {item.trendDirection === "UP" ? (
                        <TrendingUp className="size-3.5 text-constructive" />
                      ) : item.trendDirection === "DOWN" ? (
                        <TrendingDown className="size-3.5 text-destructive" />
                      ) : null}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
