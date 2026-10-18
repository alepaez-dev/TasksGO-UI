import { TOOL_DEFS, makeToolRunner } from './tools.mjs';
import { createGovernor } from './cost-governor.mjs';
import { validateRootCauses, checkMechanismCitation, deriveClusterCandidates, uncoveredCandidates, coveredConcernsSharingOrigin } from './root-causes.mjs';

const TASK_BUDGET_BETA = 'task-budgets-2026-03-13';

function findToolUses(content) {
  return (content || []).filter((b) => b && b.type === 'tool_use');
}

function formatTokens(n) {
  n = n || 0;
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`;
}

export function describeToolUse(use) {
  const input = (use && use.input) || {};
  switch (use && use.name) {
    case 'read_file': {
      const hasRange = Number.isInteger(input.startLine) || Number.isInteger(input.endLine);
      const range = hasRange ? `:${input.startLine ?? 1}-${input.endLine ?? ''}` : '';
      return `read_file ${input.path ?? '?'}${range}`;
    }
    case 'grep':
      return `grep /${input.pattern ?? ''}/${input.pathGlob ? ` glob:${input.pathGlob}` : ''}`;
    case 'list_dir':
      return `list_dir ${input.path ?? '?'}`;
    case 'submit_findings':
      return `submit_findings (${Array.isArray(input.findings) ? input.findings.length : 0})`;
    default:
      return (use && use.name) || 'unknown_tool';
  }
}

export function summarizeToolResult(out) {
  if (!out) return '';
  const content = String(out.content ?? '');
  if (out.isError) return `ERROR: ${content.replace(/\s+/g, ' ').trim().slice(0, 80)}`;
  if (content.startsWith('(no matches)')) return 'no matches';
  const note = content.match(/\(([^)]*(?:match|truncat|no lines|byte cap|dense)[^)]*)\)\s*$/i);
  // grep emits `path:line:content` (two colons); read_file emits `N: content` (one) → count grep hits + files.
  const grepLines = content.split('\n').filter((l) => /^[^\s:]+:\d+:/.test(l));
  if (grepLines.length) {
    const files = new Set(grepLines.map((l) => l.slice(0, l.indexOf(':'))));
    return `${grepLines.length} match(es) in ${files.size} file(s)${note ? ` · ${note[1]}` : ''}`;
  }
  const lines = content ? content.split('\n').length : 0;
  return note ? `${lines} line(s) · ${note[1]}` : `${lines} line(s)`;
}

export function budgetPhase(frac, softFraction = 0.75) {
  if (frac >= softFraction) return 'converge';
  if (frac >= softFraction * 0.6) return 'prioritize';
  return 'explore';
}

const CLEARANCE_VERDICTS = new Set(['cleared-all-five-passed', 'is-a-bug-moved-to-findings']);

const SUFFICIENCY = 'A question you have already answered with a cited line is CLOSED — do not re-open it; spend the round on a question you have not answered.';

// TODO: check if converge change from "confirm only the most important (high/critical) issues, stop opening new low-severity" to
// "settle every concern you have already formed (file it, or clear it through the five-step gate"
// increases cost. Monitor it.
const BUDGET_GUIDANCE = {
  explore: `Explore freely — read whole functions and trace callers/state. ${SUFFICIENCY}`,
  prioritize:
    'Past the mid-point of your budget — prioritize the highest-risk changes (security, correctness, data-loss) and stop opening NEW areas. ' +
    'A concern you have already FORMED is not exploration: settle it with the read that decides it, whatever its severity. ' +
    SUFFICIENCY,
  converge:
    'Budget is running low — CONVERGE NOW: stop opening new threads, settle every concern you have already formed (file it, or clear it through the five-step gate), and call submit_findings soon. ' +
    SUFFICIENCY,
};

const HEDGE_RE =
  /[^.!?]*\b(?:acceptable|best[-\s]effort|harmless|(?:purely|only|just) cosmetic|not (?:really )?(?:a |an )?(?:real )?(?:problem|bug|issue|concern|defect)|not worth (?:reporting|flagging|raising)|no real (?:impact|risk)|fine (?:since|because)|does(?:n't| not) (?:really )?matter)\b[^.!?]*[.!?]/gi;

export function findHedges(text, cap = 5) {
  if (!text || typeof text !== 'string') return [];
  return [...text.matchAll(HEDGE_RE)].map((m) => m[0].trim()).slice(0, cap);
}

export const REPORTING_RULE_REASK = {
  text:
    'submit_findings rejected: check this change against the reporting rule once more before submitting. ' +
    'Every defect in it belongs either in `findings` or in `confirmSuppressed` with all five steps (a cited enforcing line is required). ' +
    'Severity decides how a finding is rated, never whether it is reported: a defect that is minor, unlikely or cosmetic goes in `findings` with severity `low`. ' +
    'Add any defect that is in neither; if none is missing, resubmit unchanged. Answer from what you have ALREADY read; do not call any other tool.',
  label: '[reporting rule] Check the change against the reporting rule, then submit.',
};

export function buildHedgeReask(uses, submitId, reask = REPORTING_RULE_REASK) {
  return {
    role: 'user',
    content: [
      ...uses.map((u) => ({
        type: 'tool_result',
        tool_use_id: u.id,
        is_error: true,
        content: u.id === submitId ? reask.text : 'Not run — submit_findings was rejected.',
      })),
      { type: 'text', text: reask.label, cache_control: { type: 'ephemeral' } },
    ],
  };
}

const asList = (v) => (Array.isArray(v) ? v : []);
const countMoved = (rows) => rows.filter((c) => c?.verdict === 'is-a-bug-moved-to-findings').length;
const signed = (n) => (n >= 0 ? `+${n}` : `${n}`);

export function describeReaskEffect(baseline, findings, confirmSuppressed) {
  const beforeFindings = asList(baseline?.findings);
  const beforeConfirm = asList(baseline?.confirmSuppressed);
  const afterFindings = asList(findings);
  const afterConfirm = asList(confirmSuppressed);
  const unchanged =
    JSON.stringify(beforeFindings) === JSON.stringify(afterFindings) && JSON.stringify(beforeConfirm) === JSON.stringify(afterConfirm);
  return (
    `re-ask · findings ${beforeFindings.length}→${afterFindings.length} (${signed(afterFindings.length - beforeFindings.length)}) · ` +
    `confirmSuppressed ${beforeConfirm.length}→${afterConfirm.length} (${signed(afterConfirm.length - beforeConfirm.length)}, ` +
    `moved ${signed(countMoved(afterConfirm) - countMoved(beforeConfirm))}) · unchanged=${unchanged}`
  );
}

// The exact guidance sentence handed to the model each round (thresholds live in budgetPhase).
export function budgetGuidance(frac, softFraction = 0.75) {
  return BUDGET_GUIDANCE[budgetPhase(frac, softFraction)];
}

function collectReasoning(content) {
  const text = [];
  const thinking = [];
  for (const b of content || []) {
    if (!b) continue;
    if (b.type === 'text' && typeof b.text === 'string') text.push(b.text);
    else if (b.type === 'thinking' && typeof b.thinking === 'string') thinking.push(b.thinking);
  }
  return { text: text.join(' '), thinking: thinking.join(' ') };
}

function surfaceReasoning(log, content) {
  const { text: narration, thinking } = collectReasoning(content);
  if (thinking.trim()) log(`Thinking -> ${thinking.trim()}`);
  if (narration.trim()) log(`Reasoning -> ${narration.trim()}`);
}

function logRound({ log, logLevel, config, rounds, msg, uses, outs, spentUsd, frac, softFraction, elapsedMs }) {
  if (logLevel === 'quiet') {
    log(`round ${rounds}: ${uses.map((u) => u.name).join(', ')} · spent ≈ $${spentUsd.toFixed(3)}`);
    return;
  }
  const u = msg.usage || {};
  log(
    `round ${rounds}/${config.maxRounds} · in ${formatTokens(u.input_tokens)} out ${formatTokens(u.output_tokens)} · ` +
      `$${spentUsd.toFixed(2)} (${Math.round(frac * 100)}%) · ${Math.round(elapsedMs / 1000)}s`,
  );
  surfaceReasoning(log, msg.content); // WHY it acted
  for (let k = 0; k < uses.length; k++) {
    log(`  ↳ ${describeToolUse(uses[k])} -> ${summarizeToolResult(outs[k])}`);
    if (logLevel === 'debug') {
      const raw = String(outs[k].content ?? '').trim();
      if (raw) log(`      ⤷ ${raw}`);
    }
  }
  // debug: what we told the model
  log(`  budget -> model: ${budgetPhase(frac, softFraction)} (${Math.round(frac * 100)}% spent)`);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const errMsg = (e) => (e && e.message ? e.message : String(e));

export function isTransientError(e) {
  const status = e?.status ?? e?.statusCode;
  if (status === 429 || (typeof status === 'number' && status >= 500 && status <= 599)) return true;
  const type = e?.error?.error?.type ?? e?.error?.type ?? e?.type;
  if (type === 'overloaded_error' || type === 'rate_limit_error' || type === 'api_error') return true;
  if (status == null && /ECONNRESET|ECONNREFUSED|ETIMEDOUT|EAI_AGAIN|socket hang up|network|timeout/i.test(errMsg(e))) return true;
  return false;
}

function buildRequestParams(model, { config, system, tools, messages, maxTokens }) {
  return {
    model,
    max_tokens: maxTokens ?? config.maxOutputTokens,
    betas: [TASK_BUDGET_BETA],
    thinking: { type: 'adaptive', display: 'summarized' },
    output_config: {
      effort: config.effort,
      task_budget: { type: 'tokens', total: Math.max(20000, config.taskBudgetTokens) },
    },
    system,
    tools,
    messages,
  };
}

const refusalCategory = (msg) => msg.stop_details?.category ?? 'uncategorized';
const contextTokens = (usage) => (usage?.input_tokens ?? 0) + (usage?.cache_read_input_tokens ?? 0) + (usage?.cache_creation_input_tokens ?? 0);

async function streamRoundWithRetry({ client, models, startIdx, maxRetries, baseDelay, params, log, canSwitchTo }) {
  let lastErr;
  for (let idx = startIdx; idx < models.length; idx++) {
    const model = models[idx];
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const stream = client.beta.messages.stream(buildRequestParams(model, params));
        const msg = await stream.finalMessage();
        if (idx !== startIdx) log(`recovered on fallback model ${model}.`);
        return { msg, idx, requestId: stream.request_id ?? null };
      } catch (e) {
        if (!isTransientError(e)) throw e;
        lastErr = e;
        const moreAttempts = attempt < maxRetries;
        const nextModel = models[idx + 1];
        const moreModels = Boolean(nextModel) && canSwitchTo(nextModel);
        if (!moreAttempts && !moreModels) {
          if (nextModel) log(`transient API error on ${model} (retries exhausted): ${errMsg(e)} — not falling back to ${nextModel}: a cold-cache round there would cross the cost ceiling`);
          throw e;
        }
        if (moreAttempts) {
          const delay = baseDelay * 2 ** attempt;
          log(`transient API error on ${model} (attempt ${attempt + 1}/${maxRetries + 1}): ${errMsg(e)}${delay ? ` — retrying in ${delay}ms` : ''}`);
          if (delay) await sleep(delay);
        } else {
          log(`transient API error on ${model} (retries exhausted): ${errMsg(e)} — falling back to ${nextModel}`);
          break;
        }
      }
    }
  }
  throw lastErr;
}

export async function runReviewAgent({ client, config, system, userMessage, root, log, initialInputTokens = 0, priorTitles = [] }) {
  const { run: runTool, servedFiles } = makeToolRunner({ root, config });
  const governor = createGovernor({ config });
  const tools = TOOL_DEFS;
  const logLevel = config.logLevel ?? 'info';
  const softFraction = config.softWindDownFraction ?? 0.75;
  const models = [config.model, config.fallbackModel].filter(Boolean);
  const maxRetries = config.maxTransientRetries ?? 3;
  const baseDelay = config.retryBaseDelayMs ?? 1000;
  let modelIdx = 0;

  const messages = [
    { role: 'user', content: [{ type: 'text', text: userMessage, cache_control: { type: 'ephemeral' } }] },
  ];

  let findings = null;
  let dismissed = null;
  let rootCauses = null;
  let rounds = 0;
  let toolCalls = 0;
  let lastUsage = null;
  let windingDown = false;
  let windDownReason = null;
  let toolBudgetExhausted = false;
  let nudgedToSubmit = false;
  let submitted = false;
  // Distinct from `submitted`: the model can supply a valid audit array on a submit whose `findings`
  // is malformed, so "was an audit reported" is not answerable from "was the submit accepted".
  let auditReported = false;
  let auditRejected = false;
  let hedgeRejected = false;
  let hedgeReask = null;
  let hedgeBaseline = null;
  let hedgeGateRefused = null;
  let refusalCategoryName = null;
  const refusals = [];
  let rootCauseRejected = false;
  let verdictRejected = false;
  let reasoningSoFar = '';
  let callSiteAudit = [];
  let confirmSuppressed = [];
  let bankedFindings = null;
  let bankedAudit = null;
  let bankedConfirm = null;
  let bankedDismissed = null;
  let bankedRootCauses = null;
  let coveredFiles = null;
  let bankedCoveredFiles = null;

  const concernKey = (s) => (typeof s === 'string' ? s.trim().toLowerCase() : '');

  // The relation an earlier "was it supplied empty" flag was only approximating: a concern must never
  // be FILED and CLEARED at once. Presence of *some* finding cannot tell you *this* concern moved.
  const dropClearancesForFiledConcerns = () => {
    const filed = new Set(
      [
        ...(findings ?? []).map((f) => concernKey(f?.title)),
        ...confirmSuppressed.filter((c) => c?.verdict === 'is-a-bug-moved-to-findings').map((c) => concernKey(c?.claim)),
      ].filter(Boolean),
    );
    if (!filed.size) return;
    // A moved-to-findings row is KEPT: it is the gate succeeding, and the summary labels it "moved".
    confirmSuppressed = confirmSuppressed.filter(
      (c) => c?.verdict === 'is-a-bug-moved-to-findings' || !filed.has(concernKey(c?.claim)),
    );
    if (dismissed?.length) dismissed = dismissed.filter((d) => !filed.has(concernKey(d?.title)));
  };

  let bankRestored = false;
  const restoreBanked = () => {
    if (bankRestored) return;
    bankRestored = true;
    if (bankedFindings && !findings?.length) findings = bankedFindings;
    // callSiteAudit has NO retraction path on purpose, and repeated reviews keep proposing one: neither
    // bounce ever invites emptying it (the completeness trailer reads "Record the call-site audit, then
    // submit"), and its schema spells "nothing to report" as a not_examined ROW, so an empty resubmit
    // can only mean dropped. Making it retractable re-introduces the false "audit · none — no shared
    // call shape reported as changed" on a run that reported one.
    if (bankedAudit && !callSiteAudit.length) callSiteAudit = bankedAudit;
    if (bankedConfirm && !confirmSuppressed.length) confirmSuppressed = bankedConfirm;
    if (bankedDismissed && !dismissed?.length) dismissed = bankedDismissed;
    if (bankedRootCauses && !rootCauses?.length) rootCauses = bankedRootCauses;
    if (bankedCoveredFiles && !coveredFiles?.length) coveredFiles = bankedCoveredFiles;
    dropClearancesForFiledConcerns();
  };

  const acceptSubmission = (input) => {
    if (Array.isArray(input?.callSiteAudit)) {
      callSiteAudit = input.callSiteAudit;
      auditReported = true;
    }
    if (Array.isArray(input?.confirmSuppressed)) confirmSuppressed = input.confirmSuppressed;
    if (Array.isArray(input?.findings)) {
      submitted = true;
      findings = input.findings;
    } else {
      findings = [];
    }
    if (Array.isArray(input?.dismissed)) dismissed = input.dismissed;
    if (Array.isArray(input?.coveredFiles)) coveredFiles = input.coveredFiles;
    restoreBanked();
  };

  let findingsLogged = false;
  const logFindings = () => {
    if (logLevel === 'quiet' || findingsLogged || !findings?.length) return;
    findingsLogged = true;
    for (const f of findings) {
      log(`  · ${f?.severity ?? '?'}/${f?.confidence ?? '?'} ${f?.title ?? '(untitled)'}`);
      log(`      basis: ${f?.confidenceBasis?.trim() ? f.confidenceBasis : '(NONE — confidence is unbacked)'}`);
      log(`      against: ${f?.counterEvidence?.trim() ? f.counterEvidence : '(NOT RECORDED — filing was not weighed against anything)'}`);
    }
  };

  let recordsLogged = false;
  const logRecords = () => {
    if (logLevel === 'quiet' || recordsLogged) return;
    recordsLogged = true;
    if (callSiteAudit.length === 0) {
      log(
        auditReported
          ? '  audit · none — no shared call shape reported as changed'
          : '  audit · not reported — the run never submitted an audit',
      );
    }
    for (const a of callSiteAudit) {
      const where = `${a?.file ?? '?'}:${a?.line ?? '?'}`;
      log(`  audit · ${String(a?.verdict ?? '?').toUpperCase()} ${a?.symbol ? `${a.symbol} ` : ''}${where}${a?.why ? ` — ${a.why}` : ''}`);
    }
    for (const c of confirmSuppressed) {
      log(`  confirm · ${String(c?.verdict ?? '?').toUpperCase()} ${c?.claim ?? '?'}`);
      log(`      predicts: ${c?.predictedFailure ?? '?'}`);
      log(`      invariant: ${c?.invariant ?? '?'}`);
      log(`      enforced by: ${c?.enforcingCode?.trim() ? c.enforcingCode : '(NO CODE CITED — step 3 failed)'}`);
      log(`      covers this path: ${c?.coversThisPath ?? '?'}`);
      log(`      counterexample: ${c?.counterexample?.trim() ? c.counterexample : '(NOT ATTEMPTED — step 5 failed)'}`);
    }
  };

  const clearUserBreakpoints = () => {
    for (const m of messages) {
      if (m.role === 'user' && Array.isArray(m.content)) {
        for (const b of m.content) if (b && b.cache_control) delete b.cache_control;
      }
    }
  };

  const canAffordBounce = () => !governor.wouldExceed(governor.projectTerminalTurnUsd(lastUsage, models[modelIdx]));
  const canAffordColdRound = (model, tokens) => !governor.wouldExceed(governor.projectColdRoundUsd(tokens, model));
  const nextRoundContext = () => Math.max(initialInputTokens, contextTokens(lastUsage) + (lastUsage?.output_tokens ?? 0));
  const canSwitchTo = (model) => canAffordColdRound(model, nextRoundContext());

  while (true) {
    const roundStart = Date.now();
    // The HARD ceiling, checked before every round. It lives here rather than inside the wind-down
    // block because the bounce branches `continue`, and once windingDown is set that block is skipped
    // forever — so nesting it there let a bounced wind-down turn buy unbounded extra rounds at the
    // most expensive point of the run (measured: 2.4x the ceiling with both gates firing).
    if (governor.spentUsd() >= config.costCeilingUsd) {
      if (!governor.interruptedReason) governor.interrupt('budget');
      if (logLevel !== 'quiet') log(`[ceiling] $${governor.spentUsd().toFixed(2)} reached the $${config.costCeilingUsd} ceiling — stopping.`);
      break;
    }
    // When budget/rounds are about to be exceeded, give the model ONE final turn to submit the
    // findings it already has.
    if (!windingDown) {
      const overBudget = lastUsage && governor.wouldExceed(governor.projectTerminalTurnUsd(lastUsage, models[modelIdx]));
      const overRounds = rounds >= config.maxRounds;
      if (overBudget || overRounds) {
        windDownReason = overRounds ? 'max_rounds' : 'budget';
        if (logLevel !== 'quiet')
          log(`[wind-down] ${overRounds ? 'round cap' : 'budget'} reached at $${governor.spentUsd().toFixed(2)} — asking the model to submit and stop.`);
        windingDown = true;
        clearUserBreakpoints();
        const limitReached = overRounds
          ? 'You have reached the review round limit.'
          : 'You are out of review budget.';
        messages.push({
          role: 'user',
          content: [
            {
              type: 'text',
              text:
                `${limitReached} Call submit_findings now with every genuine bug you have ` +
                'confirmed so far (or an empty list if none), and set coveredFiles to the changed files you FULLY ' +
                'dispositioned so an interrupted review can resume without re-paying for them. Do not call any other tool or read more files.',
              cache_control: { type: 'ephemeral' },
            },
          ],
        });
      }
    }

    let msg;
    let requestId = null;
    let truncatedUnaffordable = false;
    try {
      const roundCap = windingDown
        ? (config.terminalOutputTokens ?? config.maxOutputTokens)
        : (config.roundOutputTokens ?? config.maxOutputTokens);
      let res = await streamRoundWithRetry({
        client,
        models,
        startIdx: modelIdx,
        maxRetries,
        baseDelay,
        params: { config, system, tools, messages, maxTokens: roundCap },
        log,
        canSwitchTo,
      });
      if (res.msg?.stop_reason === 'max_tokens' && roundCap < config.maxOutputTokens) {
        governor.record(res.msg.usage, models[res.idx]);
        const affordable = governor.affordableOutputTokens(res.msg.usage, models[res.idx], config.costCeilingUsd - governor.spentUsd());
        const retryCap = Math.min(config.maxOutputTokens, affordable);
        if (retryCap <= roundCap) {
          governor.interrupt('budget');
          if (logLevel !== 'quiet')
            log(
              `round ${rounds + 1}/${config.maxRounds}: output hit the ${roundCap}-token cap at $${governor.spentUsd().toFixed(2)} — ` +
                `only ${affordable} more output token(s) are affordable, so a re-issue cannot get further; stopping.`,
            );
          truncatedUnaffordable = true;
        } else {
          log(`round ${rounds + 1}/${config.maxRounds}: output hit the ${roundCap}-token cap — re-issuing at ${retryCap} (budget-capped).`);
          res = await streamRoundWithRetry({
            client,
            models,
            startIdx: res.idx,
            maxRetries,
            baseDelay,
            params: { config, system, tools, messages, maxTokens: retryCap },
            log,
            canSwitchTo,
          });
        }
      }
      msg = res.msg;
      requestId = res.requestId;
      modelIdx = res.idx;
    } catch (e) {
      if (rounds === 0) throw e;
      governor.interrupt('error');
      log(`model request failed after ${rounds} round(s) (retries + fallback exhausted); returning findings so far: ${errMsg(e)}`);
      break;
    }
    // The truncated turn was billed but its tool call is unusable, and there is no budget to redo it.
    // Stop with whatever is banked
    if (truncatedUnaffordable) {
      findings = findings ?? [];
      break;
    }
    if (msg.stop_reason === 'refusal') {
      governor.record(msg.usage, models[modelIdx]);
      const nextModel = models[modelIdx + 1];
      const category = refusalCategory(msg);
      log(
        `  refusal · request_id=${requestId ?? 'unknown'} · category=${category} · output_tokens=${msg.usage?.output_tokens ?? 0} · ` +
          `explanation=${JSON.stringify(msg.stop_details?.explanation ?? '(none)')}`,
      );
      refusals.push({ category, requestId });
      const notRetried =
        !nextModel ? 'no fallback model'
        : category === 'reasoning_extraction' ? `${category} is not retried on another model`
        : !canAffordColdRound(nextModel, Math.max(contextTokens(msg.usage), nextRoundContext())) ? `a cold-cache round on ${nextModel} would cross the cost ceiling`
        : null;
      if (!notRetried) {
        log(`${models[modelIdx]} declined the request (refusal: ${category}) — retrying on ${nextModel}`);
        modelIdx += 1;
        continue;
      }
      if (hedgeReask) {
        hedgeGateRefused = { category, handWaves: hedgeReask.hedges.length };
        log(
          `round ${rounds + 1}/${config.maxRounds}: ${models[modelIdx]} declined the hand-wave re-ask (refusal: ${category}) — ${notRetried}; ` +
            `accepting the submission it was asked to revisit, with ${hedgeReask.hedges.length} hand-wave(s) left ungated.`,
        );
        if (logLevel !== 'quiet') for (const h of hedgeReask.hedges) log(`  hand-wave (ungated) · "${h}"`);
        acceptSubmission(hedgeReask.input);
        if (logLevel !== 'quiet') log(`round ${rounds}/${config.maxRounds} · submit_findings → ${findings.length} finding(s) · spent $${governor.spentUsd().toFixed(2)}`);
        logFindings();
        logRecords();
        break;
      }
      refusalCategoryName = category;
      governor.interrupt('refusal');
      log(`round ${rounds + 1}/${config.maxRounds}: ${models[modelIdx]} declined the request (refusal: ${category}) — ${notRetried}; stopping with what is banked.`);
      findings = findings ?? [];
      break;
    }
    hedgeReask = null;
    rounds += 1;
    lastUsage = msg.usage || null;
    governor.record(msg.usage, models[modelIdx]);

    const uses = findToolUses(msg.content);
    const { text: roundText, thinking: roundThinking } = collectReasoning(msg.content);
    reasoningSoFar += ` ${roundThinking} ${roundText}`;
    messages.push({ role: 'assistant', content: msg.content });
    if (uses.length === 0) {
      if (!nudgedToSubmit && !windingDown) {
        nudgedToSubmit = true;
        if (logLevel !== 'quiet')
          log(`round ${rounds}/${config.maxRounds}: model ended without a tool call — nudging it to call submit_findings.`);
        clearUserBreakpoints();
        messages.push({
          role: 'user',
          content: [
            {
              type: 'text',
              text:
                'You ended your turn without calling submit_findings. You MUST finish by calling ' +
                'submit_findings exactly once — with every genuine bug you found, or an empty list if the ' +
                'change is clean. Call it now; do not reply with prose.',
              cache_control: { type: 'ephemeral' },
            },
          ],
        });
        continue;
      }
      if (windingDown) governor.interrupt(windDownReason ?? 'budget');
      findings = findings ?? [];
      break;
    }

    const submit = uses.find((u) => u.name === 'submit_findings');
    if (submit) {
      const submittedAudit = submit.input?.callSiteAudit;
      const submittedConfirm = submit.input?.confirmSuppressed;
      const submittedFindings = submit.input?.findings;
      const submittedDismissed = submit.input?.dismissed;
      const submittedCovered = submit.input?.coveredFiles;
      const submittedRootCauses = submit.input?.rootCauses;
      const submittedScan = submit.input?.rootCauseScan;
      const filedTitles = Array.isArray(submittedFindings) ? submittedFindings.map((f) => f?.title) : [];
      const { kept: keptRootCauses, problems: rootCauseProblems } = validateRootCauses(submittedRootCauses, {
        filedTitles,
        knownTitles: priorTitles,
        checkCitation: (m) => checkMechanismCitation(m, { root }),
      });
      const scanGroups = deriveClusterCandidates(submittedScan);
      const unclustered = uncoveredCandidates(scanGroups, Array.isArray(submittedRootCauses) ? submittedRootCauses : []);
      const coveredMembers = coveredConcernsSharingOrigin(submittedScan);
      const scanExpected = filedTitles.length + priorTitles.length >= 2;
      const scanMissing = scanExpected && !Array.isArray(submittedScan);
      const logRootCauses = () => {
        if (logLevel === 'quiet') return;
        const n = Array.isArray(submittedRootCauses) ? submittedRootCauses.length : 0;
        log(`  rootCauses · submitted ${n} · kept ${keptRootCauses.length}${Array.isArray(submittedRootCauses) ? '' : ' · (field absent)'}`);
        for (const pr of rootCauseProblems) log(`      problem · ${pr.problem} · "${pr.title}"${pr.detail ? ` — ${pr.detail}` : ''}`);
        for (const rc of keptRootCauses) {
          log(`      cluster · "${rc.title}" — ${rc.sharedMechanism}`);
          for (const m of rc.members) log(`          member · "${m.title}"${m.how ? ` — ${m.how}` : ''}`);
          log(`          next · ${rc.nextSymptom}`);
        }
        log(
          `  scan · ${Array.isArray(submittedScan) ? `${submittedScan.length} entr${submittedScan.length === 1 ? 'y' : 'ies'}` : scanMissing ? 'MISSING' : 'not expected'}` +
            ` · ${scanGroups.length} shared-line group(s)${unclustered.length ? ` · ${unclustered.length} unclustered` : ''}`,
        );
        for (const g of unclustered) log(`      unclustered · ${g.line} — ${g.titles.map((t) => `"${t}"`).join(', ')}`);
        for (const c of coveredMembers) log(`      covered-but-shares-origin · "${c.title}" is a member of ${c.line} with ${c.sharedWith.map((t) => `"${t}"`).join(', ')} — must be filed`);
        for (const e of Array.isArray(submittedScan) ? submittedScan : []) {
          log(`      scan entry · [${e?.status ?? '?'}] "${e?.title ?? '?'}" → fails ${e?.failsAt ?? e?.mechanismLine ?? '?'} · origin ${e?.originatesAt ?? e?.mechanismLine ?? '?'}`);
        }
      };
      const bankSubmission = () => {
        if (Array.isArray(submittedFindings) && submittedFindings.length) bankedFindings = submittedFindings;
        if (keptRootCauses.length) bankedRootCauses = keptRootCauses;
        if (Array.isArray(submittedAudit) && submittedAudit.length) bankedAudit = submittedAudit;
        if (Array.isArray(submittedConfirm) && submittedConfirm.length) bankedConfirm = submittedConfirm;
        if (Array.isArray(submittedDismissed) && submittedDismissed.length) bankedDismissed = submittedDismissed;
        if (Array.isArray(submittedCovered) && submittedCovered.length) bankedCoveredFiles = submittedCovered;
        // Same rule as the two bounce branches: an empty audit is still an audit the model reported.
        if (Array.isArray(submittedAudit)) auditReported = true;
      };
      const stopUngated = (why) => {
        if (logLevel !== 'quiet') log(`round ${rounds}/${config.maxRounds}: [gate-skipped] ${why} at $${governor.spentUsd().toFixed(2)} — no budget for the re-ask; stopping as interrupted.`);
        governor.interrupt('budget');
        bankSubmission();
        logRootCauses();
        findings = findings ?? [];
      };
      const needsAudit = (!Array.isArray(submittedAudit) || !Array.isArray(submittedConfirm) || scanMissing) && !auditRejected;
      if (needsAudit && !canAffordBounce()) {
        stopUngated('completeness record missing');
        break;
      }
      if (needsAudit) {
        auditRejected = true;
        bankSubmission();
        const missing = [!Array.isArray(submittedAudit) && 'callSiteAudit', !Array.isArray(submittedConfirm) && 'confirmSuppressed', scanMissing && 'rootCauseScan'].filter(Boolean);
        if (logLevel !== 'quiet') log(`round ${rounds}/${config.maxRounds}: submit_findings missing ${missing.join(' + ')} — asking once for the completeness record.`);
        clearUserBreakpoints();
        messages.push({
          role: 'user',
          content: [
            ...uses.map((u) =>
              u.id === submit.id
                ? {
                    type: 'tool_result',
                    tool_use_id: u.id,
                    is_error: true,
                    content:
                      `submit_findings rejected: ${missing.join(' and ')} ${missing.length > 1 ? 'are' : 'is'} required — follow each field's description. ` +
                      'Every defect candidate in this change goes either in `findings` or in `confirmSuppressed` with all five steps; settle that BEFORE you fill `findings`; ' +
                      'anything that turns out to be real belongs in `findings`, not only in the record. ' +
                      'For `rootCauseScan`, give every filed and already-reported finding the `path:LINE` its failure traces to. ' +
                      'Answer from what you have ALREADY read; do not call any other tool. Then call submit_findings again.',
                  }
                : {
                    type: 'tool_result',
                    tool_use_id: u.id,
                    is_error: true,
                    content: 'Not run — submit_findings was rejected. Answer the completeness question from what you have already read.',
                  },
            ),
            { type: 'text', text: '[completeness] Record the call-site audit, then submit.', cache_control: { type: 'ephemeral' } },
          ],
        });
        continue;
      }
      const noVerdict = (Array.isArray(submittedConfirm) ? submittedConfirm : []).filter(
        (c) => c && !CLEARANCE_VERDICTS.has(c.verdict),
      );
      const needsVerdictGate = noVerdict.length > 0 && !verdictRejected;
      if (needsVerdictGate && !canAffordBounce()) {
        stopUngated(`${noVerdict.length} clearance record(s) without a verdict`);
        if (logLevel !== 'quiet') for (const c of noVerdict) log(`  no verdict (ungated) · "${c.claim ?? '?'}"`);
        break;
      }
      if (needsVerdictGate) {
        verdictRejected = true;
        bankSubmission();
        if (logLevel !== 'quiet') log(`round ${rounds}/${config.maxRounds}: ${noVerdict.length} clearance record(s) carry no verdict — asking once for each to be decided.`);
        clearUserBreakpoints();
        messages.push({
          role: 'user',
          content: [
            ...uses.map((u) => ({
              type: 'tool_result',
              tool_use_id: u.id,
              is_error: true,
              content:
                u.id === submit.id
                  ? 'submit_findings rejected: these `confirmSuppressed` records have no `verdict`, so nothing has decided them:\n' +
                    noVerdict.map((c) => `  · "${c.claim ?? '?'}"`).join('\n') +
                    '\nFor EACH one, re-check the five steps and set `verdict` to `cleared-all-five-passed` ONLY if every step holds — a cited enforcing line, ' +
                    'coverage of THIS path, and an attempted counterexample. If any step fails, set `is-a-bug-moved-to-findings` and add it to `findings`. ' +
                    'Answer from what you have ALREADY read; do not call any other tool. Then call submit_findings again.'
                  : 'Not run — submit_findings was rejected.',
            })),
            { type: 'text', text: '[verdict] Decide every clearance record, then submit.', cache_control: { type: 'ephemeral' } },
          ],
        });
        continue;
      }
      const hedges = findHedges(reasoningSoFar);
      const needsHedgeGate = hedges.length > 0 && !hedgeRejected;
      if (needsHedgeGate && !canAffordBounce()) {
        stopUngated(`${hedges.length} hand-wave(s) left ungated`);
        if (logLevel !== 'quiet') for (const h of hedges) log(`  hand-wave (ungated) · "${h}"`);
        break;
      }
      if (needsHedgeGate) {
        hedgeRejected = true;
        hedgeReask = { input: submit.input, hedges };
        hedgeBaseline = submit.input;
        bankSubmission();
        if (logLevel !== 'quiet') {
          log(`round ${rounds}/${config.maxRounds}: reasoning hand-waved ${hedges.length} concern(s) — asking once to check the change against the reporting rule.`);
          for (const h of hedges) log(`  hand-wave · "${h}"`);
        }
        clearUserBreakpoints();
        messages.push(buildHedgeReask(uses, submit.id));
        continue;
      }
      const needsRootCauseGate = (rootCauseProblems.length > 0 || unclustered.length > 0 || coveredMembers.length > 0) && !rootCauseRejected;
      if (needsRootCauseGate && !canAffordBounce()) {
        if (logLevel !== 'quiet') {
          log(
            `round ${rounds}/${config.maxRounds}: [gate-skipped] rootCauses left as submitted — ${rootCauseProblems.length} problem(s), ${unclustered.length} unclustered group(s), ${coveredMembers.length} covered concern(s) sharing an origin, no budget for the re-ask.`,
          );
        }
      } else if (needsRootCauseGate) {
        rootCauseRejected = true;
        bankSubmission();
        if (logLevel !== 'quiet') {
          log(`round ${rounds}/${config.maxRounds}: rootCauses needs one correction pass — ${rootCauseProblems.length} problem(s), ${unclustered.length} unclustered shared-line group(s), ${coveredMembers.length} covered concern(s) sharing an origin.`);
          logRootCauses();
        }
        const problemLines = rootCauseProblems.map((pr) => {
          switch (pr.problem) {
            case 'unfiled-member':
              return `  · cluster "${pr.title}": member "${pr.detail}" is not in \`findings\` and was not already reported — file it (own file, line, body, basis) or drop it from the cluster.`;
            case 'citation-not-found':
              return `  · cluster "${pr.title}": sharedMechanism does not match the PR head (${pr.detail}) — cite the exact path:LINE and line text you read.`;
            case 'missing-next-symptom':
              return `  · cluster "${pr.title}": no nextSymptom — name what this line would still produce after every member is fixed in place, or drop the cluster.`;
            default:
              return `  · cluster "${pr.title}": ${pr.problem}${pr.detail ? ` (${pr.detail})` : ''}.`;
          }
        });
        const groupLines = unclustered.map((g) => `  · ${g.line} is the origin of ${g.titles.map((t) => `"${t}"`).join(', ')} — put them in one \`rootCauses\` cluster, or correct the citations if they do not share that origin.`);
        const coveredLines = coveredMembers.map(
          (c) =>
            `  · "${c.title}" was set aside as covered, but its origin ${c.line} is also the origin of ${c.sharedWith.map((t) => `"${t}"`).join(', ')} — it is not covered, it is a MEMBER: file it in \`findings\` (own file, line, body, basis), mark it \`filed\` in the scan, and add it to that cluster.`,
        );
        clearUserBreakpoints();
        messages.push({
          role: 'user',
          content: [
            ...uses.map((u) => ({
              type: 'tool_result',
              tool_use_id: u.id,
              is_error: true,
              content:
                u.id === submit.id
                  ? 'submit_findings rejected: `rootCauses` / `rootCauseScan` need one correction pass:\n' +
                    [...problemLines, ...groupLines, ...coveredLines].join('\n') +
                    '\nA cluster is in ADDITION to its findings, never a replacement. Answer from what you have ALREADY read; do not call any other tool. Then call submit_findings again.'
                  : 'Not run — submit_findings was rejected.',
            })),
            { type: 'text', text: '[root-cause] Correct the clusters, then submit.', cache_control: { type: 'ephemeral' } },
          ],
        });
        continue;
      }
      if (Array.isArray(submittedRootCauses)) rootCauses = keptRootCauses;
      logRootCauses();
      acceptSubmission(submit.input);
      if (logLevel !== 'quiet') {
        log(`round ${rounds}/${config.maxRounds} · submit_findings → ${findings.length} finding(s) · spent $${governor.spentUsd().toFixed(2)}`);
        if (hedgeBaseline) log(describeReaskEffect(hedgeBaseline, findings, confirmSuppressed));
        surfaceReasoning(log, msg.content);
      }
      logFindings();
      logRecords();
      break;
    }

    // Force the stop in case the model keeps trying to explore more files (or just loops) after the
    // wind-down turn. It was asked to submit and did not, so this run genuinely did not finish.
    if (windingDown) {
      governor.interrupt(windDownReason ?? 'budget');
      findings = findings ?? [];
      break;
    }

    const results = [];
    const outs = [];
    for (const use of uses) {
      toolCalls += 1;
      let out;
      if (toolCalls > config.maxToolCalls) {
        toolBudgetExhausted = true;
        out = { content: 'Tool-call budget exhausted. Call submit_findings now with what you have.', isError: true };
      } else {
        out = await runTool(use.name, use.input);
      }
      outs.push(out);
      results.push({ type: 'tool_result', tool_use_id: use.id, content: out.content, is_error: out.isError });
    }

    const frac = governor.budgetFraction();
    const budgetLine =
      `[budget] round ${rounds}/${config.maxRounds} · spent $${governor.spentUsd().toFixed(2)} of ` +
      `$${config.costCeilingUsd} (${Math.round(frac * 100)}%). ${budgetGuidance(frac, softFraction)}`;
    clearUserBreakpoints();
    messages.push({
      role: 'user',
      content: [...results, { type: 'text', text: budgetLine, cache_control: { type: 'ephemeral' } }],
    });

    logRound({
      log,
      logLevel,
      config,
      rounds,
      msg,
      uses,
      outs,
      spentUsd: governor.spentUsd(),
      frac,
      softFraction,
      elapsedMs: Date.now() - roundStart,
    });
  }

  restoreBanked();
  logFindings();
  logRecords();

  return {
    findings: findings ?? [],
    callSiteAudit,
    confirmSuppressed,
    dismissed: dismissed ?? [],
    rootCauses: rootCauses ?? [],
    coveredFiles: coveredFiles ?? [],
    servedFiles: [...servedFiles],
    usage: governor.totalUsage(),
    costUsd: governor.spentUsd(),
    usedFallback: modelIdx > 0,
    interruptedReason: governor.interruptedReason,
    refusalCategory: refusalCategoryName,
    refusals,
    hedgeGateRefused,
    windDownReason,
    rounds,
    toolBudgetExhausted,
    submitted,
  };
}
