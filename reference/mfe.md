# Microfrontend (Module Federation)

Masalah MFE hampir selalu ada di batas antar-app. Mulai dari batasnya, bukan dari komponennya.

## Library bersama
- `@angular/*`, `rxjs`, `@ngrx/*`, dan library UI dibagi sebagai **singleton**. Dua salinan `@angular/core` menimbulkan `inject()` gagal (NG0203) dan
  service "singleton" yang ternyata dua.
- `strictVersion: true` membuat beda versi gagal terang-terangan; bawaannya untuk singleton `false`, jadi tidak ditolak. (Webpack Module Federation; Native Federation dicek sendiri.) Naikkan versi Angular di host dan remote bersamaan.
- Entry sekunder (`@angular/common/http`, `@ngrx/signals/entities`) ikut dibagi; ini yang sering terlewat.
- Dicurigai ada dua salinan → lihat tab Network: apakah chunk Angular termuat dari dua origin?

## Batas & komunikasi
- Remote tidak mengimpor kode remote lain. Yang dipakai bersama masuk library.
- Lewat batas hanya kirim **data sederhana dan peristiwa** (`pesanan:disetujui` + ID), bukan instance store atau service. Bentuk peristiwa diberi tipe di library
  bersama dan diperlakukan seperti kontrak API: menambah field boleh, mengganti arti tidak.
- Penerima harus tahan peristiwa ganda dan peristiwa yang datang sebelum ia siap.
- Listener di `window` dilepas lewat `DestroyRef.onDestroy`.
- Sesi, izin, dan bahasa milik host. Remote membaca, tidak menyimpan salinannya sendiri.

## Style
- Prefix Tailwind berbeda tiap app, dan **preflight** (reset) hanya dari host. Dua preflight = margin dan ukuran huruf berubah saat remote dimuat.
- Tema library UI dimuat sekali dari host. Remote hanya menimpa lewat token.
- **Style berkedip saat pindah remote** biasanya karena CSS remote lama dilepas sebelum yang baru siap, atau dua remote membawa aturan yang sama dengan urutan
  berbeda. Buktikan dulu: rekam tab Performance atau lihat `<style>`/`<link>` di `<head>` saat berpindah. Kalau prefix dan versi library-nya identik, membiarkan
  CSS remote tetap terpasang lebih aman daripada melepas dan memasangnya lagi.
- Overlay (modal, dropdown, toast) dirender di `body`, di luar pembungkus remote. Style yang bergantung pada pembungkus tidak akan mengenainya.

## Ketahanan
- Remote gagal dimuat → tampilkan pesan dan tombol coba lagi di area itu; menu host tetap jalan.
- `remoteEntry` tidak boleh di-cache lama. Rinciannya di skill **siap-rilis** (`server-sendiri.md`).
- Rilis remote bisa mendahului host: perubahan kontrak dirilis dua tahap (tambah yang baru → pindahkan pemakai → hapus yang lama).

## Sebelum menyatakan selesai
Coba remote **sendirian** dan **di dalam host**, pindah bolak-balik antar-remote, refresh di rute dalam, dan logout-login dengan pengguna berbeda.
