import { NextResponse } from "next/server"

import { auth0 } from "@/lib/auth0"
import { getManagementToken } from "@/lib/github"
import { prisma } from "@/lib/prisma"

export async function DELETE(request: Request) {
  try {
    const session = await auth0.getSession()

    if (!session?.user?.sub) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const auth0UserId = session.user.sub
    const body = await request.json().catch(() => ({}))
    const confirmUsername =
      typeof body?.username === "string" ? body.username.trim() : ""

    if (!confirmUsername) {
      return NextResponse.json(
        { error: "Username confirmation is required" },
        { status: 400 }
      )
    }

    // Delete Auth0 user via Management API
    const managementToken = await getManagementToken()
    const auth0Response = await fetch(
      `https://${process.env.AUTH0_DOMAIN}/api/v2/users/${encodeURIComponent(auth0UserId)}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${managementToken}`,
        },
      }
    )

    if (!auth0Response.ok && auth0Response.status !== 404) {
      const detail = await auth0Response.text().catch(() => "")
      console.error("Auth0 delete user failed:", auth0Response.status, detail)
      return NextResponse.json(
        {
          error:
            "Unable to delete Auth0 user record. Check Auth0 Management API delete:users permissions.",
        },
        { status: 502 }
      )
    }

    // Clean up all stored app data in Prisma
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
      message: "Account deleted successfully",
    })
  } catch (error) {
    console.error("Delete account error:", error)

    return NextResponse.json(
      { error: "Unable to delete account" },
      { status: 500 }
    )
  }
}
