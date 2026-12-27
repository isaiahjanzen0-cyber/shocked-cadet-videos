#!/bin/sh
# Installs the free Lemo-Opuscar library and its voice, music and rendering tools (about 5 minutes). Last line: LIB=<path>
set -e
export LEMO_OPUSCAR_HOME=${LEMO_OPUSCAR_HOME:-$HOME/lemo-opuscar}
[ -d "$LEMO_OPUSCAR_HOME/core" ] || git clone -q --depth 1 https://github.com/lemomo-ai/lemo-opuscar.git "$LEMO_OPUSCAR_HOME"
cd "$LEMO_OPUSCAR_HOME"; command -v uv >/dev/null || pip install --break-system-packages -q uv
sh plugin/skills/lemo-opuscar/scripts/setup.sh deps voice music 2>&1 | tail -4
uv pip install -q --python .venv/bin/python pocketsphinx librosa
.venv/bin/python core/audio/sampler.py --need cellos woodblock >/dev/null 2>&1 || true
echo "LIB=$LEMO_OPUSCAR_HOME"
