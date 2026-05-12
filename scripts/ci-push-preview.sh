#!/bin/bash
set -e

echo "[$(date +'%Y-%m-%d %H:%M:%S')] Starting preview theme push..."

# Validate required environment variables
if [ -z "$SHOPIFY_FLAG_STORE" ]; then
  echo "Error: SHOPIFY_FLAG_STORE environment variable is not set"
  exit 1
fi

if [ -z "$SHOPIFY_CLI_THEME_TOKEN" ]; then
  echo "Error: SHOPIFY_CLI_THEME_TOKEN environment variable is not set"
  exit 1
fi

if [ -z "$SHOPIFY_THEME_ID_PREVIEW" ]; then
  echo "Error: SHOPIFY_THEME_ID_PREVIEW environment variable is not set"
  exit 1
fi

# Set Shopify CLI environment
export SHOPIFY_CLI_THEME_TOKEN="$SHOPIFY_CLI_THEME_TOKEN"

# Push to preview theme
echo "[$(date +'%Y-%m-%d %H:%M:%S')] Pushing to preview theme (ID: $SHOPIFY_THEME_ID_PREVIEW)..."
shopify theme push \
  --store="$SHOPIFY_FLAG_STORE" \
  --theme="$SHOPIFY_THEME_ID_PREVIEW" \
  --no-interactive \
  -x templates/*.json \
  -x sections/*.json \
  -x config/settings_data.json

echo "[$(date +'%Y-%m-%d %H:%M:%S')] Preview theme push completed successfully."

# Get preview URL
PREVIEW_URL="https://${SHOPIFY_FLAG_STORE}/?preview_theme_id=${SHOPIFY_THEME_ID_PREVIEW}"
echo "[$(date +'%Y-%m-%d %H:%M:%S')] Preview URL: $PREVIEW_URL"

# Send Slack notification if webhook URL is provided
if [ -n "$SLACK_WEBHOOK_URL" ]; then
  echo "[$(date +'%Y-%m-%d %H:%M:%S')] Sending Slack notification..."
  
  # Get git info if available
  COMMIT_HASH=$(git rev-parse --short HEAD 2>/dev/null || echo "unknown")
  BRANCH_NAME=$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "unknown")
  
  # Format Slack message
  SLACK_MESSAGE=$(cat <<EOF
{
  "text": "✅ Preview Deployment Successful",
  "blocks": [
    {
      "type": "section",
      "text": {
        "type": "mrkdwn",
        "text": "*✅ Preview Deployment Successful*\n\n*Preview URL:* <${PREVIEW_URL}|View Preview>\n*Commit:* \`${COMMIT_HASH}\`\n*Branch:* \`${BRANCH_NAME}\`\n*Theme ID:* \`${SHOPIFY_THEME_ID_PREVIEW}\`"
      }
    }
  ]
}
EOF
)
  
  # Send to Slack
  curl -X POST -H 'Content-type: application/json' \
    --data "$SLACK_MESSAGE" \
    "$SLACK_WEBHOOK_URL" || echo "Warning: Failed to send Slack notification"
  
  echo "[$(date +'%Y-%m-%d %H:%M:%S')] Slack notification sent."
else
  echo "[$(date +'%Y-%m-%d %H:%M:%S')] SLACK_WEBHOOK_URL not set, skipping notification."
fi

echo "[$(date +'%Y-%m-%d %H:%M:%S')] Preview deployment completed."
