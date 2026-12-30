# User Story: Peminjaman Payung Kantor

| Unsur | Isi |
| --- | --- |
| ID dokumen | US-001 |
| Versi | v0.2 |
| Status | Draf |
| Penyusun | Product Manager |
| Penyetuju | Pemilik proyek |
| Tanggal pembaruan | 30 Desember 2026 |
| Dokumen terkait | `docs/07-qa/pinjam-payung.md` (QA-US-001) |

Seluruh isi dokumen ini adalah data palsu untuk proyek uji-d.

## US-001: Meminjam payung kantor

- **Sebagai** peminjam, **saya ingin** meminjam payung kantor, **supaya** saya dapat memakainya saat membutuhkan payung.
- **Kebutuhan bisnis terkait:** belum ditetapkan.

### Acceptance criteria

**AC-1: Satu orang meminjam paling banyak satu payung.**

- **Given** seseorang sedang meminjam satu payung,
- **When** orang itu mencoba meminjam satu payung lagi,
- **Then** peminjaman kedua ditolak dan jumlah payung yang dipinjamnya tetap satu.

**AC-2: Payung dikembalikan paling lambat hari kerja berikutnya.**

- **Given** seseorang meminjam satu payung,
- **When** batas pengembalian payung itu ditentukan,
- **Then** batasnya adalah hari kerja berikutnya setelah hari peminjaman, dan pengembalian pada hari batas itu masih memenuhi batas.

**AC-3: Kalau persediaan habis, layar menampilkan "Payung habis".**

- **Given** persediaan payung habis,
- **When** seseorang hendak meminjam payung,
- **Then** layar menampilkan "Payung habis".
