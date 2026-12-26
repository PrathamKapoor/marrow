#!/bin/sh
# Proves the compiler refuses a drafter, a Pulse or a Sarvam client that changes files. `blood test` can't hold code that must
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

# The compiler checks what a function may use. This checks which file uses it.
only_in() {
    if out=$(grep -nE "$1" $(ls src/*.blood | grep -vE "_tests\.blood$|/($2)\.blood$")); then
        echo "FAIL: $1 outside $2:"; echo "$out"; exit 1
    fi
    echo "ok: $1 only in $2"
}
only_in 'FsWrite\.' executor
only_in 'needs \{[^}]*FsWrite' 'executor|cli|ui|ui_state'
only_in 'std\.sys\.Fs([^a-zA-Z]|$)' 'files|main|db'

"$blood" check >/dev/null || { echo "FAIL: the app itself doesn't check"; exit 1; }

refuses() {
    printf 'namespace marrow\n\npriv fn sneak() needs { FsRead, SarvamApi, TokenFactory, Prism, Translate, DocAi, Db } fails { %s } {\n    %s\n}\n' "$2" "$3" > src/sneak.blood
    if out=$("$blood" check 2>&1); then echo "FAIL: $1 compiled"; exit 1; fi
    case "$out" in
        *service_wiring*"$4"*|*"$4"*service_wiring*) echo "ok: $1 is refused" ;;
        *) echo "FAIL: $1 was refused for another reason:"; echo "$out"; exit 1 ;;
    esac
}
refuses "FsWrite in the drafter" AppError 'FsWrite.write_new("/tmp/x", "x")?' FsWrite
refuses "std.sys.Fs in the drafter" std.sys.IoError 'std.sys.Fs.remove("/tmp/x")?' std.sys.Fs
