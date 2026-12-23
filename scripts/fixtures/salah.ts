import { Component, OnInit, inject, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DomSanitizer } from '@angular/platform-browser';
import { DataApi } from './data-api';

@Component({
  selector: 'app-salah',
  template: `<div (click)="buka()" class="flex app:mt-2">x</div><p *ngIf="ada">y</p>`,
})
export class Salah implements OnInit {
  judul = input('');
  private readonly api = inject(DataApi);
  private readonly aman = inject(DomSanitizer);

  constructor(private readonly lama: DataApi) {}

  ngOnInit(): void {
    this.api.stream$.subscribe((x) => this.pakai(x));
    this.api.stream$.pipe(takeUntilDestroyed()).subscribe();
    this.lama.stream$.subscribe(() => {
      this.api.lain$.subscribe();
    });
  }

  buka() {
    setTimeout(() => this.pakai(null), 3500);
    return this.aman.bypassSecurityTrustHtml('x');
  }

  private pakai(x: any): void {
    const y = x as unknown as { nama?: { panjang: number } };
    try {
      this.lama.kirim(y.nama!.panjang);
    } catch {}
  }
}
