// Führt die Selbsttests aus index.html in Node aus:  node tests/kern.test.js
// (lädt nur den DOM-freien Teil <script id="kern">)
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const kern = html.match(/<script id="kern">([\s\S]*?)<\/script>/)[1];
const warnungen = [];
const ctx = { console: { log() {}, info() {}, warn: (...a) => warnungen.push(a.join(' ')), error: console.error } };
vm.createContext(ctx);
vm.runInContext(kern + ';this.selbsttests = selbsttests;', ctx);
const erg = ctx.selbsttests();
let fehler = 0;
for (const e of erg) { if (!e.ok) fehler++; console.log((e.ok ? '✓ ' : '✗ ') + e.name + (e.info ? ` (${e.info})` : '')); }
warnungen.forEach(w => console.log('Warnung: ' + w));
console.log(`\n${erg.length - fehler}/${erg.length} Tests bestanden.`);
process.exit(fehler || warnungen.length ? 1 : 0);
