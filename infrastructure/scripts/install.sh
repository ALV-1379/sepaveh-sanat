#!/bin/sh
set -eu

# npm rewrites registry.npmjs.org tarball URLs and verifies lockfile hashes.
for registry in https://registry.npmjs.org https://registry.yarnpkg.com https://registry.npmmirror.com; do
  echo "Installing dependencies from $registry"
  if npm ci --registry="$registry" --replace-registry-host=npmjs \
    --no-audit --no-fund --prefer-offline --maxsockets=8 \
    --fetch-retries=1 --fetch-retry-mintimeout=1500 --fetch-timeout=45000 "$@"; then
    exit 0
  fi
done
exit 1
