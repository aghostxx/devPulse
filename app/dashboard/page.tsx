'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { FaGithub } from "react-icons/fa6";
import { Code, Award, Trophy } from "lucide-react";
import { useGithubRepos } from "@/hooks/useGithubRepos";
import { GithubRepoType } from "../types/githubTypes";
import { useGithubContributions } from "@/hooks/useGithubContributions";

export default function DashboardOverview() {
  const reposQuery = useGithubRepos();
  const contributionsQuery = useGithubContributions()

  const contributionDays =
    contributionsQuery.data?.contributionCalendar.weeks.flatMap(
      (week: any) => week.contributionDays
    ) ?? []

  const pastMonthRepos = (reposQuery.data ?? []).filter((repo: GithubRepoType) => {
    const createdAt = new Date(repo.created_at);
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
    return createdAt >= oneMonthAgo;
  })

  type cardDescriptionType = 'positive' | 'negative' | 'neutral';

  type cardsType = {
    title: string
    icon: React.ElementType
    type: string
    value: number
    description: string
    descriptionType: cardDescriptionType
  };

  const cards = [
    {
      title: "Repositories",
      icon: FaGithub,
      type: "Github",
      value: reposQuery.data?.length || 0,
      description: `↑  ${pastMonthRepos.length} this month`,
      descriptionType: 'positive'
    },
    {
      title: "Github Contributions",
      icon: Award,
      type: "Github",
      value: contributionsQuery.data?.contributionCalendar.totalContributions || 0,
      description: "This year",
      descriptionType: 'neutral'
    }
  ]

  return (
    <div className="grid max-w-full grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
      {cards.map((card, index) => (
        <Card key={index} className="w-full max-w-sm hover:border-primary/50 shadow-lg hover:scale-[1.02] transition-all duration-300 ease-in-out">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-3">
              <card.icon size={24} />
              <span
                className="text-xs px-2 py-1 rounded-full shrink-0 bg-accent"
              >
                {card.type}
              </span>
            </div>
          </CardHeader>

            <CardContent>
              <div className="flex flex-col items-start gap-4">
                <span className="flex items-center text-[1.5rem] text-foreground">
                  {card.value}
                </span>

                <span className="flex items-center text-sm text-muted-foreground">
                  {card.title}
                </span>
              </div>

              {pastMonthRepos.length > 0 && (
                <div className={`flex items-center gap-3 text-sm ${
                  card.descriptionType === 'positive' ? 'text-constructive' :
                  card.descriptionType === 'negative' ? 'text-destructive' : 'text-muted-foreground'
                }`}>
                  <span>{card.description}</span>
                </div>
              )}
            </CardContent>
          </Card>
        )
      )}
    </div>
  );
}