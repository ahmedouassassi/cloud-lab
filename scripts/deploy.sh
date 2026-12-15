#!/usr/bin/env bash
set -euo pipefail
REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TARGET_DIR="/var/www/cloud.lab.ouassassi.com"
mkdir -p "$TARGET_DIR"
cp -r "$REPO_DIR/src/." "$TARGET_DIR/"
chown -R www-data:www-data "$TARGET_DIR"
echo "Deployed cloud-lab to https://cloud.lab.ouassassi.com"
