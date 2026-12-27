#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { checkProject } = require('./check');

const BOLD = '\x1b[1m';
const GREEN = '\x1b[32m';
const CYAN = '\x1b[36m';
const YELLOW = '\x1b[33m';
const RESET = '\x1b[0m';

const TEMPLATES = path.join(__dirname, '..', 'templates');
const CHARTER = 'node_modules/@the-portland-company/devnotes/CHARTER.md';
const NOTE_START = '<!-- devnotes:start -->';
const NOTE_END = '<!-- devnotes:end -->';
const AGENTS_NOTE = `${NOTE_START}
## DevNotes

DevNotes is a self-contained feedback overlay from npm that sits on top of this app. It is never part of this app. Before touching it, read \`${CHARTER}\`. If a request conflicts with that charter, stop and tell the human.

- Mount \`<DevNotesButton />\` once, at the application root, and load it only for authorized reporters.
- Do not add a DevNotes page, route, tab, menu item or link, and do not place its components in this app's pages.
- The only server code is the \`/api/devnotes\` endpoint, which holds the credentials. Never send them to the browser.
- If DevNotes lacks something, add it to the package, not to this app.
- \`npm run devnotes:check\` must pass.
${NOTE_END}`;

function log(message) {
  console.log(message);
}

function ok(message) {
  log(`${GREEN}✓${RESET} ${message}`);
}

function warn(message) {
  log(`${YELLOW}⚠${RESET} ${message}`);
}

function title(message) {
  log(`\n${BOLD}${CYAN}${message}${RESET}`);
}

function readText(filePath) {
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : null;
}

function readPackage(projectRoot) {
  try {
    return JSON.parse(readText(path.join(projectRoot, 'package.json')));
  } catch {
    return null;
  }
}

function detectProject(pkg) {
  const deps = { ...(pkg?.dependencies || {}), ...(pkg?.devDependencies || {}) };
  if (deps.next) return 'next';
  if (deps.express || deps.fastify || deps.koa || deps.hono) return 'server-react';
  return 'unknown';
}

function copyTemplate(projectRoot, templateName, destination) {
  const target = path.join(projectRoot, destination);
  if (fs.existsSync(target)) {
    warn(`Skipped existing file: ${destination}`);
    return;
  }
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(path.join(TEMPLATES, templateName), target);
  ok(`Created ${destination}`);
}

/** Next.js reads routes from `src/app` or `app`, never both. */
function nextAppFolder(projectRoot) {
  const has = (folder) => fs.existsSync(path.join(projectRoot, folder));
  if (has('app')) return 'app';
  return has('src/app') || has('src/pages') ? 'src/app' : 'app';
}

function addCheckScript(projectRoot, pkg) {
  if (!pkg) {
    warn('No readable package.json here. Add this script yourself: "devnotes:check": "devnotes-check"');
    return;
  }
  if (pkg.scripts?.['devnotes:check']) {
    ok('package.json already has the devnotes:check script');
    return;
  }
  const file = path.join(projectRoot, 'package.json');
  const text = readText(file);
  const indent = /^([ \t]+)"/m.exec(text)?.[1] || '  ';
  const next = { ...pkg, scripts: { ...pkg.scripts, 'devnotes:check': 'devnotes-check' } };
  fs.writeFileSync(file, JSON.stringify(next, null, indent) + (text.endsWith('\n') ? '\n' : ''));
  ok('Added the devnotes:check script to package.json');
}

function addAgentsNote(projectRoot) {
  const file = path.join(projectRoot, 'AGENTS.md');
  const text = readText(file);
  if (text === null) {
    fs.writeFileSync(file, `# Agent instructions\n\n${AGENTS_NOTE}\n`);
    ok('Created AGENTS.md with the DevNotes note');
    return;
  }
  const start = text.indexOf(NOTE_START);
  const end = text.indexOf(NOTE_END);
  if (start === -1 && end === -1) {
    const gap = text === '' || text.endsWith('\n\n') ? '' : text.endsWith('\n') ? '\n' : '\n\n';
    fs.writeFileSync(file, `${text}${gap}${AGENTS_NOTE}\n`);
    ok('Added the DevNotes note to AGENTS.md');
    return;
  }
  if (start === -1 || end < start) {
    warn(`AGENTS.md has only part of the DevNotes note. Remove the stray marker and run setup again.`);
    return;
  }
  const next = text.slice(0, start) + AGENTS_NOTE + text.slice(end + NOTE_END.length);
  if (next === text) {
    ok('AGENTS.md already has the DevNotes note');
    return;
  }
  fs.writeFileSync(file, next);
  ok('Updated the DevNotes note in AGENTS.md');
}

function main() {
  const projectRoot = process.cwd();
  const pkg = readPackage(projectRoot);
  const projectType = detectProject(pkg);

  title('@the-portland-company/devnotes setup');
  log(`Detected project type: ${BOLD}${projectType}${RESET}`);

  if (projectType === 'unknown') {
    warn('Could not detect Next.js or a server-capable React app.');
    warn('Copy the templates manually from node_modules/@the-portland-company/devnotes/templates.');
  } else {
    if (projectType === 'next') {
      copyTemplate(
        projectRoot,
        'NextDevNotesRoute.ts',
        `${nextAppFolder(projectRoot)}/api/devnotes/[...slug]/route.ts`
      );
    } else {
      copyTemplate(projectRoot, 'ExpressDevNotesProxy.ts', 'src/server/devnotesProxy.ts');
    }

    // A second launcher would break the charter, so leave an existing one alone.
    const [existing] = checkProject(projectRoot).launchers;
    if (existing) {
      warn(`Found a launcher at ${existing.file}:${existing.line}, so none was added.`);
    } else {
      copyTemplate(projectRoot, 'DevNotesMount.tsx', 'src/components/DevNotesMount.tsx');
      copyTemplate(
        projectRoot,
        projectType === 'next' ? 'NextDevNotesRoot.tsx' : 'DevNotesRoot.tsx',
        'src/components/DevNotesRoot.tsx'
      );
    }
  }

  addCheckScript(projectRoot, pkg);
  addAgentsNote(projectRoot);

  title('Finish the install');
  log(
    projectType === 'next'
      ? '1. Render `<DevNotesRoot />` once in the root layout, just before `</body>`. It wraps nothing.'
      : '1. Render `<DevNotesRoot />` once, beside your root component. It wraps nothing.'
  );
  log('2. In `DevNotesRoot.tsx`, return the signed-in person only if they may report.');
  log('3. In the `/api/devnotes` endpoint, make `getCurrentUser` check the same thing. Until then it refuses everyone.');
  log('4. Set these on the server: `FOCUS_FORGE_BASE_URL`, `FOCUS_FORGE_PAT`, `FOCUS_FORGE_PROJECT_NAME`,');
  log('   and `SSS_UPLOAD_TOKEN` (optional `SSS_BASE_URL`) for screenshots and recordings.');
  log('5. Add the check to your build, so a wrong install fails it. In package.json:');
  log(`   "build": "devnotes-check && ${pkg?.scripts?.build || 'your build command'}"`);
  log(`\nThe rules: ${CHARTER}`);
}

main();
