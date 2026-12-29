// Whole-session WorkBuddy credit accounting. This runs on the DSH host so the
// total still includes earlier turns that are no longer in the client's paged
// conversation window. The connector puts `workbuddyCredits` on the usage of
// each settled WorkBuddy model attempt.
export const WORKBUDDY_USAGE_PROJECTION_KEY = 'workbuddyUsage';

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isCount(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isCredits(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function parseView(value) {
  if (!isRecord(value) || !isCredits(value.total) || !isCount(value.unreportedCalls)) {
    throw new TypeError('Invalid WorkBuddy usage projection');
  }
  return { total: value.total, unreportedCalls: value.unreportedCalls };
}

function parseState(value) {
  if (!isRecord(value) || !isCredits(value.total) || !isCount(value.unreportedCalls) || !Object.hasOwn(value, 'last')) {
    throw new TypeError('Invalid WorkBuddy usage state');
  }
  const last = value.last;
  if (last === null) {
    return { total: value.total, unreportedCalls: value.unreportedCalls, last: null };
  }
  if (!isRecord(last) || !isCount(last.turn) || !isCount(last.step)
      || !(last.credits === null || isCredits(last.credits))) {
    throw new TypeError('Invalid WorkBuddy usage slot');
  }
  return {
    total: value.total,
    unreportedCalls: value.unreportedCalls,
    last: { turn: last.turn, step: last.step, credits: last.credits },
  };
}

function sampleFromUsage(usage) {
  if (!isRecord(usage) || !Object.hasOwn(usage, 'workbuddyCredits')) return undefined;
  const credits = usage.workbuddyCredits;
  if (credits === null) return { credits: null };
  return isCredits(credits) ? { credits } : undefined;
}

function lastStreamUsage(stream) {
  if (!Array.isArray(stream)) return undefined;
  for (let index = stream.length - 1; index >= 0; index -= 1) {
    const record = stream[index];
    if (record && record.type === 'chunk' && record.chunk && record.chunk.type === 'usage') {
      return record.chunk.usage;
    }
  }
  return undefined;
}

function sampleFromEvent(event) {
  if (!isRecord(event) || !isRecord(event.data)) return undefined;
  if (event.type === 'assistant/message') {
    const settled = sampleFromUsage(event.data.usage);
    if (settled !== undefined) return settled;
  }
  return sampleFromUsage(lastStreamUsage(event.data.stream));
}

export const workbuddyUsageProjection = {
  key: WORKBUDDY_USAGE_PROJECTION_KEY,
  stateVersion: 1,
  stateSchema: { parse: parseState },
  init: () => ({ total: 0, unreportedCalls: 0, last: null }),
  apply(state, event) {
    if (!isRecord(event) || !isRecord(event.data)) return state;
    const { turn, step } = event.data;
    if (!isCount(turn) || !isCount(step)) return state;

    // A retried attempt is another billable model call. Close the replacement
    // slot so it adds to the total instead of replacing the failed attempt.
    if (event.type === 'llm/retry-started') {
      return state.last && state.last.turn === turn && state.last.step === step
        ? { ...state, last: null }
        : state;
    }
    if (event.type !== 'assistant/attempt' && event.type !== 'assistant/message') return state;

    const sample = sampleFromEvent(event);
    if (sample === undefined) return state;
    const previous = state.last && state.last.turn === turn && state.last.step === step
      ? state.last
      : null;
    // `assistant/attempt` settles the attempt; `assistant/message` repeats its
    // usage. Only replace within one slot so that the repeated sample is not
    // billed twice.
    if (previous && previous.credits === sample.credits) return state;

    let total = state.total;
    let unreportedCalls = state.unreportedCalls;
    if (previous) {
      if (previous.credits === null) unreportedCalls -= 1;
      else total -= previous.credits;
    }
    if (sample.credits === null) unreportedCalls += 1;
    else total += sample.credits;
    if (!Number.isFinite(total) || total < -1e-9 || !isCount(unreportedCalls)) return state;

    total = Math.max(0, total);
    return {
      total: total === 0 ? 0 : total,
      unreportedCalls,
      last: { turn, step, credits: sample.credits },
    };
  },
  wire: {
    viewSchema: { parse: parseView },
    view: (state) => ({ total: state.total, unreportedCalls: state.unreportedCalls }),
    summary: false,
  },
};
