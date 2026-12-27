import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const bin = join(dirname(fileURLToPath(import.meta.url)), '..', 'bin', 'check.js');
const PKG = '@the-portland-company/devnotes';
const MOUNT = `import { DevNotesButton, DevNotesProvider } from '${PKG}';\nexport const Mount = () => <DevNotesProvider><DevNotesButton /></DevNotesProvider>;\n`;

/** Writes a small host app, runs the check on it, and returns what it found. */
function check(files) {
  const root = mkdtempSync(join(tmpdir(), 'devnotes-check-'));
  try {
    for (const [name, content] of Object.entries({ 'package.json': '{}', ...files })) {
      mkdirSync(dirname(join(root, name)), { recursive: true });
      writeFileSync(join(root, name), content);
    }
    const result = spawnSync(process.execPath, [bin, root], { encoding: 'utf8' });
    const found = [...result.stderr.matchAll(/^(\S.*?):(\d+) {2}\[([\w-]+)\]/gm)].map(
      ([, file, line, rule]) => `${file}:${line} ${rule}`
    );
    return { ...result, found };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function expectFindings(files, expected) {
  const result = check(files);
  assert.deepEqual(result.found, expected, result.stderr);
  assert.equal(result.status, 1);
  assert.equal(result.stderr.match(/Fix: /g).length, expected.length, 'each finding says how to fix it');
}

function expectClean(files) {
  const result = check(files);
  assert.equal(result.stderr, '');
  assert.equal(result.status, 0);
}

test('a correct install passes', () => {
  expectClean({
    'src/components/Mount.tsx': MOUNT,
    'app/layout.tsx': `import { Mount } from '../src/components/Mount';\nexport default () => <body><Mount /></body>;`,
    'app/api/devnotes/[...slug]/route.ts': `import { createNextDevNotesHandler } from '${PKG}/next';\nexport const GET = createNextDevNotesHandler({ basePath: '/api/devnotes' });`,
    'pages/api/devnotes/[...slug].ts': `export default () => {};`,
    'app/globals.css': `@import "${PKG}/styles.css";`,
  });
});

test('page files under a devnotes route are found', () => {
  for (const file of [
    'app/devnotes/page.tsx',
    'app/admin/devnotes/page.tsx',
    'src/app/(admin)/devnotes-tasks/[id]/page.jsx',
    'app/@modal/(.)devnotes/page.mdx',
    'pages/devnotes.tsx',
    'src/pages/admin/devnotes/index.js',
  ]) {
    expectFindings({ [file]: 'export default () => null;' }, [`${file}:1 devnotes-page`]);
  }
});

test('React Router routes are found', () => {
  expectFindings(
    {
      'src/routes.tsx': [
        `const a = <Route path="/admin/devnotes" element={<Notes />} />;`,
        `const b = <Route element={<Notes />} path={'devnotes'} />;`,
        `const c = [{ path: 'devnotes/*', element: <Notes /> }];`,
      ].join('\n'),
    },
    ['src/routes.tsx:1 devnotes-page', 'src/routes.tsx:2 devnotes-page', 'src/routes.tsx:3 devnotes-page']
  );
});

test('links and menu entries are found', () => {
  expectFindings(
    {
      'src/Nav.tsx': [
        `const items = [`,
        `  { label: 'Orders', href: '/orders' },`,
        `  { label: 'DevNotes', href: '/admin/devnotes', restricted: true },`,
        `  { "label": "DevNotes", "path": "/devnotes" },`,
        `];`,
        `const a = <Link href="/admin/devnotes?tab=open">DevNotes</Link>;`,
        `const b = <NavLink className="x" to={\`/orgs/\${id}/devnotes\`}>Don't miss it</NavLink>;`,
      ].join('\n'),
    },
    [3, 4, 6, 7].map((line) => `src/Nav.tsx:${line} devnotes-nav`)
  );
});

test('embedded parts are found however they are imported', () => {
  const cases = {
    'named.tsx': [`import {\n  DevNotesProvider,\n  DevNotesTaskList as List,\n} from '${PKG}';`, 3],
    'types-first.tsx': [`export type A = { x: number }\nimport { DevNotesForm } from '${PKG}'`, 2],
    'namespace.tsx': [`import * as DN from '${PKG}';\nexport const X = () => <DN.DevNotesMenu />;`, 2],
    'required.js': [`const { DevNotesTaskListModal } = require('${PKG}');`, 1],
    'lazy.tsx': [`const L = lazy(() => import('${PKG}').then((m) => ({\n  default: m.DevNotesTaskList })));`, 2],
    'reexport.ts': [`export { DevNotesMenu } from '${PKG}';`, 1],
  };
  for (const [name, [source, line]] of Object.entries(cases)) {
    expectFindings({ [`src/${name}`]: source }, [`src/${name}:${line} embedded-ui`]);
  }
});

test('a second launcher is found, across files and import styles', () => {
  expectFindings(
    {
      'src/a.tsx': MOUNT,
      'src/b.tsx': `import { DevNotesButton as Bug } from '${PKG}';\nexport const B = () => <Bug />;`,
      'src/c.tsx': `const Launcher = dynamic<Props>(() => import('${PKG}').then((m) => m.DevNotesButton));\nexport const C = () => <Launcher />;`,
    },
    ['src/b.tsx:2 multiple-launchers', 'src/c.tsx:2 multiple-launchers']
  );
});

test('separate apps in one repository may each have a launcher', () => {
  expectClean({
    'apps/one/package.json': '{}', 'apps/one/src/a.tsx': MOUNT,
    'apps/two/package.json': '{}', 'apps/two/src/a.tsx': MOUNT,
  });
});

test('any position other than bottom-left is found', () => {
  const button = (attributes) => `import { DevNotesButton } from '${PKG}';\nexport const A = () => (\n  <DevNotesButton\n    onSettings={() => { if (a > b) open(); }}\n    ${attributes}\n  />\n);`;
  expectFindings({ 'src/a.tsx': button('position="bottom-right"') }, ['src/a.tsx:5 launcher-position']);
  expectFindings({ 'src/a.tsx': button('position={corner}') }, ['src/a.tsx:5 launcher-position']);
  expectClean({ 'src/a.tsx': button('position="bottom-left"') });
  expectClean({ 'src/a.tsx': button("position={'bottom-left'}") });
});

test('imports of package internals are found', () => {
  expectFindings({ 'src/a.ts': `import '${PKG}/dist/styles.css';` }, ['src/a.ts:1 dist-import']);
  expectFindings({ 'src/a.ts': `import x from '../node_modules/${PKG}/dist/index.mjs';` }, ['src/a.ts:1 dist-import']);
  expectFindings({ 'src/a.css': `/* note */\n@import "${PKG}/dist/styles.css";` }, ['src/a.css:2 dist-import']);
});

test('comments, tests, build output and look-alikes are ignored', () => {
  const bad = `import { DevNotesTaskList } from '${PKG}';\nexport default () => <a href="/devnotes">x</a>;`;
  expectClean({
    'node_modules/x/index.js': bad,
    'dist/index.js': bad,
    '.next/page.js': bad,
    'src/a.test.tsx': bad,
    'src/__tests__/b.tsx': bad,
    'src/comments.tsx': `// <Link href="/devnotes" />\n/* import { DevNotesMenu } from '${PKG}'; */\nconst a = <p>{/* <a href="/devnotes" /> */}</p>;\nconst re = /\\/*$/;\nconst path = '/devnotes';`,
    'src/strings.tsx': `const help = 'Do not use <DevNotesTaskList /> or href="/devnotes" here';`,
    'src/own.tsx': `import { DevNotesForm } from './DevNotesForm';\nexport const A = () => <DevNotesForm />;`,
    'src/types.ts': `import type { DevNotesUser } from '${PKG}';`,
    'src/links.tsx': [
      `const a = <a href="https://github.com/the-portland-company/devnotes">Source</a>;`,
      `const b = <a href="mailto:devnotes@example.com">Mail</a>;`,
      `const c = { path: '/api/devnotes', to: 'devnotes' };`,
      `const d = { path: './lib/devnotes' };`,
      `const e = <a href="#devnotes">Section</a>;`,
    ].join('\n'),
  });
});

test('an exception needs a reason and is always printed', () => {
  const files = { 'src/Nav.tsx': `const a = <a href="/devnotes">x</a>;` };
  const allow = (entry) => ({ ...files, 'devnotes-check.json': JSON.stringify({ allow: [entry] }) });

  const allowed = check(allow({ rule: 'devnotes-nav', file: './src/Nav.tsx', reason: 'Old bookmark page' }));
  assert.equal(allowed.status, 0, allowed.stderr);
  assert.match(allowed.stdout, /Exception: src\/Nav\.tsx \[devnotes-nav\] Old bookmark page/);

  const otherRule = check(allow({ rule: 'embedded-ui', file: 'src/Nav.tsx', reason: 'Wrong rule' }));
  assert.equal(otherRule.status, 1);
  assert.match(otherRule.stdout, /no longer needed/);

  for (const entry of [
    { rule: 'devnotes-nav', file: 'src/Nav.tsx' },
    { rule: 'devnotes-nav', file: 'src/Nav.tsx', reason: '   ' },
    { rule: 'nonsense', file: 'src/Nav.tsx', reason: 'x' },
  ]) {
    assert.equal(check(allow(entry)).status, 1);
  }
  assert.match(check(allow({ rule: 'devnotes-nav', file: 'src/Nav.tsx', reason: '' })).stderr, /non-empty "reason"/);
  assert.match(check({ ...files, 'devnotes-check.json': '{' }).stderr, /not valid JSON/);
});
