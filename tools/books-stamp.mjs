// 互動繪本館：把書單和檔案版本寫進 index.html，更新後就不會讀到舊檔。用法：node tools/books-stamp.mjs
import { readFileSync as r, writeFileSync as w } from 'node:fs';
import { createHash } from 'node:crypto';
const d = new URL('../site/picture-books/', import.meta.url).pathname, h = f => createHash('sha1').update(r(d + f)).digest('hex').slice(0, 8);
let s = r(d + 'index.html', 'utf8'); const L = JSON.parse(r(d + 'books.json', 'utf8'));
s = s.replace(/BOOKS:\[[\s\S]*?\]\}/, 'BOOKS:' + JSON.stringify(L.map(id => ({ id, f: id, v: h(`js/books/${id}.js`) }))) + '}');
s = s.replace(/((?:src|href)=")((?:js|css)\/[\w./-]+)\?v=\w+/g, (_, a, f) => `${a}${f}?v=${h(f)}`);
w(d + 'index.html', s); console.log('書單', L.join('、'));
