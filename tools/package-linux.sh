#!/bin/sh
# Creates a minimal reproducible Linux tarball from tracked source and pinned dependencies.
#
# Builds Marrow from source, then packages the binary with a manifest that records the
# commit, version, architecture, toolchain, checksum and known limitations. The tarball
# is user-scoped: no system-wide mutation, no admin privilege, no automatic network
# call. The reader extracts it, runs `./marrow version` and `./marrow list` with no
# API key.
#
# This script prepares the package; it is not a release. Signing, publisher identity
# and public distribution are maintainer decisions (D-019, decisions.md).
#
# Usage: BLOOD_CC=clang-19 sh tools/package-linux.sh [output-dir]
set -eu
blood="${BLOOD:-$HOME/.blood/bin/blood}"
[ -x "$blood" ] || blood=$(command -v blood) || { echo "FAIL: blood not found; set BLOOD to its path" >&2; exit 1; }
app=$(cd "$(dirname "$0")/.." && pwd)
out="${1:-$app/dist}"

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

# Fresh source copy so the build is isolated.
pkg="marrow-linux-x86_64"
stagedir="$tmp/$pkg"
mkdir -p "$stagedir"

cp -R "$app/package.blood" "$app/package.lock" "$app/src" "$app/examples" "$app/tools" "$app/skills" "$stagedir/"
mkdir -p "$stagedir/web/public"
cp "$app/web/public/society-circular.pdf" "$stagedir/web/public/" 2>/dev/null || true
cp "$app/README.md" "$app/DESIGN.md" "$stagedir/" 2>/dev/null || true

cd "$stagedir"
echo "== Building Marrow =="
BLOOD_CC="${BLOOD_CC:-clang-19}" "$blood" build >/dev/null 2>&1 || { echo "FAIL: blood build" >&2; exit 1; }

# Verify the binary runs.
echo "== Verifying the binary =="
./marrow version >/dev/null 2>&1 || { echo "FAIL: marrow version" >&2; exit 1; }

# Strip build artifacts that don't belong in the package.
rm -rf "$stagedir/src" "$stagedir/skills" "$stagedir/tools" "$stagedir/web"
# Keep the binary, the examples, the docs and the manifest.
cp -R "$app/docs" "$stagedir/docs" 2>/dev/null || true
cp "$app/README.md" "$stagedir/" 2>/dev/null || true

# Record the manifest.
commit=$(cd "$app" && git rev-parse HEAD 2>/dev/null || echo "unknown")
version=$(./marrow version | head -1 | sed 's/^marrow //')
arch=$(uname -m 2>/dev/null || echo "x86_64")
checksum=$(sha256sum marrow | cut -d' ' -f1)
blood_version=$("$blood" --version 2>&1 | head -1)

cat > "$stagedir/MANIFEST.txt" <<MANIFEST
Marrow Linux package
====================

version: $version
commit: $commit
architecture: $arch
compiler: $BLOOD_CC
blood: $blood_version
binary: marrow
checksum (sha-256): $checksum

Contents:
  marrow          — the native binary
  examples/       — synthetic sample documents (made up, no real data)
  docs/           — contribution documentation
  README.md       — project readme
  MANIFEST.txt    — this file

Reproducibility:
  Built from tracked source at the commit above, using the pinned Blood toolchain
  and dependencies in package.blood/package.lock. A clean clone plus the same
  toolchain reproduces the build; byte-identical reproduction is not claimed
  without a reproducible-build environment.

Known limitations:
  - CLI-only: no GUI (desktop backend is D-016-blocked upstream)
  - No API key included; all local features (list, review, export, forget) work
    without one
  - No signing: this is an unsigned local artifact, not a signed release
  - No system-wide installation: extract and run from any directory

License:
  See the upstream repository for licensing. This package makes no licensing
  claim of its own.
MANIFEST

echo "== Creating tarball =="
mkdir -p "$out"
tarball="$out/$pkg.tar.gz"
cd "$tmp"
tar -czf "$tarball" "$pkg"
tar_checksum=$(sha256sum "$tarball" | cut -d' ' -f1)

echo ""
echo "== Package ready =="
echo "  tarball: $tarball"
echo "  sha-256: $tar_checksum"
echo "  binary:  $version ($arch)"
echo ""
echo "Extract and run:"
echo "  tar xzf $pkg.tar.gz"
echo "  cd $pkg"
echo "  ./marrow version"
echo "  ./marrow list"
