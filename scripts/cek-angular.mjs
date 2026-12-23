#!/usr/bin/env node
// Cek pola Angular yang sering gagal di review, ESLint, atau SonarQube. Hasilnya kandidat; ESLint/Sonar repo tetap penentu.
// Pakai: node cek-angular.mjs <file|folder> [...] [--berubah] [--prefix app:] [--tingkat P2] [--ts <path typescript>] [--json]
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve } from 'node:path';

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); if (i < 0) return false; args.splice(i, 1); return true; };
const opt = (n, d = null) => { const i = args.indexOf(n); return i < 0 ? d : args.splice(i, 2)[1]; };
const asJson = flag('--json');
const changedOnly = flag('--berubah');
const prefix = opt('--prefix');
const level = opt('--tingkat', 'P3');
const tsPath = opt('--ts');
const targets = (args.length ? args : ['.']).map((t) => resolve(t));
for (const t of targets) if (!existsSync(t)) { console.error(`Tidak ada: ${t}`); process.exit(2); }

const loadTs = () => {
  const tries = tsPath ? [resolve(tsPath, 'x.js')] : [...targets.map((t) => join(statSync(t).isDirectory() ? t : dirname(t), 'x.js')), resolve('x.js')];
  for (const from of tries) {
    try { const ts = createRequire(from)('typescript'); if (ts.createSourceFile) return ts; } catch { /* coba lokasi berikutnya */ }
  }
  console.error('Parser TypeScript tidak ditemukan. Jalankan "npm install" di repo-nya, atau beri --ts <folder yang punya node_modules/typescript>.');
  process.exit(2);
};
const ts = loadTs();
const K = ts.SyntaxKind;

