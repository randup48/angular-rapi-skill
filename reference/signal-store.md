# NgRx Signal Store

## Kapan perlu store
Satu komponen saja → `signal` biasa. Dipakai beberapa komponen, atau ada muat/gagal/filter sekaligus → store. Jangan membuat store untuk satu boolean.

## Bentuk
```ts
type Status = 'awal' | 'memuat' | 'siap' | 'gagal';
interface PesananState {
  daftar: Pesanan[];
  kata: string;
  status: Status;
}
const awal: PesananState = { daftar: [], kata: '', status: 'awal' };
const JEDA_CARI_MS = 300;

export const PesananStore = signalStore(
  withState(awal),
  withComputed(({ daftar, status }) => ({
    kosong: computed((): boolean => status() === 'siap' && daftar().length === 0),
  })),
  withMethods((store, api = inject(PesananApi)) => ({
    cari: rxMethod<string>(
      pipe(
        debounceTime(JEDA_CARI_MS),
        distinctUntilChanged(),
        tap((kata) => patchState(store, { kata, status: 'memuat' })),
        switchMap((kata) =>
          api.cari(kata).pipe(
            tapResponse({
              next: (daftar) => patchState(store, { daftar, status: 'siap' }),
              error: () => patchState(store, { status: 'gagal' }),
            }),
          ),
        ),
      ),
    ),
  })),
);
```

## Aturan
- **Satu `status`, bukan tiga boolean.** `memuat`, `gagal`, dan `siap` yang terpisah bisa bernilai benar bersamaan.
- **State hanya diubah di dalam store.** Sejak v18 state terlindungi dari luar secara bawaan; jangan dibuka dengan `protectedState: false` demi test.
- `patchState` selalu memberi objek atau array baru. `daftar().push(x)` tidak memberi tahu siapa pun.
- `tapResponse` (`@ngrx/operators`) di **dalam** `switchMap`, supaya satu kegagalan tidak mematikan pencarian berikutnya.
- Yang bisa dihitung tidak disimpan: jumlah, hasil filter, "ada pilihan" masuk `withComputed`.
- Daftar yang sering dicari menurut ID → `withEntities`.
- **Cakupan**: `providers` di komponen atau route → mati bersama halamannya. `providedIn: 'root'` hanya untuk yang memang seumur app (sesi, izin).
  Store root yang menyimpan filter halaman membuat filter lama muncul lagi saat halaman dibuka ulang.
- Saat logout, store root yang memuat data pengguna dikembalikan ke `awal`.
- Pola yang berulang di tiga store → `signalStoreFeature`. Dua store masih boleh mirip.

## Test
Provide store dan API palsu di `TestBed`, panggil method, baca signal-nya. Uji: berhasil, gagal, **gagal lalu berhasil lagi**, dan dua pencarian cepat
berturut-turut (hasil lama tidak menimpa yang baru).

## Sumber
- https://ngrx.io/guide/signals/signal-store
- Perlindungan state v18: https://dev.to/ngrx/announcing-ngrx-signals-v18-state-encapsulation-private-store-members-enhanced-entity-management-and-more-2lo6
