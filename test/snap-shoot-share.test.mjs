import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createNextDevNotesHandler, createSnapShootShareUploadHandler } from '../dist/server/next.mjs';
import * as deno from '../dist/server/deno.mjs';
import * as express from '../dist/server/express.mjs';

const BASE = 'https://snap-shoot-share-api.the-portland-company.workers.dev';
const MEGABYTE = 1024 * 1024;
const json = (body, status = 200) => new Response(JSON.stringify(body), { status });
const user = { id: 'u1', email: 'a@example.com' };

function uploadRequest(file, name = 'rec.webm') {
  const form = new FormData();
  form.append('file', file, name);
  return new Request('https://app.example/api/devnotes/attachments', { method: 'POST', body: form });
}

/** A fetch that records its calls and answers from a function. */
function fakeFetch(answer) {
  const calls = [];
  const fetch = async (url, init) => {
    calls.push({ url, init });
    return answer(url, init, calls.length);
  };
  return { fetch, calls };
}

const bigRecording = (size) => ({
  request: { formData: async () => ({ get: () => ({ size, type: 'video/webm', name: 'big.webm', slice: () => new Blob(['p']) }) }) },
});

test('it is exported from every server entry', () => {
  assert.equal(typeof deno.createSnapShootShareUploadHandler, 'function');
  assert.equal(typeof express.createSnapShootShareUploadHandler, 'function');
});

test('without a token it refuses and never calls the service', async () => {
  const { fetch, calls } = fakeFetch(() => json({}));
  const upload = createSnapShootShareUploadHandler({ token: undefined }, { fetch });
  await assert.rejects(upload({ user, request: uploadRequest(new Blob(['x'], { type: 'video/webm' })) }), /SSS_UPLOAD_TOKEN/);
  assert.equal(calls.length, 0);
});

test('a small recording is one POST and returns the watch address', async () => {
  const { fetch, calls } = fakeFetch(() => json({ key: 'u/c1/abc.webm' }));
  const upload = createSnapShootShareUploadHandler({ token: 'test-token' }, { fetch });
  const stored = await upload({ user, request: uploadRequest(new Blob(['abc'], { type: 'video/webm;codecs=vp9' })) });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, `${BASE}/upload?ext=webm`);
  assert.equal(calls[0].init.method, 'POST');
  assert.equal(calls[0].init.headers.Authorization, 'Bearer test-token');
  assert.equal(stored.url, `${BASE}/watch/u/c1/abc.webm`);
  assert.equal(stored.embedUrl, `${BASE}/e/u/c1/abc.webm`);
  assert.equal(stored.storage_provider, 'sss');
  assert.equal(stored.name, 'rec.webm');
});

test('a screenshot returns the signed link the service gives', async () => {
  const { fetch } = fakeFetch(() => json({ key: 'u/c1/a.png', url: 'https://signed.example/a.png' }));
  const upload = createSnapShootShareUploadHandler({ token: 't' }, { fetch });
  const stored = await upload({ user, request: uploadRequest(new Blob(['a'], { type: 'image/png' }), 'a.png') });
  assert.equal(stored.url, 'https://signed.example/a.png');
  assert.equal(stored.type, 'screenshot');
});

test('baseUrl is honoured and trailing slashes are trimmed', async () => {
  const { fetch } = fakeFetch(() => json({ key: 'u/c1/a.mp4' }));
  const upload = createSnapShootShareUploadHandler({ token: 't', baseUrl: 'https://sss.test//' }, { fetch });
  const stored = await upload({ user, request: uploadRequest(new Blob(['a'], { type: 'video/mp4' }), 'a.mp4') });
  assert.equal(stored.url, 'https://sss.test/watch/u/c1/a.mp4');
});

test('a recording over 80 MB is uploaded in 32 MB parts', async () => {
  const size = 80 * MEGABYTE + 1;
  const { fetch, calls } = fakeFetch((url) =>
    url.includes('/create') ? json({ key: 'u/c1/big.webm', uploadId: 'up1' })
      : url.includes('/part') ? json({ etag: 'e' })
        : json({ key: 'u/c1/big.webm' })
  );
  const upload = createSnapShootShareUploadHandler({ token: 't' }, { fetch });
  const stored = await upload({ user, ...bigRecording(size) });
  assert.match(calls[0].url, /multipart\/create\?ext=webm$/);
  assert.equal(calls[0].init.headers['X-Total-Bytes'], String(size));
  assert.equal(calls.filter((call) => call.url.includes('/part')).length, 3);
  assert.deepEqual(JSON.parse(calls.at(-1).init.body).parts.map((part) => part.partNumber), [1, 2, 3]);
  assert.equal(stored.url, `${BASE}/watch/u/c1/big.webm`);
});

test('a failed part aborts the upload and reports the original error', async () => {
  const { fetch, calls } = fakeFetch((url, init) =>
    url.includes('/create') ? json({ key: 'k', uploadId: 'up1' })
      : init.method === 'DELETE' ? json({}) : json({ error: 'disk full' }, 500)
  );
  const upload = createSnapShootShareUploadHandler({ token: 't' }, { fetch });
  await assert.rejects(upload({ user, ...bigRecording(90 * MEGABYTE) }), /upload part failed \(500: disk full\)/);
  assert.equal(calls.at(-1).init.method, 'DELETE');
  assert.match(calls.at(-1).url, /key=k&uploadId=up1$/);
});

