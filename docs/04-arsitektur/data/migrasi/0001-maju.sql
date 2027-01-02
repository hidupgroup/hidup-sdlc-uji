-- 0001 up: branches, doors, hourly door counts, and the guest book.
-- Target: SQLite 3.37 or newer (STRICT tables).
-- Every connection must run PRAGMA foreign_keys = ON; SQLite leaves it off by default.
-- Dates and hours are local to the branch, so an hour never moves to another day.

BEGIN IMMEDIATE;

CREATE TABLE branch (
  id   INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE CHECK (trim(name) <> '')
) STRICT;

CREATE TABLE door (
  id        INTEGER PRIMARY KEY,
  branch_id INTEGER NOT NULL REFERENCES branch (id) ON DELETE RESTRICT,
  name      TEXT NOT NULL CHECK (trim(name) <> ''),
  UNIQUE (branch_id, name)
) STRICT;

-- The primary key allows one number per door and hour, and makes a repeated message detectable.
CREATE TABLE hourly_entry (
  door_id     INTEGER NOT NULL REFERENCES door (id) ON DELETE RESTRICT,
  entry_date  TEXT    NOT NULL CHECK (entry_date IS date(entry_date)),
  entry_hour  INTEGER NOT NULL CHECK (entry_hour BETWEEN 0 AND 23),
  entry_count INTEGER NOT NULL CHECK (entry_count >= 0),
  PRIMARY KEY (door_id, entry_date, entry_hour)
) STRICT, WITHOUT ROWID;

-- After 90 days member_number and purpose become NULL; the row stays, so the number of visits stays.
CREATE TABLE guest_visit (
  id            INTEGER PRIMARY KEY,
  branch_id     INTEGER NOT NULL REFERENCES branch (id) ON DELETE RESTRICT,
  visited_at    TEXT    NOT NULL CHECK (visited_at IS strftime('%Y-%m-%dT%H:%M', visited_at)),
  member_number TEXT    CHECK (trim(member_number) <> ''),
  purpose       TEXT    CHECK (trim(purpose) <> ''),
  CHECK ((member_number IS NULL) = (purpose IS NULL)),
  UNIQUE (branch_id, visited_at, member_number)
) STRICT;

-- Lets the daily retention job find the rows that still hold personal data.
CREATE INDEX guest_visit_with_member ON guest_visit (visited_at)
  WHERE member_number IS NOT NULL;

COMMIT;
