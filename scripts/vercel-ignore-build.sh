#!/bin/sh
# Vercel's "Ignored Build Step": exit 0 skips the build, exit 1 builds.
# Only the live branch builds, so work in progress doesn't use up the plan's build time.
[ "$VERCEL_ENV" = "production" ] && exit 1
case "$VERCEL_GIT_COMMIT_MESSAGE" in
  *"[preview]"*) exit 1 ;;
esac
echo "Skipped: put [preview] in the commit message to build this branch."
exit 0
