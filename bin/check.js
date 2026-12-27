#!/usr/bin/env node
'use strict';

// devnotes-check: fails a host app's build when DevNotes is installed in a way
// the charter forbids. Plain Node, no dependencies, reads files only.

const fs = require('fs');
const path = require('path');

const PACKAGE = '@the-portland-company/devnotes';
const ALLOW_FILE = 'devnotes-check.json';
const MAX_FILE_BYTES = 1024 * 1024;

const RULES = {
  'devnotes-page': {
    problem: 'DevNotes must not have a page or route in the host app.',
    fix: 'Delete it. Mount <DevNotesButton /> once at the application root; everything opens from the launcher.',
  },
  'devnotes-nav': {
    problem: 'DevNotes must not have a link, tab or menu entry in the host app.',
    fix: 'Remove the entry. People open DevNotes from the launcher in the lower left.',
  },
  'embedded-ui': {
    problem: 'DevNotes parts must not be placed inside the host app.',
    fix: 'Remove it. Its features are already in the panel that <DevNotesButton /> opens.',
  },
  'multiple-launchers': {
    problem: 'The launcher must be mounted exactly once.',
    fix: 'Keep the mount at the application root and remove this one.',
  },
  'launcher-position': {
    problem: 'The launcher always starts in the lower left.',
    fix: 'Remove the position prop. Each person can drag the launcher.',
  },
  'dist-import': {
    problem: 'Package internals must not be imported.',
    fix: `Import from "${PACKAGE}", its /next, /express or /deno entry, or "${PACKAGE}/styles.css".`,
  },
};

const EMBEDDED_UI = ['DevNotesTaskList', 'DevNotesTaskListModal', 'DevNotesMenu', 'DevNotesForm'];
const PUBLIC_ENTRIES = new Set(['', '/next', '/express', '/deno', '/styles.css']);

const CODE_FILE = /\.(?:[cm]?[jt]sx?)$/;
const STYLE_FILE = /\.(?:css|scss|sass|less)$/;
const PAGE_FILE = /\.(?:[jt]sx?|mdx?)$/;
const TEST_FILE = /\.(?:test|spec|stories|cy)\.[^.]+$|\.d\.[cm]?ts$|\.min\.js$/;
const SKIPPED_FOLDERS = new Set([
  'node_modules', 'bower_components', 'coverage', 'vendor', 'public',
  '__tests__', '__mocks__', '__fixtures__', 'test', 'tests', 'e2e', 'cypress', 'playwright',
]);
/** Skipped only beside a package.json, because a route folder may use the name. */
const BUILD_FOLDERS = new Set(['dist', 'build', 'out', 'output']);

const DEVNOTES_NAME = /^dev[-_]?notes/i;

// ---------------------------------------------------------------------------
// Reading source
// ---------------------------------------------------------------------------

/**
 * Returns two copies of the source with every offset and line unchanged:
 * `code` has comments blanked; `bare` also has the text of strings blanked, so
 * a name mentioned in a message is not mistaken for a use of it.
 */
