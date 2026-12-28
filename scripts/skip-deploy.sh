#!/bin/bash
# Vercel runs this before every build (vercel.json, ignoreCommand). Exit 0 = no deployment, 1 = build.
# Each deployment is stored in full and the free plan's storage is limited, so build only when
# main changed something visitors get. Branches are never built: check them on a local build.
[ "$VERCEL_ENV" = "production" ] || exit 0
prev="$VERCEL_GIT_PREVIOUS_SHA" # the last commit that was deployed
[ -n "$prev" ] && git cat-file -e "$prev^{commit}" 2>/dev/null || exit 1
git diff --quiet "$prev" HEAD -- . ':!ops' ':!.claude' ':!claude-info' ':!docs' ':!supabase' ':!scripts' ':!*.md' || exit 1
git diff --quiet "$prev" HEAD -- scripts/keep-old-assets.mjs || exit 1
echo "Only bookkeeping changed since $prev: no deployment."
exit 0
