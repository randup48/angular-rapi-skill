# Pola Angular modern

## Komponen
```ts
@Component({
  selector: 'app-daftar-pesanan',
  templateUrl: './daftar-pesanan.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DaftarPesanan {
  private readonly api = inject(PesananApi);

  readonly status = input.required<StatusPesanan>();
  readonly dipilih = output<Pesanan>();

  protected readonly kata = signal('');
  protected readonly adaFilter = computed((): boolean => this.kata().trim().length > 0);

  protected pilih(pesanan: Pesanan): void {
    this.dipilih.emit(pesanan);
  }
}
```
- `input`, `model`, `output`, dan query ditulis `readonly`. Anggota yang hanya dipakai template: `protected`.
- Nama handler menyebut hasilnya (`simpanProfil`), bukan pemicunya (`handleClick`).
- `[class.aktif]` dan `[style.width.px]` lebih disukai daripada `ngClass` dan `ngStyle`.
- Folder menurut fitur, bukan `components/` dan `services/`. Penamaan file ikut repo; repo lama ber-akhiran `.component.ts` tetap begitu.

## RxJS
| Kebutuhan | Pakai |
|---|---|
| Nilai stream dibaca template | `toSignal(stream$, { initialValue })` |
| Reaksi satu kali saat komponen dibuat | `.pipe(takeUntilDestroyed())` di constructor |
| Langganan di `ngOnInit`/method | field `destroyRef = inject(DestroyRef)`, lalu `takeUntilDestroyed(this.destroyRef)` |
| Pencarian, hanya hasil terakhir | `debounceTime` → `distinctUntilChanged` → `switchMap` |
| Tombol simpan, abaikan klik ganda | `exhaustMap` |
| Antrean yang urutannya penting | `concatMap` |

- `takeUntilDestroyed` ditaruh **paling akhir** sebelum `subscribe`, supaya operator yang membuka stream baru ikut berhenti.
- `switchMap` untuk **menulis** data berbahaya: permintaan pertama dibatalkan di browser, tapi mungkin sudah diproses server.
- `catchError` diletakkan di dalam `switchMap`, bukan di luar. Di luar, satu kegagalan mematikan stream selamanya.
- `subscribe` di dalam `subscribe` → ganti dengan operator di tabel.
- `toSignal` dipanggil sekali di field, bukan di dalam method atau `computed`; tiap panggilan membuat langganan baru.

## Template
```html
@if (memuat()) {
  <app-kerangka />
} @else if (galat(); as pesan) {
  <app-gagal [pesan]="pesan" (cobaLagi)="muat()" />
} @else {
  @for (p of daftar(); track p.id) {
    <app-baris [pesanan]="p" />
  } @empty {
    <app-kosong />
  }
}
```
- `track` memakai ID yang stabil. `track $index` hanya untuk daftar yang tidak pernah berubah urutan.
- Hitungan di template dipindah ke `computed`.
- `[innerHTML]` dari data luar dibiarkan melewati sanitizer Angular. `bypassSecurityTrustHtml` butuh alasan dan tinjauan khusus.

## HTTP
- Interceptor berupa function (`HttpInterceptorFn`); pengecualian per permintaan lewat `HttpContextToken`, bukan mencocokkan URL.
- Token hanya dikirim ke origin milik sendiri. Interceptor yang memasang header ke semua URL membocorkannya ke pihak ketiga.
- Bentuk jawaban API diperiksa di service. Komponen menerima tipe domain, bukan DTO mentah.
- Pesan ke pengguna dibuat dari kode error, bukan dari `error.message` server.

## Tipe tanpa cast
```ts
const adalahPesanan = (x: unknown): x is Pesanan =>
  typeof x === 'object' && x !== null && 'id' in x && typeof x.id === 'string';
```
- Pilihan tetap: union literal + `satisfies`, bukan `enum` yang di-cast dari string.
- `switch` atas union ditutup `const _habis: never = nilai;` supaya kasus baru ketahuan saat compile.

## Test
- Logika murni: function biasa tanpa TestBed. HTTP: `provideHttpClient()` + `provideHttpClientTesting()`.
- Uji yang terlihat pengguna atau pemanggil, bukan method privat. Satu test, satu alasan gagal.

## Sumber
- https://angular.dev/style-guide
- https://angular.dev/ecosystem/rxjs-interop/take-until-destroyed
- https://angular.dev/guide/signals
