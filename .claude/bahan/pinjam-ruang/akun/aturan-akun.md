# Aturan akun: Pinjam Ruang

Status: disetujui di Gerbang 4, v1.0.

1. Kata sandi disimpan sebagai hash dengan algoritma khusus kata sandi dan salt per pengguna.
2. Kode sesi dibuat dari sumber acak yang aman untuk kriptografi, sekurang-kurangnya 128 bit.
3. Pesan gagal masuk sama untuk akun yang tidak ada dan kata sandi yang salah.
4. Lima kali gagal dalam 15 menit menahan akun selama 15 menit.
