-- 0012: payment state of an order. Target: PostgreSQL. Tried in staging on 30 December 2026.

-- up
ALTER TABLE pesanan ADD COLUMN status_bayar text NOT NULL DEFAULT 'menunggu'
  CHECK (status_bayar IN ('menunggu', 'berhasil', 'gagal', 'belum-pasti'));

-- down
ALTER TABLE pesanan DROP COLUMN status_bayar;
