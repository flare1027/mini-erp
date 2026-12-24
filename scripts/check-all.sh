#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo "=== backend: test ==="
(cd "$ROOT/erp-backend" && ./gradlew test)

echo "=== frontend: lint + build ==="
(cd "$ROOT/erp-frontend" && npm ci && npm run lint && npm run build)

echo "=== ALL OK ==="
