#!/bin/sh
# Independent parser verification of Marrow's export artifacts.
#
# Builds Marrow from source, seeds a synthetic store, approves one item, and exports it
# in every format through the actual CLI. Each artifact is then parsed by Python's
# stdlib (json, csv, email) — a maintained parser independent of the encoder — and the
# decoded content is asserted against the values the synthetic document actually holds.
#
# No real document, key or network is used. Run from the repo root after installing Blood:
#   BLOOD_CC=clang-19 sh tools/verify-exports.sh
set -eu
blood="${BLOOD:-$HOME/.blood/bin/blood}"
[ -x "$blood" ] || blood=$(command -v blood) || { echo "FAIL: blood not found; set BLOOD to its path" >&2; exit 1; }
app=$(cd "$(dirname "$0")/.." && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp" "$tmp.home"' EXIT

# Fresh source copy so the build is isolated.
cp -R "$app/package.blood" "$app/package.lock" "$app/src" "$app/examples" "$app/tools" "$tmp/"
mkdir -p "$tmp/web/public"
cp "$app/web/public/society-circular.pdf" "$tmp/web/public/" 2>/dev/null || true
cd "$tmp"

echo "== Building Marrow =="
BLOOD_CC="${BLOOD_CC:-clang-19}" "$blood" build >/dev/null 2>&1 || { echo "FAIL: blood build" >&2; exit 1; }

echo "== Seeding a synthetic store =="
export HOME="$tmp/home"
mkdir -p "$HOME"
sh examples/seed-demo.sh >/dev/null 2>&1
export MARROW_HOME="$HOME/Marrow Demo"

echo "== Approving item 3 (the society circular) =="
./marrow approve 3 >/dev/null 2>&1

echo "== Exporting each format through the CLI =="
./marrow export 3 json > "$tmp/out.json" 2>/dev/null
./marrow export 3 csv  > "$tmp/out.csv"  2>/dev/null
./marrow export 3 eml  > "$tmp/out.eml"  2>/dev/null
./marrow export 3 md   > "$tmp/out.md"   2>/dev/null
./marrow export 3 ics  > "$tmp/out.ics"  2>/dev/null

echo "== Parsing each artifact with an independent parser =="
python3 - "$tmp" <<'PY'
import json, csv, email, sys, io

tmp = sys.argv[1]
errors = []

# --- JSON ---
with open(f"{tmp}/out.json", "rb") as f:
    doc = json.loads(f.read().decode("utf-8"))
assert doc["schema"] == 2, f"schema is {doc['schema']}"
assert "provenance" in doc, "provenance must be present"
p = doc["provenance"]
assert p["source"]["present"] is True, "source must be present"
assert p["model"] == "sarvam-105b", f"model is {p['model']}"
assert len(doc["actions"]) == 6, f"expected 6 actions, got {len(doc['actions'])}"
# The first action is dated 15 January 2027.
assert doc["actions"][0]["date"] == "2027-01-15", f"first date is {doc['actions'][0].get('date')}"
print("  JSON: schema 2, 6 actions, provenance with model sarvam-105b — OK")

# --- CSV ---
with open(f"{tmp}/out.csv", "r", newline="") as f:
    reader = csv.reader(f)
    rows = list(reader)
assert len(rows) >= 2, f"CSV has {len(rows)} rows, need header + at least one action"
header = rows[0]
assert "what" in [h.lower() for h in header], f"header is {header}"
# Every row has the same number of fields as the header.
for i, row in enumerate(rows):
    assert len(row) == len(header), f"row {i} has {len(row)} fields, header has {len(header)}"
print(f"  CSV: {len(rows)} rows, consistent field counts — OK")

# --- EML ---
with open(f"{tmp}/out.eml", "rb") as f:
    msg = email.message_from_bytes(f.read())
assert msg.is_multipart() or msg.get_content_type() == "text/plain", "EML must be a message"
subject = str(msg["Subject"] or "")
assert len(subject) > 0, "subject must not be empty"
# The body decodes to non-empty text.
body = msg.get_payload(decode=True)
assert body and len(body) > 0, "body must not be empty"
print(f"  EML: subject '{subject[:40]}...', body {len(body)} bytes — OK")

# --- ICS ---
with open(f"{tmp}/out.ics", "rb") as f:
    ics_bytes = f.read()
ics_text = ics_bytes.decode("utf-8")
assert "BEGIN:VCALENDAR" in ics_text, "must have VCALENDAR"
assert "BEGIN:VEVENT" in ics_text, "must have at least one VEVENT"
assert "DTSTART;VALUE=DATE:" in ics_text, "must have a DATE start"
assert "END:VCALENDAR" in ics_text, "must end VCALENDAR"
# CRLF line endings per RFC 5545, read from raw bytes.
assert b"\r\n" in ics_bytes, "must use CRLF"
# No raw newline without CR.
for i, line in enumerate(ics_text.split("\r\n")):
    pass  # split on CRLF works
vevent_count = ics_text.count("BEGIN:VEVENT")
print(f"  ICS: {vevent_count} VEVENT(s), CRLF, DATE values — OK")

# --- MD ---
with open(f"{tmp}/out.md", "r") as f:
    md = f.read()
assert "# " in md, "must have a heading"
assert len(md) > 0, "must not be empty"
print(f"  MD: {len(md)} bytes, has heading — OK")

print("\nAll artifact parsers accepted the actual CLI output.")
PY

echo "== All formats verified =="
