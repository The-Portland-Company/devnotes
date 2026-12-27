import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

// React checks for a DOM when it loads, so the page has to exist first.
const { window } = new JSDOM('<!doctype html><body><div id="app"></div></body>', {
  url: 'https://host.example/orders?tab=open',
  pretendToBeVisual: true,
});
window.document.body.style.fontFamily = 'Comic Sans MS';
for (const key of ['window', 'document', 'localStorage', 'HTMLElement', 'HTMLInputElement', 'HTMLTextAreaElement', 'HTMLSelectElement', 'MutationObserver', 'Node']) {
  globalThis[key] = key === 'window' ? window : window[key];
}
Object.defineProperty(globalThis, 'navigator', { value: window.navigator, configurable: true });
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const require = createRequire(import.meta.url);
const React = require('react');
const { createRoot } = require('react-dom/client');
const { act } = React;
const { DevNotesButton, DevNotesProvider, DevNotesTaskList, buildCaptureContext, normalizePageUrl } = require('../dist/index.js');

const TASK = {
  id: 'task-1', title: 'Broken total', status: 'Open', severity: 'High', types: [], page_url: '/orders',
  x_position: 10, y_position: 10, description: 'Wrong sum', created_by: 'u1', assigned_to: null,
  created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z',
};

function createAdapter(overrides = {}) {
  return {
    getForgeStatus: () => null,
    fetchTasks: async () => [TASK],
    fetchTaskTypes: async () => [{ id: 't1', name: 'Bug' }],
    createTaskType: async (name) => ({ id: 't2', name }),
    fetchTaskLists: async () => [{ id: 'l1', name: 'General', is_default: true }],
    fetchCollaborators: async () => [],
    fetchProfiles: async () => [],
    fetchUnreadCounts: async () => ({}),
    fetchMessages: async () => [],
    fetchCapabilities: async () => ({
      ai: false,
      appLink: true,
      appLinkManagedBy: 'server',
      attachments: true,
      attachmentStorage: { provider: 'snap-shoot-share', configured: true },
    }),
    getAppLinkStatus: async () => ({ linked: true, projectName: 'Shop', projectMatched: true, tokenLast4: 'zz99', linkedAt: null }),
    unlinkApp: async () => {},
    ...overrides,
  };
}

let reactRoot = null;
async function mount({ button = {}, config = {}, adapter = createAdapter(), child } = {}) {
  reactRoot = createRoot(document.getElementById('app'));
  const user = { id: 'u1', email: 'a@example.com' };
  await act(async () => {
    reactRoot.render(
      React.createElement(
        DevNotesProvider,
        { adapter, user, config },
        child ?? React.createElement(DevNotesButton, button)
      )
    );
  });
}

afterEach(async () => {
  await act(async () => reactRoot?.unmount());
  reactRoot = null;
  localStorage.clear();
  window.innerWidth = 1024;
  window.innerHeight = 768;
});

// Use assert.ok for elements: printing one in a failed assert.equal exhausts memory.
const $ = (selector) => document.querySelector(selector);
const launcher = () => $('[data-devnotes-launcher]');
const launcherButton = () => $('[data-devnotes-launcher-button]');
const handle = () => $('[data-devnotes-launcher-handle]');
const dialog = () => $('[role="dialog"]');
const place = () => ({ left: launcher().style.left, bottom: launcher().style.bottom });
const tab = (name) => [...document.querySelectorAll('[role="tab"]')].find((item) => item.textContent === name);
const buttonNamed = (name) => [...document.querySelectorAll('button')].find((item) => item.textContent.trim() === name);

// jsdom has no PointerEvent.
class PointerEvent extends window.MouseEvent {
  constructor(type, init) {
    super(type, init);
    this.pointerId = init.pointerId;
  }
}

const click = (element) => act(async () => element.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true })));
const press = (element, key) => act(async () => element.dispatchEvent(new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })));
const pointer = (element, type, x, y) =>
  act(async () =>
    element.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, button: 0, clientX: x, clientY: y }))
  );
async function drag(element, dx, dy) {
  await pointer(element, 'pointerdown', 100, 700);
  await pointer(element, 'pointermove', 100 + dx, 700 + dy);
  await pointer(element, 'pointerup', 100 + dx, 700 + dy);
}

test('the launcher starts in the lower left, and position is ignored with one warning', async () => {
  const warnings = [];
  const original = console.warn;
  console.warn = (message) => warnings.push(message);
  try {
    await mount({ button: { position: 'top-right' } });
    assert.deepEqual(place(), { left: '16px', bottom: '16px' });
    assert.equal(launcher().style.right, '');
    assert.equal(launcher().style.top, '');
    await act(async () => reactRoot.unmount());
    await mount({ button: { position: 'top-right' } });
  } finally {
    console.warn = original;
  }
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /lower left/);
});

