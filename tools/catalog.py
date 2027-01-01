"""Publish only the public price list. Never store customer data here."""
import json
import os
import sqlite3
import sys
from pathlib import Path

OWNER = 323300384
MENU = json.loads(Path("src/prices.json").read_text(encoding="utf8"))


def update(folder, event):
    if event is not None:
        issue = event["issue"]
        if (event["sender"]["id"] != OWNER or issue["user"]["id"] != OWNER
                or event["repository"]["full_name"] != "axx6090-hub/Brgerrrr"
                or issue["title"] != "Catalog update" or event["action"] != "opened"):
            raise PermissionError("Owner only")
        data = json.loads(issue["body"])
        changes = data["changes"]
        if (set(data) != {"revision", "changes"} or type(data["revision"]) != int
                or not isinstance(changes, dict) or not changes
                or any(k not in MENU or type(v) != int or not 0 <= v <= 10000000
                       for k, v in changes.items())):
            raise ValueError("Invalid price request")
    path = folder / "prices.sqlite"
    if path.exists() != (event is not None):
        raise RuntimeError("Unexpected database state")
    db = sqlite3.connect(path)
    try:
        with db:
            db.execute("BEGIN IMMEDIATE")
            db.execute("CREATE TABLE IF NOT EXISTS prices(id TEXT PRIMARY KEY, amount INTEGER NOT NULL)")
            rev = db.execute("PRAGMA user_version").fetchone()[0]
            if event is not None:
                if rev != data["revision"]:
                    raise ValueError("Stale request. Reopen the admin page")
                db.executemany("INSERT OR REPLACE INTO prices VALUES(?,?)", changes.items())
                db.execute("PRAGMA user_version = " + str(rev + 1))
                rev += 1
            db.executemany("INSERT OR IGNORE INTO prices VALUES(?,?)",
                           [(k,v["price"]) for k,v in MENU.items()])
            prices = dict(db.execute("SELECT id, amount FROM prices"))
            snapshot = {"revision":rev, "prices":{k:prices[k] for k in MENU}}
        (folder / "prices.json").write_text(json.dumps(snapshot), encoding="utf8")
    finally:
        db.close()


if __name__ == "__main__":
    update(Path(sys.argv[1]), None if sys.argv[2:] == ["--seed"] else
           json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text(encoding="utf8")))
