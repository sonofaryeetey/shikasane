# Vercel Deployment - PostgreSQL Migration

## Quick Start Guide

### 1. Create Vercel Postgres Database

1. Go to your Vercel project dashboard: https://vercel.com/dashboard
2. Select your `shikasane` project
3. Click **Storage** in the sidebar
4. Click **Create Database** → **Postgres**
5. Choose a name (e.g., `shikasane-db`) and region
6. Click **Create**

### 2. Get Database Connection String

1. After creation, you'll see a `.env.local` tab
2. Copy the **entire** `DATABASE_URL` value
3. It should look like:
   ```
   postgres://default:xxxxx@xxxxxxx-pooler.postgres.vercel-storage.com/verceldb?sslmode=require
   ```

### 3. Update Local Environment

Create/update your `.env` file:
```bash
DATABASE_URL="[paste the connection string from step 2]"
```

### 4. Run Migration

```bash
# Generate Prisma Client for PostgreSQL
npx prisma generate

# Create and apply migration
npx prisma migrate dev --name switch_to_postgresql

# Seed default settings (optional)
npx prisma db seed
```

### 5. Deploy to Vercel

```bash
git add .
git commit -m "Migrate to PostgreSQL for production"
git push origin main
```

Vercel will automatically redeploy with the PostgreSQL database.

---

## Important Notes

- ✅ Your local SQLite data will NOT be automatically migrated
- ✅ The database will be empty after migration
- ✅ You'll need to re-upload your company logo
- ✅ Environment variables are automatically set in Vercel when using Vercel Postgres

## Troubleshooting

**Error: "Can't reach database server"**
- Check that your connection string is correct
- Ensure `?sslmode=require` is at the end

**Error: "Migration failed"**
- Delete `prisma/migrations` folder
- Run `npx prisma migrate dev --name init` to start fresh

---

**Next Steps:** Follow steps 1-5 above, then test your deployed app!
