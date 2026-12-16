import { NextResponse } from "next/server"
import { createHash, timingSafeEqual } from "crypto"

import { auth0 } from "@/lib/auth0"
import { prisma } from "@/lib/prisma"

interface VerificationRequestBody {
  challengeId?: unknown
}

interface LeetCodeProfile {
  username?: string | null
  profile?: {
    aboutMe?: string | null
  } | null
}

interface LeetCodeGraphqlResponse {
  data?: {
    matchedUser?: LeetCodeProfile | null
  }
  errors?: Array<{ message?: string }>
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    // 1. Authenticate user
    const session = await auth0.getSession()

    if (!session?.user?.sub) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const auth0UserId = session.user.sub

    // 2. Get challenge ID
    const body = await request.json()
    const { challengeId } = body

    if (
      typeof challengeId !== "string" ||
      challengeId.length > 100
    ) {
      return NextResponse.json(
        { error: "Invalid challenge ID" },
        { status: 400 }
      )
    }

    // 3. Find pending challenge belonging to this user
    const challenge =
      await prisma.leetCodeVerification.findFirst({
        where: {
          id: challengeId,
          auth0UserId,
          usedAt: null,
          expiresAt: { gt: new Date() },
        },
      })

    if (!challenge) {
      return NextResponse.json(
        { error: "Challenge expired or invalid" },
        { status: 400 }
      )
    }

    // 4. Fetch LeetCode profile again
    const query = `
      query userProfile($username: String!) {
        matchedUser(username: $username) {
          username
          profile {
            aboutMe
          }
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
          variables: {
            username: challenge.leetcodeUsername,
          },
        }),
        cache: "no-store",
      }
    )

    if (!leetcodeResponse.ok) {
      return NextResponse.json(
        { error: "Unable to contact LeetCode" },
        { status: 502 }
      )
    }

    const result = await leetcodeResponse.json()

    const profile = result.data?.matchedUser

    if (result.errors?.length || !profile) {
      return NextResponse.json(
        { error: "Unable to retrieve LeetCode profile" },
        { status: 502 }
      )
    }

    // 5. Extract verification code from profile bio
    const aboutMe = profile.profile?.aboutMe ?? ""

    const match = aboutMe.match(
      /DEVPULSE-[a-f0-9]{32}/i
    )

    if (!match) {
      return NextResponse.json(
        {
          error: "Verification code not found in your LeetCode bio",
        },
        { status: 400 }
      )
    }

    // 6. Compare the extracted code with the stored hash
    const submittedHash = createHash("sha256")
      .update(match[0])
      .digest("hex")

    const expectedHash = Buffer.from(
      challenge.tokenHash,
      "hex"
    )

    const actualHash = Buffer.from(submittedHash, "hex")

    const isValid =
      expectedHash.length === actualHash.length &&
      timingSafeEqual(expectedHash, actualHash)

    if (!isValid) {
      return NextResponse.json(
        { error: "Incorrect verification code" },
        { status: 400 }
      )
    }

    // 7. Save connection and consume challenge atomically
    await prisma.$transaction(async (tx) => {
      const consumed = await tx.leetCodeVerification.updateMany({
        where: {
          id: challenge.id,
          auth0UserId,
          usedAt: null,
          expiresAt: { gt: new Date() },
        },
        data: {
          usedAt: new Date(),
        },
      })

      if (consumed.count !== 1) {
        throw new Error("Challenge already used or expired")
      }

      await tx.leetCodeConnection.upsert({
        where: { auth0UserId },
        update: {
          leetcodeUsername: challenge.leetcodeUsername,
          verifiedAt: new Date(),
        },
        create: {
          auth0UserId,
          leetcodeUsername: challenge.leetcodeUsername,
        },
      })
    })

    return NextResponse.json({
      success: true,
      message: "LeetCode account connected successfully",
      username: challenge.leetcodeUsername,
    })
  } catch (error) {
    console.error("LeetCode verification error:", error)

    return NextResponse.json(
      { error: "Unable to verify LeetCode account" },
      { status: 500 }
    )
  }
}