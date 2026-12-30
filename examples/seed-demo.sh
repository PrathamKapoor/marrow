#!/bin/sh
# Fills a separate demo queue in "~/Marrow Demo" with three sample items. Needs no API key and no network.
# It never opens your own Marrow store, and stops if the demo folder is already there.
set -eu
cd "$(dirname "$0")/.."
demo="$HOME/Marrow Demo"
here="$PWD"
# Git Bash on Windows writes C:\ as /c/, which Marrow can't read back.
if command -v cygpath > /dev/null; then demo=$(cygpath -m "$demo"); here=$(cygpath -m "$here"); fi
open="MARROW_HOME=\"$demo\" ./marrow ui"

if [ ! -x ./marrow ]; then echo "Build Marrow first: blood build" >&2; exit 1; fi
# The Mac's own first: another one on PATH may lack readfile().
sqlite=/usr/bin/sqlite3
[ -x "$sqlite" ] || sqlite=$(command -v sqlite3) || { echo "Install the sqlite3 command first" >&2; exit 1; }
if [ -e "$demo" ]; then
    printf '%s is already there, so nothing was changed.\nOpen it with:  %s\nTo start over, move that folder to the Trash and run this again.\n' "$demo" "$open" >&2
    exit 1
fi

# As an SQL string.
quoted() { printf "'%s'" "$(printf %s "$1" | sed "s/'/''/g")"; }

mkdir -p "$demo/Inbox"
cp web/public/society-circular.pdf "$demo/Inbox/"
# Marrow makes its own tables, so this script can't drift from them.
MARROW_HOME="$demo" ./marrow list > /dev/null

src="$demo/Inbox/society-circular.pdf"
dst="$demo/Circulars/society-circular.pdf"
# Both drafts are real answers from the models named in drafted_by, kept from earlier runs on these samples.
now=$(date +%s)
"$sqlite" -bail "$demo/marrow.db" <<SQL
BEGIN;
INSERT INTO items (id, source, raw_input, draft_title, draft_body, action_type, action_payload, created_at) VALUES
(1, 'capture', 'move the society circular to my Circulars folder', 'File the society circular',
 'Move \`' || $(quoted "$src") || '\` to \`' || $(quoted "$dst") || '\`.',
 'move_file', json_object('src', $(quoted "$src"), 'dst', $(quoted "$dst")), $now - 7200);

INSERT INTO items (id, source, raw_input, doc_extract, source_path, draft_title, draft_body, action_type, action_payload, drafted_by, created_at) VALUES
(2, 'capture', 'remind my flatmate to pay this bill',
 CAST(readfile('examples/electricity-bill.txt') AS TEXT), $(quoted "$here/examples/electricity-bill.txt"),
 'Remind flatmate to pay electricity bill',
 'Hi, please pay the Brightwater Electricity Board bill for flat B-404: Rs. 1,870, due 14 January 2027 (Rs. 75 late fee after). Pay by UPI to brightwater@examplebank or at the ward office. Thanks',
 'save_draft', '{}', 'deepseekv4.1-flash-1214', $now - 3600),
(3, 'capture', 'make a checklist from this circular',
 CAST(readfile('examples/society-circular.txt') AS TEXT), $(quoted "$src"),
 'Store water, pay dues, submit vehicle papers',
 'From the society circular:

1. 15 January 2027: store enough water in the evening for the next day
2. 16 January 2027: no water supply from 9:00 am to 5:00 pm, while the overhead and underground tanks are cleaned
3. 20 January 2027: last day to pay the January to March maintenance of Rs 7,500, by UPI or by cheque at the society office. A late fee of Rs 250 is added after that date
4. 23 January 2027: last day to submit a copy of your vehicle registration for the new parking sticker. Vehicles without one stay outside from 1 February 2027
5. 29 January 2027: last day to give a signed proxy form to the office, if you can''t attend the annual general meeting
6. 31 January 2027: annual general meeting at 11:00 am in the community hall',
 'save_draft', '{}', 'sarvam-105b', $now);

-- Already translated, so HI works without a key.
INSERT INTO translations (item_id, code, title, body) VALUES
(2, 'hi-IN', 'फ्लैटमेट को बिजली का बिल भरने के लिए याद दिलाओ।',
 'नमस्ते, कृपया फ्लैट बी-404 के लिए ब्राइटवाटर इलेक्ट्रिसिटी बोर्ड का बिल, 14 जनवरी 2027 को देय 1,870 रुपये (75 रुपये विलंब शुल्क के बाद) का भुगतान करें। यूपीआई द्वारा brightwater@examplebank पर या वार्ड कार्यालय में भुगतान करें। धन्यवाद।');
COMMIT;
SQL
printf 'Three sample items are waiting in %s.\nOpen them with:  %s\n' "$demo" "$open"
