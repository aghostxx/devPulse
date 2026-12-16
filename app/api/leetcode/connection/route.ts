import { NextResponse } from "next/server"

import { auth0 } from "@/lib/auth0"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const session = await auth0.getSession()

    if (!session?.user?.sub) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const connection = await prisma.leetCodeConnection.findUnique({
      where: { auth0UserId: session.user.sub },
      select: {
        leetcodeUsername: true,
        verifiedAt: true,
      },
    })

    return NextResponse.json(
      {
        connected: Boolean(connection),
        username: connection?.leetcodeUsername ?? null,
        verifiedAt: connection?.verifiedAt ?? null,
      },
      { headers: { "Cache-Control": "no-store" } }
    )
  } catch (error) {
    console.error("LeetCode connection status error:", error)

    return NextResponse.json(
      { error: "Unable to check LeetCode connection status" },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await auth0.getSession()

    if (!session?.user?.sub) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const auth0UserId = session.user.sub
    const body = await request.json().catch(() => ({}))
    const enteredUsername =
      typeof body?.username === "string" ? body.username.trim() : ""

    const existing = await prisma.leetCodeConnection.findUnique({
      where: { auth0UserId },
      select: { leetcodeUsername: true },
    })

    if (!existing) {
      return NextResponse.json(
        { error: "No LeetCode account is connected" },
        { status: 404 }
      )
    }

    if (enteredUsername !== existing.leetcodeUsername) {
      return NextResponse.json(
        { error: "Username does not match your connected LeetCode account" },
        { status: 400 }
      )
    }

    await prisma.$transaction(async (tx) => {
      await tx.leetCodeConnection.deleteMany({
        where: { auth0UserId },
      })

      await tx.leetCodeVerification.deleteMany({
        where: { auth0UserId },
      })
    })

    return NextResponse.json({
      success: true,
      message: "LeetCode account disconnected successfully",
    })
  } catch (error) {
    console.error("LeetCode disconnect error:", error)

    return NextResponse.json(
      { error: "Unable to disconnect LeetCode account" },
      { status: 500 }
    )
  }
}
