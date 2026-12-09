#!/bin/sh
# Vercel build for apps/web. Preview deployments migrate their own database first.
# MIGRATE_ON_BUILD is set only on the Preview target in Vercel; production migrations
# stay a deliberate, manual step (see README).
set -eu

if [ "${MIGRATE_ON_BUILD:-}" = "1" ]; then
  if [ "${VERCEL_ENV:-}" = "production" ]; then
    echo "Refusing to auto-migrate a production build" >&2
    exit 1
  fi
  echo "Applying migrations to the preview database"
  pnpm --filter @rudd/db migrate
fi

pnpm build
