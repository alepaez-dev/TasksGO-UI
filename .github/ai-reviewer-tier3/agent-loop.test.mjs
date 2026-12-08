import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runReviewAgent, describeToolUse, summarizeToolResult, budgetGuidance, budgetPhase, isTransientError, findHedges, buildHedgeReask, REPORTING_RULE_REASK } from './agent-loop.mjs';
import { TOOL_DEFS } from './tools.mjs';
import { REVIEW_AGENT_SYSTEM_PROMPT, PRIMARY_RULES_REMINDER, CI_ORACLE_RULE, VERIFY_SYSTEM_PROMPT } from './prompts.mjs';

const config = {
  model: 'claude-opus-4-8',
  effort: 'max',
  maxOutputTokens: 64000,
  taskBudgetTokens: 1200000,
  costCeilingUsd: 3,
  maxRounds: 40,
  maxToolCalls: 120,
  maxFileReadBytes: 200000,
  maxGrepMatches: 200,
  pricing: { 'claude-opus-4-8': { input: 5, output: 25 }, 'claude-sonnet-4-6': { input: 3, output: 15 } },
};
const root = mkdtempSync(join(tmpdir(), 't3loop-'));

// A stub that plays a scripted list of assistant messages.
function stubClient(messages) {
  let i = 0;
  return {
    beta: {
      messages: {
        stream() {
          const msg = messages[i++];
          return { finalMessage: async () => msg };
        },
      },
    },
  };
}

test('the submit round logs its reasoning (the round where a dropped hypothesis dies)', async () => {
  const client = stubClient([
    {
      content: [
        { type: 'thinking', thinking: 'Checked whether dismissed can be set while findings is null — dropping it as too minor.' },
        { type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [] } },
      ],
      usage: { input_tokens: 100, output_tokens: 10 },
    },
  ]);
  const lines = [];
  await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: (l) => lines.push(l) });
  const joined = lines.join('\n');
  assert.match(joined, /Thinking ->/, 'the final round must surface its reasoning');
  assert.match(joined, /dropping it as too minor/, 'the discarded-hypothesis reasoning must be visible in the log');
});

test('a submit with callSiteAudit but NO confirmSuppressed is still bounced', async () => {
  const client = stubClient([
    // Audit present, confirmation record absent — the suppression check is not optional.
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: [], callSiteAudit: [] } }], usage: { input_tokens: 100, output_tokens: 10 } },
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [] } }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const lines = [];
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: (l) => lines.push(l) });
  assert.equal(out.rounds, 2, 'the first submit must be rejected for the missing confirmation record');
  assert.match(lines.join('\n'), /missing confirmSuppressed/, 'the log must name which field was missing');
  assert.equal(out.submitted, true);
});

test('a resolved suppression is logged with every step of the clearance gate', async () => {
  const confirm = [
    {
      claim: 'dismissed lost on the bounced-submit path',
      predictedFailure: 'attempt 1 supplies dismissed, omits callSiteAudit, and the bounce drops it',
      invariant: 'a bankedDismissed exists next to bankedFindings',
      enforcingCode: 'none — searched agent-loop.mjs:285-335 and no bankedDismissed exists',
      coversThisPath: 'nothing covers the rejection branch',
      counterexample: 'bounce with dismissed set — dismissed is null on the accepted resubmit',
      verdict: 'is-a-bug-moved-to-findings',
    },
  ];
  const client = stubClient([
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: confirm } }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const lines = [];
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: (l) => lines.push(l) });
  const joined = lines.join('\n');
  assert.match(joined, /confirm · IS-A-BUG-MOVED-TO-FINDINGS/, 'the verdict must be visible');
  assert.match(joined, /predicts: attempt 1 supplies dismissed/, 'step 1 must be readable');
  assert.match(joined, /invariant: a bankedDismissed exists/, 'step 2 must be readable');
  assert.match(joined, /enforced by: none — searched agent-loop\.mjs/, 'step 3 must be readable');
  assert.match(joined, /covers this path: nothing covers the rejection branch/, 'step 4 must be readable');
  assert.match(joined, /counterexample: bounce with dismissed set/, 'step 5 must be readable');
  assert.deepEqual(out.confirmSuppressed, confirm);
});

test('an EMPTY re-submit does not wipe the findings banked by the bounce', async () => {
  const found = [
    { file: 'src/a.ts', line: 1, title: 'Real bug', body: 'b', confidence: 'high', severity: 'high', category: 'logic', suggestion: '' },
  ];
  const client = stubClient([
    // Round 1: real findings, no audit -> bounced, findings banked.
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: found } }], usage: { input_tokens: 100, output_tokens: 10 } },
    // Round 2: audit supplied, but findings comes back EMPTY — the retry was for bookkeeping, not a retraction.
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [] } }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: () => {} });
  assert.deepEqual(out.findings, found, 'an empty re-submit must not silently drop confirmed bugs');
  assert.equal(out.submitted, true, 'the protocol did complete — the run should not be re-run');
});

test('a genuinely clean review still reports nothing (the floor must not invent findings)', async () => {
  const client = stubClient([
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: [] } }], usage: { input_tokens: 100, output_tokens: 10 } },
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [] } }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: () => {} });
  assert.deepEqual(out.findings, [], 'nothing was ever banked, so nothing to restore');
  assert.equal(out.submitted, true);
});

test('a re-submit with malformed findings does not wipe the findings banked by the bounce', async () => {
  const found = [
    { file: 'src/a.ts', line: 1, title: 'Real bug', body: 'b', confidence: 'high', severity: 'high', category: 'logic', suggestion: '' },
  ];
  const client = stubClient([
    // Round 1: real findings, no audit -> bounced, findings banked.
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: found } }], usage: { input_tokens: 100, output_tokens: 10 } },
    // Round 2: audit supplied, but findings comes back malformed (not an array).
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: 'oops', callSiteAudit: [], confirmSuppressed: [] } }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: () => {} });
  assert.deepEqual(out.findings, found, 'the banked findings must survive a malformed re-submit');
  assert.equal(out.submitted, false, 'a malformed findings payload is still not a valid submission');
});

test('an empty callSiteAudit is logged as an explicit assertion, not silence', async () => {
  const client = stubClient([
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [] } }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const lines = [];
  await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: (l) => lines.push(l) });
  assert.match(lines.join('\n'), /audit · none/, 'an empty audit must be distinguishable from no audit at all');
});

// "none" is a verdict the model gave. A run that never submitted was never asked, and the log must
// not put that verdict in its mouth — the post-loop logRecords() reaches this on every exit path.
test('a run that never submits does NOT claim the model reported an empty audit', async () => {
  const client = stubClient([
    { content: [{ type: 'text', text: 'Here are my thoughts in prose.' }], usage: { input_tokens: 100, output_tokens: 10 } },
    { content: [{ type: 'text', text: 'Still prose, never calling the tool.' }], usage: { input_tokens: 100, output_tokens: 10 } },
    { content: [{ type: 'text', text: 'And done.' }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const lines = [];
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: (l) => lines.push(l) });
  const joined = lines.join('\n');
  assert.equal(out.submitted, false, 'this run never submitted');
  assert.doesNotMatch(joined, /audit · none/, 'must not assert a verdict the model never gave');
  assert.match(joined, /audit · not reported — the run never submitted/, 'must say the run never submitted');
});

// `submitted` answers "was the submit accepted", NOT "did the model report an audit". A malformed
// `findings` leaves submitted=false on a turn that supplied a perfectly good (empty) audit, so the
// two must be tracked separately or the log calls the model silent after it spoke.
test('an empty audit on a malformed submit is still the model reporting none', async () => {
  const client = stubClient([
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: 'oops', callSiteAudit: [], confirmSuppressed: [] } }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const lines = [];
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: (l) => lines.push(l) });
  const joined = lines.join('\n');
  assert.equal(out.submitted, false, 'a malformed findings payload is still not a valid submission');
  assert.match(joined, /audit · none/, 'the model DID report an empty audit — say so');
  assert.doesNotMatch(joined, /never submitted an audit/, 'must not call the model silent after it reported');
});

// Both bounces bank NON-EMPTY arrays only (an empty [] must not overwrite real banked records), so a
// valid EMPTY audit survives neither the banking nor the accept path. The flag has to be set on every
// branch that saw the array, or a bounced-then-stalled run reports the model silent after it spoke.
for (const [label, input] of [
  ['the completeness gate', { findings: [], callSiteAudit: [] }], //             confirmSuppressed missing -> bounced
  ['the hedge bounce', { findings: [], callSiteAudit: [], confirmSuppressed: [] }], // hand-wave -> bounced
]) {
  test(`an empty audit reported on a turn bounced by ${label} still counts as reported`, async () => {
    const client = stubClient([
      {
        content: [
          { type: 'thinking', thinking: 'that one is harmless so I am leaving it out.' },
          { type: 'tool_use', id: 'tu_1', name: 'submit_findings', input },
        ],
        usage: { input_tokens: 100, output_tokens: 10 },
      },
      { content: [{ type: 'text', text: 'I have nothing more to add.' }], usage: { input_tokens: 100, output_tokens: 10 } },
      { content: [{ type: 'text', text: 'Still nothing.' }], usage: { input_tokens: 100, output_tokens: 10 } },
    ]);
    const lines = [];
    const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: (l) => lines.push(l) });
    const joined = lines.join('\n');
    assert.equal(out.submitted, false, 'the run never landed an accepted submit');
    assert.match(joined, /audit · none/, 'the model reported an empty audit before the bounce');
    assert.doesNotMatch(joined, /never submitted an audit/, 'must not call the model silent after it reported');
  });
}

test('a bounced turn answers EVERY tool_use block (a missing tool_result is a 400 on the next request)', async () => {
  const scripted = [
    // Parallel tool use: grep + submit_findings in ONE turn, submit missing the audit -> bounce.
    {
      content: [
        { type: 'tool_use', id: 'tu_grep', name: 'grep', input: { pattern: 'x' } },
        { type: 'tool_use', id: 'tu_submit', name: 'submit_findings', input: { findings: [] } },
      ],
      usage: { input_tokens: 100, output_tokens: 10 },
    },
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [] } }], usage: { input_tokens: 100, output_tokens: 10 } },
  ];
  const captured = [];
  let i = 0;
  const client = {
    beta: {
      messages: {
        stream(params) {
          captured.push(JSON.parse(JSON.stringify(params.messages)));
          const msg = scripted[i++];
          return { finalMessage: async () => msg };
        },
      },
    },
  };
  await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: () => {} });
  assert.equal(captured.length, 2, 'the bounce must produce a second request');
  const msgs = captured[1]; // the request that carries the bounce
  const useIds = msgs
    .filter((m) => m.role === 'assistant')
    .flatMap((m) => (Array.isArray(m.content) ? m.content : []))
    .filter((b) => b.type === 'tool_use')
    .map((b) => b.id);
  const resultIds = msgs
    .flatMap((m) => (Array.isArray(m.content) ? m.content : []))
    .filter((b) => b.type === 'tool_result')
    .map((b) => b.tool_use_id);
  for (const id of useIds) {
    assert.ok(resultIds.includes(id), `tool_use ${id} has no tool_result — the API rejects this turn with a 400`);
  }
});

test('the audit gate fires, then a budget death STOPS the run — the bounce must not continue the loop', async () => {
  const found = [
    { file: 'src/a.ts', line: 1, title: 'Real bug', body: 'b', confidence: 'high', severity: 'high', category: 'logic', suggestion: '' },
  ];
  // One round that both submits without the audit AND blows past the $3 ceiling (700k input ≈ $3.50).
  const scripted = [
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: found } }], usage: { input_tokens: 700000, output_tokens: 0 } },
  ];
  let calls = 0;
  const client = {
    beta: {
      messages: {
        stream() {
          calls += 1;
          const msg = scripted[calls - 1];
          // The bounce ends in `continue`; if the ceiling check does not break the loop, we land here.
          if (!msg) throw new Error('loop continued past the budget death instead of stopping');
          return { finalMessage: async () => msg };
        },
      },
    },
  };
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: () => {} });
  assert.equal(calls, 1, 'no further model call once the ceiling is already blown');
  assert.equal(out.interruptedReason, 'budget');
  assert.deepEqual(out.findings, found, 'the bounced findings survive the budget death');
  assert.equal(out.submitted, false, 'a bounced submit is not a completed submission — the commit must not be marked reviewed');
});

// The wind-down message asks only for "every genuine bug you have confirmed so far" and never names
// callSiteAudit/confirmSuppressed, so a minimal submit is the COMPLIANT reply and the completeness
// bounce is the expected outcome. Those bounce rounds `continue`, and windingDown makes the wind-down
// block unreachable — so the ceiling has to be checked at the top of the loop, not inside it.
test('a bounced wind-down turn cannot buy extra rounds past the cost ceiling', async () => {
  const usage = { input_tokens: 200000, output_tokens: 8000 }; // ≈ $1.20 a round at 5/25 per M
  const cfg = { ...config, costCeilingUsd: 2, pricing: { 'claude-opus-4-8': { input: 5, output: 25 } }, model: 'claude-opus-4-8' };
  const found = [{ file: 'a.ts', line: 1, title: 'Real bug', body: 'b', confidence: 'high', severity: 'high', category: 'logic', suggestion: '', confidenceBasis: 'a.ts:1' }];
  const client = stubClient([
    { content: [{ type: 'text', text: 'thinking' }], usage }, // round 1 → $1.20, trips wind-down
    // round 2: the natural minimal reply to the wind-down prompt → completeness bounce → `continue`
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: found } }], usage },
    // these must never run
    { content: [{ type: 'thinking', thinking: 'that one is harmless so I am leaving it out.' }, { type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: found, callSiteAudit: [], confirmSuppressed: [] } }], usage },
    { content: [{ type: 'tool_use', id: 'tu_3', name: 'submit_findings', input: { findings: found, callSiteAudit: [], confirmSuppressed: [] } }], usage },
  ]);
  const out = await runReviewAgent({ client, config: cfg, system: 'sys', userMessage: 'review', root, log: () => {} });
  assert.equal(out.rounds, 2, 'the bounce must not start a third round once the ceiling is reached');
  assert.ok(out.costUsd <= 2.4 + 1e-9, `spend must stop at the one sanctioned overrun round, got $${out.costUsd}`);
  assert.deepEqual(out.findings, found, 'and the banked findings still survive the stop');
});

