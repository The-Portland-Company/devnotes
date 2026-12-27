// Confines dist/styles.css to DevNotes. The charter forbids changing the host
// app's styling, so after Tailwind has compiled the file this script:
//   1. adds a condition to the element each selector styles: it must be, or be
//      inside, a [data-devnotes-ui] element;
//   2. renames Tailwind's --tw-* custom properties, which the host may also use;
//   3. turns rem into px, so the host's root font size cannot resize DevNotes.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';
import selectorParser from 'postcss-selector-parser';

const ATTRIBUTE = 'data-devnotes-ui';
const SCOPE = `:is([${ATTRIBUTE}],[${ATTRIBUTE}] *)`;
const LEGACY_PSEUDO_ELEMENTS = new Set([':before', ':after', ':first-line', ':first-letter']);

const isPseudoElement = (node) =>
  node.type === 'pseudo' &&
  (node.value.startsWith('::') || LEGACY_PSEUDO_ELEMENTS.has(node.value));

/** The parts of the last compound: the element the selector actually styles. */
function subjectOf(selector) {
  const nodes = selector.nodes;
  let start = 0;
  nodes.forEach((node, index) => {
    if (node.type === 'combinator') start = index + 1;
  });
  return nodes.slice(start);
}

const scopeSelectors = selectorParser((root) => {
  root.each((selector) => {
    const subject = subjectOf(selector);
    // Tailwind's reset addresses the page itself; DevNotes has no page.
    if (
      subject.some(
        (node) =>
          (node.type === 'tag' && (node.value === 'html' || node.value === 'body')) ||
          (node.type === 'pseudo' && node.value === ':host')
      )
    ) {
      selector.remove();
      return;
    }
    if (subject.some((node) => node.type === 'attribute' && node.attribute === ATTRIBUTE)) return;

    const scope = selectorParser.pseudo({ value: SCOPE });
    const pseudoElement = subject.find(isPseudoElement);
    if (pseudoElement) selector.insertBefore(pseudoElement, scope);
    else selector.append(scope);
  });
});

export function scopeCss(css) {
  const root = postcss.parse(css);
  root.walkRules((rule) => {
    if (rule.parent.type === 'atrule' && /keyframes$/i.test(rule.parent.name)) return;
    const selector = scopeSelectors.processSync(rule.selector);
    if (selector) rule.selector = selector;
    else rule.remove();
  });
  root.walkDecls((decl) => {
    decl.prop = decl.prop.replace(/^--tw-/, '--dn-tw-');
    decl.value = decl.value
      .replace(/--tw-/g, '--dn-tw-')
      .replace(/(\d*\.?\d+)rem\b/g, (_, value) => `${Number((Number(value) * 16).toFixed(4))}px`);
  });
  return root.toString();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'styles.css');
  writeFileSync(file, scopeCss(readFileSync(file, 'utf8')));
  console.log('[devnotes] scoped dist/styles.css');
}
