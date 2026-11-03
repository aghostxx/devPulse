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
import { useEffect, useState } from "react";
import Loader from "@/components/Loader";
import { FiAlertTriangle } from "react-icons/fi";
import { SearchIcon, ArrowDownUp } from "lucide-react";

export default function DashboardClient() {
  const userQuery = useGithubUser();
  const reposQuery = useGithubRepos();

  const [filteredRepos, setFilteredRepos] = useState<GithubRepoType[]>([]);
  const [sortBy, setSortBy] = useState("updated");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearchInput, setDebouncedSearchInput] = useState("");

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

  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col items-center justify-start gap-4 px-6 py-8 pt-5">
      <div className="search-and-sort flex items-center justify-between w-full max-w-6xl mb-4">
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
      {reposQuery.isLoading ? (
        <Loader loaderText="Fetching Your GitHub repositories..." />
      ) : reposQuery.isError ? (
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
