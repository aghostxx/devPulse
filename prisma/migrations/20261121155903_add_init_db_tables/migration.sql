-- CreateTable
CREATE TABLE "LeetCodeVerification" (
    "id" TEXT NOT NULL,
    "auth0UserId" TEXT NOT NULL,
    "leetcodeUsername" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LeetCodeVerification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LeetCodeConnection" (
    "id" TEXT NOT NULL,
    "auth0UserId" TEXT NOT NULL,
    "leetcodeUsername" TEXT NOT NULL,
    "verifiedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LeetCodeConnection_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LeetCodeVerification_auth0UserId_idx" ON "LeetCodeVerification"("auth0UserId");

-- CreateIndex
CREATE UNIQUE INDEX "LeetCodeConnection_auth0UserId_key" ON "LeetCodeConnection"("auth0UserId");

-- CreateIndex
CREATE UNIQUE INDEX "LeetCodeConnection_leetcodeUsername_key" ON "LeetCodeConnection"("leetcodeUsername");
