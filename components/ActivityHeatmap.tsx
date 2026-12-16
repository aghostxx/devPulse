"use client"

import { useMemo, useState } from "react"
import { CalendarDays } from "lucide-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { useGithubContributions } from "@/hooks/useGithubContributions"
import { useConnectedLeetCodeData } from "@/hooks/useLeetCodeData"
import { getIntensityLevel, parseLeetCodeCalendar } from "@/lib/activity"

type DayCategory = "none" | "github" | "leetcode" | "both"

interface HeatmapDay {
  date: string
  weekday: number
  githubCount: number
  leetcodeCount: number
  category: DayCategory
  level: 0 | 1 | 2 | 3 | 4
  isPlaceholder?: boolean
}

const MONTH_LABELS = [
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

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

function getCellBackground(category: DayCategory, level: 0 | 1 | 2 | 3 | 4) {
  if (category === "none" || level === 0) {
    return "var(--heatmap-empty)"
  }
  return `var(--heatmap-${category}-${level})`
}

function formatReadableDate(isoDate: string) {
  const [year, month, day] = isoDate.split("-").map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  })
}

export function ActivityHeatmap() {
  const currentYear = new Date().getFullYear()
  const [selectedYear, setSelectedYear] = useState<number>(currentYear)
  const [hoveredDay, setHoveredDay] = useState<HeatmapDay | null>(null)

  const githubQuery = useGithubContributions(selectedYear)
  const {
    dataQuery: leetcodeQuery,
    isConnected: isLeetCodeConnected,
  } = useConnectedLeetCodeData(selectedYear)

  const availableYears = useMemo(() => {
    const years = new Set<number>()
    for (let offset = 0; offset < 5; offset += 1) {
      years.add(currentYear - offset)
    }
    githubQuery.data?.contributionYears?.forEach((y) => years.add(y))
    leetcodeQuery.data?.userCalendar?.activeYears?.forEach((y) => years.add(y))
    return Array.from(years).sort((a, b) => b - a)
  }, [
    currentYear,
    githubQuery.data?.contributionYears,
    leetcodeQuery.data?.userCalendar?.activeYears,
  ])

  const { weeks, monthMarkers, stats } = useMemo(() => {
    const githubMap: Record<string, number> = {}
    const calendarWeeks = githubQuery.data?.contributionCalendar.weeks ?? []
    for (const week of calendarWeeks) {
      for (const day of week.contributionDays) {
        githubMap[day.date] = day.contributionCount
      }
    }

    const leetcodeMap = isLeetCodeConnected
      ? parseLeetCodeCalendar(leetcodeQuery.data?.userCalendar?.submissionCalendar)
      : {}

    const startDate = new Date(Date.UTC(selectedYear, 0, 1))
    const endDate = new Date(Date.UTC(selectedYear, 11, 31))
    const leadingEmpty = startDate.getUTCDay()

    const allCells: HeatmapDay[] = []
    for (let i = 0; i < leadingEmpty; i += 1) {
      allCells.push({
        date: `pad-start-${i}`,
        weekday: i,
        githubCount: 0,
        leetcodeCount: 0,
        category: "none",
        level: 0,
        isPlaceholder: true,
      })
    }

    let githubTotal = 0
    let leetcodeTotal = 0
    let bothDays = 0
    let activeDays = 0

    const cursor = new Date(startDate)
    while (cursor <= endDate) {
      const isoDate = cursor.toISOString().slice(0, 10)
      const gh = githubMap[isoDate] ?? 0
      const lc = leetcodeMap[isoDate] ?? 0

      githubTotal += gh
      leetcodeTotal += lc

      let category: DayCategory = "none"
      let totalForIntensity = 0

      if (gh > 0 && lc > 0) {
        category = "both"
        totalForIntensity = gh + lc
        bothDays += 1
        activeDays += 1
      } else if (gh > 0) {
        category = "github"
        totalForIntensity = gh
        activeDays += 1
      } else if (lc > 0) {
        category = "leetcode"
        totalForIntensity = lc
        activeDays += 1
      }

      allCells.push({
        date: isoDate,
        weekday: cursor.getUTCDay(),
        githubCount: gh,
        leetcodeCount: lc,
        category,
        level: getIntensityLevel(totalForIntensity),
      })

      cursor.setUTCDate(cursor.getUTCDate() + 1)
    }

    while (allCells.length % 7 !== 0) {
      allCells.push({
        date: `pad-end-${allCells.length}`,
        weekday: allCells.length % 7,
        githubCount: 0,
        leetcodeCount: 0,
        category: "none",
        level: 0,
        isPlaceholder: true,
      })
    }

    const groupedWeeks: HeatmapDay[][] = []
    for (let i = 0; i < allCells.length; i += 7) {
      groupedWeeks.push(allCells.slice(i, i + 7))
    }

    const markers: { weekIndex: number; label: string }[] = []
    let lastMonth = -1
    groupedWeeks.forEach((week, weekIndex) => {
      const firstRealDay = week.find((d) => !d.isPlaceholder)
      if (!firstRealDay) return
      const monthIndex = Number(firstRealDay.date.slice(5, 7)) - 1
      if (monthIndex !== lastMonth) {
        markers.push({ weekIndex, label: MONTH_LABELS[monthIndex] })
        lastMonth = monthIndex
      }
    })

    return {
      weeks: groupedWeeks,
      monthMarkers: markers,
      stats: { githubTotal, leetcodeTotal, bothDays, activeDays },
    }
  }, [
    githubQuery.data?.contributionCalendar.weeks,
    isLeetCodeConnected,
    leetcodeQuery.data?.userCalendar?.submissionCalendar,
    selectedYear,
  ])

  const isLoading =
    githubQuery.isLoading || (isLeetCodeConnected && leetcodeQuery.isLoading)

  return (
    <Card className="w-full shadow-sm">
      <CardHeader className="gap-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          {/* Top-left color indication chart */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <CalendarDays className="size-4 text-muted-foreground" />
              <CardTitle>Activity Heatmap</CardTitle>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg border bg-muted/40 px-3 py-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-medium text-foreground">GitHub</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4].map((lvl) => (
                    <span
                      key={`gh-${lvl}`}
                      className="size-3 rounded-[3px]"
                      style={{ backgroundColor: `var(--heatmap-github-${lvl})` }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-medium text-foreground">LeetCode</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4].map((lvl) => (
                    <span
                      key={`lc-${lvl}`}
                      className="size-3 rounded-[3px]"
                      style={{
                        backgroundColor: `var(--heatmap-leetcode-${lvl})`,
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-medium text-foreground">Both</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4].map((lvl) => (
                    <span
                      key={`both-${lvl}`}
                      className="size-3 rounded-[3px]"
                      style={{ backgroundColor: `var(--heatmap-both-${lvl})` }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-muted-foreground">
                <span>Less</span>
                <span className="text-[11px]">→</span>
                <span>More submissions</span>
              </div>
            </div>
          </div>

          {/* Top-right year dropdown */}
          <div className="flex items-center justify-between gap-3 lg:justify-end">
            <CardDescription className="text-xs">
              {selectedYear} overview
            </CardDescription>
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
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {isLoading ? (
          <Skeleton className="h-40 w-full rounded-lg" />
        ) : (
          <div className="overflow-x-auto pb-1">
            <div className="inline-flex min-w-max flex-col gap-1.5">
              {/* Month labels row */}
              <div className="flex items-center pl-8 text-[11px] text-muted-foreground">
                {weeks.map((_, weekIndex) => {
                  const marker = monthMarkers.find(
                    (m) => m.weekIndex === weekIndex
                  )
                  return (
                    <div
                      key={`month-${weekIndex}`}
                      className="w-3.5 shrink-0 mr-[3px] whitespace-nowrap"
                    >
                      {marker?.label ?? ""}
                    </div>
                  )
                })}
              </div>

              {/* Weekday labels + Grid */}
              <div className="flex gap-2">
                <div className="flex w-6 flex-col justify-between py-0.5 text-[10px] text-muted-foreground">
                  {WEEKDAY_LABELS.map((day, idx) => (
                    <span
                      key={day}
                      className="h-3 leading-3"
                    >
                      {idx === 1 || idx === 3 || idx === 5 ? day : ""}
                    </span>
                  ))}
                </div>

                <div
                  className="flex gap-[3px]"
                  onMouseLeave={() => setHoveredDay(null)}
                >
                  {weeks.map((week, weekIndex) => (
                    <div
                      key={`week-${weekIndex}`}
                      className="flex flex-col gap-[3px]"
                    >
                      {week.map((day) =>
                        day.isPlaceholder ? (
                          <div
                            key={day.date}
                            className="size-3.5 rounded-[3px] opacity-0"
                            aria-hidden="true"
                          />
                        ) : (
                          <button
                            key={day.date}
                            type="button"
                            onMouseEnter={() => setHoveredDay(day)}
                            onFocus={() => setHoveredDay(day)}
                            aria-label={`${formatReadableDate(day.date)}: ${day.githubCount} GitHub, ${day.leetcodeCount} LeetCode`}
                            className="size-3.5 rounded-[3px] transition-transform hover:scale-125 hover:ring-1 hover:ring-foreground/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            style={{
                              backgroundColor: getCellBackground(
                                day.category,
                                day.level
                              ),
                            }}
                          />
                        )
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Interactive day details + annual summary footer */}
        <div className="flex flex-col gap-2 border-t pt-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <div className="min-h-5 flex items-center gap-2">
            {hoveredDay ? (
              <div className="flex flex-wrap items-center gap-2 text-foreground">
                <span className="font-medium">
                  {formatReadableDate(hoveredDay.date)}:
                </span>
                <span>
                  {hoveredDay.githubCount} GitHub{" "}
                  {hoveredDay.githubCount === 1 ? "contribution" : "contributions"}
                </span>
                <span>·</span>
                <span>
                  {hoveredDay.leetcodeCount} LeetCode{" "}
                  {hoveredDay.leetcodeCount === 1 ? "submission" : "submissions"}
                </span>
              </div>
            ) : (
              <span>Hover any day square to inspect exact GitHub & LeetCode activity</span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>
              <strong className="font-medium text-foreground">
                {stats.githubTotal}
              </strong>{" "}
              GitHub
            </span>
            {isLeetCodeConnected ? (
              <>
                <span>
                  <strong className="font-medium text-foreground">
                    {stats.leetcodeTotal}
                  </strong>{" "}
                  LeetCode
                </span>
                <span>
                  <strong className="font-medium text-foreground">
                    {stats.bothDays}
                  </strong>{" "}
                  overlapping days
                </span>
              </>
            ) : (
              <span>Connect LeetCode in the sidebar to overlay LeetCode activity</span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
