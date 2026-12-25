#!/bin/sh
# Bản cho macOS và Linux của deploy.bat
cd "$(dirname "$0")" && exec node scripts/deploy.mjs "$@"
