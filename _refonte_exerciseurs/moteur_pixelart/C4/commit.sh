#!/bin/sh
# usage : sh commit.sh "message" fichier1.html [fichier2.html…]  (depuis n'importe où)
cd /home/user/Mathenlarge || exit 1
MSG="$1"; shift
for i in 1 2 3 4 5; do
  git add "$@" _refonte_exerciseurs/AVANCEMENT_C4.md _refonte_exerciseurs/moteur_pixelart/C4 && break; sleep 3
done
git commit -q -m "$MSG" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_017zxhEytETSCu1KeXe1Ke8V" || exit 1
for i in 1 2 3 4 5; do
  git push -q origin claude/trusting-babbage-cjl4ia && { echo pushed; exit 0; }
  sleep 3; git pull -q --no-rebase --no-edit origin claude/trusting-babbage-cjl4ia
done
