#!/usr/bin/env node
/**
 * Guards against a stray backtick inside a component's inline `template:` or
 * `styles:` template literal.
 *
 * Why this exists: writing a CSS comment like
 *
 *     .x { /* the `width: 100%` below ... *\/ }
 *
 * closes the template literal at the first backtick. Everything after it is
 * parsed as TypeScript, and Angular reports it as
 *
 *     FatalDiagnosticError: Failed to resolve styles at position 1 to a string
 *
 * which says nothing about where the problem is. `ng build` does catch it, but
 * only after a full compile, and `tsc --noEmit` does not always. This runs in
 * well under a second and names the file and line.
 *
 * Usage: node scripts/check-inline-literals.mjs
 * Exit 0 clean, 1 on findings.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'src';
const findings = [];

function scan(file) {
  const src = fs.readFileSync(file, 'utf8');
  // Walk the file tracking whether we are inside a backtick literal that was
  // opened right after `template:` or `styles:` (possibly through `[`).
  const re = /(template|styles)\s*:\s*\[?\s*`/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    const openIdx = m.index + m[0].length - 1; // index of the opening backtick
    // Find the matching closing backtick, honouring escapes and ${} spans.
    let i = openIdx + 1;
    let depth = 0;
    let closed = -1;
    while (i < src.length) {
      const ch = src[i];
      if (ch === '\\') { i += 2; continue; }
      if (ch === '$' && src[i + 1] === '{') { depth++; i += 2; continue; }
      if (ch === '}' && depth > 0) { depth--; i++; continue; }
      if (ch === '`' && depth === 0) { closed = i; break; }
      i++;
    }
    if (closed === -1) continue;
    const body = src.slice(openIdx + 1, closed);
    // A backtick cannot appear here at all -- if one did, `closed` would be it.
    // What we can detect is the SYMPTOM: the literal ends inside what looks like
    // a CSS comment, which means an earlier backtick closed it prematurely.
    const lastOpen = body.lastIndexOf('/*');
    const lastClose = body.lastIndexOf('*/');
    if (lastOpen > lastClose) {
      const line = src.slice(0, closed).split('\n').length;
      findings.push({
        file,
        line,
        kind: m[1],
        hint: 'el literal termina dentro de un comentario CSS: hay un backtick de mas antes de este punto',
      });
    }
  }
}

(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.ts')) scan(p);
  }
})(ROOT);

if (findings.length) {
  console.error(`\n${findings.length} literal(es) inline rotos:\n`);
  for (const f of findings) {
    console.error(`  ${f.file.split(path.sep).join('/')}:${f.line}  (${f.kind})`);
    console.error(`     ${f.hint}`);
  }
  console.error('\nNunca uses backticks dentro de template: o styles: -- ni siquiera en comentarios.\n');
  process.exit(1);
}
console.log('inline template/styles literals: ok');
