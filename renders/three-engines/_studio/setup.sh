#!/usr/bin/env bash
set -x
cd "$(dirname "$0")"
npm install --no-fund --no-audit --loglevel=error > npm.log 2>&1; echo "npm exit $?"
python3 -m venv .venv > venv.log 2>&1; echo "venv exit $?"
.venv/bin/python -m pip install -r tools/requirements.txt > pip.log 2>&1; echo "pip exit $?"
.venv/bin/python tools/voice.py --download > voice_dl.log 2>&1; echo "voice exit $?"
echo SETUP_DONE