test('a bounced submit does not lose its findings if the run then dies on budget', async () => {
  const found = [
    { file: 'src/a.ts', line: 1, title: 'Real bug', body: 'b', confidence: 'high', severity: 'high', category: 'logic', suggestion: '' },
  ];
  const client = stubClient([
    // Round 1: submits real findings but no audit -> bounced (findings must be stashed).
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: found } }], usage: { input_tokens: 100, output_tokens: 10 } },
    // Round 2: a huge round blows the budget, so the loop stops without another submit.
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'grep', input: { pattern: 'x' } }], usage: { input_tokens: 5000000, output_tokens: 0 } },
    { content: [{ type: 'tool_use', id: 'tu_3', name: 'grep', input: { pattern: 'y' } }], usage: { input_tokens: 5000000, output_tokens: 0 } },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: () => {} });
  assert.deepEqual(out.findings, found, 'findings from the bounced submit must survive a budget death');
});

test('the audit gate still fires on an expensive run — that is where it matters most', async () => {
  const partial = [
    { file: 'src/a.ts', line: 2, title: 'Partial', body: 'b', confidence: 'high', severity: 'high', category: 'logic', suggestion: '' },
  ];
  const audit = [{ symbol: 'fn', file: 'a.mjs', line: 1, quotedLine: 'fn(x)', verdict: 'safely_unaffected', why: 'destination is computed fresh; no sibling writer supplies the field' }];
  const client = stubClient([
    // A costly round pushes spend past the soft wind-down fraction, but not over the ceiling.
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'grep', input: { pattern: 'x' } }], usage: { input_tokens: 400000, output_tokens: 0 } },
    // Submits with no audit — bounced even though budget is tight.
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: partial } }], usage: { input_tokens: 1000, output_tokens: 10 } },
    // Re-submits with the audit.
    { content: [{ type: 'tool_use', id: 'tu_3', name: 'submit_findings', input: { findings: partial, callSiteAudit: audit, confirmSuppressed: [] } }], usage: { input_tokens: 1000, output_tokens: 10 } },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: () => {} });
  assert.deepEqual(out.findings, partial);
  assert.deepEqual(out.callSiteAudit, audit, 'a tight budget must not buy a skipped completeness pass');
});

test('a submit without callSiteAudit is bounced once, then accepted with the audit', async () => {
  const audit = [
    { symbol: 'upsertStatus', file: 'a.mjs', line: 204, quotedLine: 'await upsertStatus({ resolved });', verdict: 'bug', why: 'siblings pass cleared to the same full-replace destination' },
  ];
  const client = stubClient([
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: [] } }], usage: { input_tokens: 100, output_tokens: 10 } },
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: [], callSiteAudit: audit, confirmSuppressed: [] } }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: () => {} });
  assert.equal(out.rounds, 2, 'the first submit is rejected, so a second round runs');
  assert.equal(out.submitted, true);
  assert.deepEqual(out.callSiteAudit, audit);
});

test('the callSiteAudit rejection fires at most once — a second bare submit is accepted', async () => {
  const client = stubClient([
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: [] } }], usage: { input_tokens: 100, output_tokens: 10 } },
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: [] } }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: () => {} });
  assert.equal(out.rounds, 2, 'must not loop rejecting forever');
  assert.equal(out.submitted, true);
  assert.deepEqual(out.callSiteAudit, [], 'no audit supplied, but the run still completes');
});

test('captures findings from submit_findings and stops', async () => {
  const findings = [
    { file: 'src/a.ts', line: 3, title: 'Bug', body: 'x', confidence: 'high', severity: 'high', category: 'logic', suggestion: '' },
  ];
  const client = stubClient([
    {
      content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings, callSiteAudit: [], confirmSuppressed: [] } }],
      usage: { input_tokens: 1000, output_tokens: 50 },
    },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: () => {} });
  assert.deepEqual(out.findings, findings);
  assert.equal(out.interruptedReason, null);
  assert.equal(out.rounds, 1);
  assert.equal(out.submitted, true);
});

test('runs tools then submits (multi-round)', async () => {
  const findings = [
    { file: 'src/a.ts', line: 1, title: 'T', body: 'b', confidence: 'medium', severity: 'low', category: 'logic', suggestion: 'fix' },
  ];
  const client = stubClient([
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'grep', input: { pattern: 'x' } }], usage: { input_tokens: 1000, output_tokens: 20 } },
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings, callSiteAudit: [], confirmSuppressed: [] } }], usage: { input_tokens: 500, output_tokens: 30 } },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: () => {} });
  assert.deepEqual(out.findings, findings);
  assert.equal(out.rounds, 2);
  assert.equal(out.interruptedReason, null);
});

test('a prose-only turn is nudged once, then recovers when the model submits', async () => {
  const client = stubClient([
    { content: [{ type: 'text', text: 'The change looks clean.' }], usage: { input_tokens: 1000, output_tokens: 10 } },
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [] } }], usage: { input_tokens: 500, output_tokens: 5 } },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: () => {} });
  assert.deepEqual(out.findings, []);
  assert.equal(out.submitted, true); // recovered via the nudge → review-agent WILL mark reviewed
  assert.equal(out.rounds, 2);
});

test('two prose-only turns give up with submitted=false (review-agent will NOT mark reviewed)', async () => {
  const client = stubClient([
    { content: [{ type: 'text', text: 'looks clean' }], usage: { input_tokens: 1000, output_tokens: 10 } },
    { content: [{ type: 'text', text: 'still clean' }], usage: { input_tokens: 500, output_tokens: 5 } },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: () => {} });
  assert.deepEqual(out.findings, []);
  assert.equal(out.interruptedReason, null);
  assert.equal(out.submitted, false);
});

test('budget interrupt runs one wind-down turn that captures partial findings', async () => {
  const partial = [
    { file: 'src/a.ts', line: 2, title: 'Partial', body: 'b', confidence: 'high', severity: 'high', category: 'logic', suggestion: '' },
  ];
  const client = stubClient([
    // Round 1: an expensive read trips the budget gate ($2.50, ceiling $3).
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'grep', input: { pattern: 'x' } }], usage: { input_tokens: 500000, output_tokens: 0 } },
    // Wind-down turn (cheap, mostly cache-reads in reality): the model submits what it has.
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: partial, callSiteAudit: [], confirmSuppressed: [] } }], usage: { input_tokens: 2000, output_tokens: 100 } },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: () => {} });
  assert.equal(out.windDownReason, 'budget', 'the capped scope still has to be reported');
  assert.equal(out.interruptedReason, null, 'a completed submit after wind-down is not an interrupt');
  assert.deepEqual(out.findings, partial);
  assert.equal(out.rounds, 2);
});

test('the audit gate may fire during wind-down, but never costs the findings', async () => {
  const partial = [
    { file: 'src/a.ts', line: 2, title: 'Partial', body: 'b', confidence: 'high', severity: 'high', category: 'logic', suggestion: '' },
  ];
  const client = stubClient([
    // Round 1: an expensive read trips the budget gate, so the next turn is the wind-down turn.
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'grep', input: { pattern: 'x' } }], usage: { input_tokens: 500000, output_tokens: 0 } },
    // Wind-down turn: submits WITHOUT callSiteAudit -> bounced (asks only for work already done).
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: partial } }], usage: { input_tokens: 2000, output_tokens: 100 } },
    // If the model ignores the re-ask and calls a tool instead, the run stops — findings must survive.
    { content: [{ type: 'tool_use', id: 'tu_3', name: 'grep', input: { pattern: 'y' } }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: () => {} });
  assert.equal(out.interruptedReason, 'budget');
  assert.deepEqual(out.findings, partial, 'the stash must protect findings even if the re-ask is never answered');
});

test('budget wind-down still stops (returns []) if the model ignores the submit instruction', async () => {
  const client = stubClient([
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'grep', input: { pattern: 'x' } }], usage: { input_tokens: 500000, output_tokens: 0 } },
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'grep', input: { pattern: 'y' } }], usage: { input_tokens: 2000, output_tokens: 0 } },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: () => {} });
  assert.equal(out.interruptedReason, 'budget');
  assert.deepEqual(out.findings, []);
  assert.equal(out.rounds, 2);
});

test('budget skips the wind-down turn when the ceiling is already exceeded', async () => {
  const client = stubClient([
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'grep', input: { pattern: 'x' } }], usage: { input_tokens: 700000, output_tokens: 0 } },
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [] } }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: () => {} });
  assert.equal(out.interruptedReason, 'budget');
  assert.equal(out.rounds, 1); // no wind-down turn — already over the ceiling
});

test('aborts at maxRounds', async () => {
  // Always asks for a cheap tool; round cap (2) must stop it.
  const msgs = Array.from({ length: 5 }, (_, i) => ({
    content: [{ type: 'tool_use', id: `tu_${i}`, name: 'grep', input: { pattern: 'x' } }],
    usage: { input_tokens: 10, output_tokens: 10 },
  }));
  const out = await runReviewAgent({ client: stubClient(msgs), config: { ...config, maxRounds: 2 }, system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.equal(out.interruptedReason, 'max_rounds');
  assert.equal(out.rounds, 3); // 2 exploration rounds + 1 wind-down turn
  assert.deepEqual(out.findings, []);
});

test('cache_control breakpoints never exceed the 4-per-request limit across rounds', async () => {
  const captured = [];
  const client = {
    beta: {
      messages: {
        stream(params) {
          const i = captured.length;
          captured.push(params);
          // rounds 0,1,2 → grep (force tool-result turns); round 3 → submit and end.
          const msg =
            i < 3
              ? { content: [{ type: 'tool_use', id: `tu_${i}`, name: 'grep', input: { pattern: 'x' } }], usage: { input_tokens: 100, output_tokens: 10 } }
              : { content: [{ type: 'tool_use', id: 'tu_s', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [] } }], usage: { input_tokens: 50, output_tokens: 5 } };
          return { finalMessage: async () => msg };
        },
      },
    },
  };
  // Two cache_control system blocks, like review-agent.mjs builds (prompt + rules/project guide).
  const system = [
    { type: 'text', text: 'prompt', cache_control: { type: 'ephemeral' } },
    { type: 'text', text: 'rules', cache_control: { type: 'ephemeral' } },
  ];
  await runReviewAgent({ client, config, system, userMessage: 'review', root, log: () => {} });
  const counts = captured.map((p) => {
    let n = 0;
    for (const s of p.system || []) if (s && s.cache_control) n += 1;
    for (const m of p.messages || []) {
      if (Array.isArray(m.content)) for (const b of m.content) if (b && b.cache_control) n += 1;
    }
    return n;
  });
  assert.ok(captured.length >= 4, `expected ≥4 requests, got ${captured.length}`);
  for (const n of counts) {
    assert.ok(n <= 4, `a request carried ${n} cache_control breakpoints (max 4); counts=${JSON.stringify(counts)}`);
  }
});

test('a mid-loop API error degrades to findings-so-far (no thrown job failure)', async () => {
  let i = 0;
  const client = {
    beta: {
      messages: {
        stream() {
          i += 1;
          if (i === 1) {
            return { finalMessage: async () => ({ content: [{ type: 'tool_use', id: 'tu_0', name: 'grep', input: { pattern: 'x' } }], usage: { input_tokens: 100, output_tokens: 10 } }) };
          }
          return { finalMessage: async () => { throw new Error('429 rate_limit'); } };
        },
      },
    },
  };
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.equal(out.interruptedReason, 'error');
  assert.deepEqual(out.findings, []);
});

test('a first-request API error throws (fail loud on misconfig)', async () => {
  const client = {
    beta: {
      messages: {
        stream() {
          return { finalMessage: async () => { throw new Error('400 invalid_request_error: too many cache breakpoints'); } };
        },
      },
    },
  };
  await assert.rejects(runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root, log: () => {} }), /400/);
});

test('describeToolUse renders args, not just the tool name', () => {
  assert.equal(describeToolUse({ name: 'read_file', input: { path: 'a/b.tsx', startLine: 1, endLine: 80 } }), 'read_file a/b.tsx:1-80');
  assert.equal(describeToolUse({ name: 'read_file', input: { path: 'a/b.tsx' } }), 'read_file a/b.tsx');
  assert.equal(describeToolUse({ name: 'grep', input: { pattern: 'useX', pathGlob: '**/*.tsx' } }), 'grep /useX/ glob:**/*.tsx');
  assert.equal(describeToolUse({ name: 'grep', input: { pattern: 'useX' } }), 'grep /useX/');
  assert.equal(describeToolUse({ name: 'list_dir', input: { path: 'src/hooks' } }), 'list_dir src/hooks');
  assert.equal(describeToolUse({ name: 'submit_findings', input: { findings: [1, 2, 3] } }), 'submit_findings (3)');
});

test('summarizeToolResult surfaces errors, grep match/file counts, and read_file line counts', () => {
  assert.match(summarizeToolResult({ isError: true, content: 'File not found: x.ts' }), /^ERROR: File not found/);
  assert.equal(summarizeToolResult({ isError: false, content: '(no matches)' }), 'no matches');
  // grep output (path:line:content, two colons) across two files + a truncation note
  const grep = 'src/a.tsx:12:foo\nsrc/b.tsx:3:foo\n… (5 more matches truncated)';
  assert.match(summarizeToolResult({ isError: false, content: grep }), /2 match\(es\) in 2 file\(s\).*5 more matches truncated/);
  // read_file output (N: content, one colon) must NOT be mistaken for grep matches
  assert.equal(summarizeToolResult({ isError: false, content: '1: const x = 1\n2: return x' }), '2 line(s)');
});

test('budgetPhase / budgetGuidance escalate across phases (explore → prioritize → converge)', () => {
  assert.equal(budgetPhase(0.1), 'explore');
  assert.equal(budgetPhase(0.5), 'prioritize'); // 0.5 ≥ 0.75*0.6 and < 0.75
  assert.equal(budgetPhase(0.8), 'converge');
  assert.match(budgetGuidance(0.1), /Explore freely/);
  assert.match(budgetGuidance(0.5), /prioritize/i);
  assert.match(budgetGuidance(0.8), /CONVERGE NOW/);
});

