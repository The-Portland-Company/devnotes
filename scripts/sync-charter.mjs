// Copies CHARTER.md, the single source, into README.md and AGENTS.md between
// markers. Run it after editing CHARTER.md. With --check it changes nothing and
// fails when a copy is out of date.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const START = '<!-- devnotes-charter:start -->';
const END = '<!-- devnotes-charter:end -->';

/** Push every heading down one level, leaving fenced code alone. */
function demoteHeadings(markdown) {
  let fenced = false;
  return markdown
    .split('\n')
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
      return !fenced && /^#{1,5} /.test(line) ? `#${line}` : line;
    })
    .join('\n');
}

/** Offset just past the `# title` and the one-line description under it. */
function afterDescription(text) {
  const match = /^# .+\n\n.+\n/.exec(text);
  if (!match) throw new Error('README.md must start with a title and a one-line description.');
  return match[0].length;
}

const TARGETS = [
  { file: 'README.md', offset: afterDescription },
  { file: 'AGENTS.md', offset: () => 0 },
];

function withCharter(text, charter, offset) {
  const block = `${START}\n<!-- Generated from CHARTER.md by scripts/sync-charter.mjs. Edit CHARTER.md instead. -->\n\n${demoteHeadings(charter.trim())}\n\n${END}`;
  const start = text.indexOf(START);
  const end = text.indexOf(END);
  if (start !== -1 && end > start) {
    return text.slice(0, start) + block + text.slice(end + END.length);
  }
  if (start !== -1 || end !== -1) throw new Error('Found only one of the two charter markers.');
  const at = offset(text);
  return `${text.slice(0, at)}${at ? '\n' : ''}${block}\n\n${text.slice(at).replace(/^\n+/, '')}`;
}

const check = process.argv.includes('--check');
const charter = readFileSync(join(root, 'CHARTER.md'), 'utf8');
let stale = false;

for (const { file, offset } of TARGETS) {
  const path = join(root, file);
  const current = readFileSync(path, 'utf8');
  const next = withCharter(current, charter, offset);
  if (next === current) {
    console.log(`[devnotes] ${file} matches CHARTER.md`);
  } else if (check) {
    stale = true;
    console.error(`[devnotes] ${file} is out of date. Run: npm run sync:charter`);
  } else {
    writeFileSync(path, next);
    console.log(`[devnotes] updated the charter in ${file}`);
  }
}

if (stale) process.exit(1);
