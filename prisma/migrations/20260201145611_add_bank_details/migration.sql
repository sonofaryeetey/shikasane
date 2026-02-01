-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Settings" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'global',
    "companyName" TEXT NOT NULL DEFAULT 'jelogi',
    "companyLogo" TEXT,
    "bankName" TEXT NOT NULL DEFAULT 'Access Bank',
    "accountName" TEXT NOT NULL DEFAULT 'Jelogi',
    "accountNumber" TEXT NOT NULL DEFAULT '153030202157',
    "branch" TEXT,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Settings" ("companyLogo", "companyName", "id", "updatedAt") SELECT "companyLogo", "companyName", "id", "updatedAt" FROM "Settings";
DROP TABLE "Settings";
ALTER TABLE "new_Settings" RENAME TO "Settings";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
