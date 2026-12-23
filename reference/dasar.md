# Dasar keputusan

Dari mana aturan di skill ini berasal, seberapa kuat buktinya, dan di mana batasnya. Saat menjelaskan keputusan ke user, sebut tingkatnya:
"standar bilang", "riset menunjukkan", atau "ini pendapat saya".

| Tingkat | Artinya | Sikap |
|---|---|---|
| **A** | standar atau dokumentasi resmi alatnya | ikuti; menyimpang butuh alasan tertulis |
| **B** | riset atau pengujian pengguna yang diterbitkan | ikuti kalau konteksnya mirip |
| **C** | panduan ahli atau sistem desain besar | bawaan yang baik, boleh kalah oleh kebutuhan app |
| **D** | pendapat atau pengalaman, **tanpa sumber** | tawarkan sebagai pilihan, jangan disebut aturan |

Sumber bertanda ✓ dicek 2026-12-23 lewat hasil pencarian (kutipan atau ringkasan halamannya, bukan seluruh isi). Tanpa ✓ = dari versi sebelumnya atau pengetahuan umum, belum dibuka ulang.

## Aturan yang punya dasar

| Aturan | Sumber | Tingkat | Batas / yang membantah |
|---|---|---|---|
| Gate menilai kode baru; coverage ≥ 80%, duplikasi ≤ 3% | [Sonar: quality gates](https://docs.sonarsource.com/sonarqube-server/quality-standards-administration/managing-quality-gates/introduction-to-quality-gates) ✓ | A | itu gate bawaan; gate kantor bisa berbeda |
| Library inti dibagi `singleton` | [webpack: ModuleFederationPlugin](https://webpack.js.org/plugins/module-federation-plugin) ✓ | A | semua remote harus cocok dengan versi yang dipakai |
| `strictVersion` supaya beda versi gagal jelas | [Angular Architects](https://www.angulararchitects.io/blog/getting-out-of-version-mismatch-hell-with-module-federation) ✓ | C | app ikut gagal dimuat, jadi siapkan tampilan gagal |
| Gaya penulisan Angular | [angular.dev style guide](https://angular.dev/style-guide) | A | cocokkan dengan versi Angular repo |
| Signals dan `takeUntilDestroyed` | [signals](https://angular.dev/guide/signals) · [takeUntilDestroyed](https://angular.dev/ecosystem/rxjs-interop/take-until-destroyed) | A |  |
| SignalStore | [ngrx.io](https://ngrx.io/guide/signals/signal-store) | A |  |

## Tingkat D: belum punya sumber

- Urutan pilihan di tabel *Duplikasi* dan "base class terakhir".
- Aturan komunikasi, style, dan ketahanan di `mfe.md` (prefix Tailwind, preflight di host, rilis dua tahap): pengalaman, belum dicek ke sumber.
- Batas ukuran file atau function yang disebut di skill, kecuali ditetapkan Sonar tim.

## Menambah atau mengubah aturan
1. Cari sumbernya dulu, termasuk yang **membantah**. Buka halamannya, jangan mengandalkan ingatan atau ringkasan orang.
2. Tulis barisnya di sini: aturan, sumber, tingkat, batas. Tidak ketemu → tingkat D, dan katakan begitu.
3. Sumber saling bertentangan → tulis keduanya, pilih bersama user.
4. Aturan yang terbukti salah **dihapus atau dikoreksi**, lalu dicatat di *Koreksi*.
