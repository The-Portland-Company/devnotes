import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import postcss from 'postcss';
import selectorParser from 'postcss-selector-parser';
import { scopeCss } from '../scripts/scope-css.mjs';

const css = readFileSync(new URL('../dist/styles.css', import.meta.url), 'utf8');
const root = postcss.parse(css);

function selectors() {
  const found = [];
  root.walkRules((rule) => {
    if (rule.parent.type === 'atrule' && rule.parent.name.endsWith('keyframes')) return;
    selectorParser((list) => list.each((item) => found.push(item.toString().trim()))).processSync(
      rule.selector
    );
  });
  return found;
}

test('no compiled selector can match a host element', () => {
  // A host page that uses the same class names and elements DevNotes does.
  const classes = new Set();
  for (const selector of selectors()) {
    selectorParser((list) => list.walkClasses((node) => classes.add(node.value))).processSync(selector);
  }
  const { document } = new JSDOM(
    `<!doctype html><html class="dark" data-theme="dark"><body><main></main></body></html>`
  ).window;
  const main = document.querySelector('main');
  for (const tag of ['div', 'button', 'input', 'a', 'h1', 'ul', 'table', 'img', 'svg', 'textarea']) {
    const element = document.createElement(tag);
    element.className = [...classes].join(' ');
    element.append(document.createElement('span'), document.createElement('span'));
    main.append(element);
  }

  const all = selectors();
  assert.ok(all.length > 300, 'the stylesheet was read');
  for (const selector of all) {
    // Pseudo-elements and states never match in querySelectorAll; test the element.
    const element = selector
      .replace(/::?(?:before|after|backdrop|placeholder|file-selector-button|-[\w-]+)/g, '')
      .replace(/:(?:hover|focus-visible|focus|disabled)(?![\w-])/g, '');
    assert.equal(document.querySelectorAll(element).length, 0, `matches the host page: ${selector}`);
  }
});

test('every compiled selector names the DevNotes scope on the element it styles', () => {
  for (const selector of selectors()) {
    // Either our root rule, or the scope last, with at most a pseudo-element after it.
    assert.match(
      selector,
      /^\[data-devnotes-ui\]:not\(\[data-devnotes-ui\] \*\)$|:is\(\[data-devnotes-ui\],\s*\[data-devnotes-ui\] \*\)(?:::?[\w-]+)?$/
    );
  }
});

test('keyframes and custom properties are prefixed, and nothing depends on the host font size', () => {
  root.walkAtRules(/keyframes$/, (rule) => assert.match(rule.params, /^devnotes-/));
  root.walkDecls((decl) => {
    if (decl.prop.startsWith('--')) assert.match(decl.prop, /^--(?:dn-|dnf-)/);
    assert.doesNotMatch(decl.value, /--tw-|\drem\b/, decl.toString());
  });
});

test('scoping keeps pseudo-elements last and drops rules for the page itself', () => {
  assert.equal(
    scopeCss('.a::before{width:1rem}html,body{margin:0}@keyframes x{to{top:0}}'),
    '.a:is([data-devnotes-ui],[data-devnotes-ui] *)::before{width:16px}@keyframes x{to{top:0}}'
  );
});

test('DevNotes is hidden when the host page is printed', () => {
  const hidden = [];
  root.walkAtRules('media', (media) => {
    if (media.params !== 'print') return;
    media.walkRules((rule) => {
      rule.walkDecls('display', (decl) => {
        if (decl.value === 'none' && decl.important) hidden.push(rule.selector);
      });
    });
  });
  assert.deepEqual(hidden, ['[data-devnotes-ui]:not([data-devnotes-ui] *)']);
});
