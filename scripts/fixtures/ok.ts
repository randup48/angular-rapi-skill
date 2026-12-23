import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime } from 'rxjs';
import { DataApi } from './data-api';

const JEDA_MS = 300;
const UKURAN = { kecil: 16, besar: 48 };

@Component({
  selector: 'app-ok',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" class="app:flex app:mt-2 tombol-utama" (click)="buka()">Buka</button>
    @for (d of data(); track d.id) { <p>{{ d.nama }}</p> }
  `,
})
export class Ok implements OnInit {
  readonly judul = input.required<string>();
  private readonly api = inject(DataApi);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly data = toSignal(this.api.stream$, { initialValue: [] });
  protected readonly terbuka = signal(false);
  protected readonly label = computed(() => `${this.judul()} any 3500 !`);
  private readonly batas = 25;

  constructor() {
    this.api.lain$.pipe(takeUntilDestroyed()).subscribe(() => this.buka());
  }

  ngOnInit(): void {
    // angka 9999 dan "as any" di komentar tidak dihitung
    this.api.stream$.pipe(debounceTime(JEDA_MS), takeUntilDestroyed(this.destroyRef)).subscribe();
  }

  protected buka(): void {
    this.terbuka.set(this.batas > UKURAN.kecil);
    this.api.geser(7); // cek-angular: abaikan contoh pengecualian
  }
}