test('feeds the model a running [budget] status that escalates with spend', async () => {
  function capturing(msgs) {
    const captured = [];
    let i = 0;
    return { captured, client: { beta: { messages: { stream(p) { captured.push(p); return { finalMessage: async () => msgs[i++] }; } } } } };
  }
  const budgetBlocks = (captured) => {
    const out = [];
    for (const p of captured) for (const m of p.messages || []) {
      if (Array.isArray(m.content)) for (const b of m.content) {
        if (b && b.type === 'text' && typeof b.text === 'string' && b.text.startsWith('[budget]')) out.push(b.text);
      }
    }
    return out;
  };
  // Cheap round → low fraction → "Explore freely".
  const lo = capturing([
    { content: [{ type: 'tool_use', id: 't1', name: 'grep', input: { pattern: 'x' } }], usage: { input_tokens: 1000, output_tokens: 10 } },
    { content: [{ type: 'tool_use', id: 't2', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [] } }], usage: { input_tokens: 100, output_tokens: 5 } },
  ]);
  await runReviewAgent({ client: lo.client, config, system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.ok(budgetBlocks(lo.captured).some((t) => /Explore freely/.test(t)), 'low spend should say explore freely');

  // Expensive round ($2.50 of $3 ≈ 83%) → "CONVERGE NOW".
  const hi = capturing([
    { content: [{ type: 'tool_use', id: 't1', name: 'grep', input: { pattern: 'x' } }], usage: { input_tokens: 500000, output_tokens: 0 } },
    { content: [{ type: 'tool_use', id: 't2', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [] } }], usage: { input_tokens: 100, output_tokens: 5 } },
  ]);
  await runReviewAgent({ client: hi.client, config, system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.ok(budgetBlocks(hi.captured).some((t) => /CONVERGE NOW/.test(t)), 'high spend should say converge');
});

test('sets toolBudgetExhausted once maxToolCalls is exceeded', async () => {
  const client = stubClient([
    // One round requesting two tools; with maxToolCalls=1 the second exceeds the budget.
    {
      content: [
        { type: 'tool_use', id: 'tu_1', name: 'grep', input: { pattern: 'x' } },
        { type: 'tool_use', id: 'tu_2', name: 'grep', input: { pattern: 'y' } },
      ],
      usage: { input_tokens: 100, output_tokens: 10 },
    },
    { content: [{ type: 'tool_use', id: 'tu_3', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [] } }], usage: { input_tokens: 50, output_tokens: 5 } },
  ]);
  const out = await runReviewAgent({ client, config: { ...config, maxToolCalls: 1 }, system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.equal(out.toolBudgetExhausted, true);
});

function scriptedClient(steps) {
  let i = 0;
  const calls = [];
  const client = {
    beta: {
      messages: {
        stream(params) {
          calls.push(structuredClone(params));
          const step = steps[Math.min(i++, steps.length - 1)];
          return { request_id: `req_${calls.length}`, finalMessage: async () => { if (step instanceof Error) throw step; return step; } };
        },
      },
    },
  };
  return { client, calls };
}
const overloaded = () => Object.assign(new Error('Overloaded'), { status: 529, error: { type: 'overloaded_error' } });
const creditBalance = () => Object.assign(new Error('Your credit balance is too low'), { status: 400, error: { type: 'invalid_request_error' } });
const submitMsg = (findings = []) => ({ content: [{ type: 'tool_use', id: 'ts', name: 'submit_findings', input: { findings, callSiteAudit: [], confirmSuppressed: [] } }], usage: { input_tokens: 100, output_tokens: 10 } });
const grepMsg = () => ({ content: [{ type: 'tool_use', id: 'tg', name: 'grep', input: { pattern: 'x' } }], usage: { input_tokens: 100, output_tokens: 10 } });
const fast = (extra) => ({ ...config, retryBaseDelayMs: 0, ...extra });

test('isTransientError: retry 429/5xx/overloaded/network, never 4xx like the credit-balance 400', () => {
  const withStatus = (s, type) => Object.assign(new Error('x'), { status: s, error: type ? { type } : undefined });
  assert.equal(isTransientError(withStatus(529, 'overloaded_error')), true);
  assert.equal(isTransientError(withStatus(429, 'rate_limit_error')), true);
  assert.equal(isTransientError(withStatus(503, 'api_error')), true);
  assert.equal(isTransientError({ error: { type: 'overloaded_error' } }), true);
  assert.equal(isTransientError(new Error('socket hang up')), true);
  assert.equal(isTransientError(withStatus(400, 'invalid_request_error')), false); // credit balance / malformed
  assert.equal(isTransientError(withStatus(401)), false);
  assert.equal(isTransientError(withStatus(403)), false);
  assert.equal(isTransientError(new Error('some unrelated failure')), false);
});

test('every request asks for summarized thinking + task budget on the primary model', async () => {
  const { client, calls } = scriptedClient([submitMsg()]);
  await runReviewAgent({ client, config: fast(), system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.equal(calls[0].model, 'claude-opus-4-8');
  assert.deepEqual(calls[0].thinking, { type: 'adaptive', display: 'summarized' }); // otherwise thinking streams back empty
  assert.deepEqual(calls[0].betas, ['task-budgets-2026-03-13']);
});

test('retries a transient error and recovers on the same model', async () => {
  const { client, calls } = scriptedClient([overloaded(), submitMsg()]);
  const out = await runReviewAgent({ client, config: fast({ maxTransientRetries: 2 }), system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.equal(out.interruptedReason, null);
  assert.equal(out.submitted, true);
  assert.equal(calls.length, 2); // one failed attempt, one successful retry
});

test('falls back to the fallback model after the primary exhausts its retries', async () => {
  const { client, calls } = scriptedClient([overloaded(), overloaded(), submitMsg()]);
  const cfg = fast({ maxTransientRetries: 1, fallbackModel: 'claude-opus-4-7' });
  const out = await runReviewAgent({ client, config: cfg, system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.equal(out.interruptedReason, null);
  assert.equal(out.submitted, true);
  assert.equal(calls.length, 3); // 2 primary attempts + 1 fallback
  assert.equal(calls[0].model, 'claude-opus-4-8');
  assert.equal(calls[2].model, 'claude-opus-4-7'); // fell back
  assert.deepEqual(calls[2].betas, ['task-budgets-2026-03-13']); // fallback gets the same options — no per-model branch
  assert.equal(calls[2].thinking.display, 'summarized');
});

test('a permanent 400 is not retried and fails loud on the first request', async () => {
  const { client, calls } = scriptedClient([creditBalance()]);
  await assert.rejects(
    runReviewAgent({ client, config: fast(), system: 'sys', userMessage: 'r', root, log: () => {} }),
    /credit balance/,
  );
  assert.equal(calls.length, 1); // no retry, no fallback
});

test('a permanent 400 mid-loop degrades to findings-so-far without retrying', async () => {
  const { client, calls } = scriptedClient([grepMsg(), creditBalance()]);
  const out = await runReviewAgent({ client, config: fast(), system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.equal(out.interruptedReason, 'error');
  assert.deepEqual(out.findings, []);
  assert.equal(calls.length, 2); // round 1 grep + the un-retried 400
});

test('degrades to findings-so-far once every model and retry is exhausted', async () => {
  const { client, calls } = scriptedClient([grepMsg(), overloaded(), overloaded(), overloaded(), overloaded()]);
  const cfg = fast({ maxTransientRetries: 1, fallbackModel: 'claude-sonnet-4-6' });
  const out = await runReviewAgent({ client, config: cfg, system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.equal(out.interruptedReason, 'error');
  assert.deepEqual(out.findings, []);
  assert.equal(calls.length, 5); // round 1 grep + round 2: 2 primary + 2 fallback attempts
});

test('a fallback round is priced at the fallback model\'s real rate, not the primary\'s', async () => {
  const usage = { input_tokens: 100000, output_tokens: 20000 };
  const msg = { content: [{ type: 'tool_use', id: 's', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [] } }], usage };
  // (a) opus-only run
  const a = scriptedClient([msg]);
  const outA = await runReviewAgent({ client: a.client, config, system: 'sys', userMessage: 'r', root, log: () => {} });
  // (b) identical usage, but produced on the sonnet fallback after opus is exhausted
  const b = scriptedClient([overloaded(), overloaded(), msg]);
  const outB = await runReviewAgent({ client: b.client, config: fast({ maxTransientRetries: 1, fallbackModel: 'claude-sonnet-4-6' }), system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.ok(outA.costUsd > 0 && outB.costUsd > 0);
  assert.equal(outA.usedFallback, false);
  assert.equal(outB.usedFallback, true);
  assert.ok(outB.costUsd < outA.costUsd, `fallback (sonnet) cost ${outB.costUsd} should be < primary (opus) cost ${outA.costUsd}`);
});

const refusalMsg = (category, content = []) => ({
  stop_reason: 'refusal',
  stop_details: { type: 'refusal', category },
  content,
  usage: { input_tokens: 100000, output_tokens: 0 },
});

test('a refusal is retried on the fallback model without its output entering the history', async () => {
  const { client, calls } = scriptedClient([refusalMsg('cyber', [{ type: 'text', text: 'partial answer' }]), submitMsg()]);
  const out = await runReviewAgent({ client, config: fast({ fallbackModel: 'claude-opus-4-7' }), system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.equal(out.submitted, true);
  assert.equal(out.interruptedReason, null);
  assert.equal(out.usedFallback, true);
  assert.equal(calls.length, 2);
  assert.equal(calls[1].model, 'claude-opus-4-7');
  assert.deepEqual(calls[1].messages, calls[0].messages);
  assert.ok(out.costUsd >= 0.5, `the refused attempt is billed and must be counted, got ${out.costUsd}`);
});

test('a refusal with no model left to retry on stops the run as a refusal, not a clean pass', async () => {
  const { client, calls } = scriptedClient([grepMsg(), refusalMsg('bio'), submitMsg()]);
  const out = await runReviewAgent({ client, config: fast(), system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.equal(out.interruptedReason, 'refusal');
  assert.equal(out.submitted, false);
  assert.equal(calls.length, 2);
});

test('a reasoning_extraction refusal is not retried on the fallback model', async () => {
  const { client, calls } = scriptedClient([refusalMsg('reasoning_extraction'), submitMsg()]);
  const out = await runReviewAgent({ client, config: fast({ fallbackModel: 'claude-opus-4-7' }), system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.equal(out.interruptedReason, 'refusal');
  assert.equal(out.refusalCategory, 'reasoning_extraction');
  assert.equal(calls.length, 1);
});

test('findings banked before a refusal are still returned', async () => {
  const finding = { title: 'stale ref after unmount', severity: 'high', confidence: 'high' };
  const bounced = { content: [{ type: 'tool_use', id: 'tb', name: 'submit_findings', input: { findings: [finding] } }], usage: { input_tokens: 100, output_tokens: 10 } };
  const { client } = scriptedClient([bounced, refusalMsg('cyber')]);
  const out = await runReviewAgent({ client, config: fast(), system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.equal(out.interruptedReason, 'refusal');
  assert.deepEqual(out.findings, [finding]);
});

const hedgedSubmit = (input) => ({
  content: [
    { type: 'thinking', thinking: 'the sr-only span has no positioned ancestor, which is probably fine since it is out of flow.' },
    { type: 'tool_use', id: 'th', name: 'submit_findings', input },
  ],
  usage: { input_tokens: 100, output_tokens: 10 },
});

test('a refusal of the hand-wave re-ask accepts the submission it was asked to revisit', async () => {
  const finding = { file: 'a.ts', line: 1, severity: 'low', confidence: 'high', category: 'logic', title: 'real one', body: 'b', suggestion: 's' };
  const audit = [{ file: 'a.ts', quotedLine: 'fn(x)', verdict: 'passes', why: 'supplies the field' }];
  const confirm = [{ claim: 'c', predictedFailure: 'p', invariant: 'i', enforcingCode: 'a.ts:1', coversThisPath: 'x', counterexample: 'y', verdict: 'cleared-all-five-passed' }];
  const covered = ['a.ts'];
  const { client, calls } = scriptedClient([
    hedgedSubmit({ findings: [finding], callSiteAudit: audit, confirmSuppressed: confirm, coveredFiles: covered }),
    refusalMsg('reasoning_extraction'),
  ]);
  const lines = [];
  const out = await runReviewAgent({ client, config: fast({ fallbackModel: 'claude-opus-4-7' }), system: 'sys', userMessage: 'r', root, log: (l) => lines.push(l) });
  assert.equal(calls.length, 2);
  assert.equal(out.interruptedReason, null, 'a finished review must not be reported as interrupted');
  assert.equal(out.submitted, true, 'the review checkpoint advances only on a submitted run');
  assert.deepEqual(out.findings, [finding]);
  assert.deepEqual(out.callSiteAudit, audit);
  assert.deepEqual(out.confirmSuppressed, confirm);
  assert.deepEqual(out.coveredFiles, covered);
  assert.deepEqual(out.hedgeGateRefused, { category: 'reasoning_extraction', handWaves: 1 });
  assert.match(lines.join('\n'), /hand-wave \(ungated\) · "the sr-only span has no positioned ancestor, which is probably fine since it is out of flow\."/);
});

test('a refusal after the re-ask round has completed still interrupts the run', async () => {
  const { client } = scriptedClient([
    hedgedSubmit({ findings: [], callSiteAudit: [], confirmSuppressed: [] }),
    grepMsg(),
    refusalMsg('reasoning_extraction'),
  ]);
  const out = await runReviewAgent({ client, config: fast(), system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.equal(out.interruptedReason, 'refusal');
  assert.equal(out.submitted, false);
  assert.equal(out.hedgeGateRefused, null);
});

test('the hand-wave re-ask logs what the resubmit changed', async () => {
  const kept = { claim: 'tokens exist', predictedFailure: 'p', invariant: 'i', enforcingCode: 'a.ts:1', coversThisPath: 'x', counterexample: 'y', verdict: 'cleared-all-five-passed' };
  const routed = { ...kept, claim: 'sr-only span has no positioned ancestor' };
  const resubmit = { content: [{ type: 'tool_use', id: 'tr', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [kept, routed] } }], usage: { input_tokens: 100, output_tokens: 10 } };
  const { client } = scriptedClient([hedgedSubmit({ findings: [], callSiteAudit: [], confirmSuppressed: [kept] }), resubmit]);
  const lines = [];
  await runReviewAgent({ client, config: fast(), system: 'sys', userMessage: 'r', root, log: (l) => lines.push(l) });
  assert.ok(lines.includes('re-ask · findings 0→0 (+0) · confirmSuppressed 1→2 (+1, moved +0) · unchanged=false'), lines.join('\n'));
});

test('the hand-wave re-ask logs an unchanged resubmit as unchanged', async () => {
  const kept = { claim: 'tokens exist', predictedFailure: 'p', invariant: 'i', enforcingCode: 'a.ts:1', coversThisPath: 'x', counterexample: 'y', verdict: 'cleared-all-five-passed' };
  const input = { findings: [], callSiteAudit: [], confirmSuppressed: [kept] };
  const resubmit = { content: [{ type: 'tool_use', id: 'tr', name: 'submit_findings', input }], usage: { input_tokens: 100, output_tokens: 10 } };
  const { client } = scriptedClient([hedgedSubmit(input), resubmit]);
  const lines = [];
  await runReviewAgent({ client, config: fast(), system: 'sys', userMessage: 'r', root, log: (l) => lines.push(l) });
  assert.ok(lines.includes('re-ask · findings 0→0 (+0) · confirmSuppressed 1→1 (+0, moved +0) · unchanged=true'), lines.join('\n'));
});

test('the hand-wave re-ask never quotes the reasoning it scanned', async () => {
  const { client, calls } = scriptedClient([hedgedSubmit({ findings: [], callSiteAudit: [], confirmSuppressed: [] }), submitMsg()]);
  await runReviewAgent({ client, config: fast(), system: 'sys', userMessage: 'r', root, log: () => {} });
  const reask = JSON.stringify(calls[1].messages.at(-1));
  assert.match(reask, /confirmSuppressed/);
  assert.doesNotMatch(reask, /positioned ancestor|out of flow/, 'thinking text must not be sent back to the model');
  assert.doesNotMatch(reask, /your reasoning|your thinking/i);
  assert.match(reask, /reporting rule/);
  assert.match(reask, /severity `low`/);
  assert.doesNotMatch(reask, /impact grounds|cleared on/i);
  assert.doesNotMatch(reask, /\b(acceptable|best-effort|harmless|fine since|not a real bug|not worth reporting)\b/);
  assert.doesNotMatch(reask, /\[hand-wave\]/);
});

test('buildHedgeReask answers every tool_use and ends with the reporting-rule label', () => {
  const msg = buildHedgeReask([{ id: 'ts' }, { id: 'tg' }], 'ts');
  assert.equal(msg.role, 'user');
  assert.deepEqual(msg.content.map((b) => b.tool_use_id ?? b.type), ['ts', 'tg', 'text']);
  assert.ok(msg.content.slice(0, 2).every((b) => b.type === 'tool_result' && b.is_error === true));
  assert.equal(msg.content[0].content, REPORTING_RULE_REASK.text);
  assert.equal(msg.content[1].content, 'Not run — submit_findings was rejected.');
  assert.deepEqual(msg.content[2], { type: 'text', text: REPORTING_RULE_REASK.label, cache_control: { type: 'ephemeral' } });
});

test('buildHedgeReask sends another re-ask when one is passed', () => {
  const msg = buildHedgeReask([{ id: 'ts' }], 'ts', { text: 'T', label: 'L' });
  assert.equal(msg.content[0].content, 'T');
  assert.equal(msg.content[1].text, 'L');
});

test('every refusal logs its request id, category, output tokens and explanation', async () => {
  const refused = { ...refusalMsg('reasoning_extraction'), stop_details: { type: 'refusal', category: 'reasoning_extraction', explanation: 'declined by policy' }, usage: { input_tokens: 100, output_tokens: 412 } };
  const { client } = scriptedClient([grepMsg(), refused]);
  const lines = [];
  await runReviewAgent({ client, config: fast(), system: 'sys', userMessage: 'r', root, log: (l) => lines.push(l) });
  assert.ok(lines.includes('  refusal · request_id=req_2 · category=reasoning_extraction · output_tokens=412 · explanation="declined by policy"'), lines.join('\n'));
});

test('a refused re-ask logs its refusal details', async () => {
  const { client } = scriptedClient([hedgedSubmit({ findings: [], callSiteAudit: [], confirmSuppressed: [] }), refusalMsg('reasoning_extraction')]);
  const lines = [];
  await runReviewAgent({ client, config: fast(), system: 'sys', userMessage: 'r', root, log: (l) => lines.push(l) });
  assert.ok(lines.includes('  refusal · request_id=req_2 · category=reasoning_extraction · output_tokens=0 · explanation="(none)"'), lines.join('\n'));
});

test('a refusal recovered on the fallback model is still recorded', async () => {
  const { client } = scriptedClient([refusalMsg('cyber'), submitMsg()]);
  const out = await runReviewAgent({ client, config: fast({ fallbackModel: 'claude-opus-4-7' }), system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.equal(out.submitted, true);
  assert.deepEqual(out.refusals, [{ category: 'cyber', requestId: 'req_1' }]);
});

test("a refusal explanation can't start a new log line", async () => {
  const refused = { ...refusalMsg('reasoning_extraction'), stop_details: { type: 'refusal', category: 'reasoning_extraction', explanation: 'blocked\n::error::fake' }, usage: { input_tokens: 100, output_tokens: 0 } };
  const { client } = scriptedClient([grepMsg(), refused]);
  const lines = [];
  await runReviewAgent({ client, config: fast(), system: 'sys', userMessage: 'r', root, log: (l) => lines.push(l) });
  const refusalLine = lines.find((l) => l.startsWith('  refusal ·'));
  assert.ok(refusalLine && !refusalLine.includes('\n'), refusalLine);
  assert.ok(refusalLine.endsWith('explanation="blocked\\n::error::fake"'), refusalLine);
});

test('a refusal with no request id and no stop_details still logs its details', async () => {
  const msg = { stop_reason: 'refusal', stop_details: null, content: [], usage: { input_tokens: 10, output_tokens: 0 } };
  const client = { beta: { messages: { stream: () => ({ finalMessage: async () => msg }) } } };
  const lines = [];
  const out = await runReviewAgent({ client, config: fast(), system: 'sys', userMessage: 'r', root, log: (l) => lines.push(l) });
  assert.equal(out.interruptedReason, 'refusal');
  assert.ok(lines.includes('  refusal · request_id=unknown · category=uncategorized · output_tokens=0 · explanation="(none)"'), lines.join('\n'));
});

const ASKS_ABOUT_THE_MODEL = /you examined|your reasoning|your thinking/i;

test('no prompt or tool description sent to the model asks about what it examined or reasoned', () => {
  const sent = {
    REVIEW_AGENT_SYSTEM_PROMPT,
    PRIMARY_RULES_REMINDER,
    CI_ORACLE_RULE,
    VERIFY_SYSTEM_PROMPT,
    TOOL_DEFS: JSON.stringify(TOOL_DEFS),
    REPORTING_RULE_REASK: JSON.stringify(REPORTING_RULE_REASK),
  };
  for (const [name, text] of Object.entries(sent)) assert.doesNotMatch(text, ASKS_ABOUT_THE_MODEL, name);
});

test('the completeness bounce asks about the change, not about what the model examined', async () => {
  const missingRecord = { content: [{ type: 'tool_use', id: 'ts', name: 'submit_findings', input: { findings: [], callSiteAudit: [] } }], usage: { input_tokens: 100, output_tokens: 10 } };
  const { client, calls } = scriptedClient([missingRecord, submitMsg()]);
  await runReviewAgent({ client, config: fast(), system: 'sys', userMessage: 'r', root, log: () => {} });
  const bounce = JSON.stringify(calls[1].messages.at(-1));
  assert.match(bounce, /Every defect candidate in this change goes either in `findings` or in `confirmSuppressed` with all five steps/);
  assert.doesNotMatch(bounce, ASKS_ABOUT_THE_MODEL);
});

const nearCeiling = fast({
  model: 'claude-opus-5-5',
  fallbackModel: 'claude-opus-5',
  maxTransientRetries: 0,
  costCeilingUsd: 2,
  terminalOutputTokens: 16000,
  pricing: { 'claude-opus-5-5': { input: 4, output: 20, cacheRead: 0.2 }, 'claude-opus-5': { input: 5, output: 25 } },
});
const bigContextGrep = (i) => ({
  content: [{ type: 'tool_use', id: `g${i}`, name: 'grep', input: { pattern: 'x' } }],
  usage: { input_tokens: 0, cache_read_input_tokens: 500000, cache_creation_input_tokens: 0, output_tokens: 2410 },
});
const nineBigRounds = () => Array.from({ length: 9 }, (_, i) => bigContextGrep(i));

test('a refusal does not fall back when a cold-cache round on the fallback would cross the ceiling', async () => {
  const refused = { ...refusalMsg('cyber'), usage: { input_tokens: 0, cache_read_input_tokens: 500000, cache_creation_input_tokens: 0, output_tokens: 0 } };
  const { client, calls } = scriptedClient([...nineBigRounds(), refused, submitMsg()]);
  const out = await runReviewAgent({ client, config: nearCeiling, system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.equal(out.interruptedReason, 'refusal');
  assert.equal(calls.length, 10);
  assert.ok(calls.every((c) => c.model === 'claude-opus-5-5'), 'no request may go to the fallback model');
  assert.ok(out.costUsd <= nearCeiling.costCeilingUsd, `spent ${out.costUsd} over the ${nearCeiling.costCeilingUsd} ceiling`);
});

test('an API error does not fall back when a cold-cache round on the fallback would cross the ceiling', async () => {
  const { client, calls } = scriptedClient([...nineBigRounds(), overloaded(), submitMsg()]);
  const out = await runReviewAgent({ client, config: nearCeiling, system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.equal(out.interruptedReason, 'error');
  assert.equal(calls.length, 10);
  assert.ok(calls.every((c) => c.model === 'claude-opus-5-5'), 'no request may go to the fallback model');
  assert.ok(out.costUsd <= nearCeiling.costCeilingUsd, `spent ${out.costUsd} over the ${nearCeiling.costCeilingUsd} ceiling`);
});

test('an API error on the first request does not fall back when the prompt alone would cross the ceiling', async () => {
  const { client, calls } = scriptedClient([overloaded(), submitMsg()]);
  await assert.rejects(
    runReviewAgent({ client, config: nearCeiling, system: 'sys', userMessage: 'r', root, log: () => {}, initialInputTokens: 300000 }),
    /Overloaded/,
  );
  assert.equal(calls.length, 1);
});

test('every request re-sends the previous history unchanged and only appends to it', async () => {
  const toolRound = {
    content: [
      { type: 'thinking', thinking: 'look for the callers', signature: 'sig-1' },
      { type: 'tool_use', id: 'tg1', name: 'grep', input: { pattern: 'x' } },
    ],
    usage: { input_tokens: 100, output_tokens: 10 },
  };
  const handWavingProse = {
    content: [
      { type: 'thinking', thinking: 'The stale ref is harmless.', signature: 'sig-2' },
      { type: 'text', text: 'Reviewed.' },
    ],
    usage: { input_tokens: 100, output_tokens: 10 },
  };
  const submitWithoutAudit = { content: [{ type: 'tool_use', id: 'ts1', name: 'submit_findings', input: { findings: [] } }], usage: { input_tokens: 100, output_tokens: 10 } };
  const hedgeBouncedSubmit = submitMsg();
  const acceptedSubmit = submitMsg();
  const { client, calls } = scriptedClient([toolRound, handWavingProse, submitWithoutAudit, hedgeBouncedSubmit, acceptedSubmit]);
  const lines = [];
  await runReviewAgent({ client, config: fast(), system: 'sys', userMessage: 'r', root, log: (l) => lines.push(l) });
  const joined = lines.join('\n');
  assert.match(joined, /↳ grep/);
  assert.match(joined, /nudging it to call submit_findings/);
  assert.match(joined, /asking once for the completeness record/);
  assert.match(joined, /hand-waved 1 concern/);
  const withoutBreakpoints = (messages) => JSON.parse(JSON.stringify(messages, (key, value) => (key === 'cache_control' ? undefined : value)));
  for (let i = 1; i < calls.length; i++) {
    const before = withoutBreakpoints(calls[i - 1].messages);
    const after = withoutBreakpoints(calls[i].messages);
    assert.ok(after.length > before.length, `request ${i} did not append a turn`);
    assert.deepEqual(after.slice(0, before.length), before, `request ${i} edited the history it re-sent`);
    assert.deepEqual(calls[i].system, calls[0].system);
    assert.deepEqual(calls[i].tools, calls[0].tools);
  }
});

test('logs the model thinking (Thinking ->) when the response carries a thinking block', async () => {
  const logs = [];
  const client = stubClient([
    {
      content: [
        { type: 'thinking', thinking: 'The renderer re-parses the line, so the badge onClick may be dropped.' },
        { type: 'text', text: 'Tracing the handler.' },
        { type: 'tool_use', id: 't1', name: 'grep', input: { pattern: 'onClick' } },
      ],
      usage: { input_tokens: 1000, output_tokens: 200 },
    },
    { content: [{ type: 'tool_use', id: 't2', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [] } }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root, log: (m) => logs.push(m) });
  assert.ok(logs.some((l) => l.startsWith('Thinking -> ')), 'a "Thinking ->" line must be logged when the model thinks');
  assert.ok(logs.some((l) => l.startsWith('Reasoning -> ')), 'a "Reasoning ->" line for the text narration too');
});

test('findHedges catches the impact hand-waves that killed the concern in prose', () => {
  const thinking =
    'findings get banked but dismissed stays null, which is acceptable since dismissed is best-effort anyway. ' +
    'The renderer looks correct. That injection is purely cosmetic so I will leave it.';
  const hits = findHedges(thinking);
  assert.ok(hits.length >= 2, `expected at least 2 hedges, got ${hits.length}`);
  assert.ok(hits.some((h) => /best-effort anyway/.test(h)), 'must catch the run-7 sentence');
  assert.ok(hits.some((h) => /purely cosmetic/.test(h)), 'must catch a cosmetic hand-wave');
});

test('findHedges stays quiet on ordinary reasoning', () => {
  assert.deepEqual(findHedges('I traced the caller and the guard at line 42 prevents the null deref.'), []);
  assert.deepEqual(findHedges(''), []);
  assert.deepEqual(findHedges(undefined), []);
});

test('a submit whose reasoning hand-waved a concern is bounced once, and findings survive the bounce', async () => {
  const found = [{ file: 'a.ts', line: 1, severity: 'low', confidence: 'high', category: 'logic', title: 'real one', body: 'b', suggestion: 's' }];
  const client = stubClient([
    {
      content: [
        { type: 'thinking', thinking: 'dismissed stays null, which is acceptable since it is best-effort anyway.' },
        { type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: found, callSiteAudit: [], confirmSuppressed: [] } },
      ],
      usage: { input_tokens: 100, output_tokens: 10 },
    },
    // the forced re-submit drops findings entirely — they must be recovered from the bank
    {
      content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [] } }],
      usage: { input_tokens: 100, output_tokens: 10 },
    },
  ]);
  const lines = [];
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: (l) => lines.push(l) });
  assert.match(lines.join('\n'), /hand-waved/i, 'the bounce must say why it fired');
  assert.deepEqual(out.findings, found, 'the hedge bounce must bank findings, or it repeats the bug it exists to catch');
});

test('an empty resubmit does not wipe the callSiteAudit banked by the hedge bounce', async () => {
  const audit = [{ file: 'a.ts', quotedLine: 'fn(x)', verdict: 'passes', why: 'supplies the field' }];
  const confirm = [{ claim: 'c', predictedFailure: 'p', invariant: 'i', enforcingCode: 'a.ts:1', coversThisPath: 'x', counterexample: 'y', verdict: 'cleared-all-five-passed' }];
  const client = stubClient([
    {
      content: [
        { type: 'thinking', thinking: 'that one is harmless so I am leaving it out.' },
        { type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: [], callSiteAudit: audit, confirmSuppressed: confirm } },
      ],
      usage: { input_tokens: 100, output_tokens: 10 },
    },
    // retry answers only the hand-wave question and re-sends the records EMPTY
    {
      content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [] } }],
      usage: { input_tokens: 100, output_tokens: 10 },
    },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.deepEqual(out.callSiteAudit, audit, 'completed call-site audit work must survive the bounce');
  // This resubmit reported NO findings, so the model promoted nothing — the empty confirmSuppressed is
  // a dropped record like the others, and the bank is the better answer. Contrast the promote-and-empty
  // test below, where the same empty array IS a retraction because the concern moved into `findings`.
  assert.deepEqual(out.confirmSuppressed, confirm, 'nothing was promoted, so an empty record is a drop');
});

// The compliant path through the hedge bounce: the model is told "put it in confirmSuppressed … or
// move it to findings", it chooses findings, and resubmits with confirmSuppressed: []. Re-injecting
// the bank there publishes "Clearance gate — 1 cleared" for a concern the model just filed as a bug.
test('a concern promoted into findings is not resurrected as a cleared entry', async () => {
  const claim = 'the transient a11y window';
  const cleared = [{ claim, predictedFailure: 'p', invariant: 'i', enforcingCode: 'a.ts:1', coversThisPath: 'x', counterexample: 'y', verdict: 'cleared-all-five-passed' }];
  const promoted = [{ file: 'a.ts', line: 1, title: claim, body: 'b', confidence: 'high', severity: 'low', category: 'bug', suggestion: '', confidenceBasis: 'a.ts:1' }];
  const client = stubClient([
    {
      content: [
        { type: 'thinking', thinking: 'that one is harmless so I am leaving it out.' },
        { type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: cleared } },
      ],
      usage: { input_tokens: 100, output_tokens: 10 },
    },
    // obeys the bounce: promotes the concern and empties the suppression record
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: promoted, callSiteAudit: [], confirmSuppressed: [] } }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.equal(out.findings.length, 1, 'the promoted concern is reported');
  assert.deepEqual(out.confirmSuppressed, [], 'and must NOT also appear as cleared');
  assert.ok(
    !out.confirmSuppressed.some((c) => c.claim === out.findings[0].title),
    'the same concern must never be both a finding and a clearance',
  );
});

test('the exit restore cannot resurrect a bank the accept path already settled', async () => {
  const cl = (claim) => ({ claim, predictedFailure: 'p', invariant: 'i', enforcingCode: 'a.ts:1', coversThisPath: 'x', counterexample: 'y', verdict: 'cleared-all-five-passed' });
  const promoted = [{ file: 'a.ts', line: 1, title: 'concern A', body: 'b', confidence: 'high', severity: 'high', category: 'logic', suggestion: '', confidenceBasis: 'a.ts:1' }];
  const client = stubClient([
    // round 1 banks BOTH clearances
    {
      content: [
        { type: 'thinking', thinking: 'that one is harmless so I am leaving it out.' },
        { type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [cl('concern A'), cl('concern B')] } },
      ],
      usage: { input_tokens: 100, output_tokens: 10 },
    },
    // round 2 accepted: promotes A, and its record contains ONLY A — so the drop empties it
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: promoted, callSiteAudit: [], confirmSuppressed: [cl('concern A')] } }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const lines = [];
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root, log: (l) => lines.push(l) });
  assert.deepEqual(out.confirmSuppressed, [], 'concern B was never in the final submit and must not come back');
  assert.equal(
    lines.filter((l) => l.startsWith('  confirm · ')).length,
    out.confirmSuppressed.length,
    'the run log and the published record must agree',
  );
});

// The invariant is about IDENTITY, not presence. An unrelated finding on the resubmit must not cost
// the whole clearance record — that was the flaw in the earlier "did this submit report findings" rule.
test('an UNRELATED finding does not discard the banked clearance record', async () => {
  const unrelated = [{ file: 'z.ts', line: 9, title: 'Unrelated bug in Button', body: 'b', confidence: 'high', severity: 'high', category: 'logic', suggestion: '', confidenceBasis: 'z.ts:9' }];
  const cleared = [{ claim: 'a totally different cleared concern', predictedFailure: 'p', invariant: 'i', enforcingCode: 'a.ts:1', coversThisPath: 'x', counterexample: 'y', verdict: 'cleared-all-five-passed' }];
  const client = stubClient([
    {
      content: [
        { type: 'thinking', thinking: 'that one is harmless so I am leaving it out.' },
        { type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: unrelated, callSiteAudit: [], confirmSuppressed: cleared } },
      ],
      usage: { input_tokens: 100, output_tokens: 10 },
    },
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: unrelated, callSiteAudit: [], confirmSuppressed: [] } }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.deepEqual(out.confirmSuppressed, cleared, 'an unrelated finding must not cost the clearance record');
});

// A moved-to-findings row is the gate SUCCEEDING and must be kept beside its finding — and its claim
// is the cross-reference that survives the finding being reworded on the way into `findings`.
test('a moved-to-findings claim clears its twin even when the finding was reworded', async () => {
  const claim = 'stale ref after unmount';
  const moved = [{ claim, predictedFailure: 'p', invariant: 'i', enforcingCode: 'a.ts:1', coversThisPath: 'x', counterexample: 'y', verdict: 'is-a-bug-moved-to-findings' }];
  const alsoCleared = [...moved, { claim, predictedFailure: 'p', invariant: 'i', enforcingCode: 'a.ts:1', coversThisPath: 'x', counterexample: 'y', verdict: 'cleared-all-five-passed' }];
  const reworded = [{ file: 'a.ts', line: 1, title: 'Drawer keeps a stale element ref after it unmounts', body: 'b', confidence: 'high', severity: 'high', category: 'logic', suggestion: '', confidenceBasis: 'a.ts:1' }];
  const client = stubClient([
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: reworded, callSiteAudit: [], confirmSuppressed: alsoCleared, dismissed: [{ title: claim, why: 'w' }] } }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.equal(out.confirmSuppressed.length, 1, 'the duplicate CLEARED twin is dropped');
  assert.equal(out.confirmSuppressed[0].verdict, 'is-a-bug-moved-to-findings', 'the moved row is kept — that is the gate working');
  assert.deepEqual(out.dismissed, [], 'and the PR comment must not clear a concern this run filed');
});

// The whole restore table, not just the cells that got reported. Five defects in this area were fixes
// that were right for the reported cell and wrong for a neighbouring one; this pins every cell so the
// next change has to state which one it means to move.
{
  const F1 = [{ file: 'a.ts', line: 1, title: 'F1', body: 'b', confidence: 'high', severity: 'high', category: 'logic', suggestion: '', confidenceBasis: 'a.ts:1' }];
  const A1 = [{ file: 'a.ts', quotedLine: 'A1', verdict: 'passes', why: 'w' }];
  const C1 = [{ claim: 'C1', predictedFailure: 'p', invariant: 'i', enforcingCode: 'a.ts:1', coversThisPath: 'x', counterexample: 'y', verdict: 'cleared-all-five-passed' }];
  const D1 = [{ title: 'D1', why: 'w' }];
  const FRESH = {
    findings: [{ file: 'b.ts', line: 2, title: 'F2', body: 'b', confidence: 'high', severity: 'high', category: 'logic', suggestion: '', confidenceBasis: 'b.ts:2' }],
    callSiteAudit: [{ file: 'b.ts', quotedLine: 'A2', verdict: 'passes', why: 'w' }],
    confirmSuppressed: [{ claim: 'C2', predictedFailure: 'p', invariant: 'i', enforcingCode: 'b.ts:2', coversThisPath: 'x', counterexample: 'y', verdict: 'cleared-all-five-passed' }],
    dismissed: [{ title: 'D2', why: 'w' }],
  };
  const idOf = (arr) => (arr?.length ? (arr[0].title ?? arr[0].claim ?? arr[0].quotedLine) : 'EMPTY');

  // Round 1 banks all four (hedge-bounced). Round 2 varies ONE record; the rest come back supplied-empty.
  const bounceThenResubmit = async (round2) =>
    runReviewAgent({
      client: stubClient([
        {
          content: [
            { type: 'thinking', thinking: 'that one is harmless so I am leaving it out.' },
            { type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: F1, callSiteAudit: A1, confirmSuppressed: C1, dismissed: D1 } },
          ],
          usage: { input_tokens: 100, output_tokens: 10 },
        },
        { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: round2 }], usage: { input_tokens: 100, output_tokens: 10 } },
        // An ABSENT record trips the completeness gate, so that turn is bounced too and the model has
        // to answer once more. The gate is one-shot, so the identical payload is accepted next time.
        { content: [{ type: 'tool_use', id: 'tu_3', name: 'submit_findings', input: round2 }], usage: { input_tokens: 100, output_tokens: 10 } },
      ]),
      config, system: 'sys', userMessage: 'r', root, log: () => {},
    });

  const BANK = { findings: 'F1', callSiteAudit: 'A1', confirmSuppressed: 'C1', dismissed: 'D1' };
  // The rule, stated once: a submitted non-empty array wins, otherwise the bank does. Retraction is
  // NOT a per-record state — it is the filed/cleared invariant, and it only removes a clearance whose
  // claim IDENTIFIES a filed concern. None of the fixtures here collide, so nothing is dropped; the
  // identity case has its own test below.
  const expectFor = (record, input) => (Array.isArray(input[record]) && input[record].length ? idOf(FRESH[record]) : BANK[record]);

  for (const record of ['findings', 'callSiteAudit', 'confirmSuppressed', 'dismissed']) {
    for (const [state, build] of [
      ['absent', (i) => { delete i[record]; }],
      ['supplied-empty', (i) => { i[record] = []; }],
      ['supplied-non-empty', (i) => { i[record] = FRESH[record]; }],
    ]) {
      test(`restore table: ${record} ${state}`, async () => {
        const input = { findings: [], callSiteAudit: [], confirmSuppressed: [], dismissed: [] };
        build(input);
        const out = await bounceThenResubmit(input);
        // Assert EVERY record, not just the varied one — the cross-record rule (findings promoting a
        // concern retracts confirmSuppressed) is exactly the kind of coupling point fixes kept missing.
        for (const r of ['findings', 'callSiteAudit', 'confirmSuppressed', 'dismissed']) {
          assert.equal(idOf(out[r]), expectFor(r, input), `${record} ${state}: ${r} must resolve to ${expectFor(r, input)}`);
        }
      });
    }
  }
}

test('a populated callSiteAudit survives the audit-gate bounce when confirmSuppressed was missing', async () => {
  const audit = [{ file: 'b.ts', quotedLine: 'g(y)', verdict: 'bug', why: 'omission erases shared state' }];
  const client = stubClient([
    // callSiteAudit done, confirmSuppressed absent -> bounced; the audit must not be thrown away
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: [], callSiteAudit: audit } }], usage: { input_tokens: 100, output_tokens: 10 } },
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [] } }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.deepEqual(out.callSiteAudit, audit, 'the audit gate must bank the half it already received');
});

test('a real resubmit still replaces the banked records (restore is a fallback, not a freeze)', async () => {
  const first = [{ file: 'a.ts', quotedLine: 'old', verdict: 'passes', why: 'old' }];
  const second = [{ file: 'a.ts', quotedLine: 'new', verdict: 'bug', why: 'revised after the bounce' }];
  const client = stubClient([
    {
      content: [
        { type: 'thinking', thinking: 'this is harmless, skipping.' },
        { type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: [], callSiteAudit: first, confirmSuppressed: [] } },
      ],
      usage: { input_tokens: 100, output_tokens: 10 },
    },
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: [], callSiteAudit: second, confirmSuppressed: [] } }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.deepEqual(out.callSiteAudit, second, 'a non-empty resubmit must win over the bank');
});

// A bounce banks the records, then the run dies before any accepted submit: prose -> nudge -> prose -> break.
// Everything banked must still reach the caller, or the bounce silently costs the work it was protecting.
const diesAfterBounce = (firstInput) =>
  stubClient([
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: firstInput }], usage: { input_tokens: 100, output_tokens: 10 } },
    { content: [{ type: 'text', text: 'I think that is all.' }], usage: { input_tokens: 100, output_tokens: 10 } },
    { content: [{ type: 'text', text: 'still all.' }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);

test('banked dismissed survives a run that never lands an accepted submit', async () => {
  const dismissed = [{ title: 'ref could be stale', why: 'the effect re-runs on every open', anchor: 'a.ts:1' }];
  const client = diesAfterBounce({ findings: [], callSiteAudit: [], dismissed });
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.deepEqual(out.dismissed, dismissed, 'cleared concerns must still reach the status comment');
});

test('banked callSiteAudit survives a run that never lands an accepted submit', async () => {
  const audit = [{ file: 'a.ts', quotedLine: 'fn(x)', verdict: 'passes', why: 'all callers updated' }];
  const client = diesAfterBounce({ findings: [], callSiteAudit: audit });
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.deepEqual(out.callSiteAudit, audit, 'the audit must still reach the job summary');
});

test('banked confirmSuppressed survives a run that never lands an accepted submit', async () => {
  const confirm = [
    { claim: 'c', predictedFailure: 'p', invariant: 'i', enforcingCode: 'a.ts:1', coversThisPath: 'x', counterexample: 'y', verdict: 'cleared-all-five-passed' },
  ];
  // callSiteAudit omitted, not empty — supplying both fields would satisfy the gate and never bounce.
  const client = diesAfterBounce({ findings: [], confirmSuppressed: confirm });
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.deepEqual(out.confirmSuppressed, confirm, 'the suppression record must survive the bounce');
});

test('an empty resubmit does not wipe the dismissed banked by the bounce', async () => {
  const dismissed = [{ title: 'ref could be stale', why: 'the effect re-runs on every open', anchor: 'a.ts:1' }];
  const client = stubClient([
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: [], callSiteAudit: [], dismissed } }], usage: { input_tokens: 100, output_tokens: 10 } },
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [], dismissed: [] } }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.deepEqual(out.dismissed, dismissed, 'an empty resubmit must not drop banked clears');
});

test('a real resubmit still replaces the banked dismissed (restore is a fallback, not a freeze)', async () => {
  const first = [{ title: 'old concern', why: 'old', anchor: 'a.ts:1' }];
  const second = [{ title: 'revised concern', why: 'new', anchor: 'a.ts:2' }];
  const client = stubClient([
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: [], callSiteAudit: [], dismissed: first } }], usage: { input_tokens: 100, output_tokens: 10 } },
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [], dismissed: second } }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.deepEqual(out.dismissed, second, 'a non-empty resubmit must win over the bank');
});

test('a resubmit that omits dismissed still restores the banked copy', async () => {
  const dismissed = [{ title: 'ref could be stale', why: 'the effect re-runs on every open', anchor: 'a.ts:1' }];
  const client = stubClient([
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: [], callSiteAudit: [], dismissed } }], usage: { input_tokens: 100, output_tokens: 10 } },
    // answers only the bounce's question; omission means "did not re-answer", not "withdrawn"
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [] } }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.deepEqual(out.dismissed, dismissed);
});

