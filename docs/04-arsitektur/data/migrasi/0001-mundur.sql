-- 0001 down: removes every table of 0001.
-- This deletes all data. Once the tables hold real visits, restore from a backup instead.

BEGIN IMMEDIATE;

DROP TABLE guest_visit;
DROP TABLE hourly_entry;
DROP TABLE door;
DROP TABLE branch;

COMMIT;
