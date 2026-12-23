# Temuan Sonar/ESLint yang sering muncul

| Temuan | Perbaikan yang benar | Yang jangan |
|---|---|---|
| Angka ajaib | konstanta bernama sesuai **arti** (`BATAS_COBA_LOGIN = 3`), dekat pemakainya | `const TIGA = 3`, atau satu file `constants.ts` untuk semuanya |
| Return type tidak ditulis | tulis tipe sebenarnya | `: any` atau `: unknown` supaya diam |
| `any` / cast tidak aman | `unknown` + type guard di tempat data masuk | `as unknown as T` |
| `!` (non-null) | tangani kosongnya, atau `input.required` | `?.` di mana-mana sampai error hilang tanpa jejak |
| Kompleksitas kognitif | keluar lebih awal, pisahkan keputusan jadi function bernama | memecah acak jadi `bagian1()`, `bagian2()` |
| Ternary bersarang | `if` keluar awal, atau `Record` pemetaan | |
| Promise/Observable diabaikan | `await`, tangani error, atau `void` + alasan | |
| `catch` kosong | tangani, atau lempar ulang dengan konteks | `console.log` lalu lanjut |
| Elemen klik tanpa keyboard | ganti jadi `<button type="button">` | menambah `tabindex` saja |
| Kode dikomentari | hapus; riwayatnya ada di git | |
| TODO | kerjakan, atau buat tiket dan tautkan | |

## Duplikasi: pilih caranya
Tanya dulu: **kalau satu berubah, apakah yang lain harus ikut berubah karena alasan yang sama?** Tidak → biarkan, jelaskan di Sonar.

| Yang sama | Pakai |
|---|---|
| Hitungan atau format | function murni |
| Tampilan, isinya beda | komponen + `input`, atau `ng-content` |
| Perilaku yang ditempel ke elemen apa pun | directive (`hostDirectives`) |
| State dan method store | `signalStoreFeature` |
| Alur halaman sama, sumber data beda | service lewat injection token; satu komponen, dua provider |
| Alur sama dengan beberapa langkah berbeda | base class abstrak, kalau pilihan di atas tidak cukup |

Base class ditaruh terakhir karena paling sulit dilepas: setiap perubahan di atas mengenai semua turunannya.

## Quality gate
- Gate bawaan "Sonar way" menilai **kode baru**: tanpa temuan baru, hotspot ditinjau, coverage ≥ 80%, duplikasi ≤ 3%. Gate kantor bisa berbeda, jadi cek dulu. Rapikan yang disentuh, jangan menyeret file lain hanya demi angka.
- Coverage: uji cabang yang berisiko (gagal, kosong, batas). Test tanpa `expect` menaikkan angka tapi tidak menjaga apa-apa.
- Salah tangkap (*false positive*) ditandai di Sonar dengan alasan oleh orang yang berwenang, bukan dimatikan dari kode.
- Hook pre-commit lambat atau gagal → `lint-staged` hanya untuk file yang di-stage. Jangan membiasakan `--no-verify`.