test('the hedge bounce fires at most once', async () => {
  const hedge = { type: 'thinking', thinking: 'that is harmless so I will skip it.' };
  const submit = (id) => ({
    content: [hedge, { type: 'tool_use', id, name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [] } }],
    usage: { input_tokens: 100, output_tokens: 10 },
  });
  const client = stubClient([submit('t1'), submit('t2'), submit('t3')]);
  const lines = [];
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root, log: (l) => lines.push(l) });
  assert.equal(lines.filter((l) => /hand-waved/i.test(l)).length, 1, 'a second hedged submit must be accepted, not looped');
  assert.deepEqual(out.findings, []);
});

test('budget guidance carries the sufficiency rule into every round', () => {
  for (const frac of [0.1, 0.5, 0.9]) {
    assert.match(budgetGuidance(frac), /already answered with a cited line/i, `missing at frac=${frac}`);
  }
});

test('a cleared concern logs its cited enforcing code, and a missing citation is loud', async () => {
  const confirm = [
    {
      claim: 'dismissed lost on the bounced-submit path',
      predictedFailure: 'attempt 1 supplies dismissed and omits callSiteAudit; the bounce discards it',
      invariant: 'dismissed is banked before the continue, like findings',
      enforcingCode: 'agent-loop.mjs:294: if (Array.isArray(submittedFindings) && submittedFindings.length) bankedFindings = submittedFindings;',
      coversThisPath: 'it does NOT cover the rejection branch',
      counterexample: 'bounce with dismissed set -> dismissed is null on resubmit',
      verdict: 'is-a-bug-moved-to-findings',
    },
    {
      claim: 'anchor backtick breaks the code span',
      predictedFailure: 'an anchor containing a backtick breaks the markdown span',
      invariant: 'sanitizeText escapes backticks',
      enforcingCode: '',
      coversThisPath: 'n/a',
      counterexample: '',
      verdict: 'cleared-all-five-passed',
    },
  ];
  const client = stubClient([
    {
      content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: confirm } }],
      usage: { input_tokens: 100, output_tokens: 10 },
    },
  ]);
  const lines = [];
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: (l) => lines.push(l) });
  const joined = lines.join('\n');
  assert.deepEqual(out.confirmSuppressed, confirm);
  assert.match(joined, /agent-loop\.mjs:294/, 'the cited enforcing line must be visible in the run log');
  assert.match(joined, /NO CODE CITED/, 'an empty enforcingCode must be called out, not printed as blank');
  assert.match(joined, /NOT ATTEMPTED/, 'a missing counterexample must be called out');
});

