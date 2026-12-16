"use client"

import { useMemo, useState } from "react"
import { GitCommitHorizontal, GitPullRequest, Layers, MessageSquare } from "lucide-react"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { useGithubContributions } from "@/hooks/useGithubContributions"

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
]

const monthlyGithubConfig = {
  contributions: {
    label: "Contributions",
    color: "var(--heatmap-github-3)",
  },
} satisfies ChartConfig

const breakdownConfig = {
  Commits: {
    label: "Commits",
    color: "var(--heatmap-github-3)",
  },
  PullRequests: {
    label: "Pull Requests",
    color: "var(--heatmap-leetcode-3)",
  },
  Issues: {
    label: "Issues",
    color: "var(--heatmap-both-3)",
  },
  Reviews: {
    label: "Code Reviews",
    color: "oklch(0.75 0.16 75)",
  },
} satisfies ChartConfig

export default function GithubContributionsPage() {
  const currentYear = new Date().getFullYear()
  const [selectedYear, setSelectedYear] = useState<number>(currentYear)
  const contributionsQuery = useGithubContributions(selectedYear)

  const availableYears = useMemo(() => {
    const years = new Set<number>()
    for (let i = 0; i < 5; i += 1) {
      years.add(currentYear - i)
    }
    contributionsQuery.data?.contributionYears?.forEach((y) => years.add(y))
    return Array.from(years).sort((a, b) => b - a)
  }, [currentYear, contributionsQuery.data?.contributionYears])

  const metrics = useMemo(() => {
    const data = contributionsQuery.data
    if (!data) return null

    const monthly = Array.from({ length: 12 }, (_, idx) => ({
      month: MONTHS[idx],
      contributions: 0,
    }))

    for (const week of data.contributionCalendar.weeks) {
      for (const day of week.contributionDays) {
        if (!day.date.startsWith(`${selectedYear}-`)) continue
        const monthIdx = Number(day.date.slice(5, 7)) - 1
        if (monthIdx >= 0 && monthIdx < 12) {
          monthly[monthIdx].contributions += day.contributionCount
        }
      }
    }

    const breakdown = [
      {
        category: "Commits",
        count: data.totalCommitContributions,
        fill: "var(--color-Commits)",
      },
      {
        category: "PullRequests",
        count: data.totalPullRequestContributions,
        fill: "var(--color-PullRequests)",
      },
      {
        category: "Issues",
        count: data.totalIssueContributions,
        fill: "var(--color-Issues)",
      },
      {
        category: "Reviews",
        count: data.totalPullRequestReviewContributions,
        fill: "var(--color-Reviews)",
      },
    ].filter((item) => item.count > 0)

    return {
      total: data.contributionCalendar.totalContributions,
      commits: data.totalCommitContributions,
      prs: data.totalPullRequestContributions,
      issues: data.totalIssueContributions,
      reviews: data.totalPullRequestReviewContributions,
      monthly,
      breakdown,
    }
  }, [contributionsQuery.data, selectedYear])

  if (contributionsQuery.isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((idx) => (
            <Skeleton key={idx} className="h-32 w-full rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Skeleton className="h-80 w-full rounded-xl lg:col-span-2" />
          <Skeleton className="h-80 w-full rounded-xl" />
        </div>
      </div>
    )
  }

  if (contributionsQuery.isError || !metrics) {
    return (
      <Card className="mx-auto max-w-lg shadow-sm">
        <CardHeader>
          <CardTitle>Unable to load GitHub contributions</CardTitle>
          <CardDescription>
            GitHub contribution stats could not be loaded right now.
          </CardDescription>
        </CardHeader>
      </Card>
    )
  }

  const kpis = [
    {
      title: `${selectedYear} Total`,
      value: metrics.total,
      subtitle: "All recorded GitHub contributions",
      icon: Layers,
    },
    {
      title: "Commits",
      value: metrics.commits,
      subtitle: "Direct commits across repositories",
      icon: GitCommitHorizontal,
    },
    {
      title: "Pull Requests",
      value: metrics.prs,
      subtitle: "Opened pull requests",
      icon: GitPullRequest,
    },
    {
      title: "Issues & Reviews",
      value: metrics.issues + metrics.reviews,
      subtitle: `${metrics.issues} issues · ${metrics.reviews} reviews`,
      icon: MessageSquare,
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            GitHub Contributions
          </h1>
          <p className="text-sm text-muted-foreground">
            Yearly commits, pull requests, issues, and review activity
          </p>
        </div>

        <Select
          value={String(selectedYear)}
          onValueChange={(value) => {
            if (value) setSelectedYear(Number(value))
          }}
        >
          <SelectTrigger size="sm" className="w-28">
            <SelectValue placeholder="Year" />
          </SelectTrigger>
          <SelectContent align="end">
            {availableYears.map((year) => (
              <SelectItem key={year} value={String(year)}>
                {year}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="shadow-sm lg:col-span-2">
          <CardHeader>
            <CardTitle>Monthly Contributions ({selectedYear})</CardTitle>
            <CardDescription>
              Contribution volume across each month of {selectedYear}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={monthlyGithubConfig}
              className="h-[290px] w-full aspect-auto"
            >
              <BarChart
                data={metrics.monthly}
                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
              >
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                />
                <YAxis tickLine={false} axisLine={false} width={36} />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent />}
                />
                <Bar
                  dataKey="contributions"
                  fill="var(--color-contributions)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Contribution Breakdown</CardTitle>
            <CardDescription>Share by contribution type</CardDescription>
          </CardHeader>
          <CardContent>
            {metrics.breakdown.length === 0 ? (
              <p className="py-12 text-center text-sm text-muted-foreground">
                No contributions recorded in {selectedYear}.
              </p>
            ) : (
              <ChartContainer
                config={breakdownConfig}
                className="mx-auto aspect-square max-h-[260px] w-full"
              >
                <PieChart>
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent hideLabel />}
                  />
                  <Pie
                    data={metrics.breakdown}
                    dataKey="count"
                    nameKey="category"
                    innerRadius={56}
                    outerRadius={88}
                    strokeWidth={2}
                  >
                    {metrics.breakdown.map((entry) => (
                      <Cell key={entry.category} fill={entry.fill} />
                    ))}
                  </Pie>
                  <ChartLegend
                    content={<ChartLegendContent nameKey="category" />}
                  />
                </PieChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
