"use client"

import { useMemo } from "react"
import { CheckCircle2, Code2, Medal, Percent } from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts"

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
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { useConnectedLeetCodeData } from "@/hooks/useLeetCodeData"

const difficultyChartConfig = {
  Easy: {
    label: "Easy",
    color: "oklch(0.68 0.17 150)",
  },
  Medium: {
    label: "Medium",
    color: "oklch(0.75 0.16 75)",
  },
  Hard: {
    label: "Hard",
    color: "oklch(0.63 0.21 25)",
  },
} satisfies ChartConfig

const topicsChartConfig = {
  problemsSolved: {
    label: "Problems Solved",
    color: "var(--heatmap-leetcode-3)",
  },
} satisfies ChartConfig

export default function LeetCodeProblemStatisticsPage() {
  const { connectionQuery, dataQuery, isConnected, username } =
    useConnectedLeetCodeData()

  const stats = useMemo(() => {
    const data = dataQuery.data
    if (!data) return null

    const acMap = Object.fromEntries(
      data.submitStatsGlobal.acSubmissionNum.map((item) => [
        item.difficulty,
        item,
      ])
    )
    const totalSubMap = Object.fromEntries(
      data.submitStatsGlobal.totalSubmissionNum.map((item) => [
        item.difficulty,
        item,
      ])
    )
    const questionTotalMap = Object.fromEntries(
      data.allQuestionsCount.map((item) => [item.difficulty, item.count])
    )
    const beatsMap = Object.fromEntries(
      data.problemsSolvedBeatsStats.map((item) => [
        item.difficulty,
        item.percentage,
      ])
    )

    const totalSolved = acMap.All?.count ?? 0
    const totalQuestions = questionTotalMap.All ?? 0
    const totalAcSubs = acMap.All?.submissions ?? 0
    const totalSubs = totalSubMap.All?.submissions ?? 0
    const acceptanceRate =
      totalSubs > 0 ? ((totalAcSubs / totalSubs) * 100).toFixed(1) : "0.0"

    const difficultyRows = (["Easy", "Medium", "Hard"] as const).map(
      (difficulty) => {
        const solved = acMap[difficulty]?.count ?? 0
        const available = questionTotalMap[difficulty] ?? 0
        const pct = available > 0 ? (solved / available) * 100 : 0
        return {
          difficulty,
          solved,
          available,
          pct,
          beats: beatsMap[difficulty] ?? null,
          fill: `var(--color-${difficulty})`,
        }
      }
    )

    const tagMap = new Map<string, number>()
    const allTags = [
      ...(data.tagProblemCounts?.fundamental ?? []),
      ...(data.tagProblemCounts?.intermediate ?? []),
      ...(data.tagProblemCounts?.advanced ?? []),
    ]
    for (const tag of allTags) {
      tagMap.set(
        tag.tagName,
        Math.max(tagMap.get(tag.tagName) ?? 0, tag.problemsSolved)
      )
    }

    const topTags = Array.from(tagMap.entries())
      .map(([tagName, problemsSolved]) => ({ tagName, problemsSolved }))
      .filter((item) => item.problemsSolved > 0)
      .sort((a, b) => b.problemsSolved - a.problemsSolved)
      .slice(0, 10)

    return {
      totalSolved,
      totalQuestions,
      acceptanceRate,
      ranking: data.profile?.ranking ?? 0,
      reputation: data.profile?.reputation ?? 0,
      difficultyRows,
      topTags,
    }
  }, [dataQuery.data])

  if (connectionQuery.isLoading || (isConnected && dataQuery.isLoading)) {
    return <LeetCodeLoadingState />
  }

  if (!isConnected) {
    return <LeetCodeEmptyState />
  }

  if (dataQuery.isError || !stats) {
    return (
      <LeetCodeEmptyState
        title="Unable to load problem statistics"
        description="LeetCode data could not be loaded right now. Please try again shortly."
      />
    )
  }

  const kpis = [
    {
      title: "Problems Solved",
      value: stats.totalSolved,
      subtitle:
        stats.totalQuestions > 0
          ? `of ${stats.totalQuestions} total problems`
          : "Across all difficulties",
      icon: CheckCircle2,
    },
    {
      title: "Acceptance Rate",
      value: `${stats.acceptanceRate}%`,
      subtitle: "Accepted vs total submissions",
      icon: Percent,
    },
    {
      title: "Global Ranking",
      value: stats.ranking > 0 ? `#${stats.ranking.toLocaleString()}` : "—",
      subtitle: `Profile: ${username}`,
      icon: Medal,
    },
    {
      title: "Topics Covered",
      value: stats.topTags.length,
      subtitle: `Reputation: ${stats.reputation}`,
      icon: Code2,
    },
  ]

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Problem Statistics
        </h1>
        <p className="text-sm text-muted-foreground">
          Solved problem distribution and topic mastery for{" "}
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

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Difficulty Pie Chart */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Solved by Difficulty</CardTitle>
            <CardDescription>
              Share of Easy, Medium, and Hard problems solved
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <ChartContainer
              config={difficultyChartConfig}
              className="mx-auto aspect-square max-h-[260px] w-full"
            >
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel />}
                />
                <Pie
                  data={stats.difficultyRows}
                  dataKey="solved"
                  nameKey="difficulty"
                  innerRadius={58}
                  outerRadius={92}
                  strokeWidth={2}
                >
                  {stats.difficultyRows.map((entry) => (
                    <Cell key={entry.difficulty} fill={entry.fill} />
                  ))}
                </Pie>
                <ChartLegend
                  content={<ChartLegendContent nameKey="difficulty" />}
                />
              </PieChart>
            </ChartContainer>

            {/* Progress breakdown */}
            <div className="space-y-3">
              {stats.difficultyRows.map((row) => (
                <div key={row.difficulty} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 font-medium">
                      <span
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: difficultyChartConfig[row.difficulty].color }}
                      />
                      <span>{row.difficulty}</span>
                      {row.beats !== null && (
                        <span className="text-muted-foreground font-normal">
                          · Beats {row.beats.toFixed(1)}%
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-muted-foreground">
                      {row.solved} / {row.available}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, row.pct)}%`,
                        backgroundColor: difficultyChartConfig[row.difficulty].color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Topics Bar Chart */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Top Problem Topics</CardTitle>
            <CardDescription>
              Most practiced algorithm & data structure tags
            </CardDescription>
          </CardHeader>
          <CardContent>
            {stats.topTags.length === 0 ? (
              <p className="py-12 text-center text-sm text-muted-foreground">
                No topic breakdown available yet.
              </p>
            ) : (
              <ChartContainer
                config={topicsChartConfig}
                className="h-[340px] w-full aspect-auto"
              >
                <BarChart
                  data={stats.topTags}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
                >
                  <CartesianGrid horizontal={false} />
                  <YAxis
                    dataKey="tagName"
                    type="category"
                    tickLine={false}
                    axisLine={false}
                    width={120}
                    tick={{ fontSize: 12 }}
                  />
                  <XAxis type="number" hide />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent />}
                  />
                  <Bar
                    dataKey="problemsSolved"
                    fill="var(--color-problemsSolved)"
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
