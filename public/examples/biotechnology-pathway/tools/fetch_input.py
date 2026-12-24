"""Maintainers only: fetch the pinned Opentrons inputs again and check them against the committed copies.

    python -I tools/fetch_input.py <pathway folder>

CI never runs this; the committed inputs are hash-pinned in manifest.json and in the site's tests. It downloads each
file from the Opentrons repository at one fixed commit and reports whether it matches the committed bytes. It writes
nothing unless --write is given.
"""

from __future__ import annotations

import hashlib
import sys
import urllib.error
import urllib.request
from pathlib import Path

COMMIT = "84a9956efccae8783f1a49ec14873222956f3284"
BASE = f"https://raw.githubusercontent.com/Opentrons/opentrons/{COMMIT}/"
FILES = {
    "inputs/corning-96-wellplate-360ul-flat.json": "shared-data/labware/definitions/2/corning_96_wellplate_360ul_flat/5.json",
    "inputs/corning-384-wellplate-112ul-flat.json": "shared-data/labware/definitions/2/corning_384_wellplate_112ul_flat/5.json",
    "inputs/opentrons-LICENSE.txt": "LICENSE",
    "inputs/opentrons-NOTICE.txt": "NOTICE",
}


def main(argv: list[str]) -> int:
    args = [a for a in argv[1:] if a != "--write"]
    if len(args) != 1:
        print("usage: fetch_input.py <pathway folder> [--write]", file=sys.stderr)
        return 2
    folder = Path(args[0])
    write = "--write" in argv
    differ = 0
    for local, remote in FILES.items():
        url = BASE + remote
        try:
            with urllib.request.urlopen(url, timeout=60) as response:
                fetched = response.read()
        except (urllib.error.URLError, TimeoutError) as error:
            print(f"cannot fetch {url}: {error}", file=sys.stderr)
            return 1
        path = folder / local
        current = path.read_bytes() if path.exists() else b""
        same = current == fetched
        differ += not same
        print(f"{'same' if same else 'DIFFERENT'}  {hashlib.sha256(fetched).hexdigest()}  {local}")
        if write and not same:
            path.write_bytes(fetched)
    return 1 if differ and not write else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
