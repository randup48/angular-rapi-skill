#!/usr/bin/env node
// Uji mandiri cek-angular.mjs: semua pola di fixtures/salah.ts harus tertangkap, fixtures/ok.ts harus bersih.
// Butuh parser TypeScript: jalankan dari repo Angular, atau beri --ts <folder yang punya node_modules/typescript>.
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const run = (file) => {
  const r = spawnSync(process.execPath, [join(here, 'cek-angular.mjs'), join(here, 'fixtures', file), '--prefix', 'app:', '--json', ...process.argv.slice(2)], { encoding: 'utf8' });
  if (r.status === 2) { console.error(r.stderr); process.exit(2); }
  return JSON.parse(r.stdout);
};
const EXPECT = [
  ['klik tanpa keyboard', '<div'], ['template lama', '*ngIf'], ['prefix Tailwind', 'flex'], ['readonly', 'judul'], ['inject', 'constructor'],
  ['subscribe tanpa akhir', 'takeUntilDestroyed'], ['NG0203', 'DestroyRef'], ['subscribe bersarang', 'switchMap'], ['return type', 'buka'],
  ['angka ajaib', '3500'], ['keamanan', 'bypassSecurityTrustHtml'], ['any', 'unknown'], ['cast tidak aman', 'type guard'], ['non-null !', 'kosong'], ['catch kosong', 'jejak'],
];
let fail = 0;
const bad = run('salah.ts');
for (const [k, t] of EXPECT) if (!bad.some((f) => f.kind === k && f.text.includes(t))) { fail++; console.log(`GAGAL tidak tertangkap: [${k}] ${t}`); }
for (const f of run('ok.ts')) { fail++; console.log(`GAGAL salah tangkap di ok.ts:${f.line} [${f.kind}] ${f.text}`); }
console.log(fail ? `\n${fail} gagal` : `lulus · ${EXPECT.length} pola tertangkap, ok.ts bersih`);
process.exitCode = fail ? 1 : 0;
