"use client"

import { useMemo } from "react"
import { Code2, FolderGit2, Sparkles, Star } from "lucide-react"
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

import type { GithubRepoType } from "@/app/types/githubTypes"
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
import { Skeleton } from "@/components/ui/skeleton"
import { useGithubRepos } from "@/hooks/useGithubRepos"

const PALETTE = [
  "var(--heatmap-github-3)",
  "var(--heatmap-leetcode-3)",
  "var(--heatmap-both-3)",
  "oklch(0.75 0.16 75)",
  "oklch(0.65 0.18 25)",
  "oklch(0.66 0.14 200)",
  "oklch(0.70 0.15 335)",
  "oklch(0.58 0.12 110)",
]

const barChartConfig = {
  repos: {
    label: "Repositories",
    color: "var(--heatmap-github-3)",
  },
} satisfies ChartConfig

export default function GithubLanguagesPage() {
  const reposQuery = useGithubRepos()

  const languageStats = useMemo(() => {
    const repos: GithubRepoType[] = reposQuery.data ?? []
    const byLanguage = new Map<
      string,
      { language: string; repos: number; stars: number; forks: number }
    >()

    for (const repo of repos) {
      const lang = repo.language ?? "Unspecified"
      const current = byLanguage.get(lang) ?? {
        language: lang,
        repos: 0,
        stars: 0,
        forks: 0,
      }
      current.repos += 1
      current.stars += repo.stargazers_count
      current.forks += repo.forks_count
      byLanguage.set(lang, current)
    }

    const sorted = Array.from(byLanguage.values())
      .sort((a, b) => b.repos - a.repos || b.stars - a.stars)
      .map((item, idx) => ({
        ...item,
        share: repos.length > 0 ? (item.repos / repos.length) * 100 : 0,
        fill: PALETTE[idx % PALETTE.length],
      }))

    const dynamicConfig: ChartConfig = {}
    for (const item of sorted) {
      dynamicConfig[item.language] = {
        label: item.language,
        color: item.fill,
      }
    }

    const totalStars = repos.reduce((sum, r) => sum + r.stargazers_count, 0)
    const namedLanguages = sorted.filter((l) => l.language !== "Unspecified")

    return {
      totalRepos: repos.length,
      totalStars,
      uniqueLanguages: namedLanguages.length,
      primaryLanguage: namedLanguages[0]?.language ?? "—",
      languages: sorted,
      topLanguages: sorted.slice(0, 8),
      chartConfig: dynamicConfig,
    }
  }, [reposQuery.data])

  if (reposQuery.isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((idx) => (
            <Skeleton key={idx} className="h-32 w-full rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Skeleton className="h-80 w-full rounded-xl" />
          <Skeleton className="h-80 w-full rounded-xl" />
        </div>
      </div>
    )
  }

  if (reposQuery.isError) {
    return (
      <Card className="mx-auto max-w-lg shadow-sm">
        <CardHeader>
          <CardTitle>Unable to load repository languages</CardTitle>
          <CardDescription>
            GitHub repository data could not be loaded right now.
          </CardDescription>
        </CardHeader>
      </Card>
    )
  }

  const kpis = [
    {
      title: "Languages Used",
      value: languageStats.uniqueLanguages,
      subtitle: "Primary repository languages",
      icon: Code2,
    },
    {
      title: "Top Language",
      value: languageStats.primaryLanguage,
      subtitle: "Most frequent primary language",
      icon: Sparkles,
    },
    {
      title: "Repositories Analyzed",
      value: languageStats.totalRepos,
      subtitle: "Public and private repositories",
      icon: FolderGit2,
    },
    {
      title: "Total Stars",
      value: languageStats.totalStars,
      subtitle: "Across all repositories",
      icon: Star,
    },
  ]

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          GitHub Languages
        </h1>
        <p className="text-sm text-muted-foreground">
          Primary language distribution and stars across your repositories
        </p>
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Language Share</CardTitle>
            <CardDescription>
              Repository breakdown by primary language
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {languageStats.topLanguages.length === 0 ? (
              <p className="py-12 text-center text-sm text-muted-foreground">
                No repositories found.
              </p>
            ) : (
              <>
                <ChartContainer
                  config={languageStats.chartConfig}
                  className="mx-auto aspect-square max-h-[250px] w-full"
                >
                  <PieChart>
                    <ChartTooltip
                      cursor={false}
                      content={<ChartTooltipContent hideLabel />}
                    />
                    <Pie
                      data={languageStats.topLanguages}
                      dataKey="repos"
                      nameKey="language"
                      innerRadius={56}
                      outerRadius={90}
                      strokeWidth={2}
                    >
                      {languageStats.topLanguages.map((entry) => (
                        <Cell key={entry.language} fill={entry.fill} />
                      ))}
                    </Pie>
                  </PieChart>
                </ChartContainer>

                <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
                  {languageStats.topLanguages.map((item) => (
                    <div
                      key={item.language}
                      className="flex items-center justify-between rounded-md border px-2.5 py-1.5"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span
                          className="size-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: item.fill }}
                        />
                        <span className="truncate font-medium">
                          {item.language}
                        </span>
                      </div>
                      <span className="font-mono text-muted-foreground">
                        {item.share.toFixed(0)}%
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Repositories by Language</CardTitle>
            <CardDescription>
              Repository count for top languages
            </CardDescription>
          </CardHeader>
          <CardContent>
            {languageStats.topLanguages.length === 0 ? (
              <p className="py-12 text-center text-sm text-muted-foreground">
                No repositories found.
              </p>
            ) : (
              <ChartContainer
                config={barChartConfig}
                className="h-[340px] w-full aspect-auto"
              >
                <BarChart
                  data={languageStats.topLanguages}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
                >
                  <CartesianGrid horizontal={false} />
                  <YAxis
                    dataKey="language"
                    type="category"
                    tickLine={false}
                    axisLine={false}
                    width={100}
                    tick={{ fontSize: 12 }}
                  />
                  <XAxis type="number" hide />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent />}
                  />
                  <Bar dataKey="repos" radius={[0, 4, 4, 0]}>
                    {languageStats.topLanguages.map((entry) => (
                      <Cell key={entry.language} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