const SKIP = /(^|[\\/])(node_modules|dist|build|\.git|\.angular|coverage)([\\/]|$)/;
const WANT = /\.(ts|html)$/;
const NOT = /\.(spec|test|d|stories|mock)\.ts$|(^|[\\/])(environments|mocks?|e2e)[\\/]/;
const walk = (p, out = []) => {
  if (statSync(p).isFile()) { if (WANT.test(p)) out.push(p); return out; }
  for (const e of readdirSync(p, { withFileTypes: true })) {
    const f = join(p, e.name);
    if (e.isDirectory() ? SKIP.test(`${f}/`) : NOT.test(f)) continue;
    if (e.isDirectory() || e.isFile()) walk(f, out);
  }
  return out;
};
let files = [...new Set(targets.flatMap((t) => walk(t)))];
if (changedOnly) {
  const dir = statSync(targets[0]).isDirectory() ? targets[0] : dirname(targets[0]);
  const git = (...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8' });
  const root = git('rev-parse', '--show-toplevel').trim();
  const list = [git('diff', '--name-only', '-z', 'HEAD'), git('ls-files', '--others', '--exclude-standard', '-z', '--full-name', root)].join('\0');
  const set = new Set(list.split('\0').filter(Boolean).map((f) => resolve(root, f)));
  files = files.filter((f) => set.has(f));
}

const found = [];
const checker = (file, src) => {
  const lines = src.split('\n');
  const seen = new Set();
  return (lvl, kind, pos, text) => {
    const line = src.slice(0, pos).split('\n').length;
    if (/cek-angular:\s*abaikan/.test(lines[line - 1] ?? '')) return;
    const id = `${kind}:${line}:${text}`;
    if (seen.has(id)) return;
    seen.add(id);
    found.push({ level: lvl, kind, file: relative(process.cwd(), file) || file, line, text });
  };
};

// ---- Template ----
const UTIL = /^-?(?:(?:flex|grid|block|hidden|inline|relative|absolute|fixed|sticky|truncate|uppercase|italic|underline|border|rounded|shadow)|(?:[mp][trblxy]?|gap|w|h|min-w|max-w|min-h|max-h|text|font|bg|border|rounded|shadow|flex|grid|items|justify|self|space-[xy]|top|left|right|bottom|inset|z|leading|tracking|opacity|overflow|cursor)-[\w./[\]%#-]+)$/;
const checkHtml = (html, add, off = 0) => {
  const src = html.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '));
  for (const m of src.matchAll(/\*ng(If|For|SwitchCase)\b|\[ngSwitch\]/g)) add('P3', 'template lama', off + m.index, `${m[0]} → @if / @for / @switch (kalau versi repo ≥ 17)`);
  for (const m of src.matchAll(/\[ng(Class|Style)\]/g)) add('P3', 'template lama', off + m.index, `${m[0]} → [${m[1].toLowerCase()}.nama] atau [${m[1].toLowerCase()}]`);
  for (const m of src.matchAll(/<(div|span|li|td|tr|img|p|i|section)\b((?:"[^"]*"|'[^']*'|[^>"'])*)>/g)) {
    if (/\(click\)/.test(m[2]) && !(/\brole=|\[attr\.role\]/.test(m[2]) && /tabindex/i.test(m[2]) && /\(key(down|up)/.test(m[2])))
      add('P2', 'klik tanpa keyboard', off + m.index, `<${m[1]} (click)> tidak bisa dipakai lewat keyboard → <button type="button">`);
  }
  for (const m of src.matchAll(/@for\s*\([^{]*?track\s+\$index/g)) add('P3', 'track $index', off + m.index, 'Pakai ID yang stabil kalau daftarnya bisa berubah');
  if (prefix) {
    for (const m of src.matchAll(/(?<![\w.\]-])class="([^"]*)"/g)) {
      const bad = m[1].split(/\s+/).filter((c) => c && !c.includes('{') && !c.startsWith(prefix) && UTIL.test(c.replace(/^(?:[a-z-]+:)+/, '')));
      if (bad.length) add('P2', 'prefix Tailwind', off + m.index, `Tanpa "${prefix}": ${bad.slice(0, 5).join(' ')}${bad.length > 5 ? ` … (${bad.length})` : ''}`);
    }
  }
};

// ---- TypeScript ----
const OK_NUM = new Set(['0', '1', '2', '-1', '100']);
const NG_CLASS = new Set(['Component', 'Directive', 'Pipe']);
const SIGNAL_API = new Set(['input', 'output', 'model', 'viewChild', 'viewChildren', 'contentChild', 'contentChildren']);
const isFn = (n) => ts.isFunctionLike(n) && !!n.body;
const decorators = (n) => (ts.canHaveDecorators?.(n) ? ts.getDecorators(n) ?? [] : []);
const decName = (d) => { const e = ts.isCallExpression(d.expression) ? d.expression.expression : d.expression; return ts.isIdentifier(e) ? e.text : ''; };
const calleeName = (c) => { let e = c.expression; if (ts.isPropertyAccessExpression(e)) { if (e.name.text === 'required') e = e.expression; else return e.name.text; } return ts.isIdentifier(e) ? e.text : ''; };
const up = (n, test, stop = () => false) => { for (let p = n.parent; p; p = p.parent) { if (test(p)) return p; if (stop(p)) return null; } return null; };

const checkTs = (file, src, add) => {
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true);
  const at = (n) => n.getStart(sf);
  const isConfig = /\.(config|routes)\.ts$|(^|[\\/])main\.ts$/.test(file);

  /** Field initializer & constructor = injection context; function di dalamnya (callback) tidak. */
  const inInjection = (n) => {
    const fn = up(n, isFn, ts.isPropertyDeclaration);
    if (!fn) return !!up(n, (p) => ts.isPropertyDeclaration(p)) || !up(n, ts.isClassLike);
    return ts.isConstructorDeclaration(fn) || !up(n, ts.isClassLike);
  };

  const visit = (n) => {
    if (ts.isCallExpression(n)) {
      const name = calleeName(n);
      if (name === 'subscribe' && ts.isPropertyAccessExpression(n.expression)) {
        const outer = up(n, (p) => ts.isCallExpression(p) && calleeName(p) === 'subscribe' && p.arguments.some((a) => a.pos <= n.pos && a.end >= n.end));
        if (outer) add('P1', 'subscribe bersarang', at(n), 'Ganti dengan switchMap / concatMap / exhaustMap sesuai kebutuhan');
        const cls = up(n, ts.isClassLike);
        const ng = cls && decorators(cls).some((d) => NG_CLASS.has(decName(d)));
        const chain = n.expression.expression.getText(sf);
        const kept = ts.isBinaryExpression(n.parent) || ts.isPropertyDeclaration(n.parent) || ts.isVariableDeclaration(n.parent) || (ts.isCallExpression(n.parent) && calleeName(n.parent) === 'add');
        if (ng && !outer && !kept && !/\b(takeUntilDestroyed|takeUntil|take|first|firstValueFrom)\s*\(/.test(chain))
          add('P1', 'subscribe tanpa akhir', n.expression.name.getStart(sf), 'toSignal / async pipe, atau takeUntilDestroyed. Request HTTP selesai sendiri, tapi callback-nya bisa jalan setelah komponen hilang');
      }
      if (name === 'takeUntilDestroyed' && !n.arguments.length && !inInjection(n))
        add('P0', 'NG0203', at(n), 'takeUntilDestroyed() di luar constructor/field: beri DestroyRef, kalau tidak error saat jalan');
      if (/^bypassSecurityTrust/.test(name)) add('P1', 'keamanan', at(n), `${name} melewati sanitizer: pastikan isinya tidak berasal dari luar`);
    }
    if ((ts.isAsExpression(n) || ts.isTypeAssertionExpression?.(n)) && n.type.kind !== K.AnyKeyword) {
      let inner = n.expression;
      while (ts.isParenthesizedExpression(inner)) inner = inner.expression;
      if (ts.isAsExpression(inner) && inner.type.kind === K.UnknownKeyword) add('P2', 'cast tidak aman', at(n), 'as unknown as … → periksa bentuknya lewat type guard');
    }
    if (n.kind === K.AnyKeyword) add('P2', 'any', at(n), 'Pakai tipe sebenarnya, atau unknown + type guard');
    if (ts.isNonNullExpression(n)) add('P2', 'non-null !', at(n), 'Tangani kasus kosongnya');
    if (ts.isCatchClause(n) && !n.block.statements.length && !/\/[/*]/.test(n.block.getText(sf))) add('P1', 'catch kosong', at(n), 'Error hilang tanpa jejak');

    if (ts.isNumericLiteral(n) && !isConfig) {
      const neg = ts.isPrefixUnaryExpression(n.parent) && n.parent.operator === K.MinusToken;
      const named = up(n, (p) => (ts.isVariableDeclaration(p) && (p.parent.flags & ts.NodeFlags.Const)) || ts.isEnumMember(p) || ts.isLiteralTypeNode(p)
        || (ts.isPropertyDeclaration(p) && p.modifiers?.some((m) => m.kind === K.ReadonlyKeyword)), (p) => ts.isBlock(p) || ts.isCallExpression(p));
      const inDecorator = up(n, ts.isDecorator);
      const isKey = ts.isPropertyAssignment(n.parent) && n.parent.name === n;
      if (!named && !inDecorator && !isKey && !OK_NUM.has(neg ? `-${n.text}` : n.text)) add('P2', 'angka ajaib', at(n), `${neg ? '-' : ''}${n.text} → konstanta bernama sesuai artinya`);
    }

    const needsType = ts.isFunctionDeclaration(n) || ts.isMethodDeclaration(n) || ts.isGetAccessorDeclaration(n)
      || ((ts.isArrowFunction(n) || ts.isFunctionExpression(n)) && (ts.isPropertyDeclaration(n.parent) || ts.isVariableDeclaration(n.parent)) && !n.parent.type);
    if (needsType && n.body && !n.type) {
      const nm = n.name ?? n.parent.name;
      add('P2', 'return type', at(n), `${nm?.getText?.(sf) ?? 'function'} belum menulis tipe kembaliannya`);
    }

    if (ts.isClassLike(n) && decorators(n).length) {
      for (const m of n.members) {
        if (ts.isConstructorDeclaration(m) && m.parameters.some((p) => p.type)) add('P3', 'inject', at(m), 'Injeksi lewat constructor → inject() (ikuti pola repo)');
        if (ts.isPropertyDeclaration(m) && m.initializer && ts.isCallExpression(m.initializer) && SIGNAL_API.has(calleeName(m.initializer))
          && ts.isIdentifier(ts.isPropertyAccessExpression(m.initializer.expression) ? m.initializer.expression.expression : m.initializer.expression)
          && !m.modifiers?.some((x) => x.kind === K.ReadonlyKeyword)) add('P3', 'readonly', at(m), `${m.name.getText(sf)} sebaiknya readonly`);
      }
      for (const d of decorators(n)) {
        const o = ts.isCallExpression(d.expression) ? d.expression.arguments[0] : null;
        if (decName(d) !== 'Component' || !o || !ts.isObjectLiteralExpression(o)) continue;
        for (const p of o.properties) {
          if (ts.isPropertyAssignment(p) && p.name.getText(sf) === 'template') checkHtml(p.initializer.getText(sf), add, at(p.initializer));
        }
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
};

for (const f of files) {
  const src = readFileSync(f, 'utf8');
  const add = checker(f, src);
  if (f.endsWith('.html')) checkHtml(src, add); else checkTs(f, src, add);
}
const shown = found.filter((f) => f.level <= level).sort((a, b) => a.level.localeCompare(b.level) || a.file.localeCompare(b.file) || a.line - b.line);
if (asJson) console.log(JSON.stringify(shown, null, 1));
else {
  for (const f of shown) console.log(`${f.level} ${f.file}:${f.line} [${f.kind}] ${f.text}`);
  const by = {};
  for (const f of shown) by[f.kind] = (by[f.kind] ?? 0) + 1;
  console.log(`\n${files.length} file · ${shown.length} temuan${shown.length ? `: ${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ')}` : ''}`);
}
process.exitCode = shown.some((f) => f.level <= 'P1') ? 1 : 0;