test('everything is drawn in the DevNotes layer, which keeps its own look', async () => {
  await mount();
  const layer = $('[data-devnotes-layer]');
  assert.equal(document.getElementById('app').innerHTML, '');
  assert.ok(layer.parentElement === document.documentElement);
  assert.ok(layer.contains(launcher()));
  assert.equal(layer.style.fontFamily, '');
  assert.equal(launcherButton().getAttribute('aria-label'), 'DevNotes');
  assert.ok(parseInt(launcherButton().style.width, 10) >= 40);
});

test('dragging moves the launcher, is remembered, and is not a click', async () => {
  await mount();
  await drag(launcherButton(), 200, -100);
  assert.deepEqual(place(), { left: '216px', bottom: '116px' });
  await click(launcherButton());
  assert.ok(!dialog(), 'the click that ends a drag does not open the panel');
  assert.deepEqual(JSON.parse(localStorage.getItem('devnotes_launcher_position')), { left: 216, bottom: 116 });

  await pointer(launcherButton(), 'pointerdown', 220, 600);
  await pointer(launcherButton(), 'pointerup', 221, 601);
  await click(launcherButton());
  assert.ok(dialog(), 'a new press does');

  await act(async () => reactRoot.unmount());
  await mount();
  assert.deepEqual(place(), { left: '216px', bottom: '116px' });
});

test('the launcher stays inside the window, and a small window does not change the choice', async () => {
  await mount({ config: { storagePrefix: 'shop' } });
  await drag(handle(), 5000, -5000);
  assert.deepEqual(place(), { left: '964px', bottom: '708px' });

  window.innerWidth = 400;
  window.innerHeight = 300;
  await act(async () => window.dispatchEvent(new window.Event('resize')));
  assert.deepEqual(place(), { left: '340px', bottom: '240px' });
  assert.equal(JSON.parse(localStorage.getItem('shop_launcher_position')).left, 964);
});

test('the drag handle appears on focus and moves with the arrow keys', async () => {
  await mount();
  assert.equal(handle().style.opacity, '0');
  await act(async () => handle().focus());
  assert.equal(handle().style.opacity, '1');
  await press(handle(), 'ArrowRight');
  await press(handle(), 'ArrowUp');
  assert.deepEqual(place(), { left: '32px', bottom: '32px' });
});

test('blocked browser storage does not break the launcher', async () => {
  const blocked = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); }, removeItem() { throw new Error('blocked'); } };
  const original = globalThis.localStorage;
  globalThis.localStorage = blocked;
  try {
    await mount();
    await drag(launcherButton(), 50, 0);
    assert.equal(place().left, '66px');
  } finally {
    globalThis.localStorage = original;
  }
});

test('the panel is a labelled dialog with four keyboard-operable tabs', async () => {
  await mount();
  await click(launcherButton());
  assert.equal(dialog().getAttribute('aria-modal'), 'true');
  assert.deepEqual([...document.querySelectorAll('[role="tab"]')].map((item) => item.textContent), ['Report', 'Tasks', 'About', 'Settings']);
  assert.ok(document.activeElement === tab('Report'));

  await press(tab('Report'), 'ArrowRight');
  assert.equal(tab('Tasks').getAttribute('aria-selected'), 'true');
  assert.ok(document.activeElement === tab('Tasks'));
  assert.equal($('[role="tabpanel"]').getAttribute('aria-labelledby'), tab('Tasks').id);
  assert.match(dialog().textContent, /Broken total/);

  await press(document.body, 'Escape');
  assert.ok(!dialog());
  assert.ok(document.activeElement === launcherButton());
});

test('Escape leaves an open report before it closes the panel', async () => {
  await mount();
  await click(launcherButton());
  await click(tab('Tasks'));
  await click([...document.querySelectorAll('td')].find((cell) => cell.textContent.includes('Broken total')));
  assert.ok(!document.querySelector('table'));
  await press(document.body, 'Escape');
  assert.ok(document.querySelector('table'), 'back to the list');
  await press(document.body, 'Escape');
  assert.ok(!dialog());
});

test('Report starts marker placing, and the launcher cancels it', async () => {
  document.body.style.cursor = 'help';
  await mount();
  await click(launcherButton());
  await click(buttonNamed('Place a marker'));
  assert.ok(!dialog());
  assert.equal(document.body.style.cursor, 'crosshair');
  await click(launcherButton());
  assert.ok(!dialog(), 'cancelling does not open the panel');
  assert.equal(document.body.style.cursor, 'help', 'the host cursor is restored');
  document.body.style.cursor = '';
});

