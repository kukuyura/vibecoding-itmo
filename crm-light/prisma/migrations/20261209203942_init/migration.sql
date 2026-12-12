-- CreateEnum
CREATE TYPE "ApplicationStatus" AS ENUM ('NEW', 'CLARIFYING_ROUTE_AND_TIME', 'OPTIONS_PROPOSED', 'PARENT_REPLIED', 'CLOSED_OR_DECLINED');

-- CreateTable
CREATE TABLE "Application" (
    "id" TEXT NOT NULL,
    "childAge" TEXT NOT NULL,
    "districtOrSchool" TEXT NOT NULL,
    "convenientTime" TEXT NOT NULL,
    "contact" TEXT NOT NULL,
    "status" "ApplicationStatus" NOT NULL DEFAULT 'NEW',
    "comment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Application_pkey" PRIMARY KEY ("id")
);
