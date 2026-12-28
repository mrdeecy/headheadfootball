#!/bin/sh
# Type-check and build the wasm. Usage: sh tools/b.sh
export PATH="$LOCALAPPDATA/Programs/Blood/bin:/c/Program Files/LLVM/bin:$PATH"
cd "$(dirname "$0")/.." && blood build . --target wasm32-unknown-unknown --emit cdylib -o dist/thfc.wasm 2>&1 | head -${1:-60}