function maskSource(source) {
  const code = source.split('');
  const bare = source.split('');
  const blank = (target, from, to) => {
    for (let i = from; i < to; i += 1) if (target[i] !== '\n') target[i] = ' ';
  };
  const blankBoth = (from, to) => {
    blank(code, from, to);
    blank(bare, from, to);
  };

  const length = source.length;
  /** Open `${` expressions: how many plain `{` are open inside each. */
  const templates = [];
  let previous = '';
  let i = 0;

  const readTemplate = (from) => {
    let at = from;
    while (at < length) {
      if (source[at] === '\\') at += 2;
      else if (source[at] === '`') {
        blank(bare, from, at);
        return at + 1;
      } else if (source[at] === '$' && source[at + 1] === '{') {
        blank(bare, from, at);
        templates.push(0);
        return at + 2;
      } else at += 1;
    }
    blank(bare, from, length);
    return length;
  };

  while (i < length) {
    const char = source[i];
    const next = source[i + 1];

    if (char === '/' && next === '/' && source[i - 1] !== ':') {
      const end = source.indexOf('\n', i);
      const stop = end === -1 ? length : end;
      blankBoth(i, stop);
      i = stop;
      continue;
    }
    if (char === '/' && next === '*') {
      const end = source.indexOf('*/', i + 2);
      const stop = end === -1 ? length : end + 2;
      blankBoth(i, stop);
      i = stop;
      continue;
    }
    if (char === '/' && (previous === '' || '(,=:[!&|?;+{'.includes(previous))) {
      const literal = /^\/(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\[\n])+\//.exec(source.slice(i, i + 500));
      if (literal) {
        i += literal[0].length;
        previous = '/';
        continue;
      }
    }
    if (char === '"' || (char === "'" && !isApostrophe(source, i))) {
      let end = i + 1;
      while (end < length && source[end] !== char && source[end] !== '\n') {
        end += source[end] === '\\' ? 2 : 1;
      }
      blank(bare, i + 1, Math.min(end, length));
      i = source[end] === char ? end + 1 : end;
      previous = char;
      continue;
    }
    if (char === '`') {
      i = readTemplate(i + 1);
      previous = '`';
      continue;
    }
    if (templates.length > 0) {
      if (char === '{') templates[templates.length - 1] += 1;
      if (char === '}') {
        if (templates[templates.length - 1] === 0) {
          templates.pop();
          i = readTemplate(i + 1);
          previous = '`';
          continue;
        }
        templates[templates.length - 1] -= 1;
      }
    }
    if (!/\s/.test(char)) previous = char;
    i += 1;
  }
  return { code: code.join(''), bare: bare.join('') };
}

/** True for the ' in "don't", which is text between JSX tags, not a string. */
function isApostrophe(source, at) {
  const word = /[\w$]+$/.exec(source.slice(Math.max(0, at - 12), at));
  return Boolean(word) && !/^(?:from|import|return|case|typeof|default|in|of)$/.test(word[0]);
}

function lineAt(source, offset) {
  let line = 1;
  for (let i = source.indexOf('\n'); i !== -1 && i < offset; i = source.indexOf('\n', i + 1)) {
    line += 1;
  }
  return line;
}

/** Text from an opening bracket at `open` to its partner, in `bare` source. */
function bracketEnd(bare, open, opening, closing) {
  let depth = 0;
  for (let i = open; i < bare.length; i += 1) {
    if (bare[i] === opening) depth += 1;
    else if (bare[i] === closing) {
      depth -= 1;
      if (depth === 0) return i + 1;
    }
  }
  return bare.length;
}

/** End of the JSX opening tag that starts at `open`, ignoring `>` in braces. */
function tagEnd(bare, open) {
  let depth = 0;
  for (let i = open; i < bare.length; i += 1) {
    if (bare[i] === '{') depth += 1;
    else if (bare[i] === '}') depth -= 1;
    else if (bare[i] === '>' && depth === 0) return i;
  }
  return bare.length;
}

/** Name of the JSX opening tag that `offset` is inside, or null. */
function enclosingTag(bare, offset) {
  let open = bare.lastIndexOf('<', offset);
  for (let tries = 0; open !== -1 && tries < 50; tries += 1) {
    const name = /^<([\w$.]+)/.exec(bare.slice(open, open + 100));
    if (name && tagEnd(bare, open) > offset) return name[1];
    open = open === 0 ? -1 : bare.lastIndexOf('<', open - 1);
  }
  return null;
}

/** The innermost `{ ... }` around `offset`. */
function enclosingObject(bare, offset) {
  let depth = 0;
  for (let i = offset; i >= 0; i -= 1) {
    if (bare[i] === '}') depth += 1;
    else if (bare[i] === '{') {
      if (depth === 0) return bare.slice(i, bracketEnd(bare, i, '{', '}'));
      depth -= 1;
    }
  }
  return '';
}

function matches(pattern, text) {
  return Array.from(text.matchAll(pattern));
}

const escapeName = (name) => name.replace(/\$/g, '\\$');

