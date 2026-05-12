#!/bin/bash
set -e

echo "[$(date +'%Y-%m-%d %H:%M:%S')] Starting live theme push..."

# Validate required environment variables
if [ -z "$SHOPIFY_FLAG_STORE" ]; then
  echo "Error: SHOPIFY_FLAG_STORE environment variable is not set"
  exit 1
fi

if [ -z "$SHOPIFY_CLI_THEME_TOKEN" ]; then
  echo "Error: SHOPIFY_CLI_THEME_TOKEN environment variable is not set"
  exit 1
fi

if [ -z "$SHOPIFY_THEME_ID_LIVE" ]; then
  echo "Error: SHOPIFY_THEME_ID_LIVE environment variable is not set"
  exit 1
fi

# Safety check: require explicit confirmation
if [ "$CONFIRM_LIVE_PUSH" != "true" ]; then
  echo "Error: CONFIRM_LIVE_PUSH must be set to 'true' to deploy to live theme"
  echo "This is a safety measure to prevent accidental live deployments."
  exit 1
fi

echo "[$(date +'%Y-%m-%d %H:%M:%S')] Safety check passed. CONFIRM_LIVE_PUSH=true"

# Set Shopify CLI environment
export SHOPIFY_CLI_THEME_TOKEN="$SHOPIFY_CLI_THEME_TOKEN"

# Push to live theme
echo "[$(date +'%Y-%m-%d %H:%M:%S')] Pushing to live theme (ID: $SHOPIFY_THEME_ID_LIVE)..."
shopify theme push \
  --store="$SHOPIFY_FLAG_STORE" \
  --theme="$SHOPIFY_THEME_ID_LIVE" \
  --no-interactive \
  -x templates/*.json \
  -x sections/*.json \
  -x config/settings_data.json

echo "[$(date +'%Y-%m-%d %H:%M:%S')] Live theme push completed successfully."

