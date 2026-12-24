import assert from 'node:assert/strict';
import test from 'node:test';
import { marked } from 'marked';
import { parseFragment, serialize } from 'parse5';
import { renderBlogMarkdown } from './build.mjs';

const descendants = (node) => [node, ...(node.childNodes ?? []).flatMap(descendants)];
const attr = (node, name) => node.attrs?.find((entry) => entry.name === name)?.value;

test('paragraph navigation preserves an unsectioned essay, including lists and inline formatting', () => {
  const content = 'Opening paragraph.\n\nA **personal** reflection.\n\n- One\n- Two\n\nThe ending :D\n';
  const { html, sections } = renderBlogMarkdown(content, 'essay.md', null, {}, [
    { label: 'Reflection', startsWith: 'A personal reflection.' },
    { label: 'Ending', startsWith: 'The ending' },
  ]);
  const document = parseFragment(html);
  const targets = descendants(document).filter((node) => attr(node, 'data-post-section') !== undefined);
  assert.deepEqual(targets.map((node) => node.tagName), ['p', 'p']);
  assert.deepEqual(targets.map((node) => attr(node, 'id')), sections.map(({ id }) => id));
  for (const node of targets) node.attrs = [];
  assert.equal(serialize(document), serialize(parseFragment(marked.parse(content))));
});

test('both languages navigate to corresponding paragraphs using identical fragments', () => {
  const original = renderBlogMarkdown('Why plant a tree?\n\nHow does it grow?\n', 'essay.md', null, {}, [
    { label: 'Planting', startsWith: 'Why plant a tree?' },
    { label: 'Growth', startsWith: 'How does it grow?' },
  ]);
  const translated = renderBlogMarkdown('为什么要种树？\n\n树是怎样生长的？\n', 'zh/essay.md', original.sections, {}, [
    { label: '种树', startsWith: '为什么要种树？' },
    { label: '生长', startsWith: '树是怎样生长的？' },
  ]);
  assert.deepEqual(translated.sections.map(({ id }) => id), original.sections.map(({ id }) => id));
  assert.deepEqual(translated.sections.map(({ label }) => label), ['种树', '生长']);
});

test('invalid or ambiguous paragraph anchors fail before publishing broken navigation', () => {
  const render = (content, toc) => renderBlogMarkdown(content, 'essay.md', null, {}, toc);
  assert.throws(() => render('One.\n', [{ label: 'Missing', startsWith: 'Two.' }]), /exactly one paragraph/u);
  assert.throws(() => render('One.\n\nOne.\n', [{ label: 'Duplicate', startsWith: 'One.' }]), /exactly one paragraph/u);
  assert.throws(() => render('One.\n\nTwo.\n', [
    { label: 'Two', startsWith: 'Two.' }, { label: 'One', startsWith: 'One.' },
  ]), /order of the article/u);
  assert.throws(() => render('## Heading\n\nOne.\n', [{ label: 'One', startsWith: 'One.' }]), /without headings/u);
});

test('existing heading-based posts retain their normal hierarchy and translated fragments', () => {
  const original = renderBlogMarkdown('## First\n\nText.\n\n### Second\n', 'original.md');
  const translated = renderBlogMarkdown('## 第一\n\n正文。\n\n### 第二\n', 'zh/original.md', original.sections);
  assert.deepEqual(original.sections.map(({ depth }) => depth), [2, 3]);
  assert.deepEqual(translated.sections.map(({ id }) => id), original.sections.map(({ id }) => id));
  assert.match(original.html, /<p>Text\.<\/p>/u);
  assert.throws(() => renderBlogMarkdown('## 第一\n', 'zh/original.md', original.sections), /translation headings must match/u);
});