// ---------------------------------------------------------------------------
// Rules
// ---------------------------------------------------------------------------

/** A page file under a devnotes route, given its path from the app's root. */
function isDevNotesPageFile(relative) {
  const parts = relative.replace(/^src\//, '').split('/');
  const router = parts.shift();
  const file = parts.pop();
  if (!file || !PAGE_FILE.test(file)) return false;

  if (router === 'app') {
    // Groups `(x)`, slots `@x` and intercepts `(.)x` are not part of the URL.
    const segments = parts.map((part) => part.replace(/^\(\.{1,3}\)/, '')).filter(
      (part) => !/^\(.*\)$|^@/.test(part)
    );
    return (
      /^page\.[^.]+$/.test(file) &&
      segments[0] !== 'api' &&
      segments.some((segment) => DEVNOTES_NAME.test(segment))
    );
  }
  if (router === 'pages') {
    return parts[0] !== 'api' && [...parts, file].some((segment) => DEVNOTES_NAME.test(segment));
  }
  return false;
}

/** True when an address in the host app leads to a DevNotes page. */
function pointsToDevNotesPage(value) {
  const target = value.trim();
  // Other sites, email addresses, and the npm package are not host pages.
  if (/^[a-z][a-z\d+.-]*:|^\/\//i.test(target) || target.includes('@')) return false;
  if (target.includes('node_modules')) return false;
  const segments = target.split(/[?#]/)[0].split('/').filter(Boolean);
  const at = segments.findIndex((segment) => /^dev[-_]?notes[\w-]*(?:\.html?)?$/i.test(segment));
  return at !== -1 && !segments.slice(0, at).includes('api');
}

function checkAddresses(file, report) {
  const { code, bare } = file;
  const literal = `(?:"([^"\\n]*)"|'([^'\\n]*)'|\`([^\`]*)\`)`;
  const valueOf = (match, from) => match[from] ?? match[from + 1] ?? match[from + 2] ?? '';

  // JSX: href="…", to={'…'}, <Route path="…">.
  for (const match of matches(new RegExp(`(\\s)(href|to|path)=(?:\\{\\s*)?${literal}`, 'g'), code)) {
    const offset = match.index + match[1].length;
    if (!isCode(bare, offset, match[2]) || !pointsToDevNotesPage(valueOf(match, 3))) continue;
    const tag = enclosingTag(bare, offset);
    if (!tag) continue;
    const isRoute = match[2] === 'path' && /Route$/.test(tag);
    report(isRoute ? 'devnotes-page' : 'devnotes-nav', offset);
  }

  // Objects: { href: '…' }, { path: '…', element: … }.
  for (const match of matches(
    new RegExp(`([{,\\s])(["']?)(href|to|path)\\2\\s*:\\s*${literal}`, 'g'),
    code
  )) {
    const offset = match.index + match[1].length;
    const value = valueOf(match, 4);
    if (!isCode(bare, offset, match[2] || match[3])) continue;
    if (!pointsToDevNotesPage(value)) continue;
    const isRoute =
      match[3] === 'path' &&
      /\b(?:element|component|Component|lazy|loader|children)\b\s*[:,(}]/.test(
        enclosingObject(bare, offset - 1)
      );
    // Without a leading slash this may be a file path or a name, not an address.
    if (!isRoute && !/^\.{0,2}\//.test(value.trim())) continue;
    if (!isRoute && match[3] === 'path' && value.trim().startsWith('.')) continue;
    report(isRoute ? 'devnotes-page' : 'devnotes-nav', offset);
  }
}

/** False when the text at `offset` was blanked because it sits in a string. */
function isCode(bare, offset, text) {
  return bare.startsWith(text, offset);
}

function checkImportPaths(file, report) {
  const pattern = file.isStyle
    ? /@(?:import|use|forward)\s+(?:url\(\s*)?["']([^"'\n]+)["']/g
    : /(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)["'`]([^"'`\n]+)["'`]/g;
  for (const match of matches(pattern, file.code)) {
    if (!file.isStyle && !/^(?:from|import|require)/.test(file.bare.slice(match.index, match.index + 8))) continue;
    const at = match[1].indexOf(PACKAGE);
    if (at === -1) continue;
    const viaNodeModules = match[1].slice(0, at).includes('node_modules');
    if (at !== 0 && !viaNodeModules && match[1][at - 1] !== '~') continue;
    const entry = match[1].slice(at + PACKAGE.length);
    if (entry && !entry.startsWith('/')) continue;
    if (viaNodeModules || !PUBLIC_ENTRIES.has(entry)) report('dist-import', match.index);
  }
}

/**
 * How this file refers to the package: named imports (with their local names),
 * whole-module names, and where each run-time load of the package ends.
 */
function readPackageImports({ code }) {
  const source = `["'\`]${PACKAGE}["'\`]`;
  const named = [];
  const modules = [];

  const addNamed = (list, listOffset, separator) => {
    for (const item of matches(/[^,]+/g, list)) {
      const text = item[0].trim();
      if (!text || /^type\s/.test(text)) continue;
      const [imported, local] = text.split(separator).map((part) => part.trim());
      const offset = listOffset + item.index + item[0].indexOf(imported);
      named.push({ imported, local: (local || imported).split(/[\s=]/)[0], offset });
    }
  };

  for (const match of matches(
    new RegExp(`\\b(?:import|export)\\s+(type\\s+)?((?:(?!\\b(?:import|export)\\b)[^;"'\`()])*?)\\bfrom\\s*${source}`, 'g'),
    code
  )) {
    if (match[1]) continue;
    const clauseOffset = match.index + match[0].indexOf(match[2]);
    const braces = /\{([^}]*)\}/.exec(match[2]);
    if (braces) addNamed(braces[1], clauseOffset + braces.index + 1, /\s+as\s+/);
    const whole = /\*\s*as\s+([\w$]+)/.exec(match[2]);
    if (whole) modules.push(whole[1]);
  }
  for (const match of matches(
    new RegExp(`\\b(?:const|let|var)\\s*(?:\\{([^}]*)\\}|([\\w$]+))\\s*=\\s*(?:await\\s+)?(?:require|import)\\s*\\(\\s*${source}\\s*\\)(?!\\s*\\.)`, 'g'),
    code
  )) {
    if (match[1] !== undefined) addNamed(match[1], match.index + match[0].indexOf(match[1]), /\s*:\s*/);
    else modules.push(match[2]);
  }
  const loads = matches(new RegExp(`\\b(?:require|import)\\s*\\(\\s*${source}\\s*\\)`, 'g'), code);
  return { named, modules, loads: loads.map((match) => match.index + match[0].length) };
}

function checkComponents(file, imports, report) {
  const { bare } = file;
  const reported = new Set();
  const once = (name, offset) => {
    if (reported.has(name)) return;
    reported.add(name);
    report('embedded-ui', offset, name);
  };

  for (const item of imports.named) {
    if (EMBEDDED_UI.includes(item.imported)) once(item.imported, item.offset);
  }
  for (const name of imports.modules) {
    const use = new RegExp(`\\b${escapeName(name)}\\s*\\.\\s*(${EMBEDDED_UI.join('|')})\\b`, 'g');
    for (const match of matches(use, bare)) once(match[1], match.index);
  }
  // import('…').then((m) => m.DevNotesTaskList) or .then(({ DevNotesTaskList }) => …)
  for (const end of imports.loads) {
    const following = bare.slice(end, end + 300);
    if (!/^\s*\)?\s*\./.test(following)) continue;
    const use = new RegExp(`[.{,]\\s*(${EMBEDDED_UI.join('|')})\\b`, 'g');
    for (const match of matches(use, following)) once(match[1], end + match.index);
  }
}

/** Every place this file renders DevNotesButton, however it was imported. */
function findLaunchers(file, imports) {
  const { code, bare } = file;
  const names = imports.named
    .filter((item) => item.imported === 'DevNotesButton')
    .map((item) => escapeName(item.local));
  names.push(...imports.modules.map((name) => `${escapeName(name)}\\.DevNotesButton`));
  if (imports.loads.length > 0) {
    // const Launcher = dynamic(() => import('…').then((m) => m.DevNotesButton))
    for (const match of matches(/\b(?:const|let|var)\s+([\w$]+)\s*=\s*[\w$.]+\s*(?:<[^()]*>\s*)?\(/g, bare)) {
      const open = match.index + match[0].length - 1;
      const call = bare.slice(open, bracketEnd(bare, open, '(', ')'));
      if (/\bDevNotesButton\b/.test(call) && /\bimport\s*\(/.test(call)) {
        names.push(escapeName(match[1]));
      }
    }
  }
  if (names.length === 0) return [];

  const any = names.join('|');
  const mounts = matches(new RegExp(`<(?:${any})(?=[\\s/>])`, 'g'), bare).map((match) => {
    const end = tagEnd(bare, match.index);
    const attribute = /\sposition\s*=\s*/.exec(bare.slice(match.index, end));
    if (!attribute) return { offset: match.index, position: null };
    const at = match.index + attribute.index;
    const value = code.slice(at + attribute[0].length, end);
    const isDefault = /^(?:\{\s*)?(["'`])bottom-left\1/.test(value);
    return { offset: match.index, position: isDefault ? null : at + 1 };
  });
  const created = matches(new RegExp(`\\b(?:createElement|jsxs?)\\s*\\(\\s*(?:${any})\\b`, 'g'), bare);
  return mounts.concat(created.map((match) => ({ offset: match.index, position: null })));
}

// ---------------------------------------------------------------------------
// Project
// ---------------------------------------------------------------------------

/** Files worth checking, each with the folder of its nearest package.json. */
function listFiles(root) {
  const files = [];
  const visit = (folder, packageRoot) => {
    const entries = fs.readdirSync(folder, { withFileTypes: true });
    const ownsPackage = entries.some((entry) => entry.name === 'package.json');
    const base = ownsPackage ? folder : packageRoot;
    for (const entry of entries) {
      const full = path.join(folder, entry.name);
      if (entry.isDirectory()) {
        if (entry.name.startsWith('.') || SKIPPED_FOLDERS.has(entry.name)) continue;
        if (BUILD_FOLDERS.has(entry.name) && folder === base) continue;
        visit(full, base);
      } else if (entry.isFile() && !TEST_FILE.test(entry.name)) {
        if (CODE_FILE.test(entry.name) || STYLE_FILE.test(entry.name) || PAGE_FILE.test(entry.name)) {
          files.push({ full, packageRoot: base });
        }
      }
    }
  };
  visit(root, root);
  return files.sort((a, b) => (a.full < b.full ? -1 : 1));
}

const toPosix = (value) => value.split(path.sep).join('/');

function checkProject(root) {
  const findings = [];
  const notes = [];
  /** package root -> every launcher mount in it */
  const launchers = new Map();

  for (const { full, packageRoot } of listFiles(root)) {
    const name = toPosix(path.relative(root, full));
    const add = (rule, line, detail) => findings.push({ rule, file: name, line, detail });

    if (isDevNotesPageFile(toPosix(path.relative(packageRoot, full)))) add('devnotes-page', 1);

    const isStyle = STYLE_FILE.test(full);
    if (!isStyle && !CODE_FILE.test(full)) continue;
    if (fs.statSync(full).size > MAX_FILE_BYTES) {
      notes.push(`Not checked (over 1 MB): ${name}`);
      continue;
    }
    const source = fs.readFileSync(full, 'utf8');
    if (!/dev[-_]?notes/i.test(source)) continue;

    if (isStyle) {
      const code = source.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '));
      checkImportPaths({ code, isStyle }, (rule, offset) => add(rule, lineAt(source, offset)));
      continue;
    }

    const file = { ...maskSource(source), isStyle };
    const report = (rule, offset, detail) => add(rule, lineAt(source, offset), detail);
    checkAddresses(file, report);
    checkImportPaths(file, report);
    const imports = readPackageImports(file);
    checkComponents(file, imports, report);
    for (const mount of findLaunchers(file, imports)) {
      if (mount.position !== null) report('launcher-position', mount.position);
      if (!launchers.has(packageRoot)) launchers.set(packageRoot, []);
      launchers.get(packageRoot).push({ file: name, line: lineAt(source, mount.offset) });
    }
  }

  for (const mounts of launchers.values()) {
    const [first, ...extra] = mounts;
    for (const mount of extra) {
      findings.push({
        rule: 'multiple-launchers',
        ...mount,
        detail: `also mounted at ${first.file}:${first.line}`,
      });
    }
  }
  findings.sort((a, b) => (a.file === b.file ? a.line - b.line : a.file < b.file ? -1 : 1));
  return { findings, notes, launchers: Array.from(launchers.values()).flat() };
}

/** Reads the exceptions file. Throws when an entry is not properly justified. */
function readExceptions(root) {
  const file = path.join(root, ALLOW_FILE);
  if (!fs.existsSync(file)) return [];
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    throw new Error(`${ALLOW_FILE} is not valid JSON: ${error.message}`);
  }
  const allow = parsed && parsed.allow;
  if (!Array.isArray(allow)) {
    throw new Error(`${ALLOW_FILE} must look like { "allow": [{ "rule", "file", "reason" }] }.`);
  }
  return allow.map((entry, index) => {
    const where = `${ALLOW_FILE} allow[${index}]`;
    const text = (key) => {
      const value = entry && entry[key];
      if (typeof value !== 'string' || !value.trim()) {
        throw new Error(`${where} needs a non-empty "${key}".`);
      }
      return value.trim();
    };
    const rule = text('rule');
    if (!Object.prototype.hasOwnProperty.call(RULES, rule)) {
      throw new Error(`${where} names an unknown rule "${rule}". Rules: ${Object.keys(RULES).join(', ')}.`);
    }
    return { rule, file: path.posix.normalize(text('file').replace(/\\/g, '/')), reason: text('reason') };
  });
}

function run(args) {
  if (args.includes('--help') || args.includes('-h')) {
    console.log('Usage: devnotes-check [path]\n\nChecks that DevNotes is installed the way its charter requires.');
    console.log(`Exceptions go in ${ALLOW_FILE}: { "allow": [{ "rule", "file", "reason" }] }`);
    console.log(`Rules: ${Object.keys(RULES).join(', ')}`);
    return 0;
  }
  const root = path.resolve(args[0] || '.');
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
    console.error(`devnotes-check: no such folder: ${root}`);
    return 1;
  }

  let exceptions;
  try {
    exceptions = readExceptions(root);
  } catch (error) {
    console.error(`devnotes-check: ${error.message}`);
    return 1;
  }

  const { findings, notes } = checkProject(root);
  const isAllowed = (finding, entry) => entry.rule === finding.rule && entry.file === finding.file;
  const violations = findings.filter(
    (finding) => !exceptions.some((entry) => isAllowed(finding, entry))
  );

  notes.forEach((note) => console.log(note));
  for (const entry of exceptions) {
    const used = findings.some((finding) => isAllowed(finding, entry));
    console.log(
      `Exception${used ? '' : ' (no longer needed)'}: ${entry.file} [${entry.rule}] ${entry.reason}`
    );
  }
  for (const { rule, file, line, detail } of violations) {
    console.error(`${file}:${line}  [${rule}] ${RULES[rule].problem}${detail ? ` (${detail})` : ''}`);
    console.error(`    Fix: ${RULES[rule].fix}`);
  }
  if (violations.length > 0) {
    const count = `${violations.length} problem${violations.length === 1 ? '' : 's'}`;
    console.error(`\ndevnotes-check: ${count}. The rules: node_modules/${PACKAGE}/CHARTER.md`);
    return 1;
  }
  console.log('devnotes-check: DevNotes is installed correctly.');
  return 0;
}

module.exports = { checkProject };

if (require.main === module) process.exitCode = run(process.argv.slice(2));