// Six break statements reach the return without passing the in-submit restore, so a bounced submit's
// audit/confirm were banked and then dropped on any non-submit exit.
test("a bounced submit's audit and confirm survive a no-tool-call exit", async () => {
  const audit = [{ file: 'a.ts', quotedLine: 'fn(x)', verdict: 'passes', why: 'supplies the field' }];
  const confirm = [{ claim: 'c', predictedFailure: 'p', invariant: 'i', enforcingCode: 'a.ts:1', coversThisPath: 'x', counterexample: 'y', verdict: 'cleared-all-five-passed' }];
  const client = stubClient([
    {
      content: [
        { type: 'thinking', thinking: 'that one is harmless so I am leaving it out.' },
        { type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: [], callSiteAudit: audit, confirmSuppressed: confirm } },
      ],
      usage: { input_tokens: 100, output_tokens: 10 },
    },
    { content: [{ type: 'text', text: 'I am done.' }], usage: { input_tokens: 100, output_tokens: 10 } },
    { content: [{ type: 'text', text: 'Still done.' }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.equal(out.submitted, false, 'no successful submit happened');
  assert.deepEqual(out.callSiteAudit, audit, 'banked audit must survive an exit that never reaches the submit branch');
  assert.deepEqual(out.confirmSuppressed, confirm, 'banked confirm must survive the same exit');
});

test('the accepted-submit path still wins over the bank', async () => {
  const banked = [{ file: 'a.ts', quotedLine: 'old', verdict: 'passes', why: 'old' }];
  const fresh = [{ file: 'a.ts', quotedLine: 'new', verdict: 'bug', why: 'revised' }];
  const client = stubClient([
    {
      content: [
        { type: 'thinking', thinking: 'this is harmless, skipping.' },
        { type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: [], callSiteAudit: banked, confirmSuppressed: [] } },
      ],
      usage: { input_tokens: 100, output_tokens: 10 },
    },
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: [], callSiteAudit: fresh, confirmSuppressed: [] } }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root, log: () => {} });
  assert.deepEqual(out.callSiteAudit, fresh, 'a non-empty resubmit must still beat the bank');
});

