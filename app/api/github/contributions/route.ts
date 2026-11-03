import { getGithubContributions } from "@/lib/github"

export async function GET() {
  try {
    const contributions = await getGithubContributions()

    return Response.json(contributions)
  } catch (error) {
    console.error(error)

    return Response.json(
      { error: "Failed to fetch contributions" },
      { status: 500 }
    )
  }
}