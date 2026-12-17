import { NextResponse } from "next/server"

import { auth0 } from "@/lib/auth0"
import { prisma } from "@/lib/prisma"

export async function POST() {
  try {
    const session = await auth0.getSession()

    if (!session?.user?.sub) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const auth0UserId = session.user.sub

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
      message: "App data and integration links have been reset.",
    })
  } catch (error) {
    console.error("Reset app data error:", error)

    return NextResponse.json(
      { error: "Unable to reset app data" },
      { status: 500 }
    )
  }
}
