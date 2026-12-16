import { getGithubContributions } from "@/lib/github"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const yearParam = searchParams.get("year")
    let year: number | undefined

    if (yearParam !== null) {
      const parsed = Number(yearParam)
      if (!Number.isInteger(parsed) || parsed < 2008 || parsed > 2100) {
        return Response.json({ error: "Invalid year parameter" }, { status: 400 })
      }
      year = parsed
    }

    const contributions = await getGithubContributions(year)

    return Response.json(contributions)
  } catch (error) {
    console.error(error)

    return Response.json(
      { error: "Failed to fetch contributions" },
      { status: 500 }
    )
  }
}