test('Report offers user story recording only when the host enables it', async () => {
  await mount({ config: { onCreateUserStory: async () => ({}) } });
  await click(launcherButton());
  await click(buttonNamed('Start recording'));
  const hud = $('[data-devnotes-recorder]');
  assert.match(hud.textContent, /Recording test case/);
  assert.ok($('[data-devnotes-layer]').contains(hud));
});

test('About shows the app identity and links only http(s) addresses', async () => {
  await mount({
    config: { app: { name: 'Shop', description: 'Orders', url: 'https://shop.example', repositoryUrl: 'javascript:alert(1)' } },
  });
  await click(launcherButton());
  await click(tab('About'));
  assert.match(dialog().textContent, /Shop/);
  assert.match(dialog().textContent, /does not collect/);
  const links = [...dialog().querySelectorAll('a')].map((link) => link.getAttribute('href'));
  assert.deepEqual(links, ['https://shop.example/']);
});

test('Settings shows both connections, no credential, and no field to type one', async () => {
  await mount();
  await click(launcherButton());
  await click(tab('Settings'));
  const text = dialog().textContent;
  assert.match(text, /Reports go to "Shop"/);
  assert.match(text, /Snap Shoot Share\s*Connected/);
  assert.match(text, /set on the server/);
  assert.doesNotMatch(text, /zz99/);
  assert.ok(!dialog().querySelector('input'));
  assert.ok(!buttonNamed('Unlink'), 'the built-in server cannot be unlinked');
  assert.deepEqual(
    [...document.querySelectorAll('[role="switch"]')].map((item) => item.textContent),
    ['Show Tasks Always', 'Hide Resolved/Closed', 'Show Step Dots']
  );
});

test('Settings reports missing connections, and unlinks a backend that supports it', async () => {
  let unlinked = 0;
  await mount({
    adapter: createAdapter({
      fetchCapabilities: async () => ({ ai: false, appLink: true, attachments: false, attachmentStorage: { provider: 'snap-shoot-share', configured: false } }),
      unlinkApp: async () => { unlinked += 1; },
      getAppLinkStatus: async () => ({ linked: unlinked === 0, projectName: null, tokenLast4: null, linkedAt: null }),
    }),
  });
  await click(launcherButton());
  await click(tab('Settings'));
  assert.match(dialog().textContent, /Screenshots and recordings are turned off/);
  await click(buttonNamed('Unlink'));
  assert.equal(unlinked, 0, 'asks first');
  await click(buttonNamed('Unlink Focus: Forge'));
  assert.equal(unlinked, 1);
  assert.match(dialog().textContent, /Reports cannot be saved yet/);
});

test('Settings resets the launcher and still calls the host onSettings', async () => {
  let opened = 0;
  localStorage.setItem('devnotes_launcher_position', '{"left":300,"bottom":200}');
  await mount({ button: { onSettings: () => { opened += 1; } } });
  assert.equal(place().left, '300px');
  await click(launcherButton());
  await click(tab('Settings'));
  await click(buttonNamed('Reset to lower left'));
  assert.deepEqual(place(), { left: '16px', bottom: '16px' });
  assert.equal(localStorage.getItem('devnotes_launcher_position'), null);
  await click(buttonNamed('More settings'));
  assert.equal(opened, 1);
});

test('openReportId opens the report and onNavigateToPage works from Tasks', async () => {
  const visited = [];
  await mount({ button: { openReportId: 'task-1', onNavigateToPage: (url, id) => visited.push([url, id]) } });
  assert.ok($('[data-devnotes-layer] [data-bug-form]'));
  await click(launcherButton());
  await click(tab('Tasks'));
  await click($('button[title="Go to page"]'));
  assert.deepEqual(visited, [['/orders', 'task-1']]);
});

test('role none renders nothing', async () => {
  await mount({ config: { role: 'none' } });
  assert.ok(!launcher());
});

test('the capture context carries the cleaned app identity', () => {
  const context = buildCaptureContext('/orders', { name: ' Shop ', url: 'ftp://x', repositoryUrl: 'https://github.com/a/b' });
  assert.deepEqual(context.app, { name: 'Shop', repositoryUrl: 'https://github.com/a/b' });
  assert.equal('app' in buildCaptureContext('/orders'), false);
});

