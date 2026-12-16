import { NextResponse } from "next/server"

import { auth0 } from "@/lib/auth0"
import { fetchLeetCodeUser } from "@/lib/leetcode"
import { prisma } from "@/lib/prisma"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const usernameParam = searchParams.get("username")?.trim()
  const yearParam = searchParams.get("year")

  let year: number | undefined
  if (yearParam !== null) {
    const parsed = Number(yearParam)
    if (!Number.isInteger(parsed) || parsed < 2015 || parsed > 2100) {
      return NextResponse.json(
        { error: "Invalid year parameter" },
        { status: 400 }
      )
    }
    year = parsed
  }

  let username = usernameParam

  if (!username) {
    const session = await auth0.getSession()
    if (!session?.user?.sub) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const connection = await prisma.leetCodeConnection.findUnique({
      where: { auth0UserId: session.user.sub },
      select: { leetcodeUsername: true },
    })

    if (!connection) {
      return NextResponse.json(
        { error: "No LeetCode account connected" },
        { status: 404 }
      )
    }

    username = connection.leetcodeUsername
  }

  try {
    const userData = await fetchLeetCodeUser(username, year)
    if (!userData) {
      return NextResponse.json(
        { error: "LeetCode user not found" },
        { status: 404 }
      )
    }

    return NextResponse.json(userData, {
      headers: { "Cache-Control": "no-store" },
    })
  } catch (error) {
    console.error("Error fetching LeetCode user data:", error)
    return NextResponse.json(
      { error: "Failed to fetch LeetCode user data" },
      { status: 500 }
    )
  }
}