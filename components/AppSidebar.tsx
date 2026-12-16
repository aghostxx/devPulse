"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Activity,
  ChartNoAxesCombined,
  BarChart3,
  Code2,
  LayoutDashboard,
  Settings,
  UserRound,
  Trophy,
  GitFork,
  BookOpen,
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"

import { Separator } from "@/components/ui/separator"
import { ConnectLeetCodeDialog } from "@/components/ConnectLeetcodeDialog"
import { FaGithub } from "react-icons/fa6"

const navigation = [
  {
    title: "Workspace",
    items: [
      {
        title: "Overview",
        url: "/dashboard",
        icon: LayoutDashboard,
      }
    ],
  },
  {
    title: "GitHub",
    items: [
      {
        title: "Repositories",
        url: "/dashboard/github",
        icon: FaGithub,
      },
      {
        title: "Contributions",
        url: "/dashboard/github/contributions",
        icon: GitFork,
      },
      {
        title: "Languages",
        url: "/dashboard/github/languages",
        icon: BarChart3,
      },
    ],
  },
  {
    title: "LeetCode",
    items: [
      {
        title: "Problem Statistics",
        url: "/dashboard/leetcode",
        icon: Code2,
      },
      {
        title: "Submissions",
        url: "/dashboard/leetcode/submissions",
        icon: BookOpen,
      },
      {
        title: "Contests",
        url: "/dashboard/leetcode/contests",
        icon: Trophy,
      },
    ],
  },
]

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar collapsible="icon" variant="sidebar">
      <SidebarHeader className="h-16 justify-center px-4 group-data-[collapsible=icon]:px-2">
        <Link
          href="/dashboard"
          className="flex items-center gap-3 font-semibold group-data-[collapsible=icon]:justify-center"
        >
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-foreground text-primary-foreground">
            <Activity className="size-4" />
          </div>

          <span className="text-lg group-data-[collapsible=icon]:hidden">
            DevPulse
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        {navigation.map((group) => (
          <SidebarGroup key={group.title}>
            <SidebarGroupLabel>{group.title}</SidebarGroupLabel>

            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const isActive =
                    pathname === item.url

                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        isActive={isActive}
                        tooltip={item.title}
                        render={<Link href={item.url} />}
                      >
                        <item.icon />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}

        <SidebarGroup>
          <SidebarGroupLabel>Integrations</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <ConnectLeetCodeDialog />
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

      </SidebarContent>

        <Separator orientation="horizontal" className="my-2" />
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              isActive={pathname === "/dashboard/profile"}
              tooltip="Profile"
              render={<Link href="/dashboard/profile" />}
            >
              <UserRound />
              <span>Profile</span>
            </SidebarMenuButton>
          </SidebarMenuItem>

          <SidebarMenuItem>
            <SidebarMenuButton
              isActive={pathname === "/dashboard/settings"}
              tooltip="Settings"
              render={<Link href="/dashboard/settings" />}
            >
              <Settings />
              <span>Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}