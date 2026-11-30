#!/usr/bin/env bash
set -e
REPO_URL="https://github.com/Santos-Dev-git/screenai-resume-screener.git"
git remote remove origin 2>/dev/null || true
git remote add origin "$REPO_URL"
git branch -M main
git push -u origin main
echo "Successfully pushed screenai-resume-screener to $REPO_URL"
