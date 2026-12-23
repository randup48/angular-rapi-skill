---
name: angular-rapi
description: Tulis dan tinjau kode Angular modern (17+, terutama 20) yang lolos ESLint & SonarQube dari awal - signals, NgRx Signal Store, RxJS tanpa bocor, ng-zorro, Tailwind ber-prefix, dan microfrontend Module Federation. Mode - tulis, tinjau, bersihkan. Pakai setiap kali menulis atau mengubah component, service, store, interceptor, guard, atau template Angular, saat user minta review kode Angular, menyebut magic number, return type, unsafe cast, duplikasi Sonar, memory leak subscribe, takeUntilDestroyed, NG0203, signal store, style bentrok antar-remote, atau sebelum commit di repo Angular.
argument-hint: "[tulis|tinjau|bersihkan] [file/folder/fitur]"
---

# Angular Rapi

Kode Angular yang lolos tinjauan sekali jalan: benar dulu, lalu bersih, lalu seragam dengan repo-nya.
Temuan Sonar yang berulang biasanya bukan soal ceroboh, tapi karena aturannya baru dicek di akhir. Skill ini memindahkannya ke saat menulis.

## Langkah 0: Baca repo-nya dulu
1. `package.json`: versi Angular, NgRx, ng-zorro, Tailwind. Jangan memakai API yang belum ada di versi itu.
2. `eslint.config.*` dan `sonar-project.properties`: **aturan repo menang** atas skill ini.
3. Dua atau tiga file sejenis yang sudah ada: penamaan, struktur folder, cara inject, cara menangani error. Kode baru mengikuti itu.
4. Microfrontend → siapa host, siapa remote, library apa yang dibagi, prefix Tailwind apa. Lihat [mfe.md](reference/mfe.md).

## Aturan tetap
1. **Pola repo > gaya terbaru.** File yang disentuh boleh dirapikan; migrasi satu repo harus diminta user.
2. **State pakai signal**, turunan pakai `computed`. `effect` hanya untuk menyambung ke luar Angular (storage, chart, DOM), bukan menyalin satu
   signal ke signal lain; untuk itu ada `computed` atau `linkedSignal`.
3. **Setiap `subscribe` punya akhir.** Urutan pilihan: `toSignal` atau `async` pipe → `rxMethod` di store → `takeUntilDestroyed`. HTTP memang selesai
   sendiri, tapi callback-nya tetap bisa jalan setelah komponen hilang.
4. **`takeUntilDestroyed()` tanpa argumen hanya di constructor atau field initializer.** Di `ngOnInit` dan method lain, beri `DestroyRef`; kalau tidak,
   muncul NG0203 saat jalan.
5. **Tipe jujur.** Tanpa `any`, `as unknown as`, atau `!` untuk membungkam compiler. Data dari luar masuk sebagai `unknown`, lalu diperiksa type guard.
6. **Return type ditulis** di function, method, dan getter. Angka bermakna diberi nama (`const JEDA_CARI_MS = 300`).
7. **Komponen tipis.** Logika murni dipindah ke function biasa yang bisa diuji tanpa TestBed.
8. **Template bisa dipakai keyboard.** Yang bisa diklik adalah `<button>` atau `<a>`, bukan `<div (click)>`.
9. **Perbaiki sebabnya, bukan alarmnya.** `eslint-disable` atau `NOSONAR` hanya dengan alasan tertulis di baris itu dan disetujui user.
10. **Jangan bilang lolos kalau belum dijalankan.** Sebut perintah yang dipakai dan hasilnya.

## Mode

### tulis: kode baru
1. Langkah 0, lalu baca spesifikasi di `docs/spek/` bila ada (skill **spek-fitur**).
2. Tulis tipe dan kontrak datanya dulu, lalu store/service, lalu komponen, lalu template.
3. Pikirkan empat keadaan sejak awal: memuat, kosong, gagal, berhasil.
4. Tambahkan test untuk logika murni dan store. Alur lengkap di browser → skill **uji-alur**.
5. Jalankan `cek-angular.mjs --berubah`, lint, test, dan build milik repo.