test('a host that embeds DevNotesTaskList is warned, and it still renders scoped', async () => {
  const warnings = [];
  const original = console.warn;
  console.warn = (message) => warnings.push(message);
  try {
    await mount({ child: React.createElement(DevNotesTaskList) });
  } finally {
    console.warn = original;
  }
  assert.match(warnings.join('\n'), /DevNotesTaskList.*must not be placed/);
  assert.ok($('#app > [data-devnotes-ui] table'));
});

test('the capture context holds the full address and both sizes, without secrets', () => {
  Object.defineProperty(window.screen, 'width', { value: 2560, configurable: true });
  Object.defineProperty(window.screen, 'height', { value: 1440, configurable: true });
  const contextAt = (address) => {
    window.history.replaceState(null, '', address);
    return buildCaptureContext(window.location.pathname + window.location.search);
  };
  try {
    const context = contextAt('/orders/?tab=open&access_token=abc123#totals');
    assert.equal(context.url, 'https://host.example/orders?tab=open&access_token=REDACTED#totals');
    assert.equal(context.path, '/orders');
    assert.deepEqual(context.screen, { width: 2560, height: 1440 });
    assert.deepEqual([context.viewport.width, context.viewport.height], [1024, 768]);

    for (const hash of ['#access_token=abc123&type=x', '#/reset?code=abc123', '#%61ccess_token=abc123', '#id=eyJhbGciOi.eyJzdWIi.abc123']) {
      assert.equal(contextAt(`/orders${hash}`).url, 'https://host.example/orders', hash);
    }
    assert.equal(contextAt('/app#/orders/5').url, 'https://host.example/app#/orders/5');
    assert.equal(buildCaptureContext('/other').url, 'https://host.example/other', 'the hash of another page is not used');
  } finally {
    window.history.replaceState(null, '', '/orders?tab=open');
  }
});

test('page addresses lose secret values and keep ordinary ones', () => {
  for (const name of ['token', 'code', 'key', 'api_key', 'apiKey', 'password', 'pwd', 'session', 'PHPSESSID', 'session_id', 'sig', 'X-Amz-Signature', 'client_secret', 'id_token', 'SAMLResponse', 'auth', 'otp']) {
    assert.equal(normalizePageUrl(`/a?${name}=abc123&page=2`), `/a?${name}=REDACTED&page=2`);
  }
  for (const query of ['keyword=shoes', 'author=ann', 'page=2', 'monkey=1', 'country=US', 'signal=on', 'token=']) {
    assert.equal(normalizePageUrl(`/a?${query}`), `/a?${query}`);
  }
  const nested = encodeURIComponent('https://host.example/in?token=abc123');
  assert.equal(normalizePageUrl(`/a?next=${nested}`), '/a?next=REDACTED');
  assert.equal(normalizePageUrl(`/a?next=${encodeURIComponent(nested)}`), '/a?next=REDACTED');
});

test('a report filed from a page with a secret in its address saves none of it, and its marker still matches', async () => {
  const saved = [];
  window.history.replaceState(null, '', '/orders?token=abc123&tab=open');
  try {
    await mount({
      config: { getPagePath: () => window.location.pathname + window.location.search },
      adapter: createAdapter({
        fetchTasks: async () => [TASK, ...saved],
        createTask: async (data) => {
          saved.push({ ...TASK, ...data, id: 'task-2', title: 'New one' });
          return saved[0];
        },
      }),
    });
    await click(launcherButton());
    await click(buttonNamed('Place a marker'));
    await act(async () => new Promise((resolve) => setTimeout(resolve, 350)));
    document.elementFromPoint = () => document.body;
    await click(document.body);
    await click($('[data-pending-dot]'));
    for (const [selector, value] of [['input[placeholder^="Brief"]', 'New one'], ['textarea[placeholder^="Detailed"]', 'Wrong']]) {
      const field = $(`[data-bug-form] ${selector}`);
      const prototype = field.tagName === 'INPUT' ? window.HTMLInputElement.prototype : window.HTMLTextAreaElement.prototype;
      await act(async () => {
        Object.getOwnPropertyDescriptor(prototype, 'value').set.call(field, value);
        field.dispatchEvent(new window.Event('input', { bubbles: true }));
      });
    }
    await click($('[data-bug-form] button[aria-label="Save"]'));
    assert.equal(saved.length, 1);
    assert.equal(saved[0].page_url, '/orders?token=REDACTED&tab=open');
    assert.equal(saved[0].capture_context.url, 'https://host.example/orders?token=REDACTED&tab=open');
    assert.ok(!JSON.stringify(saved).includes('abc123'));
    assert.equal(document.querySelectorAll('[data-bug-dot]').length, 2, 'both markers show on this page');
  } finally {
    delete document.elementFromPoint;
    window.history.replaceState(null, '', '/orders?tab=open');
  }
});