// Restoring the records is pointless if nobody can read them: every exit path breaks before the
// submit branch's logging, so a bounced-then-interrupted run printed nothing about the gate.
test('the audit and the clearance gate are logged even when the run never submits', async () => {
  const audit = [{ file: 'a.ts', line: 7, quotedLine: 'fn(x)', verdict: 'bug', why: 'omission erases shared state' }];
  const confirm = [{
    claim: 'dismissed lost on exit', predictedFailure: 'bank then break', invariant: 'none enforced',
    enforcingCode: 'agent-loop.mjs:466 `dismissed ?? []`', coversThisPath: 'breaks never set it',
    counterexample: 'constructed it', verdict: 'cleared-all-five-passed',
  }];
  const client = stubClient([
    {
      content: [
        { type: 'thinking', thinking: 'that one is harmless so I am leaving it out.' },
        { type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: [], callSiteAudit: audit, confirmSuppressed: confirm } },
      ],
      usage: { input_tokens: 100, output_tokens: 10 },
    },
    { content: [{ type: 'text', text: 'I am done.' }], usage: { input_tokens: 100, output_tokens: 10 } },
    { content: [{ type: 'text', text: 'Still done.' }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const lines = [];
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root, log: (l) => lines.push(l) });
  const joined = lines.join('\n');
  assert.equal(out.submitted, false, 'this run never successfully submitted');
  assert.match(joined, /audit · BUG .*a\.ts:7/, 'the banked audit must be readable in the run log');
  assert.match(joined, /confirm · CLEARED-ALL-FIVE-PASSED dismissed lost on exit/, 'the gate record must be readable');
  assert.match(joined, /invariant: none enforced/, 'the failed gate step must be readable');
  assert.doesNotMatch(joined, /submit_findings →/, 'a run that never submitted must not claim it did');
});

test('a normal submit logs the records exactly once', async () => {
  const audit = [{ file: 'a.ts', line: 1, quotedLine: 'fn(x)', verdict: 'passes', why: 'supplies it' }];
  const client = stubClient([
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: [], callSiteAudit: audit, confirmSuppressed: [] } }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const lines = [];
  await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root, log: (l) => lines.push(l) });
  assert.equal(lines.filter((l) => /audit · PASSES/.test(l)).length, 1, 'the restore-path call must not double-log');
});

test('the ceiling stops the loop even after wind-down has begun', async () => {
  const tight = { ...config, costCeilingUsd: 1.0, terminalOutputTokens: 8000 };
  const client = stubClient([
    // Round 1: cheap exploration. 4000 output = $0.10.
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'read_file', input: { path: 'a.ts' } }], usage: { input_tokens: 0, output_tokens: 4000 } },
    // Round 2: expensive. 30000 output = $0.75. Spent = $0.85.
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'read_file', input: { path: 'b.ts' } }], usage: { input_tokens: 0, output_tokens: 30000 } },
    // Round 3 is the wind-down submit turn. It omits confirmSuppressed, which would normally
    // bounce. 8000 output = $0.20. Spent = $1.05, over the $1.00 ceiling.
    { content: [{ type: 'tool_use', id: 'tu_3', name: 'submit_findings', input: { findings: [], callSiteAudit: [] } }], usage: { input_tokens: 0, output_tokens: 8000 } },
    // This must NEVER be requested. If the loop consumes it, the ceiling is unenforced.
    { content: [{ type: 'tool_use', id: 'tu_4', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [] } }], usage: { input_tokens: 0, output_tokens: 8000 } },
  ]);
  const lines = [];
  const out = await runReviewAgent({ client, config: tight, system: 'sys', userMessage: 'review', root, log: (l) => lines.push(l) });
  assert.equal(out.rounds, 3, 'the loop must not make a fourth request once the ceiling is passed');
  assert.equal(out.interruptedReason, 'budget');
});

test('a bounce that cannot be afforded is skipped loudly, not silently', async () => {
  const tight = { ...config, costCeilingUsd: 1.0, terminalOutputTokens: 8000 };
  const client = stubClient([
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'read_file', input: { path: 'a.ts' } }], usage: { input_tokens: 0, output_tokens: 30000 } },
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: [], callSiteAudit: [] } }], usage: { input_tokens: 0, output_tokens: 8000 } },
    { content: [{ type: 'tool_use', id: 'tu_3', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [] } }], usage: { input_tokens: 0, output_tokens: 8000 } },
  ]);
  const lines = [];
  await runReviewAgent({ client, config: tight, system: 'sys', userMessage: 'review', root, log: (l) => lines.push(l) });
  assert.match(lines.join('\n'), /gate-skipped/, 'skipping a gate for budget reasons must be logged');
});

test('a bounce that CAN be afforded still runs — the gate is not weakened', async () => {
  const client = stubClient([
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: [], callSiteAudit: [] } }], usage: { input_tokens: 100, output_tokens: 10 } },
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [] } }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const lines = [];
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: (l) => lines.push(l) });
  assert.equal(out.rounds, 2, 'with budget to spare the completeness bounce must still fire');
  assert.match(lines.join('\n'), /missing confirmSuppressed/);
});

test('winding down and then submitting is NOT an interrupt — the commit must be markable', async () => {
  const tight = { ...config, costCeilingUsd: 1.0, terminalOutputTokens: 8000 };
  const client = stubClient([
    // Round 1 is expensive enough that round 2 trips the wind-down projection.
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'read_file', input: { path: 'a.ts' } }], usage: { input_tokens: 0, output_tokens: 30000 } },
    // Round 2 is the wind-down turn and the model does exactly what it was asked: a complete submit.
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [] } }], usage: { input_tokens: 0, output_tokens: 100 } },
  ]);
  const out = await runReviewAgent({ client, config: tight, system: 'sys', userMessage: 'review', root, log: () => {} });
  assert.equal(out.submitted, true, 'the model submitted');
  assert.equal(out.windDownReason, 'budget', 'the wind-down still has to be reported');
  assert.equal(out.interruptedReason, null, 'a completed submit after wind-down is NOT an interrupt');
});

test('winding down and then NOT submitting is still an interrupt', async () => {
  const tight = { ...config, costCeilingUsd: 1.0, terminalOutputTokens: 8000 };
  const client = stubClient([
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'read_file', input: { path: 'a.ts' } }], usage: { input_tokens: 0, output_tokens: 30000 } },
    // Told to submit; keeps reading instead.
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'read_file', input: { path: 'b.ts' } }], usage: { input_tokens: 0, output_tokens: 100 } },
  ]);
  const out = await runReviewAgent({ client, config: tight, system: 'sys', userMessage: 'review', root, log: () => {} });
  assert.equal(out.submitted, false);
  assert.equal(out.interruptedReason, 'budget', 'ignoring the submit request must block the checkpoint');
});