### tinjau: review tanpa mengubah
1. Baca diff-nya: `git diff <branch utama>...HEAD`. Tinjau baris yang berubah dan akibatnya, bukan seluruh repo.
2. Urutan mata: **benar** (logika, race, error yang ditelan) → **aman** (token, `innerHTML`, `bypassSecurityTrust*`) → **bocor** (subscribe, listener,
   timer) → **tipe** → **aksesibilitas** → **duplikasi** → gaya.
3. Jalankan script dan lint, lalu buang temuan yang memang wajar.
4. Laporan: **P0** rusak saat jalan · **P1** bug atau kebocoran yang mungkin · **P2** gagal quality gate · **P3** kerapian. Tiap temuan berisi `file:baris`,
   akibatnya, dan potongan perbaikannya. Sebut juga yang sudah bagus. Tidak ada masalah → bilang tidak ada.

### bersihkan: hilangkan temuan Sonar/ESLint
1. Kelompokkan temuan menurut aturan, bukan file. Satu aturan, satu commit.
2. Mulai dari yang tidak mengubah perilaku (return type, konstanta), lalu yang mengubah (subscribe, tipe).
3. **Duplikasi**: samakan hanya kalau alasannya berubah juga sama. Dua blok yang kebetulan mirip lebih murah dibiarkan. Cara memilih ada di
   [sonar.md](reference/sonar.md).
4. Test dan build tiap kelompok. Perilaku berubah → laporkan, jangan diselipkan.

## Alat
`node scripts/cek-angular.mjs <file|folder> [...] [--berubah] [--prefix <awalan:>] [--tingkat P2] [--ts <path typescript>] [--json]`
- Membaca kode lewat parser TypeScript milik repo (Node ≥ 18, repo sudah `npm install`), jadi komentar dan string tidak salah tangkap.
- `--berubah`: hanya file yang berubah di git, cocok untuk pre-commit. `--prefix app:`: menandai kelas Tailwind umum yang belum ber-prefix.
- `--tingkat P1`: hanya tampilkan P1 ke atas. Kode keluar 1 kalau ada P0 atau P1.
- Baris yang disengaja: komentar `cek-angular: abaikan <alasan>` di baris itu.
- **Bukan pengganti ESLint/Sonar repo**: script ini tidak tahu tipe hasil inferensi dan tidak menghitung duplikasi atau coverage.
- `node scripts/selftest.mjs [--ts <path>]` **wajib lulus setelah script diubah**.

## Dasar keputusan
[dasar.md](reference/dasar.md) mencatat sumber tiap aturan, kekuatan buktinya (**A** standar · **B** riset · **C** panduan ahli · **D** pendapat), dan batasnya.
- Mengusulkan sesuatu yang mengubah hasil → sebut dasarnya dan tingkatnya. Tingkat D ditawarkan sebagai pilihan, tidak disebut aturan.
- Keputusan baru yang belum ada di sana → cari sumbernya dulu, termasuk yang membantah. Tidak ketemu → bilang terus terang bahwa itu pendapat.
- Jangan pernah mengarang sumber, angka, atau kutipan.

## Referensi
| File | Isi | Baca saat |
|---|---|---|
| [angular.md](reference/angular.md) | signal, RxJS, DI, template, HTTP, form, test | menulis komponen atau service |
| [signal-store.md](reference/signal-store.md) | bentuk store, `rxMethod`, error, entity, cakupan | menyentuh state |
| [mfe.md](reference/mfe.md) | host & remote, library bersama, style, event, versi | repo microfrontend |
| [sonar.md](reference/sonar.md) | temuan umum → perbaikan yang benar, pilihan untuk duplikasi | mode bersihkan |

## Selesai berarti
Lint, test, dan build repo lulus; `cek-angular.mjs` bersih atau sisanya dijelaskan; tidak ada penekan aturan baru tanpa alasan.
