import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const run = (name, cwd) => {
  const result = spawnSync(process.execPath, [join(packageRoot, 'bin', name)], { cwd, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr + result.stdout);
  return result.stdout;
};

function inHost(files, body) {
  const root = mkdtempSync(join(tmpdir(), 'devnotes-setup-'));
  const read = (name) => readFileSync(join(root, name), 'utf8');
  try {
    for (const [name, content] of Object.entries(files)) {
      mkdirSync(dirname(join(root, name)), { recursive: true });
      writeFileSync(join(root, name), content);
    }
    body({ root, read, has: (name) => existsSync(join(root, name)) });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

/** Every file under a folder with its content. */
function snapshot(root, folder = root, found = {}) {
  for (const name of readdirSync(folder)) {
    const full = join(folder, name);
    if (statSync(full).isDirectory()) snapshot(root, full, found);
    else found[relative(root, full)] = readFileSync(full, 'utf8');
  }
  return found;
}

const NEXT = `{\n    "name": "host",\n    "scripts": { "build": "next build" },\n    "dependencies": { "next": "15.0.0" }\n}\n`;

test('a Next.js install passes the check, and running setup again changes nothing', () => {
  inHost({ 'package.json': NEXT, 'src/app/layout.tsx': 'export default () => null;' }, ({ root, read, has }) => {
    const output = run('setup.js', root);
    assert.match(output, /"build": "devnotes-check && next build"/);
    assert.ok(has('src/app/api/devnotes/[...slug]/route.ts'));
    assert.match(read('src/app/api/devnotes/[...slug]/route.ts'), /SSS_UPLOAD_TOKEN[\s\S]*SSS_BASE_URL/);
    assert.match(read('src/components/DevNotesRoot.tsx'), /dynamic\(\(\) => import\('\.\/DevNotesMount'\), \{ ssr: false \}\)/);
    assert.equal(JSON.parse(read('package.json')).scripts['devnotes:check'], 'devnotes-check');
    assert.match(read('package.json'), /^ {4}"name"/m, 'keeps the indentation');
    assert.match(read('AGENTS.md'), /node_modules\/@the-portland-company\/devnotes\/CHARTER\.md/);
    run('check.js', root);

    const before = snapshot(root);
    run('setup.js', root);
    assert.deepEqual(snapshot(root), before);
  });
});

test('a server React install passes the check', () => {
  inHost({ 'package.json': '{ "dependencies": { "express": "5.0.0" } }' }, ({ root, read, has }) => {
    run('setup.js', root);
    assert.ok(has('src/server/devnotesProxy.ts'));
    assert.match(read('src/components/DevNotesRoot.tsx'), /lazy\(/);
    run('check.js', root);
  });
});

test('existing files, scripts and notes are kept', () => {
  const files = {
    'package.json': '{ "scripts": { "devnotes:check": "custom" }, "dependencies": { "next": "15" } }',
    'app/api/devnotes/[...slug]/route.ts': '// mine',
    'src/components/DevNotesRoot.tsx': '// mine too',
    'AGENTS.md': '# House rules\n\nBe kind.\n',
  };
  inHost(files, ({ root, read }) => {
    run('setup.js', root);
    assert.equal(read('package.json'), files['package.json']);
    assert.equal(read('app/api/devnotes/[...slug]/route.ts'), '// mine');
    assert.equal(read('src/components/DevNotesRoot.tsx'), '// mine too');
    assert.ok(read('AGENTS.md').startsWith(files['AGENTS.md']));

    // An outdated note is refreshed in place, leaving the text around it alone.
    writeFileSync(join(root, 'AGENTS.md'), 'Before\n<!-- devnotes:start -->\nold\n<!-- devnotes:end -->\nAfter\n');
    run('setup.js', root);
    assert.match(read('AGENTS.md'), /^Before\n<!-- devnotes:start -->\n## DevNotes[\s\S]*<!-- devnotes:end -->\nAfter\n$/);
  });
});

test('an app that already has a launcher does not get a second one', () => {
  inHost(
    {
      'package.json': NEXT,
      'src/Old.tsx': `import { DevNotesButton } from '@the-portland-company/devnotes';\nexport const A = () => <DevNotesButton />;`,
    },
    ({ root, has }) => {
      assert.match(run('setup.js', root), /Found a launcher at src\/Old\.tsx:2/);
      assert.equal(has('src/components/DevNotesMount.tsx'), false);
      run('check.js', root);
    }
  );
});

test('the templates have no placeholders and type-check against the package', () => {
  const folder = join(packageRoot, 'templates');
  const files = readdirSync(folder).map((name) => join(folder, name));
  for (const file of files) assert.doesNotMatch(readFileSync(file, 'utf8'), /%%|position=/, file);

  const entry = (name) => [join(packageRoot, 'dist', name)];
  const program = ts.createProgram(files, {
    noEmit: true,
    strict: true,
    skipLibCheck: true,
    jsx: ts.JsxEmit.ReactJSX,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2022,
    types: ['node'],
    paths: {
      '@the-portland-company/devnotes': entry('index.d.ts'),
      '@the-portland-company/devnotes/next': entry('server/next.d.ts'),
      '@the-portland-company/devnotes/express': entry('server/express.d.ts'),
    },
  });
  const problems = ts
    .getPreEmitDiagnostics(program)
    .map((item) => `${item.file?.fileName}: ${ts.flattenDiagnosticMessageText(item.messageText, '\n')}`)
    // Next.js is the host's dependency, not ours, and CSS is the bundler's job.
    .filter((message) => !/'next\/dynamic'|styles\.css'/.test(message));
  assert.deepEqual(problems, []);
});
