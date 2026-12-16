"use client"

import { useMemo, useState } from "react"
import { Activity, CalendarCheck, Flame, Layers } from "lucide-react"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useConnectedLeetCodeData } from "@/hooks/useLeetCodeData"
import { parseLeetCodeCalendar } from "@/lib/activity"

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

const monthlyChartConfig = {
  submissions: {
    label: "Submissions",
    color: "var(--heatmap-leetcode-3)",
  },
} satisfies ChartConfig

const submissionRatioConfig = {
  Accepted: {
    label: "Accepted",
    color: "var(--constructive)",
  },
  Other: {
    label: "Non-Accepted",
    color: "var(--muted-foreground)",
  },
} satisfies ChartConfig

function formatSubmissionTime(unixSec: string) {
  const ms = Number(unixSec) * 1000
  if (!Number.isFinite(ms)) return "Recent"
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export default function LeetCodeSubmissionsPage() {
  const currentYear = new Date().getFullYear()
  const [selectedYear, setSelectedYear] = useState<number>(currentYear)

  const { connectionQuery, dataQuery, isConnected, username } =
    useConnectedLeetCodeData(selectedYear)

  const availableYears = useMemo(() => {
    const years = new Set<number>()
    for (let i = 0; i < 5; i += 1) {
      years.add(currentYear - i)
    }
    dataQuery.data?.userCalendar?.activeYears?.forEach((y) => years.add(y))
    return Array.from(years).sort((a, b) => b - a)
  }, [currentYear, dataQuery.data?.userCalendar?.activeYears])

  const summary = useMemo(() => {
    const data = dataQuery.data
    if (!data) return null

    const dailyMap = parseLeetCodeCalendar(data.userCalendar?.submissionCalendar)
    const monthlyTotals = Array.from({ length: 12 }, (_, idx) => ({
      month: MONTHS[idx],
      submissions: 0,
    }))

    let totalYearSubmissions = 0
    for (const [isoDate, count] of Object.entries(dailyMap)) {
      if (!isoDate.startsWith(`${selectedYear}-`)) continue
      const monthIdx = Number(isoDate.slice(5, 7)) - 1
      if (monthIdx >= 0 && monthIdx < 12) {
        monthlyTotals[monthIdx].submissions += count
        totalYearSubmissions += count
      }
    }

    const acAll =
      data.submitStatsGlobal.acSubmissionNum.find(
        (item) => item.difficulty === "All"
      )?.submissions ?? 0
    const totalAll =
      data.submitStatsGlobal.totalSubmissionNum.find(
        (item) => item.difficulty === "All"
      )?.submissions ?? 0

    const ratioData = [
      {
        status: "Accepted",
        count: acAll,
        fill: "var(--color-Accepted)",
      },
      {
        status: "Other",
        count: Math.max(0, totalAll - acAll),
        fill: "var(--color-Other)",
      },
    ]

    return {
      totalYearSubmissions,
      streak: data.userCalendar?.streak ?? 0,
      totalActiveDays: data.userCalendar?.totalActiveDays ?? 0,
      totalAllSubmissions: totalAll,
      acSubmissions: acAll,
      monthlyTotals,
      ratioData,
      recentAc: data.recentAcSubmissionList ?? [],
    }
  }, [dataQuery.data, selectedYear])

  if (connectionQuery.isLoading || (isConnected && dataQuery.isLoading)) {
    return <LeetCodeLoadingState />
  }

  if (!isConnected) {
    return <LeetCodeEmptyState />
  }

  if (dataQuery.isError || !summary) {
    return (
      <LeetCodeEmptyState
        title="Unable to load submissions"
        description="LeetCode submission metrics could not be loaded right now."
      />
    )
  }

  const kpis = [
    {
      title: `${selectedYear} Submissions`,
      value: summary.totalYearSubmissions,
      subtitle: "Recorded in submission calendar",
      icon: Activity,
    },
    {
      title: "Active Days",
      value: summary.totalActiveDays,
      subtitle: `During ${selectedYear}`,
      icon: CalendarCheck,
    },
    {
      title: "Current Streak",
      value: `${summary.streak}d`,
      subtitle: "Consecutive active days",
      icon: Flame,
    },
    {
      title: "All-Time Accepted",
      value: summary.acSubmissions,
      subtitle: `of ${summary.totalAllSubmissions} total submissions`,
      icon: Layers,
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Submissions</h1>
          <p className="text-sm text-muted-foreground">
            Monthly submission cadence and recent accepted solutions for{" "}
            <span className="font-mono font-medium text-foreground">
              {username}
            </span>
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

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="shadow-sm lg:col-span-2">
          <CardHeader>
            <CardTitle>Monthly Submissions ({selectedYear})</CardTitle>
            <CardDescription>
              Submission volume across each month of {selectedYear}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={monthlyChartConfig}
              className="h-[280px] w-full aspect-auto"
            >
              <BarChart
                data={summary.monthlyTotals}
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
                  dataKey="submissions"
                  fill="var(--color-submissions)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Acceptance Split</CardTitle>
            <CardDescription>All-time accepted vs other attempts</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={submissionRatioConfig}
              className="mx-auto aspect-square max-h-[260px] w-full"
            >
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel />}
                />
                <Pie
                  data={summary.ratioData}
                  dataKey="count"
                  nameKey="status"
                  innerRadius={56}
                  outerRadius={88}
                  strokeWidth={2}
                >
                  {summary.ratioData.map((entry) => (
                    <Cell key={entry.status} fill={entry.fill} />
                  ))}
                </Pie>
                <ChartLegend
                  content={<ChartLegendContent nameKey="status" />}
                />
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent accepted submissions */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Recent Accepted Submissions</CardTitle>
          <CardDescription>Latest accepted problems on LeetCode</CardDescription>
        </CardHeader>
        <CardContent>
          {summary.recentAc.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No recent accepted submissions found.
            </p>
          ) : (
            <div className="divide-y">
              {summary.recentAc.map((sub) => (
                <div
                  key={sub.id}
                  className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <a
                    href={`https://leetcode.com/problems/${sub.titleSlug}/`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-foreground hover:underline"
                  >
                    {sub.title}
                  </a>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="rounded-full bg-accent px-2 py-0.5 font-mono text-foreground">
                      {sub.lang}
                    </span>
                    <span>{formatSubmissionTime(sub.timestamp)}</span>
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
