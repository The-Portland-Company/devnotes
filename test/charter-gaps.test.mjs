import test from 'node:test';
import assert from 'node:assert/strict';
import { createNextDevNotesHandler, createNextDevNotesProxy } from '../dist/server/next.mjs';

const PAT = 'forge-credential-wxyz';
const KINDS = ['Bug', 'Feature Request', 'General Feedback', 'Revision Request'];
const json = (body, status = 200) => new Response(JSON.stringify(body), { status });
const meta = (value) => `[DEVNOTES_META:${Buffer.from(JSON.stringify(value)).toString('base64')}]`;
const typeComment = (id, name) => ({ id, content: meta({ kind: 'report_type', name, is_default: true }) });
const listComment = { id: 'l1', content: meta({ kind: 'task_list', name: 'General', is_default: true }) };

/** A handler on a small in-memory Forge project. */
function createHost({ comments = [], tasks = [], projects = [{ id: 'p1', name: 'Shop' }] } = {}) {
  const writes = [];
  const handler = createNextDevNotesHandler({
    getCurrentUser: () => ({ id: 'u1', email: 'a@example.com' }),
    forge: { baseUrl: 'https://forge.example', pat: PAT, projectName: 'Shop' },
    fetch: async (url, init = {}) => {
      const { pathname } = new URL(url);
      const method = init.method || 'GET';
      if (pathname === '/api/mobile/bootstrap') return projects ? json({ data: { bootstrap: { projects } } }) : json({ error: 'down' }, 500);
      if (method !== 'GET') {
        const body = init.body ? JSON.parse(init.body) : null;
        writes.push({ method, pathname, body });
        const created = { ...body, id: `c${writes.length}` };
        comments.push(created);
        return json({ data: created });
      }
      return json({ data: pathname === '/api/mobile/tasks' ? tasks : comments });
    },
  });
  const call = (path, method = 'GET', body) =>
    handler(new Request(`https://app.example/api/devnotes/${path}`, { method, body: body && JSON.stringify(body) }));
  return { call, writes };
}

test('no part of the Forge credential is in any connection response', async () => {
  for (const options of [{}, { projects: [] }, { projects: null }]) {
    const text = await (await createHost(options).call('app-link')).text();
    assert.match(text, /"linked":true/);
    assert.doesNotMatch(text, /tokenLast4|wxyz/);
  }
  const status = { linked: true, projectName: 'Shop', tokenLast4: 'wxyz', linkedAt: null };
  const proxy = createNextDevNotesProxy({
    getCapabilities: async () => ({}), listReports: async () => [],
    getAppLinkStatus: async () => status, linkApp: async () => status,
  });
  for (const method of ['GET', 'POST']) {
    const response = await proxy(new Request('https://app.example/api/devnotes/app-link', { method }), { params: { slug: ['app-link'] } });
    assert.deepEqual(await response.json(), { linked: true, projectName: 'Shop', linkedAt: null });
  }
});

test('a new project starts with the four charter kinds', async () => {
  const { call } = createHost();
  const types = await (await call('task-types')).json();
  assert.deepEqual(types.map((type) => type.name), KINDS);
  assert.ok(types.every((type) => type.is_default && !type.id.startsWith('preset:')));
});

test('an existing project keeps its types and saved reports, and gains the missing kinds without a write', async () => {
  const { call, writes } = createHost({
    comments: [listComment, typeComment('t1', 'Bug'), typeComment('t2', 'UI Issue'), typeComment('t3', 'feature request')],
    tasks: [{ id: 'task-1', name: 'Old', devnotes_meta: meta({ kind: 'report', types: ['t2'], page_url: '/a' }) }],
  });
  const types = await (await call('task-types')).json();
  assert.deepEqual(types.map((type) => [type.id, type.name]), [
    ['t1', 'Bug'], ['t3', 'feature request'], ['preset:general-feedback', 'General Feedback'],
    ['preset:revision-request', 'Revision Request'], ['t2', 'UI Issue'],
  ]);
  assert.deepEqual((await (await call('tasks')).json())[0].types, ['t2']);

  // Adding a kind that is already offered returns it; deleting it is refused.
  assert.equal((await (await call('task-types', 'POST', { name: 'revision request' })).json()).id, 'preset:revision-request');
  assert.equal((await call('task-types/preset%3Arevision-request', 'DELETE')).status, 400);
  assert.deepEqual(writes, []);
});