test('the truncation re-issue is capped by the REMAINING budget, not maxOutputTokens', async () => {
  // Ceiling $0.90. The truncated turn costs 110k cache-read ($0.055) + its 12k output cap ($0.30) =
  // $0.355, leaving $0.545. The re-issue re-reads the same context ($0.055), so ~$0.49 is left for
  // output — about 19600 tokens at $25/M, NOT the 64000 that maxOutputTokens would allow.
  const cfg = { ...config, costCeilingUsd: 0.9, roundOutputTokens: 12000, maxOutputTokens: 64000 };
  const seen = [];
  const client = {
    beta: {
      messages: {
        stream(params) {
          seen.push(params.max_tokens);
          return seen.length === 1
            ? { finalMessage: async () => ({ content: [{ type: 'text', text: 'partial' }], usage: { cache_read_input_tokens: 110000, output_tokens: 12000 }, stop_reason: 'max_tokens' }) }
            : { finalMessage: async () => ({ content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [] } }], usage: { input_tokens: 0, output_tokens: 100 }, stop_reason: 'tool_use' }) };
        },
      },
    },
  };
  await runReviewAgent({ client, config: cfg, system: 'sys', userMessage: 'review', root, log: () => {} });
  assert.equal(seen.length, 2, 'the retry must still happen when some budget remains');
  assert.ok(seen[1] < cfg.maxOutputTokens, `retry cap ${seen[1]} must be budget-derived, not maxOutputTokens`);
  assert.ok(seen[1] > 19000 && seen[1] < 21000, `expected ~20000 affordable output tokens, got ${seen[1]}`);
});

test('a truncated round is NOT re-issued when no larger cap is affordable', async () => {
  // Ceiling $0.50: the 12k truncation alone costs $0.30, leaving $0.20 = 8000 tokens < the 12000 cap
  // that just truncated, so a re-issue cannot get further.
  const tight = { ...config, costCeilingUsd: 0.5, roundOutputTokens: 12000, maxOutputTokens: 64000 };
  let calls = 0;
  const client = {
    beta: {
      messages: {
        stream(params) {
          calls += 1;
          if (calls === 1) {
            return { finalMessage: async () => ({ content: [{ type: 'text', text: 'partial' }], usage: { input_tokens: 0, output_tokens: 12000 }, stop_reason: 'max_tokens' }) };
          }
          throw new Error(`re-issued at max_tokens=${params.max_tokens} with no budget for a larger cap`);
        },
      },
    },
  };
  const out = await runReviewAgent({ client, config: tight, system: 'sys', userMessage: 'review', root, log: () => {} });
  assert.equal(calls, 1, 'the unaffordable re-issue must never be sent');
  assert.equal(out.interruptedReason, 'budget');
  assert.equal(out.submitted, false, 'a truncated turn is not a submission — the commit must not be marked reviewed');
});

test('a wind-down turn that answers with prose is reported as a budget cut, not a clean pass', async () => {
  const tight = { ...config, costCeilingUsd: 1.0, terminalOutputTokens: 8000 };
  const client = stubClient([
    // Round 1 is expensive enough that round 2 becomes the wind-down turn.
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'read_file', input: { path: 'a.ts' } }], usage: { input_tokens: 0, output_tokens: 30000 } },
    // Asked to submit; replies with prose and no tool call. The nudge is skipped while winding down.
    { content: [{ type: 'text', text: 'I think it looks fine.' }], usage: { input_tokens: 0, output_tokens: 50 } },
  ]);
  const out = await runReviewAgent({ client, config: tight, system: 'sys', userMessage: 'review', root, log: () => {} });
  assert.equal(out.submitted, false);
  assert.equal(out.interruptedReason, 'budget', 'README requires a budget cut to be flagged, never published silently');
  assert.equal(out.windDownReason, 'budget');
});

test('an ordinary prose-only give-up is still NOT a budget interrupt', async () => {
  // Pins the distinction the guard exists for: without wind-down this must stay null so review-agent
  // reports "returned prose only" instead of misattributing it to the ceiling.
  const client = stubClient([
    { content: [{ type: 'text', text: 'looks clean' }], usage: { input_tokens: 1000, output_tokens: 10 } },
    { content: [{ type: 'text', text: 'still clean' }], usage: { input_tokens: 500, output_tokens: 5 } },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: () => {} });
  assert.equal(out.submitted, false);
  assert.equal(out.interruptedReason, null);
});

test('a hedge gate skipped for budget logs the hand-wave texts, and banked findings log their basis', async () => {
  const tight = { ...config, costCeilingUsd: 1.0, terminalOutputTokens: 8000 };
  const found = [
    { file: 'a.ts', line: 1, severity: 'low', confidence: 'medium', category: 'frontend', title: 'bar overflow', body: 'b', suggestion: 's', confidenceBasis: 'a.ts:1 — the height math', counterEvidence: 'the e2e computes the same gap and is green' },
  ];
  const client = stubClient([
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'read_file', input: { path: 'a.ts' } }], usage: { input_tokens: 0, output_tokens: 30000 } },
    {
      content: [
        { type: 'thinking', thinking: 'the spill is purely cosmetic so it can ship.' },
        { type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: found, callSiteAudit: [], confirmSuppressed: [] } },
      ],
      usage: { input_tokens: 0, output_tokens: 8000 },
    },
  ]);
  const lines = [];
  const out = await runReviewAgent({ client, config: tight, system: 'sys', userMessage: 'review', root, log: (l) => lines.push(l) });
  const joined = lines.join('\n');
  assert.match(joined, /gate-skipped/, 'the skip itself must be logged');
  assert.match(joined, /hand-wave \(ungated\) · "the spill is purely cosmetic so it can ship\."/, 'the skipped gate must log WHAT went ungated');
  assert.deepEqual(out.findings, found, 'the banked findings are still published');
  assert.match(joined, /low\/medium bar overflow/, 'banked findings must be logged like accepted ones');
  assert.match(joined, /basis: a\.ts:1 — the height math/, 'including the confidence basis');
  assert.match(joined, /against: the e2e computes the same gap and is green/, 'and the recorded counter-evidence');
});

test('the prioritize guidance no longer licenses skipping the read that settles a formed concern', () => {
  const g = budgetGuidance(0.5);
  assert.doesNotMatch(g, /avoid low-value exploration/, 'PR #234: this phrase beat "severity never decides WHETHER to check"');
  assert.match(g, /FORMED/, 'formed concerns are called out explicitly');
  assert.match(g, /whatever its severity/, 'the severity carve-out must be on the live channel');
});

test('the converge guidance demands settling every formed concern, not only high/critical ones', () => {
  const g = budgetGuidance(0.8);
  assert.doesNotMatch(g, /high\/critical/, 'PR #234: "confirm only high/critical" excused filing a low concern unverified');
  assert.match(g, /settle every concern you have already formed/);
});

test('coveredFiles survives the completeness bounce and is returned', async () => {
  const client = stubClient([
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: [], callSiteAudit: [], coveredFiles: ['src/a.tsx', 'src/b.ts'] } }], usage: { input_tokens: 100, output_tokens: 10 } },
    // forced re-submit omits coveredFiles entirely — the bank must preserve it
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [] } }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: () => {} });
  assert.deepEqual(out.coveredFiles, ['src/a.tsx', 'src/b.ts'], 'declared coverage must survive a bounce');
});

test('a run that never submits returns empty coveredFiles and the served-file list', async () => {
  const client = stubClient([
    { content: [{ type: 'text', text: 'just prose' }], usage: { input_tokens: 100, output_tokens: 10 } },
    { content: [{ type: 'text', text: 'still prose' }], usage: { input_tokens: 100, output_tokens: 10 } },
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'review', root, log: () => {} });
  assert.deepEqual(out.coveredFiles, []);
  assert.ok(Array.isArray(out.servedFiles));
});

test('the wind-down message asks for coveredFiles', async () => {
  // Ceiling must sit ABOVE round 1's $0.75 spend (30000 out tokens) so the wind-down turn fires
  // instead of the hard ceiling break — same shape as the existing unaffordable-bounce test.
  const tight = { ...config, costCeilingUsd: 1.0, terminalOutputTokens: 8000 };
  const client = stubClient([
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'read_file', input: { path: 'a.ts' } }], usage: { input_tokens: 0, output_tokens: 30000 } },
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: [], callSiteAudit: [], confirmSuppressed: [], coveredFiles: [] } }], usage: { input_tokens: 0, output_tokens: 100 } },
  ]);
  let windDownText = '';
  const spyClient = {
    beta: { messages: { stream(params) {
      const userTexts = params.messages.filter((m) => m.role === 'user').flatMap((m) => (Array.isArray(m.content) ? m.content : [])).filter((b) => b.type === 'text').map((b) => b.text);
      windDownText = userTexts.find((t) => /out of review budget|round limit/.test(t)) ?? windDownText;
      return { finalMessage: async () => client.beta.messages.stream().finalMessage() };
    } } },
  };
  await runReviewAgent({ client: spyClient, config: tight, system: 'sys', userMessage: 'review', root, log: () => {} });
  assert.match(windDownText, /coveredFiles/, 'the wind-down turn must ask for the coverage declaration');
});

const rcRoot = mkdtempSync(join(tmpdir(), 't3rc-'));
writeFileSync(join(rcRoot, 'useOverlayLifecycle.ts'), 'x\n  return { shouldRender: open || isClosing };\n');
const rcFound = [
  { file: 'a.tsx', line: 1, severity: 'low', confidence: 'high', category: 'frontend', title: 'blanks during close fade', body: 'b', suggestion: 's' },
  { file: 'b.css', line: 2, severity: 'low', confidence: 'high', category: 'accessibility', title: 'clickable during close fade', body: 'b', suggestion: 's' },
];
const rcScan = [
  { title: 'blanks during close fade', status: 'filed', failsAt: 'a.tsx:1 files', originatesAt: 'useOverlayLifecycle.ts:2 return { shouldRender: open || isClosing };' },
  { title: 'clickable during close fade', status: 'filed', failsAt: 'b.css:2 pointer-events', originatesAt: 'useOverlayLifecycle.ts:2 shouldRender' },
];
const rcCluster = {
  title: 'shell leaves the exit window to consumers',
  sharedMechanism: 'useOverlayLifecycle.ts:2 return { shouldRender: open || isClosing };',
  members: [
    { title: 'blanks during close fade', how: 'content derived from open dies first' },
    { title: 'clickable during close fade', how: 'pointer-events keyed on open' },
  ],
  recommendation: 'shell owns the exit window',
  nextSymptom: 'the next consumer gets the interval wrong its own way',
};
const base = { callSiteAudit: [], confirmSuppressed: [], rootCauseScan: rcScan, rootCauses: [rcCluster] };
const u = { input_tokens: 100, output_tokens: 10 };
const sub = (id, input) => ({ content: [{ type: 'tool_use', id, name: 'submit_findings', input }], usage: u });

test('rootCauses survive a hedge bounce whose resubmit omits them', async () => {
  const client = stubClient([
    { content: [{ type: 'thinking', thinking: 'that one is harmless so I am leaving it out.' }, { type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { ...base, findings: rcFound } }], usage: u },
    sub('tu_2', { callSiteAudit: [], confirmSuppressed: [], rootCauseScan: [], findings: rcFound }),
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root: rcRoot, log: () => {} });
  assert.equal(out.rounds, 2);
  assert.equal(out.rootCauses.length, 1, 'a resubmit that OMITS the field is lossy, so the bank refills it');
  assert.equal(out.rootCauses[0].title, rcCluster.title);
});

test('a cluster naming a member that is not filed is bounced once with the member named', async () => {
  const client = stubClient([
    sub('tu_1', { ...base, rootCauseScan: [rcScan[0]], findings: [rcFound[0]] }),
    sub('tu_2', { ...base, findings: rcFound }),
  ]);
  const lines = [];
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root: rcRoot, log: (l) => lines.push(l) });
  assert.equal(out.rounds, 2);
  assert.match(lines.join('\n'), /clickable during close fade/);
  assert.equal(out.findings.length, 2);
  assert.equal(out.rootCauses.length, 1);
});

test('a member that is already reported on the PR counts as filed', async () => {
  const client = stubClient([sub('tu_1', { ...base, findings: [rcFound[0]] })]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root: rcRoot, log: () => {}, priorTitles: ['Clickable during close fade'] });
  assert.equal(out.rounds, 1);
  assert.equal(out.rootCauses.length, 1);
});

test('a cluster whose cited mechanism is not at the PR head is bounced once with the reason', async () => {
  const bad = { ...rcCluster, sharedMechanism: 'useOverlayLifecycle.ts:2 return { somethingElse }' };
  const client = stubClient([
    sub('tu_1', { ...base, rootCauses: [bad], findings: rcFound }),
    sub('tu_2', { ...base, findings: rcFound }),
  ]);
  const lines = [];
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root: rcRoot, log: (l) => lines.push(l) });
  assert.equal(out.rounds, 2);
  assert.match(lines.join('\n'), /citation|not found|does not match/i);
  assert.equal(out.rootCauses.length, 1);
});

test('two scan entries citing one line with no cluster are bounced once asking for the cluster', async () => {
  const client = stubClient([
    sub('tu_1', { ...base, rootCauses: [], findings: rcFound }),
    sub('tu_2', { ...base, findings: rcFound }),
  ]);
  const lines = [];
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root: rcRoot, log: (l) => lines.push(l) });
  assert.equal(out.rounds, 2);
  assert.match(lines.join('\n'), /useOverlayLifecycle\.ts:2/, 'the bounce names the shared line');
  assert.match(lines.join('\n'), /blanks during close fade.*clickable during close fade|clickable during close fade.*blanks during close fade/s);
  assert.equal(out.rootCauses.length, 1);
});

test('a submit without rootCauseScan is bounced by the completeness gate when there is something to scan', async () => {
  const { rootCauseScan: _omit, ...noScan } = base;
  const client = stubClient([sub('tu_1', { ...noScan, rootCauses: [], findings: rcFound }), sub('tu_2', { ...base, findings: rcFound })]);
  const lines = [];
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root: rcRoot, log: (l) => lines.push(l) });
  assert.equal(out.rounds, 2);
  assert.match(lines.join('\n'), /missing.*rootCauseScan/);
  assert.equal(out.submitted, true);
  assert.equal(out.rootCauses.length, 1);
});

