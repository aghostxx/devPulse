import { NextResponse } from "next/server"
import { getGithubRepos } from "@/lib/github"

export async function GET() {
  try {
    const response = await getGithubRepos()
    return NextResponse.json(response)
  } catch (error) {
      return NextResponse.json(
        { message: "Failed to fetch GitHub repositories" },
        { status: 500 },
      )
  }
}
