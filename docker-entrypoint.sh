#!/bin/sh
set -e

if [ -n "$DATABASE_URL" ]; then
  echo "[deducia-web] Ensuring PostgreSQL schema..."
  node ./scripts/db-init.mjs || echo "[deducia-web] Schema init deferred."
fi

exec node server.js
