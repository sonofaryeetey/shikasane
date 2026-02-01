-- CreateTable
CREATE TABLE "Settings" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'global',
    "companyName" TEXT NOT NULL DEFAULT 'jelogi',
    "companyLogo" TEXT,
    "updatedAt" DATETIME NOT NULL
);
