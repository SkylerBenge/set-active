#!/bin/bash
set -e

echo "[$(date +'%Y-%m-%d %H:%M:%S')] Starting CI build..."

# Build assets with pnpm
echo "[$(date +'%Y-%m-%d %H:%M:%S')] Building assets..."
pnpm build

echo "[$(date +'%Y-%m-%d %H:%M:%S')] CI build completed successfully."

