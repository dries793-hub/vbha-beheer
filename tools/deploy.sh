#!/bin/bash
# Bouwen, testen en lokaal vastleggen (zonder te publiceren). Gebruik: tools/deploy.sh "commitboodschap"
# De bron van de beheer-app staat in src/beheer/ (leesbaar); tools/bouw.mjs maakt er public/js/ van.
set -e
cd "$(dirname "$0")/.."
node tools/bouw.mjs
for f in api/*.js api/*/*.js; do node --check "$f"; done
node tests/adresregister.test.mjs || { echo "ADRESTESTS MISLUKT"; exit 1; }
node tests/smoke.mjs 2>&1 | grep -v "agent-proxy\|sb.test\|Allowed domains\|For details\|^$\|connect_rejected"; test ${PIPESTATUS[0]} -eq 0 || { echo "ROOKTEST MISLUKT"; exit 1; }
git add -A api public src tests tools vercel.json README.md
git commit -qm "$1

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01BfrXSeL3G9kxF1UATNpx6D"
echo "deploy: lokaal bewaard"
