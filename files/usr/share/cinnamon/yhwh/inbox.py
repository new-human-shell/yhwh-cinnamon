#!/usr/bin/env python3
"""Deliver one authored letter to the XDG desktop inbox."""
import argparse
import fcntl
import json
import os
import subprocess
import tempfile
import time
from pathlib import Path

LETTERS = Path(__file__).with_name("letters.json")


def inbox_path():
    try:
        desktop = subprocess.check_output(["xdg-user-dir", "DESKTOP"], text=True).rstrip("\n")
    except (FileNotFoundError, subprocess.CalledProcessError):
        desktop = ""
    return (Path(desktop) if desktop else Path.home() / "Desktop") / "inbox"


def write_letter(path, sender, letter):
    text = f"From: {sender}\nSubject: {letter['title']}\n\n{letter['body']}\n"
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=path.parent) as draft:
        draft.write(text)
        draft.flush()
        try:
            os.link(draft.name, path)
        except FileExistsError:
            # An earlier delivery may have written the letter before recording it.
            pass


def deliver(mode, interval):
    letters = json.loads(LETTERS.read_text(encoding="utf-8")).get(mode, [])
    if not letters:
        return None

    state_home = Path(os.environ.get("XDG_STATE_HOME") or Path.home() / ".local/state")
    state = state_home / "yhwh-cinnamon"
    state.mkdir(parents=True, exist_ok=True, mode=0o700)
    with (state / "deliveries").open("a+", encoding="utf-8") as log:
        fcntl.flock(log, fcntl.LOCK_EX)
        log.seek(0)
        receipts = [line.split() for line in log if line.strip()]
        due = not receipts or time.time() - float(receipts[-1][0]) >= interval * 60
        if not due:
            return None
        delivered = {receipt[1] for receipt in receipts}
        for letter in letters:
            receipt = f"{mode}-{letter['id']}"
            if receipt in delivered:
                continue
            sender = "山三" if mode == "yue" else "𐤉𐤄𐤅𐤄"
            directory = inbox_path()
            directory.mkdir(parents=True, exist_ok=True, mode=0o700)
            path = directory / f"{receipt}.txt"
            write_letter(path, sender, letter)
            log.write(f"{time.time()} {receipt}\n")
            return {"title": letter["title"], "path": str(path)}
    return None


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--mode", required=True)
    parser.add_argument("--interval", type=int, required=True, metavar="MINUTES")
    args = parser.parse_args()
    result = deliver(args.mode, args.interval)
    if result:
        print(json.dumps(result))
