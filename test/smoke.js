'use strict';
const assert = require('node:assert');
const { DEFAULT_MODEL, API_ENDPOINT, getTemplateList, renderTemplate, buildChatCompletionsPayload, describeRequest } = require('../lib/prompt');
let passed = 0;
function check(name, fn) { fn(); passed += 1; console.log('ok - ' + name); }
const sampleCode = 'function add(a, b) { return a + b; }';
check('template list contains the four tasks', () => { assert.deepStrictEqual(getTemplateList().map((t) => t.id), ['codeReview', 'explainCode', 'generateTests', 'debug']); });
check('code review template embeds the selected code in a fenced block', () => { const out = renderTemplate('codeReview', sampleCode, 'javascript'); assert.ok(out.includes('```javascript')); assert.ok(out.includes(sampleCode)); assert.ok(/review/i.test(out)); });
check('explain / tests / debug templates render with the selection', () => { for (const id of ['explainCode', 'generateTests', 'debug']) { const out = renderTemplate(id, sampleCode, 'javascript'); assert.ok(out.includes(sampleCode)); assert.ok(out.length > sampleCode.length); } });
check('template with no selection still renders a usable placeholder', () => { const out = renderTemplate('generateTests', '', 'javascript'); assert.ok(out.length > 0); assert.ok(/test/i.test(out)); });
check('unknown task id throws', () => { assert.throws(() => renderTemplate('nope', sampleCode), /Unknown Grok Prompt Studio task/); });
check('payload uses the default model and chat-completions shape', () => { const p = buildChatCompletionsPayload({ taskId: 'codeReview', code: sampleCode, languageId: 'javascript' }); assert.strictEqual(p.model, DEFAULT_MODEL); assert.strictEqual(p.messages.length, 2); assert.strictEqual(p.messages[1].role, 'user'); assert.ok(p.messages[1].content.includes(sampleCode)); assert.strictEqual(p.stream, false); });
check('payload honours a configured model name', () => { const p = buildChatCompletionsPayload({ model: 'grok-custom-model', taskId: 'debug', code: sampleCode }); assert.strictEqual(p.model, 'grok-custom-model'); });
check('payload never contains an API key', () => { const p = buildChatCompletionsPayload({ taskId: 'explainCode', code: sampleCode }); assert.ok(!JSON.stringify(p).includes('apiKey')); });
check('describeRequest points at the Grok endpoint and masks the key', () => { const p = buildChatCompletionsPayload({ taskId: 'codeReview', code: sampleCode }); const w = describeRequest(p, 'xai-secret-value'); assert.strictEqual(w.method, 'POST'); assert.strictEqual(w.url, API_ENDPOINT); assert.ok(!JSON.stringify(w).includes('xai-secret-value')); const wo = describeRequest(p, ''); assert.ok(wo.headers.Authorization.includes('not configured')); });
console.log('\nAll ' + passed + ' smoke checks passed.');
