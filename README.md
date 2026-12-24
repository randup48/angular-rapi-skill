# angular-rapi

Kode Angular modern yang lolos ESLint & SonarQube dari awal: signals, Signal Store, RxJS, dan microfrontend.

Mode: `tulis` · `tinjau` · `bersihkan`

## Pasang

```bash
git clone https://github.com/randup48/angular-rapi-skill ~/.claude/skills/angular-rapi
```

Lalu di Claude Code: `/angular-rapi tinjau`.

## Alat

```bash
node scripts/cek-angular.mjs src/ --berubah
```

Bagian dari satu keluarga: product-design → identitas-brand → spek-fitur → angular-rapi → copywriter-human → ui-polish → uji-alur → siap-rilis, dan bedah-bug kapan saja.

## Referensi & kredit

Skill ini berdiri di atas karya orang lain. Terima kasih untuk:

- **Sonar**: [Quality Gates](https://docs.sonarsource.com/sonarqube-server/quality-standards-administration/managing-quality-gates/introduction-to-quality-gates)
- **webpack**: [Module Federation Plugin](https://webpack.js.org/plugins/module-federation-plugin)
- **Angular Architects**: [Version Mismatch & Module Federation](https://www.angulararchitects.io/blog/getting-out-of-version-mismatch-hell-with-module-federation)
- **Angular**: [Style Guide](https://angular.dev/style-guide) · [Signals](https://angular.dev/guide/signals) · [takeUntilDestroyed](https://angular.dev/ecosystem/rxjs-interop/take-until-destroyed)
- **NgRx**: [SignalStore](https://ngrx.io/guide/signals/signal-store)

Bacaan, contoh, dan alat lain yang ikut membentuk isinya: [NgRx di DEV](https://dev.to/ngrx/announcing-ngrx-signals-v18-state-encapsulation-private-store-members-enhanced-entity-management-and-more-2lo6).

Aturannya ditulis ulang dengan kata sendiri; kesalahan tafsir tanggung jawab skill ini. Hak cipta dan merek milik pemiliknya masing-masing, dan pencantuman
di sini bukan berarti mereka mendukung atau terkait dengan skill ini. Kekuatan bukti dan batas tiap aturan ada di [reference/dasar.md](reference/dasar.md).
