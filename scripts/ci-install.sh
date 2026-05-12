#!/bin/bash
set -e

echo "[$(date +'%Y-%m-%d %H:%M:%S')] Starting CI install..."

# Enable corepack for pnpm
echo "[$(date +'%Y-%m-%d %H:%M:%S')] Enabling corepack..."
corepack enable

# Install dependencies with frozen lockfile
echo "[$(date +'%Y-%m-%d %H:%M:%S')] Installing dependencies with pnpm..."
pnpm install --frozen-lockfile

echo "[$(date +'%Y-%m-%d %H:%M:%S')] CI install completed successfully."