test('a submit without rootCauseScan is accepted when there is nothing to scan', async () => {
  const client = stubClient([sub('tu_1', { callSiteAudit: [], confirmSuppressed: [], findings: [] })]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root: rcRoot, log: () => {} });
  assert.equal(out.rounds, 1);
});

test('every submit logs what rootCauses it carried, including an interrupted one', async () => {
  const usage = { input_tokens: 200000, output_tokens: 8000 };
  const cfg = { ...config, costCeilingUsd: 2, pricing: { 'claude-opus-4-8': { input: 5, output: 25 } }, model: 'claude-opus-4-8' };
  const client = stubClient([
    { content: [{ type: 'text', text: 'thinking' }], usage },
    { content: [{ type: 'thinking', thinking: 'that one is harmless so I am leaving it out.' }, { type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { ...base, findings: [rcFound[0]] } }], usage },
    sub('tu_2', { ...base, findings: rcFound }),
  ]);
  const lines = [];
  const out = await runReviewAgent({ client, config: cfg, system: 'sys', userMessage: 'r', root: rcRoot, log: (l) => lines.push(l) });
  assert.equal(out.rounds, 2, 'the hedge bounce is unaffordable, so the run stops interrupted');
  assert.equal(out.interruptedReason, 'budget');
  const joined = lines.join('\n');
  assert.match(joined, /rootCauses · submitted 1 · kept 0/, 'the interrupted submit still reports its clusters');
  assert.match(joined, /unfiled-member.*clickable during close fade/);
  assert.match(joined, /scan · 2 entr/);
  assert.deepEqual(out.rootCauses, []);
});


test('a concern dismissed as covered that shares an origin with a finding is bounced once, asking for it to be filed as a member', async () => {
  const covered = { title: 'focus restored mid-fade', status: 'dismissed-as-covered', failsAt: 'useFocusTrap.ts:9 focus()', originatesAt: 'useOverlayLifecycle.ts:2 shouldRender' };
  const filedLater = { file: 'c.ts', line: 9, severity: 'low', confidence: 'high', category: 'accessibility', title: 'focus restored mid-fade', body: 'b', suggestion: 's' };
  const client = stubClient([
    sub('tu_1', { ...base, rootCauseScan: [...rcScan, covered], findings: rcFound }),
    sub('tu_2', {
      ...base,
      rootCauseScan: [...rcScan, { ...covered, status: 'filed' }],
      rootCauses: [{ ...rcCluster, members: [...rcCluster.members, { title: 'focus restored mid-fade', how: 'trap keyed on open' }] }],
      findings: [...rcFound, filedLater],
    }),
  ]);
  const lines = [];
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root: rcRoot, log: (l) => lines.push(l) });
  assert.equal(out.rounds, 2);
  assert.match(lines.join('\n'), /focus restored mid-fade.*(member|file)/i, 'the bounce names the covered concern');
  assert.equal(out.findings.length, 3);
  assert.equal(out.rootCauses[0].members.length, 3);
});

test('a refused hand-wave re-ask accepts the submission with its rootCauses logged and settled like any other accept', async () => {
  const { client } = scriptedClient([
    { content: [{ type: 'thinking', thinking: 'that one is harmless so I am leaving it out.' }, { type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { ...base, findings: rcFound } }], usage: u },
    refusalMsg('reasoning_extraction'),
  ]);
  const lines = [];
  const out = await runReviewAgent({ client, config: fast(), system: 'sys', userMessage: 'r', root: rcRoot, log: (l) => lines.push(l) });
  assert.deepEqual(out.hedgeGateRefused, { category: 'reasoning_extraction', handWaves: 1 });
  assert.equal(out.rootCauses.length, 1);
  assert.equal(out.rootCauses[0].title, rcCluster.title);
  const joined = lines.join('\n');
  assert.match(joined, /rootCauses · submitted 1 · kept 1/, 'the accepted submission reports its clusters');
  assert.match(joined, /scan · 2 entr/);
});

test('every scan entry is logged with its status and both citations', async () => {
  const client = stubClient([sub('tu_1', { ...base, findings: rcFound })]);
  const lines = [];
  await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root: rcRoot, log: (l) => lines.push(l) });
  const joined = lines.join('\n');
  assert.match(joined, /scan entry · \[filed\] "blanks during close fade" → fails a\.tsx:1 files · origin useOverlayLifecycle\.ts:2/);
  assert.match(joined, /scan entry · \[filed\] "clickable during close fade"/);
});


test('a clearance record without a verdict is bounced once, naming the claim, and findings survive', async () => {
  const noVerdict = {
    claim: 'focus is restored while the panel is still visible',
    predictedFailure: 'p', invariant: 'i', enforcingCode: 'x.ts:1 y', coversThisPath: 'c', counterexample: 'k',
  };
  const client = stubClient([
    sub('tu_1', { findings: [rcFound[0]], callSiteAudit: [], confirmSuppressed: [noVerdict] }),
    sub('tu_2', { findings: [], callSiteAudit: [], confirmSuppressed: [{ ...noVerdict, verdict: 'cleared-all-five-passed' }] }),
  ]);
  const lines = [];
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root: rcRoot, log: (l) => lines.push(l) });
  assert.equal(out.rounds, 2);
  assert.match(lines.join('\n'), /focus is restored while the panel is still visible/);
  assert.match(lines.join('\n'), /verdict/i);
  assert.equal(out.confirmSuppressed[0].verdict, 'cleared-all-five-passed');
  assert.deepEqual(out.findings, [rcFound[0]]);
});

test('an unknown verdict string counts as missing', async () => {
  const bad = { claim: 'c', predictedFailure: 'p', invariant: 'i', enforcingCode: 'x.ts:1 y', coversThisPath: 'c', counterexample: 'k', verdict: 'cleared' };
  const client = stubClient([
    sub('tu_1', { findings: [], callSiteAudit: [], confirmSuppressed: [bad] }),
    sub('tu_2', { findings: [], callSiteAudit: [], confirmSuppressed: [{ ...bad, verdict: 'is-a-bug-moved-to-findings' }] }),
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root: rcRoot, log: () => {} });
  assert.equal(out.rounds, 2);
});

test('a missing verdict with no budget for the bounce is logged and the submit is accepted, not interrupted', async () => {
  const usage = { input_tokens: 200000, output_tokens: 8000 };
  const cfg = { ...config, costCeilingUsd: 2, pricing: { 'claude-opus-4-8': { input: 5, output: 25 } }, model: 'claude-opus-4-8' };
  const noVerdict = { claim: 'c', predictedFailure: 'p', invariant: 'i', enforcingCode: 'x.ts:1 y', coversThisPath: 'c', counterexample: 'k' };
  const client = stubClient([
    { content: [{ type: 'text', text: 'thinking' }], usage },
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: [rcFound[0]], callSiteAudit: [], confirmSuppressed: [noVerdict] } }], usage },
    { content: [{ type: 'tool_use', id: 'tu_2', name: 'submit_findings', input: { findings: [rcFound[0]], callSiteAudit: [], confirmSuppressed: [{ ...noVerdict, verdict: 'cleared-all-five-passed' }] } }], usage },
  ]);
  const lines = [];
  const out = await runReviewAgent({ client, config: cfg, system: 'sys', userMessage: 'r', root: rcRoot, log: (l) => lines.push(l) });
  assert.equal(out.rounds, 2);
  assert.equal(out.submitted, true);
  assert.equal(out.interruptedReason, null, 'an undecided clearance is not worth a full re-review');
  assert.deepEqual(out.findings, [rcFound[0]]);
  assert.match(lines.join('\n'), /gate-skipped.*verdict/i);
});

test('a missing scan with no budget for the bounce is logged and the submit is accepted, not interrupted', async () => {
  const usage = { input_tokens: 200000, output_tokens: 8000 };
  const cfg = { ...config, costCeilingUsd: 2, pricing: { 'claude-opus-4-8': { input: 5, output: 25 } }, model: 'claude-opus-4-8' };
  const client = stubClient([
    { content: [{ type: 'text', text: 'thinking' }], usage },
    { content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { findings: rcFound, callSiteAudit: [], confirmSuppressed: [] } }], usage },
    sub('tu_2', { ...base, findings: rcFound }),
  ]);
  const lines = [];
  const out = await runReviewAgent({ client, config: cfg, system: 'sys', userMessage: 'r', root: rcRoot, log: (l) => lines.push(l) });
  assert.equal(out.rounds, 2);
  assert.equal(out.submitted, true);
  assert.equal(out.interruptedReason, null);
  assert.match(lines.join('\n'), /gate-skipped.*rootCauseScan/i);
});

test('fixed prior findings do not by themselves make a scan expected', async () => {
  const client = stubClient([sub('tu_1', { callSiteAudit: [], confirmSuppressed: [], findings: [rcFound[0]] })]);
  const out = await runReviewAgent({
    client, config, system: 'sys', userMessage: 'r', root: rcRoot, log: () => {},
    priorTitles: ['old bug, fixed'], priorFixedTitles: ['old bug, fixed'],
  });
  assert.equal(out.rounds, 1, 'one filed finding plus one fixed prior finding is nothing to scan');
  assert.equal(out.submitted, true);
});

test('a scan entry marked duplicate-of-reported is not bounced even when it shares an origin', async () => {
  const dup = { title: 'chrome clickable (same bug, other wording)', status: 'duplicate-of-reported', failsAt: 'b.css:2 pointer-events', originatesAt: 'useOverlayLifecycle.ts:2 shouldRender' };
  const client = stubClient([sub('tu_1', { ...base, rootCauseScan: [...rcScan, dup], findings: rcFound })]);
  const lines = [];
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root: rcRoot, log: (l) => lines.push(l) });
  assert.equal(out.rounds, 1);
  assert.match(lines.join('\n'), /scan entry · \[duplicate-of-reported\]/);
});


test('an explicit empty rootCauses after the root-cause bounce withdraws the cluster', async () => {
  const others = [
    { file: 'c.ts', line: 1, severity: 'low', confidence: 'high', category: 'logic', title: 'zip drops files', body: 'b', suggestion: 's' },
    { file: 'c.ts', line: 2, severity: 'low', confidence: 'high', category: 'logic', title: 'zip silent on total failure', body: 'b', suggestion: 's' },
  ];
  const unclusteredScan = [
    { title: 'zip drops files', status: 'filed', failsAt: 'c.ts:1 a', originatesAt: 'useOverlayLifecycle.ts:1 x' },
    { title: 'zip silent on total failure', status: 'filed', failsAt: 'c.ts:2 b', originatesAt: 'useOverlayLifecycle.ts:1 x' },
  ];
  const client = stubClient([
    sub('tu_1', { ...base, rootCauseScan: [...rcScan, ...unclusteredScan], findings: [...rcFound, ...others] }),
    sub('tu_2', { ...base, rootCauseScan: [], rootCauses: [], findings: [...rcFound, ...others] }),
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root: rcRoot, log: () => {} });
  assert.equal(out.rounds, 2);
  assert.deepEqual(out.rootCauses, [], 'the correction pass answered the question with "no cluster"; the bank must not override it');
});

test('a resubmit after the root-cause bounce that omits the field still restores the bank', async () => {
  const client = stubClient([
    sub('tu_1', { ...base, rootCauseScan: [rcScan[0]], findings: [rcFound[0]] }),
    sub('tu_2', { callSiteAudit: [], confirmSuppressed: [], rootCauseScan: [], findings: rcFound }),
  ]);
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root: rcRoot, log: () => {} });
  assert.equal(out.rounds, 2);
  assert.equal(out.rootCauses.length, 0, 'the bounced cluster had an unfiled member, so nothing valid was banked');
  const client2 = stubClient([
    { content: [{ type: 'thinking', thinking: 'that one is harmless so I am leaving it out.' }, { type: 'tool_use', id: 'tu_1', name: 'submit_findings', input: { ...base, findings: rcFound } }], usage: u },
    sub('tu_2', { callSiteAudit: [], confirmSuppressed: [], rootCauseScan: [], findings: rcFound }),
  ]);
  const out2 = await runReviewAgent({ client: client2, config, system: 'sys', userMessage: 'r', root: rcRoot, log: () => {} });
  assert.equal(out2.rootCauses.length, 1, 'omitted after a non-root-cause bounce: restored');
});

test('a missing verdict and a covered member are fixed in ONE correction pass, not two bounces', async () => {
  const noVerdict = { claim: 'c', predictedFailure: 'p', invariant: 'i', enforcingCode: 'x.ts:1 y', coversThisPath: 'c', counterexample: 'k' };
  const covered = { title: 'focus restored mid-fade', status: 'dismissed-as-covered', failsAt: 'useFocusTrap.ts:9 focus()', originatesAt: 'useOverlayLifecycle.ts:2 shouldRender' };
  const filedLater = { file: 'c.ts', line: 9, severity: 'low', confidence: 'high', category: 'accessibility', title: 'focus restored mid-fade', body: 'b', suggestion: 's' };
  const client = stubClient([
    sub('tu_1', { ...base, confirmSuppressed: [noVerdict], rootCauseScan: [...rcScan, covered], findings: rcFound }),
    sub('tu_2', {
      ...base,
      confirmSuppressed: [{ ...noVerdict, verdict: 'cleared-all-five-passed' }],
      rootCauseScan: [...rcScan, { ...covered, status: 'filed' }],
      rootCauses: [{ ...rcCluster, members: [...rcCluster.members, { title: 'focus restored mid-fade', how: 'trap keyed on open' }] }],
      findings: [...rcFound, filedLater],
    }),
    sub('tu_3', { ...base, findings: rcFound }),
  ]);
  const lines = [];
  const out = await runReviewAgent({ client, config, system: 'sys', userMessage: 'r', root: rcRoot, log: (l) => lines.push(l) });
  assert.equal(out.rounds, 2, 'both problems were visible on the first submit, so one bounce must cover both');
  assert.equal(out.confirmSuppressed[0].verdict, 'cleared-all-five-passed');
  assert.equal(out.findings.length, 3);
  assert.equal(out.rootCauses[0].members.length, 3);
  assert.match(lines.join('\n'), /correction pass/i);
});
