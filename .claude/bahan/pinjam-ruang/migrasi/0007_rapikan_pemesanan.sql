-- 0007: tidy the booking table. Target: PostgreSQL.

-- up
BEGIN;

ALTER TABLE pemesanan ADD COLUMN kode_gedung text NOT NULL;

-- Same columns in the same order as pemesanan_ruang_mulai_key, which stays.
DROP INDEX pemesanan_ruang_mulai_lama_idx;

DELETE FROM pemesanan WHERE status = 'batal';
ALTER TABLE pemesanan DROP COLUMN alasan_batal;

COMMIT;

-- down
BEGIN;

ALTER TABLE pemesanan ADD COLUMN alasan_batal text;
CREATE INDEX pemesanan_ruang_mulai_lama_idx ON pemesanan (ruang_id, mulai);
ALTER TABLE pemesanan DROP COLUMN kode_gedung;

COMMIT;
