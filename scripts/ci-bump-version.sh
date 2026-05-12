#!/bin/bash
set -e

echo "[$(date +'%Y-%m-%d %H:%M:%S')] Starting version bump..."

SCHEMA_FILE="config/settings_schema.json"

if [ ! -f "$SCHEMA_FILE" ]; then
  echo "Error: $SCHEMA_FILE not found"
  exit 1
fi

# Read current version
CURRENT_VERSION=$(grep -o '"theme_version": "[^"]*"' "$SCHEMA_FILE" | cut -d'"' -f4)
echo "[$(date +'%Y-%m-%d %H:%M:%S')] Current version: $CURRENT_VERSION"

# Parse version components (assumes semantic versioning: MAJOR.MINOR.PATCH)
IFS='.' read -ra VERSION_PARTS <<< "$CURRENT_VERSION"
MAJOR="${VERSION_PARTS[0]}"
MINOR="${VERSION_PARTS[1]}"
PATCH="${VERSION_PARTS[2]}"

# Increment patch version
NEW_PATCH=$((PATCH + 1))
NEW_VERSION="$MAJOR.$MINOR.$NEW_PATCH"

echo "[$(date +'%Y-%m-%d %H:%M:%S')] Bumping version to: $NEW_VERSION"

# Update version in settings_schema.json
# Use sed to replace the version, handling both macOS and Linux
if [[ "$OSTYPE" == "darwin"* ]]; then
  sed -i '' "s/\"theme_version\": \"$CURRENT_VERSION\"/\"theme_version\": \"$NEW_VERSION\"/" "$SCHEMA_FILE"
else
  sed -i "s/\"theme_version\": \"$CURRENT_VERSION\"/\"theme_version\": \"$NEW_VERSION\"/" "$SCHEMA_FILE"
fi

echo "[$(date +'%Y-%m-%d %H:%M:%S')] Version bumped successfully to $NEW_VERSION"

