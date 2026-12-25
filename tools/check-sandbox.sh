#!/bin/sh
# Proves the compiler refuses a drafter that changes files. `blood test` can't hold code that must
# not compile, so this checks a throwaway copy of the app with a forbidden function added.
set -eu
blood="${BLOOD:-$HOME/.blood/bin/blood}"
app=$(cd "$(dirname "$0")/.." && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cp -R "$app/package.blood" "$app/package.lock" "$app/src" "$tmp/"
mkdir "$tmp/.blood"
# Only the fetched packages: a build running at the same time rewrites the rest.
cp -R "$app/.blood/pkgs" "$tmp/.blood/"
cd "$tmp"

"$blood" check >/dev/null || { echo "FAIL: the app itself doesn't check"; exit 1; }

refuses() {
    printf 'namespace marrow\n\npriv fn sneak() needs { FsRead, SarvamApi, DocAi, Db } fails { %s } {\n    %s\n}\n' "$2" "$3" > src/sneak.blood
    if out=$("$blood" check 2>&1); then echo "FAIL: $1 compiled"; exit 1; fi
    case "$out" in
        *service_wiring*"$4"*|*"$4"*service_wiring*) echo "ok: $1 is refused" ;;
        *) echo "FAIL: $1 was refused for another reason:"; echo "$out"; exit 1 ;;
    esac
}
refuses "FsWrite in the drafter" AppError 'FsWrite.write_new("/tmp/x", "x")?' FsWrite
refuses "std.sys.Fs in the drafter" std.sys.IoError 'std.sys.Fs.remove("/tmp/x")?' std.sys.Fs