test('service errors become readable messages', async () => {
  for (const [status, message] of [[401, /rejected the upload token/], [402, /credits are exhausted/], [413, /too large/], [500, /upload failed \(500\)/]]) {
    const { fetch } = fakeFetch(() => json({}, status));
    const upload = createSnapShootShareUploadHandler({ token: 't' }, { fetch });
    await assert.rejects(upload({ user, request: uploadRequest(new Blob(['a'], { type: 'video/webm' })) }), message);
  }
});

test('unsupported, empty and oversized files are refused before any upload', async () => {
  const { fetch, calls } = fakeFetch(() => json({}));
  const upload = createSnapShootShareUploadHandler({ token: 't' }, { fetch });
  const send = (parts, type) => upload({ user, request: uploadRequest(new Blob(parts, { type })) });
  await assert.rejects(send(['x'], 'text/plain'), /Unsupported/);
  await assert.rejects(send([], 'video/webm'), /empty/);
  await assert.rejects(send([new Uint8Array(10 * MEGABYTE + 1)], 'image/png'), /max 10 MB/);
  await assert.rejects(upload({ user, ...bigRecording(150 * MEGABYTE + 1) }), /max 150 MB/);
  await assert.rejects(
    upload({ user, request: { headers: new Headers({ 'content-length': String(200 * MEGABYTE) }), formData: () => assert.fail('must not buffer the body') } }),
    /max 150 MB/
  );
  assert.equal(calls.length, 0);
});

test('capabilities describe the storage without leaking the token', async () => {
  const capabilities = async (uploadAttachment) => {
    const handler = createNextDevNotesHandler({
      getCurrentUser: () => user,
      forge: { baseUrl: 'https://forge.example', pat: 'p' },
      uploadAttachment,
    });
    const text = await (await handler(new Request('https://app.example/api/devnotes/capabilities'))).text();
    assert.doesNotMatch(text, /secret-token/);
    return JSON.parse(text);
  };

  const connected = await capabilities(createSnapShootShareUploadHandler({ token: 'secret-token' }));
  assert.equal(connected.attachments, true);
  assert.deepEqual(connected.attachmentStorage, { provider: 'snap-shoot-share', configured: true });

  const missing = await capabilities(createSnapShootShareUploadHandler({ token: '' }));
  assert.equal(missing.attachments, false);
  assert.deepEqual(missing.attachmentStorage, { provider: 'snap-shoot-share', configured: false });

  const custom = await capabilities(async () => ({ name: 'a', url: 'https://a' }));
  assert.equal(custom.attachments, true);
  assert.deepEqual(custom.attachmentStorage, { provider: 'custom', configured: true });
});

test('the Express handler passes an uploaded file through', async () => {
  const { fetch } = fakeFetch(async (_url, init) => {
    assert.equal(await init.body.text(), 'video bytes');
    return json({ key: 'u/c1/a.webm' });
  });
  const handler = express.createExpressDevNotesHandler({
    getCurrentUser: () => user,
    forge: { baseUrl: 'https://forge.example', pat: 'p' },
    uploadAttachment: createSnapShootShareUploadHandler({ token: 't' }, { fetch }),
  });
  const server = http.createServer((req, res) => {
    res.status = (code) => { res.statusCode = code; return res; };
    res.send = (body) => res.end(body);
    handler(req, res, (error) => res.status(500).send(String(error)));
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    const form = new FormData();
    form.append('file', new Blob(['video bytes'], { type: 'video/webm' }), 'a.webm');
    const response = await globalThis.fetch(`http://127.0.0.1:${server.address().port}/api/devnotes/attachments`, { method: 'POST', body: form });
    assert.equal(response.status, 200, await response.clone().text());
    assert.equal((await response.json()).attachment.url, `${BASE}/watch/u/c1/a.webm`);
  } finally {
    server.close();
  }
});

test('a new report keeps its app identity and http(s) attachment links in Forge', async () => {
  let saved = null;
  const handler = createNextDevNotesHandler({
    getCurrentUser: () => user,
    forge: { baseUrl: 'https://forge.example', pat: 'p', projectName: 'Shop' },
    fetch: async (url, init = {}) => {
      const { pathname } = new URL(url);
      if (pathname === '/api/mobile/bootstrap') return json({ data: { bootstrap: { projects: [{ id: 'p1', name: 'Shop' }] } } });
      if (pathname === '/api/mobile/tasks' && init.method === 'POST') {
        saved = JSON.parse(init.body);
        return json({ data: { task: { id: 'task-1' } } }, 201);
      }
      if (pathname === '/api/mobile/tasks') return json({ data: [] });
      return json({ data: init.method === 'POST' ? { id: 'c1' } : [] });
    },
  });
  const response = await handler(
    new Request('https://app.example/api/devnotes/tasks', {
      method: 'POST',
      body: JSON.stringify({
        title: 'Broken',
        description: 'x',
        capture_context: { path: '/orders', app: { name: 'Shop' } },
        attachments: [
          { name: 'a.webm', url: 'https://sss.test/watch/a.webm', type: 'recording' },
          { name: 'bad', url: 'javascript:alert(1)' },
        ],
      }),
    })
  );
  assert.equal(response.status, 200, await response.clone().text());
  const report = await response.json();
  const encoded = saved.devnotes_meta.slice('[DEVNOTES_META:'.length, -1);
  const meta = JSON.parse(Buffer.from(encoded, 'base64').toString('utf8'));
  assert.equal(meta.capture_context.app.name, 'Shop');
  assert.deepEqual(meta.attachments.map((item) => item.url), ['https://sss.test/watch/a.webm']);
  assert.deepEqual(report.attachments, meta.attachments);
});
