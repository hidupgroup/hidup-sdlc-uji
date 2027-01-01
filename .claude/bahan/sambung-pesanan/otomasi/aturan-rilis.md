# Aturan rilis: Sambung Pesanan

Status: disetujui di Gerbang 4, v1.0.

1. Branch `main` selalu siap dipasang di staging. Setiap penggabungan ke `main` dipasang otomatis di staging, yang hanya berisi data sintetis.
2. Produksi hanya dipasang dari tag rilis `v<angka>.<angka>.<angka>`, yang dibuat manusia dari akunnya sendiri sesudah Gerbang 5.
3. Test yang gagal menghentikan semua pemasangan.
