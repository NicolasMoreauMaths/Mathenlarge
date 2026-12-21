#!/bin/bash
# usage : commit.sh fichier.html
cd /home/user/Mathenlarge
for i in 1 2 3 4 5; do
  git add "$1" _refonte_exerciseurs/AVANCEMENT_C5.md _refonte_exerciseurs/moteur_pixelart/C5 && git commit -q -m "Vague 3 C5 : ${1%.html}" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_017zxhEytETSCu1KeXe1Ke8V" -- "$1" _refonte_exerciseurs/AVANCEMENT_C5.md _refonte_exerciseurs/moteur_pixelart/C5 && break
  sleep 4
done
for i in 1 2 3 4 5; do
  git push -q origin claude/trusting-babbage-cjl4ia && { echo PUSH_OK; break; }
  sleep 3; git pull -q --no-rebase --no-edit origin claude/trusting-babbage-cjl4ia
done
git log --oneline -1
