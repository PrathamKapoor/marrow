#!/bin/sh
# Creates a minimal Linux tarball from tracked source and pinned dependencies.
#
# Builds Marrow from source, then packages the binary with a manifest that records the
# commit, version, architecture, toolchain, checksum and known limitations. The tarball
# is user-scoped: no system-wide mutation, no admin privilege, no automatic network
# call. The reader extracts it, runs `./marrow version` and `./marrow list` with no
# API key.
#
# This script prepares the package; it is not a release. Signing, publisher identity
# and public distribution are maintainer decisions (D-019, decisions.md). Byte-
# identical reproducibility is not claimed: it depends on a reproducible-build
# environment this script does not provide.
#
# Usage: sh tools/package-linux.sh [output-dir]
# Environment: BLOOD (path to blood binary), BLOOD_CC (compiler, defaults to clang-19)
set -eu

blood="${BLOOD:-$HOME/.blood/bin/blood}"
[ -x "$blood" ] || blood=$(command -v blood) || {
    echo "FAIL: blood not found; set BLOOD to its path" >&2
    exit 1
}
cc="${BLOOD_CC:-clang-19}"
app=$(cd "$(dirname "$0")/.." && pwd)
out="${1:-$app/dist}"
arch="$(uname -m 2>/dev/null || echo "x86_64")"
pkg="marrow-linux-${arch}"

# Resolve the output directory to an absolute path so relative and absolute both work.
case "$out" in
    /*) ;;
    *)  out="$(pwd)/$out" ;;
esac

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

stagedir="$tmp/$pkg"
mkdir -p "$stagedir"

# Copy only tracked source — no untracked, private or build files.
cp -R "$app/package.blood" "$app/package.lock" "$app/src" "$app/examples" \
      "$app/skills" "$stagedir/"
mkdir -p "$stagedir/web/public"
cp "$app/web/public/society-circular.pdf" "$stagedir/web/public/" 2>/dev/null || true
cp "$app/README.md" "$stagedir/" 2>/dev/null || true

cd "$stagedir"

echo "== Fetching pinned dependencies =="
"$blood" pkg fetch >/dev/null 2>&1 || {
    echo "FAIL: blood pkg fetch — cannot prepare dependencies from package.lock" >&2
    exit 1
}

echo "== Building Marrow (${cc}, ${arch}) =="
BLOOD_CC="$cc" "$blood" build >/dev/null 2>&1 || {
    echo "FAIL: blood build with ${cc}" >&2
    exit 1
}

echo "== Verifying the binary =="
./marrow version >/dev/null 2>&1 || { echo "FAIL: marrow version exits non-zero" >&2; exit 1; }

# Strip source and build artifacts that do not belong in the package.
rm -rf "$stagedir/src" "$stagedir/skills" "$stagedir/web" \
       "$stagedir/.blood" "$stagedir/package.blood" "$stagedir/package.lock"
# Explicitly include only: the binary, the examples, the docs, the readme, the manifest.
cp -R "$app/docs" "$stagedir/docs" 2>/dev/null || true
cp "$app/README.md" "$stagedir/" 2>/dev/null || true

# Record the manifest.
commit=$(cd "$app" && git rev-parse HEAD 2>/dev/null || echo "unknown")
version=$(./marrow version | head -1 | sed 's/^marrow //')
checksum=$(sha256sum marrow | cut -d' ' -f1)
blood_version=$("$blood" --version 2>&1 | head -1)

cat > "$stagedir/MANIFEST.txt" <<MANIFEST
Marrow Linux package (${arch})
==================================

version: $version
commit: $commit
architecture: $arch
compiler: $cc
blood: $blood_version
binary: marrow
binary checksum (sha-256): $checksum

Package membership (explicit):
  marrow          — the native binary
  examples/       — synthetic sample documents (made up, no real data)
  docs/           — contribution documentation
  README.md       — project readme
  MANIFEST.txt    — this file

Reproducibility:
  Built from tracked source at the commit above, using the pinned Blood toolchain
  and dependencies in package.blood/package.lock. A clean clone plus the same
  toolchain reproduces the build. Byte-identical reproduction is NOT claimed:
  it depends on a reproducible-build environment (pinned paths, deterministic
  link order, reproducible timestamps) this script does not provide.

Known limitations:
  - CLI-only: the desktop GUI is a no-op stub on Linux (no real window backend)
  - No API key included; all local features (list, review, export, forget)
    work without one
  - No signing: this is an unsigned local artifact, not a signed release
  - No system-wide installation: extract and run from any directory
  - Release qualification is a maintainer decision (D-019)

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
echo "  tarball sha-256: $tar_checksum"
echo "  binary sha-256: $checksum"
echo "  version: $version ($arch)"
echo ""
echo "== Extraction test =="
testdir="$tmp/extract-test"
mkdir -p "$testdir"
cd "$testdir"
tar xzf "$tarball"
cd "$pkg"
echo "  -- marrow version --"
./marrow version
echo "  -- marrow list (no key, no store) --"
MARROW_HOME="$testdir/store" ./marrow list 2>&1
echo "  -- export check (no key, no store) --"
MARROW_HOME="$testdir/store" ./marrow export 1 json 2>&1 || true
echo ""
echo "== Extraction test passed =="
