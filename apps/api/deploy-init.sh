#!/bin/sh
set -e

echo "🚀 Starting deployment initialization..."

# Run migrations (safe to run multiple times)
echo "📦 Running database migrations..."
npx prisma migrate deploy

# Seed database (will fail gracefully if already seeded due to unique constraints)
echo "🌱 Seeding database (if needed)..."
ts-node prisma/seed.ts 2>&1 | grep -v "Unique constraint failed" || true

echo "✅ Deployment initialization complete!"

# Start the application
echo "🚀 Starting application..."
exec node dist/main.js
