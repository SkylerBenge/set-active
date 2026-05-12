#!/usr/bin/env bash
set -euo pipefail

ENVIRONMENT="${SHOPIFY_PULL_ENV:-live}"
REPORT_DIR="${REPORT_DIR:-reports}"
REPORT_PATH="${REPORT_PATH:-}"
ALLOW_NON_MAIN="${ALLOW_NON_MAIN:-0}"
ALLOW_DIRTY_JSON="${ALLOW_DIRTY_JSON:-0}"
THEME_ID="${THEME_ID:-}"

while [ "$#" -gt 0 ]; do
    case "$1" in
        --env)
            ENVIRONMENT="$2"
            shift 2
            ;;
        --report)
            REPORT_PATH="$2"
            shift 2
            ;;
        --allow-non-main)
            ALLOW_NON_MAIN=1
            shift
            ;;
        --allow-dirty-json)
            ALLOW_DIRTY_JSON=1
            shift
            ;;
        --theme)
            THEME_ID="$2"
            shift 2
            ;;
        --)
            shift
            ;;
        *)
            echo "Unknown argument: $1" >&2
            exit 1
            ;;
    esac
done

command -v shopify >/dev/null 2>&1 || {
    echo "Shopify CLI is required." >&2
    exit 1
}

command -v jq >/dev/null 2>&1 || {
    echo "jq is required." >&2
    exit 1
}

current_branch="$(git rev-parse --abbrev-ref HEAD)"
if [ "$current_branch" != "main" ] && [ "$ALLOW_NON_MAIN" != "1" ]; then
    echo "Refusing to pull on branch '$current_branch'. Switch to 'main' or pass --allow-non-main." >&2
    exit 1
fi

if [ "$ALLOW_DIRTY_JSON" != "1" ]; then
    dirty_json="$(git status --short -- 'templates/*.json' 'sections/*.json' 'config/settings_data.json' | tr -d '\r')"
    if [ -n "$dirty_json" ]; then
        echo "Refusing to overwrite existing JSON changes. Commit/stash these first:" >&2
        echo "$dirty_json" >&2
        exit 1
    fi
fi

timestamp="$(date +"%Y%m%d-%H%M%S")"
if [ -z "$REPORT_PATH" ]; then
    mkdir -p "$REPORT_DIR"
    REPORT_PATH="$REPORT_DIR/theme-live-json-map-$timestamp.md"
else
    mkdir -p "$(dirname "$REPORT_PATH")"
fi

if [ -z "$THEME_ID" ]; then
    THEME_ID="$(
        shopify theme list -e "$ENVIRONMENT" --json | jq -r 'map(select(.role == "live")) | first | .id // empty'
    )"
fi

if [ -z "$THEME_ID" ]; then
    echo "Unable to resolve a live theme ID for environment '$ENVIRONMENT'." >&2
    exit 1
fi

shopify theme pull \
    -e "$ENVIRONMENT" \
    -t "$THEME_ID" \
    -n \
    -o 'templates/*.json' \
    -o 'sections/*.json' \
    -o 'config/settings_data.json'

mapfile -t changed_files < <(git diff --name-only -- 'templates/*.json' 'sections/*.json' 'config/settings_data.json')
mapfile -t new_files < <(git ls-files --others --exclude-standard -- 'templates/*.json' 'sections/*.json' 'config/settings_data.json')
if [ "${#new_files[@]}" -gt 0 ]; then
    changed_files+=("${new_files[@]}")
fi
if [ "${#changed_files[@]}" -gt 0 ]; then
    mapfile -t changed_files < <(printf '%s\n' "${changed_files[@]}" | sort -u)
fi

touchpoints=(
    "templates/index.json"
    "sections/header-group.json"
    "sections/footer-group.json"
    "config/settings_data.json"
)

json_paths_from_head() {
    local file="$1"
    local out="$2"
    if git cat-file -e "HEAD:$file" 2>/dev/null; then
        if ! git show "HEAD:$file" \
            | perl -0777 -pe 's/\A\x{FEFF}?\s*\/\*.*?\*\/\s*//s' \
            | jq -r 'paths(scalars) | map(tostring) | join(".")' \
            | sort -u >"$out"; then
            : >"$out"
        fi
    else
        : >"$out"
    fi
}

json_paths_from_worktree() {
    local file="$1"
    local out="$2"
    if ! perl -0777 -pe 's/\A\x{FEFF}?\s*\/\*.*?\*\/\s*//s' "$file" \
        | jq -r 'paths(scalars) | map(tostring) | join(".")' \
        | sort -u >"$out"; then
        : >"$out"
    fi
}

{
    echo "# Live Theme JSON Pull Map"
    echo
    echo "- Date: $(date +"%Y-%m-%d %H:%M:%S %z")"
    echo "- Branch: $current_branch"
    echo "- Environment: $ENVIRONMENT"
    echo "- Theme ID: $THEME_ID"
    echo "- Scope: templates JSON, sections JSON, and config/settings_data.json only"
    echo "- Liquid/assets/build files: excluded by design"
    echo

    if [ "${#changed_files[@]}" -eq 0 ]; then
        echo "## Result"
        echo
        echo "No JSON drift detected from live."
    else
        echo "## Changed Files"
        echo
        git status --short -- 'templates/*.json' 'sections/*.json' 'config/settings_data.json' | sed 's/^/- /'
        echo
        echo "## Touchpoint Map"
        echo

        for file in "${touchpoints[@]}"; do
            if ! printf '%s\n' "${changed_files[@]}" | grep -qx "$file"; then
                continue
            fi

            before_file="$(mktemp)"
            after_file="$(mktemp)"

            json_paths_from_head "$file" "$before_file"
            json_paths_from_worktree "$file" "$after_file"

            added_count="$(comm -13 "$before_file" "$after_file" | wc -l | tr -d ' ')"
            removed_count="$(comm -23 "$before_file" "$after_file" | wc -l | tr -d ' ')"

            echo "### $file"
            echo
            echo "- Added scalar paths: $added_count"
            echo "- Removed scalar paths: $removed_count"

            if [ "$added_count" -gt 0 ]; then
                echo
                echo "Added (first 20):"
                comm -13 "$before_file" "$after_file" | awk 'NR <= 20 { printf("- `+ %s`\n", $0) }'
            fi

            if [ "$removed_count" -gt 0 ]; then
                echo
                echo "Removed (first 20):"
                comm -23 "$before_file" "$after_file" | awk 'NR <= 20 { printf("- `- %s`\n", $0) }'
            fi

            echo
            rm -f "$before_file" "$after_file"
        done
    fi

    echo "## Notes"
    echo
    echo "- This operation does not pull Liquid, TS, SCSS, or other asset files."
    echo "- CI preview pushes exclude JSON data by design; schema changes still deploy."
} >"$REPORT_PATH"

echo "Report written: $REPORT_PATH"
if [ "${#changed_files[@]}" -eq 0 ]; then
    echo "No JSON files changed."
else
    echo "Changed JSON files:"
    printf '%s\n' "${changed_files[@]}"
fi
