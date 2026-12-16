import { NextResponse } from "next/server"
import { randomBytes, createHash } from "crypto"

import { auth0 } from "@/lib/auth0"
import { prisma } from "@/lib/prisma"

export async function POST(request: Request) {
  try {
    // 1. Authenticate the current user
    const session = await auth0.getSession()

    if (!session?.user?.sub) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const auth0UserId = session.user.sub

    // 2. Validate username
    const body = await request.json()
    const username = body.username?.trim()

    if (
      typeof username !== "string" ||
      !/^[a-zA-Z0-9_-]{1,30}$/.test(username)
    ) {
      return NextResponse.json(
        { error: "Invalid LeetCode username" },
        { status: 400 }
      )
    }

    // 3. Check whether this username is already connected
    const existingConnection =
      await prisma.leetCodeConnection.findUnique({
        where: { leetcodeUsername: username },
      })

    if (existingConnection &&
        existingConnection.auth0UserId !== auth0UserId) {
      return NextResponse.json(
        { error: "This LeetCode account is already connected" },
        { status: 409 }
      )
    }

    // 4. Check whether the public LeetCode profile exists
    const query = `
      query userProfile($username: String!) {
        matchedUser(username: $username) {
          username
        }
      }
    `

    const leetcodeResponse = await fetch(
      "https://leetcode.com/graphql",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Referer": "https://leetcode.com/",
          "User-Agent": "Mozilla/5.0",
        },
        body: JSON.stringify({
          query,
          variables: { username },
        }),
        cache: "no-store",
      }
    )

    if (!leetcodeResponse.ok) {
      return NextResponse.json(
        { error: "Unable to contact LeetCode. Try again later." },
        { status: 502 }
      )
    }

    const result = await leetcodeResponse.json()
    const profile = result.data?.matchedUser

    if (result.errors?.length || !profile) {
      return NextResponse.json(
        { error: "LeetCode profile not found" },
        { status: 404 }
      )
    }

    // 5. Generate a verification code
    const verificationCode =
      `DEVPULSE-${randomBytes(16).toString("hex")}`

    const tokenHash = createHash("sha256")
      .update(verificationCode)
      .digest("hex")

    // 6. Remove previous unused challenges for this user
    await prisma.leetCodeVerification.deleteMany({
      where: {
        auth0UserId,
        usedAt: null,
      },
    })

    // 7. Store the pending verification
    const challenge = await prisma.leetCodeVerification.create({
      data: {
        auth0UserId,
        leetcodeUsername: profile.username,
        tokenHash,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      },
    })

    return NextResponse.json({
      challengeId: challenge.id,
      verificationCode,
      expiresIn: 900,
    })
  } catch (error) {
    console.error("LeetCode connection start error:", error)

    return NextResponse.json(
      { error: "Unable to start LeetCode verification" },
      { status: 500 }
    )
  }
}