import assert from 'node:assert/strict';
import test from 'node:test';
import { extractBuiltHtml, htmlToText } from '../src/extract.mjs';
import { checkFaqDuplication } from '../src/rules/duplication.mjs';
import { checkStructuredDataAndHtml } from '../src/rules/structured-data.mjs';

test('HTML tree extraction excludes hidden utility and honeypot content, including nested nodes', () => {
  const page = extractBuiltHtml(`<!doctype html><title>Contact | Axion</title>
    <meta name="description" content="Contact Axion for engineering and software support across Australia.">
    <main><h1>Contact Axion</h1><p>Visible <strong>customer</strong> copy.</p>
    <div hidden>Hidden <span>nested utility text</span></div>
    <div class="hidden">Hidden framework utility text</div>
    <div aria-hidden="true"><label>Website</label><input name="website" tabindex="-1"></div>
    <div style="display:none"><p>Invisible spam trap</p></div></main>`);
  assert.equal(page.visibleProseWithoutCode.includes('nested utility text'), false);
  assert.equal(page.visibleProseWithoutCode.includes('framework utility text'), false);
  assert.equal(page.visibleProseWithoutCode.includes('Website'), false);
  assert.equal(page.visibleProseWithoutCode.includes('Invisible spam trap'), false);
  assert.equal(page.visibleProseWithoutCode.includes('Visible customer copy.'), true);
});

test('inline markup keeps punctuation adjacent and decodes character references', () => {
  assert.equal(htmlToText('A <em>clear</em>, <a href="/">useful</a>. &amp; tested'), 'A clear, useful. & tested');
});

test('FAQ extraction finds rendered details and leaves the honeypot outside review content', () => {
  const page = extractBuiltHtml(`<!doctype html><html><head><title>Contact | Axion</title>
    <meta name="description" content="Contact Axion for software engineering help across Australia.">
    <script type="application/ld+json">{"@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Can I contact Axion about an urgent project?","acceptedAnswer":{"@type":"Answer","text":"Yes. Send the project details and timing through the enquiry form, and Axion will reply by email."}}]}</script>
    </head><body><main><h1>Contact Axion</h1><p>Send a project enquiry through the form.</p>
    <section><h2>Common questions</h2><details><summary>Can I contact Axion about an urgent project?</summary>
    <p>Yes. Send the project details and timing through the enquiry form, and Axion will reply by email.</p></details>
    <div hidden><label>Website<input name="website"></label></div></section></main></body></html>`);
  assert.deepEqual(page.faqItems, [{
    question: 'Can I contact Axion about an urgent project?',
    answer: 'Yes. Send the project details and timing through the enquiry form, and Axion will reply by email.',
  }]);
  assert.equal(page.nonFaqText.includes('Website'), false);
  assert.deepEqual(checkStructuredDataAndHtml(page), []);
});

test('question-mark headings in non-FAQ accordions are not classified as FAQs', () => {
  const page = extractBuiltHtml(`<main><h1>Engineering quality</h1><section aria-labelledby="inspection">
    <h2 id="inspection">Four areas checked</h2><details><summary><h3>Engineering quality</h3>
    <p>Does the codebase hold together under change and real traffic?</p></summary>
    <p>Checks structure, error handling, testing and common operational risks.</p></details></section></main>`);
  assert.deepEqual(page.faqItems, []);
});

test('visible FAQs require matching FAQPage structured data', () => {
  const page = extractBuiltHtml(`<!doctype html><title>About | Axion</title>
    <meta name="description" content="About Axion and its software engineering practice in Melbourne.">
    <main><h1>About Axion</h1><section><h2>Common questions</h2><details>
    <summary>Where is Axion based?</summary><p>Axion is based in Melbourne.</p></details></section></main>`);
  assert.ok(checkStructuredDataAndHtml(page).some((finding) => finding.rule === 'faq-schema-missing'));
});

test('FAQ copy lint catches long verbatim reuse without rejecting shared topic vocabulary', () => {
  const body = 'Axion provides software engineering support for teams that need careful technical advice across Australia. The public offer explains delivery options and how to make an enquiry.';
  const accepted = checkFaqDuplication([
    { question: 'What does an assessment include?', answer: 'The assessment uses the same software engineering team, then gives you a prioritised set of technical options to discuss with your stakeholders.' },
  ], body, { bodyBlocks: [body] });
  assert.equal(accepted.some((finding) => finding.rule === 'faq-redundant-with-body'), false);

  const copied = 'Axion provides software engineering support for teams that need careful technical advice across Australia.';
  const rejected = checkFaqDuplication([{ question: 'What does Axion provide?', answer: copied }], body, { bodyBlocks: [body] });
  assert.ok(rejected.some((finding) => finding.rule === 'faq-verbatim-body-copy'));
});

test('responsive copy remains reviewable at desktop breakpoints', () => {
  const page = extractBuiltHtml('<main><p class="hidden md:block">Desktop offer</p><p class="hidden">Trap</p></main>', 'desktop.html');
  assert.equal(page.nonFaqText, 'Desktop offer');
});
