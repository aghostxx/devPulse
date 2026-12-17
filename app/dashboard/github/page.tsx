"use client";

import LogoutButton from "@/components/LogoutButton";
import { useQuery } from "@tanstack/react-query";
import type { GithubRepoType } from "@/app/types/githubTypes";
import Profile from "@/components/Profile";
import { useGithubUser } from "@/hooks/useGithubUser";
import { useGithubRepos } from "@/hooks/useGithubRepos";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useEffect, useMemo, useState } from "react";
import Loader from "@/components/Loader";
import { FiAlertTriangle } from "react-icons/fi";
import { SearchIcon, ArrowDownUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const SIXTY_DAYS_MS = 60 * 24 * 60 * 60 * 1000;

export default function DashboardClient() {
  const userQuery = useGithubUser();
  const reposQuery = useGithubRepos();

  const [filteredRepos, setFilteredRepos] = useState<GithubRepoType[]>([]);
  const [sortBy, setSortBy] = useState("updated");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearchInput, setDebouncedSearchInput] = useState("");
  const [referenceNow, setReferenceNow] = useState<number>(() => Date.now());

  const sortingParams = [
    { value: "stars", label: "Stars" },
    { value: "forks", label: "Forks" },
    { value: "name", label: "Name" },
    { value: "updated", label: "Last Updated" },
  ];

  const sortRepos = (repos: GithubRepoType[]) => {
    return [...repos].sort((a, b) => {
      switch (sortBy) {
        case "stars":
          return b.stargazers_count - a.stargazers_count;
        case "forks":
          return b.forks_count - a.forks_count;
        case "name":
          return a.name.localeCompare(b.name);
        case "updated":
        default:
          return (
            new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
          );
      }
    });
  };

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchInput(searchInput);
    }, 500);

    return () => clearTimeout(handler);
  }, [searchInput]);

  useEffect(() => {
    const repos = reposQuery.data ?? [];

    const searchFilteredRepos = repos.filter((repo: GithubRepoType) =>
      repo.name.toLowerCase().includes(debouncedSearchInput.toLowerCase()),
    );

    setFilteredRepos(sortRepos(searchFilteredRepos));
  }, [debouncedSearchInput, reposQuery.data, sortBy]);

  useEffect(() => {
    if (reposQuery.data) {
      setReferenceNow(Date.now());
    }
  }, [reposQuery.data]);

  const repoStats = useMemo(() => {
    const repos = reposQuery.data ?? [];

    let publicCount = 0;
    let privateCount = 0;
    let originalCount = 0;
    let forkedCount = 0;
    let activeCount = 0;
    let topStarredRepo: GithubRepoType | null = null;

    const cutoffTime = referenceNow - SIXTY_DAYS_MS;

    for (const repo of repos) {
      if (repo.private) {
        privateCount += 1;
      } else {
        publicCount += 1;
      }

      if (repo.fork) {
        forkedCount += 1;
      } else {
        originalCount += 1;
      }

      if (
        !topStarredRepo ||
        repo.stargazers_count > topStarredRepo.stargazers_count
      ) {
        topStarredRepo = repo;
      }

      const updatedTime = new Date(repo.updated_at).getTime();
      if (!Number.isNaN(updatedTime) && updatedTime >= cutoffTime) {
        activeCount += 1;
      }
    }

    return {
      publicCount,
      privateCount,
      originalCount,
      forkedCount,
      topStarredRepo,
      activeCount,
    };
  }, [reposQuery.data, referenceNow]);

  if(reposQuery.isLoading) {
    return (
      <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 w-full max-w-6xl">
        {[1, 2, 3, 4].map((_, idx) => (
          <Skeleton key={idx} className="h-36 w-full rounded-xl" />
        ))}
      </div>
      <Loader loaderText="Fetching Your GitHub repositories..." />
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col items-center justify-start gap-4 px-6 py-8 pt-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full max-w-6xl">
        <Card className="hover:border-primary/50 transition-colors">
          <CardHeader className="pb-2">
            <CardDescription>Public : Private</CardDescription>
            <CardTitle className="text-2xl font-bold tabular-nums">
              {repoStats.publicCount} : {repoStats.privateCount}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {repoStats.publicCount} public · {repoStats.privateCount} private
          </CardContent>
        </Card>

        <Card className="hover:border-primary/50 transition-colors">
          <CardHeader className="pb-2">
            <CardDescription>Original : Forked</CardDescription>
            <CardTitle className="text-2xl font-bold tabular-nums">
              {repoStats.originalCount} : {repoStats.forkedCount}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {repoStats.originalCount} original · {repoStats.forkedCount} forked
          </CardContent>
        </Card>

        <Card className="hover:border-primary/50 transition-colors">
          <CardHeader className="pb-2">
            <CardDescription>Highest Starred Repo</CardDescription>
            <CardTitle className="text-lg font-bold truncate">
              {repoStats.topStarredRepo ? repoStats.topStarredRepo.name : "—"}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            <span className="text-constructive">
              {repoStats.topStarredRepo
                ? repoStats.topStarredRepo.stargazers_count > 1 ? `★ ${repoStats.topStarredRepo.stargazers_count} stars` : `★ ${repoStats.topStarredRepo.stargazers_count} star`
                : "No repositories"}
            </span>
            {repoStats.topStarredRepo && (
              <a
                href={repoStats.topStarredRepo.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline font-medium"
              >
                Open ↗
              </a>
            )}
          </CardContent>
        </Card>

        <Card className="hover:border-primary/50 transition-colors">
          <CardHeader className="pb-2">
            <CardDescription>Active Repos (60d)</CardDescription>
            <CardTitle className="text-2xl font-bold tabular-nums">
              {repoStats.activeCount}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Updated in the last 60 days
          </CardContent>
        </Card>
      </div>
      <div className="search-and-sort flex flex-col gap-3 md:flex-row md:gap-0 items-center justify-between w-full max-w-6xl mb-4">
        <div className="search flex items-center gap-3">
          <SearchIcon />
          <Input
            id="search"
            type="text"
            placeholder="Search repositories..."
            onChange={(e) => {
              setSearchInput(e.target.value);
            }}
          />
        </div>
        <div className="sort flex items-center gap-3">
          <ArrowDownUp />
          <Select value={sortBy} onValueChange={(value) => setSortBy(value ?? 'updated')}>
            <SelectTrigger className="w-[220px]">
              <SelectValue placeholder="Sort by...">
                {sortingParams.find((item) => item.value === sortBy)?.label}
            </SelectValue>
            </SelectTrigger>

            <SelectContent>
              {sortingParams.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      {reposQuery.isError ? (
        <p>Error loading repositories: {reposQuery.error?.message}</p>
      ) : filteredRepos.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full max-w-6xl">
          {filteredRepos.map((repo: GithubRepoType) => (
            <Card
              key={repo.id}
              className="w-full max-w-md hover:border-primary/50 shadow-lg hover:scale-[1.02] transition-all duration-300 ease-in-out"
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <CardTitle className="text-lg wrap-break-word">
                      {repo.name}
                    </CardTitle>

                    <CardDescription className="mt-2 line-clamp-2">
                      {repo.description || "No description provided."}
                    </CardDescription>
                  </div>

                  <span
                    className={`text-xs px-2 py-1 rounded-full shrink-0 ${
                      repo.private
                        ? "bg-yellow-500/10 text-yellow-600"
                        : "bg-green-500/10 text-green-600"
                    }`}
                  >
                    {repo.private ? "Private" : "Public"}
                  </span>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  {repo.language && (
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-primary" />
                      {repo.language}
                    </span>
                  )}

                  <span className="flex items-center gap-1">
                    <span>★</span>
                    {repo.stargazers_count}
                  </span>

                  <span className="flex items-center gap-1">
                    <span>⑂</span>
                    {repo.forks_count}
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-border pt-3">
                  <span className="text-xs text-muted-foreground">
                    Updated {new Date(repo.updated_at).toLocaleDateString()}
                  </span>

                  <a
                    href={repo.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    View repository ↗
                  </a>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <p className="text-md text-center text-muted-foreground mt-10 flex items-center gap-3">
          <FiAlertTriangle className="w-5 h-5" />
          <span>No such repositories found...</span>
        </p>
      )}
    </main>
  );
}
