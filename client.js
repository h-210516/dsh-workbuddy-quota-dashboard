window.__ModuleLoader__.load({
  id: '@local/workbuddy-quota-dashboard',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const NS = 'workbuddyQuota';
    const API_URL = '/plugins/dsh-connect-workbuddy/usage?region=cn';
    const DEFAULT_POLL_MS = 300000;
    const MIN_POLL_MS = 60000;
    const MAX_POLL_MS = 3600000;
    const SCHEDULER_TICK_MS = 5000;

    const STRINGS = {
      zh: {
        dockLabel: 'WorkBuddy 额度',
        brand: 'WorkBuddy',
        region: 'CN',
        loading: '正在读取额度…',
        remaining: '剩余',
        used: '本期已用',
        conversationUsed: '本轮已用',
        unit: '积分',
        details: '明细',
        collapse: '收起',
        packagesTitle: '套餐明细',
        detailsSummary: '当前套餐总额度 {capacity} · 已用 {percent}%',
        packageRemaining: '剩余',
        packageUsed: '已用',
        packageCount: '×{count}',
        packageUnnamed: '未命名套餐',
        packageExpires: '到期 {date}',
        packageExpiresEarliest: '最早到期 {date}',
        packageRefreshes: '下次刷新 {date}',
        packageRefreshesEarliest: '最近刷新 {date}',
        dshTracked: 'DSH 对话消耗记录',
        dshTrackedValue: '{total} 积分 · {turns} 轮',
        dshUnknown: '另有 {count} 轮未返回用量，未计入',
        dshNoData: '连接器尚未提供对话消耗记录',
        conversationUsageHint: '本次对话中 WorkBuddy 已结算的扣费积分',
        conversationUsagePending: '正在读取本次对话的扣费记录',
        conversationUsagePartial: '另有 {count} 次 WorkBuddy 调用未回传扣费金额，未计入本轮已用',
        updatedAt: '更新于 {time}',
        refresh: '刷新',
        refreshing: '刷新中',
        note: '已用 = 当前套餐总额度 − 剩余；月度额度重置后会重新计算。DSH 对话消耗由连接器统计，仅包含已收到用量数据的回答轮次；本轮已用只统计当前对话中 WorkBuddy 返回的扣费金额。',
        signInRequired: '请先在 WorkBuddy 连接器中登录',
        unavailable: 'WorkBuddy 暂未返回额度数据',
        unreachable: '额度服务暂时不可用',
        connectorMissing: '请先启用 WorkBuddy 连接器',
        retry: '重试',
        stale: '刷新失败，当前显示的是上次读数',
        expiring: '{amount} 积分将在 3 天内到期',
        resetting: '{amount} 积分即将随月度刷新清零',
      },
      en: {
        dockLabel: 'WorkBuddy quota',
        brand: 'WorkBuddy',
        region: 'CN',
        loading: 'Loading quota…',
        remaining: 'Remaining',
        used: 'Used this cycle',
        conversationUsed: 'Used in this chat',
        unit: 'credits',
        details: 'Details',
        collapse: 'Hide',
        packagesTitle: 'Package breakdown',
        detailsSummary: 'Current allowance {capacity} · {percent}% used',
        packageRemaining: 'Left',
        packageUsed: 'Used',
        packageCount: '×{count}',
        packageUnnamed: 'Unnamed package',
        packageExpires: 'Expires {date}',
        packageExpiresEarliest: 'First expiry {date}',
        packageRefreshes: 'Next refresh {date}',
        packageRefreshesEarliest: 'Next refresh {date}',
        dshTracked: 'DSH turn usage',
        dshTrackedValue: '{total} credits · {turns} turns',
        dshUnknown: 'Plus {count} turns without usage data, not included',
        dshNoData: 'The connector has not reported turn usage yet',
        conversationUsageHint: 'WorkBuddy charges settled in this conversation',
        conversationUsagePending: 'Loading this conversation’s charge record',
        conversationUsagePartial: 'Plus {count} WorkBuddy calls without a reported charge, not included in this chat total',
        updatedAt: 'Updated {time}',
        refresh: 'Refresh',
        refreshing: 'Refreshing',
        note: 'Used = current package allowance − remaining. Monthly allowances recalculate on reset. DSH turn usage is tallied by the connector and includes answered turns with reported usage only. Used in this chat counts only WorkBuddy charges reported in the current conversation.',
        signInRequired: 'Sign in to WorkBuddy in the connector first',
        unavailable: 'WorkBuddy did not return quota data',
        unreachable: 'The quota service is temporarily unavailable',
        connectorMissing: 'Enable the WorkBuddy connector first',
        retry: 'Retry',
        stale: 'Refresh failed. Showing the last reading.',
        expiring: '{amount} credits expire within 3 days',
        resetting: '{amount} credits will be cleared at the monthly refresh',
      },
    };

    const CSS = `
.wbq-root {
  width: 100%;
  max-width: 100%;
  margin: 8px auto 0;
  box-sizing: border-box;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 13px;
  line-height: 1.4;
  text-align: left;
}
.wbq-root *, .wbq-root *::before, .wbq-root *::after { box-sizing: border-box; }
.wbq-card {
  position: relative;
  overflow: hidden;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 14px;
  background: var(--dsw-alias-bg-layer-1);
}
.wbq-summary {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  column-gap: 16px;
  min-height: 46px;
  padding: 9px 11px 10px 12px;
}
.wbq-identity { display: flex; align-items: center; gap: 8px; min-width: 0; white-space: nowrap; }
.wbq-mark {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  flex: 0 0 auto;
  border-radius: 9px;
  color: var(--dsw-alias-brand-primary);
  background: var(--dsw-alias-bg-layer-2);
}
.wbq-mark svg { display: block; width: 17px; height: 17px; }
.wbq-title { font-size: 13px; font-weight: 650; letter-spacing: .01em; }
.wbq-region {
  padding: 1px 5px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 5px;
  color: var(--dsw-alias-label-secondary);
  font-size: 10px;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: .04em;
}
.wbq-stats { display: flex; align-items: baseline; flex-wrap: wrap; gap: 3px 18px; min-width: 0; }
.wbq-stat { display: inline-flex; align-items: baseline; gap: 6px; min-width: 0; white-space: nowrap; }
.wbq-stat-label { color: var(--dsw-alias-label-caption); font-size: 11px; }
.wbq-stat-value {
  font-variant-numeric: tabular-nums;
  font-size: 14px;
  font-weight: 680;
  letter-spacing: .005em;
}
.wbq-stat-value.is-remaining { color: var(--dsw-alias-brand-primary); }
.wbq-stat-value.is-low { color: var(--dsw-alias-state-warn-primary); }
.wbq-stat-unit { margin-left: -3px; color: var(--dsw-alias-label-tertiary); font-size: 10px; }
.wbq-actions { display: flex; align-items: center; justify-content: flex-end; gap: 4px; }
.wbq-button {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-height: 28px;
  padding: 5px 8px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
}
.wbq-button:hover { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2); }
.wbq-button:active { background: var(--dsw-alias-border-l1); }
.wbq-button:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.wbq-button:disabled { opacity: .55; cursor: default; }
.wbq-chevron { display: block; width: 12px; height: 12px; transition: transform .18s ease; }
.wbq-chevron.is-open { transform: rotate(180deg); }
.wbq-track { height: 3px; margin: 0 12px; overflow: hidden; border-radius: 99px; background: var(--dsw-alias-border-l1); }
.wbq-track.is-row { height: 3px; flex: 1 1 auto; margin: 0; }
.wbq-fill {
  height: 100%;
  min-width: 0;
  border-radius: inherit;
  background: var(--dsw-alias-brand-primary);
  transition: width .35s ease;
}
.wbq-fill.is-warn { background: var(--dsw-alias-state-warn-primary); }
.wbq-state-message { min-width: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.wbq-state-message.is-error { color: var(--dsw-alias-state-warn-primary); }
.wbq-state { display: inline-flex; align-items: center; gap: 7px; min-width: 0; }
.wbq-spinner {
  display: inline-block;
  width: 13px;
  height: 13px;
  flex: 0 0 auto;
  border: 2px solid var(--dsw-alias-border-l2);
  border-top-color: var(--dsw-alias-brand-primary);
  border-radius: 50%;
  animation: wbq-spin .8s linear infinite;
}
.wbq-refresh-icon { display: block; width: 12px; height: 12px; }
.wbq-refresh-icon.is-spinning { animation: wbq-spin .8s linear infinite; }
.wbq-stale {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0 12px;
  padding: 5px 0 2px;
  color: var(--dsw-alias-state-warn-primary);
  font-size: 11px;
}
.wbq-details {
  margin-top: 8px;
  padding: 12px 13px 11px;
  border-top: 1px solid var(--dsw-alias-border-l1);
}
.wbq-notice {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 14px;
  margin-bottom: 10px;
  color: var(--dsw-alias-state-warn-primary);
  font-size: 11px;
}
.wbq-details-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 4px 12px;
  margin-bottom: 8px;
}
.wbq-section-title { font-size: 12px; font-weight: 650; }
.wbq-details-summary { color: var(--dsw-alias-label-secondary); font-size: 11px; font-variant-numeric: tabular-nums; }
.wbq-packages { display: grid; gap: 6px; }
.wbq-package { padding: 8px 10px 9px; border-radius: 10px; background: var(--dsw-alias-bg-layer-2); }
.wbq-package-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 4px 14px;
}
.wbq-package-name { min-width: 0; color: var(--dsw-alias-label-primary); font-size: 12px; font-weight: 600; overflow-wrap: anywhere; }
.wbq-package-count { margin-left: 6px; color: var(--dsw-alias-label-secondary); font-size: 11px; font-weight: 500; }
.wbq-package-values { display: flex; align-items: baseline; gap: 13px; white-space: nowrap; font-variant-numeric: tabular-nums; }
.wbq-package-value { display: inline-flex; align-items: baseline; gap: 4px; }
.wbq-package-value-label { color: var(--dsw-alias-label-caption); font-size: 11px; }
.wbq-package-value strong { color: var(--dsw-alias-label-primary); font-size: 12px; font-weight: 650; }
.wbq-package-value.is-remain strong { color: var(--dsw-alias-brand-primary); }
.wbq-package-bottom { display: flex; align-items: center; gap: 10px; margin-top: 7px; }
.wbq-package-meta { flex: 0 0 auto; color: var(--dsw-alias-label-caption); font-size: 10.5px; white-space: nowrap; font-variant-numeric: tabular-nums; }
.wbq-footer-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: end;
  gap: 8px 16px;
  margin-top: 11px;
  padding-top: 10px;
  border-top: 1px solid var(--dsw-alias-border-l1);
}
.wbq-turn-label { color: var(--dsw-alias-label-caption); font-size: 11px; }
.wbq-turn-value { margin-top: 2px; color: var(--dsw-alias-label-primary); font-size: 12px; font-weight: 600; font-variant-numeric: tabular-nums; }
.wbq-turn-unknown { margin-top: 2px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }
.wbq-updated { display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: 3px 4px; color: var(--dsw-alias-label-caption); font-size: 10.5px; white-space: nowrap; font-variant-numeric: tabular-nums; }
.wbq-note { margin: 9px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.55; }
.wbq-note.is-warning { margin-top: 4px; color: var(--dsw-alias-state-warn-primary); }
@keyframes wbq-spin { to { transform: rotate(360deg); } }
@media (max-width: 620px) {
  .wbq-summary { grid-template-columns: minmax(0, 1fr) auto; row-gap: 7px; }
  .wbq-identity { grid-column: 1; grid-row: 1; }
  .wbq-actions { grid-column: 2; grid-row: 1; }
  .wbq-stats { grid-column: 1 / -1; grid-row: 2; gap: 16px; justify-content: flex-start; }
  .wbq-state-message { grid-column: 1 / -1; grid-row: 2; }
  .wbq-footer-grid { grid-template-columns: minmax(0, 1fr); align-items: start; }
  .wbq-updated { justify-content: space-between; }
  .wbq-package-bottom { flex-wrap: wrap; gap: 5px 10px; }
  .wbq-package-meta { white-space: normal; }
}
@media (prefers-reduced-motion: reduce) {
  .wbq-spinner, .wbq-refresh-icon.is-spinning { animation: none; }
  .wbq-chevron, .wbq-fill { transition: none; }
}
`;

    function numberOrNull(value) {
      if (value === null || value === undefined || value === '') return null;
      const number = Number(value);
      return Number.isFinite(number) ? number : null;
    }

    function pollIntervalOf(json) {
      const advertised = numberOrNull(json && json.pollIntervalMs);
      if (advertised === null) return null;
      return Math.min(MAX_POLL_MS, Math.max(MIN_POLL_MS, advertised));
    }

    function clamp01(value) {
      return Math.min(1, Math.max(0, value));
    }

    function formatCredits(value) {
      return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(value);
    }

    function normalizeConversationUsage(value) {
      if (!value || typeof value !== 'object') return null;
      if (typeof value.total !== 'number' || !Number.isFinite(value.total) || value.total < 0) return null;
      const unreportedCalls = typeof value.unreportedCalls === 'number'
        && Number.isSafeInteger(value.unreportedCalls) && value.unreportedCalls >= 0
        ? value.unreportedCalls
        : 0;
      return { total: value.total, unreportedCalls };
    }

    function localeTag() {
      try {
        return document.documentElement.lang || navigator.language || undefined;
      } catch (_) {
        return undefined;
      }
    }

    function formatDate(ms) {
      if (numberOrNull(ms) === null) return '';
      const date = new Date(ms);
      if (Number.isNaN(date.getTime())) return '';
      try {
        return new Intl.DateTimeFormat(localeTag(), { year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
      } catch (_) {
        return date.toLocaleDateString();
      }
    }

    function formatTime(ms) {
      const date = new Date(ms);
      try {
        return new Intl.DateTimeFormat(localeTag(), { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(date);
      } catch (_) {
        return date.toLocaleTimeString();
      }
    }

    function normalizePayload(json) {
      if (!json || typeof json !== 'object') return { ok: false, reason: 'unavailable' };
      if (json.status === 'signed-out') return { ok: false, reason: 'signInRequired' };
      if (json.status !== 'signed-in') return { ok: false, reason: 'unavailable' };
      const credits = json.credits;
      if (!credits || typeof credits !== 'object' || !Array.isArray(credits.packages)) {
        return { ok: false, reason: 'unavailable' };
      }

      const packages = [];
      for (const raw of credits.packages) {
        if (!raw || typeof raw !== 'object') continue;
        const remain = numberOrNull(raw.remain);
        const size = numberOrNull(raw.size);
        if (remain === null || size === null) continue;
        packages.push({
          name: typeof raw.packageName === 'string' ? raw.packageName.trim() : '',
          remain,
          size,
          monthly: raw.monthly === true,
          expiresAtMs: numberOrNull(raw.expiresAtMs),
          refreshAtMs: numberOrNull(raw.refreshAtMs),
        });
      }

      const fallbackRemaining = packages.reduce((sum, item) => sum + item.remain, 0);
      const total = numberOrNull(credits.total);
      if (total === null && packages.length === 0) return { ok: false, reason: 'unavailable' };
      const remaining = total === null ? fallbackRemaining : total;
      const capacity = packages.reduce((sum, item) => sum + item.size, 0);
      const remainInPackages = packages.reduce((sum, item) => sum + item.remain, 0);
      const hasBreakdown = packages.length > 0 && capacity > 0;
      const used = hasBreakdown ? Math.max(0, capacity - remainInPackages) : null;
      const ratio = hasBreakdown ? clamp01(used / capacity) : null;

      const grouped = new Map();
      for (const item of packages) {
        const key = (item.monthly ? 'monthly:' : 'once:') + item.name;
        let row = grouped.get(key);
        if (!row) {
          row = {
            key,
            name: item.name,
            remain: 0,
            size: 0,
            count: 0,
            monthly: item.monthly,
            expiresAtMs: null,
            refreshAtMs: null,
          };
          grouped.set(key, row);
        }
        row.remain += item.remain;
        row.size += item.size;
        row.count += 1;
        const expiry = item.monthly ? item.refreshAtMs : item.expiresAtMs;
        if (expiry !== null) {
          const field = item.monthly ? 'refreshAtMs' : 'expiresAtMs';
          row[field] = row[field] === null ? expiry : Math.min(row[field], expiry);
        }
      }
      const groups = Array.from(grouped.values()).map((row) => {
        const usedInRow = Math.max(0, row.size - row.remain);
        return Object.assign({}, row, {
          used: usedInRow,
          ratio: row.size > 0 ? clamp01(usedInRow / row.size) : 0,
        });
      });

      const rawTurns = json.turnCredits;
      let turnCredits = null;
      if (rawTurns && typeof rawTurns === 'object') {
        const turnTotal = numberOrNull(rawTurns.total);
        const turns = numberOrNull(rawTurns.turns);
        const unknownTurns = numberOrNull(rawTurns.unknownTurns);
        if (turnTotal !== null && turns !== null) {
          turnCredits = { total: turnTotal, turns, unknownTurns: unknownTurns !== null ? Math.max(0, unknownTurns) : 0 };
        }
      }

      const expiringSoon = numberOrNull(credits.expiringSoon);
      const resettingSoon = numberOrNull(credits.resettingSoon);
      return {
        ok: true,
        remaining,
        capacity: hasBreakdown ? capacity : null,
        used,
        ratio,
        groups,
        turnCredits,
        expiringSoon: expiringSoon !== null && expiringSoon > 0 ? expiringSoon : 0,
        resettingSoon: resettingSoon !== null && resettingSoon > 0 ? resettingSoon : 0,
        accountName: typeof json.accountName === 'string' ? json.accountName : '',
        low: hasBreakdown && remaining / capacity < 0.1,
      };
    }

    function errorCode(error) {
      return error && error.code ? error.code : 'unreachable';
    }

    function QuotaDock(props) {
      const t = props.t;
      const useProjection = props.useProjection;
      const conversationUsage = normalizeConversationUsage(
        typeof useProjection === 'function' ? useProjection('workbuddyUsage') : undefined,
      );
      const [snapshot, setSnapshot] = React.useState({ status: 'loading', json: null, error: null, updatedAt: 0 });
      const [expanded, setExpanded] = React.useState(false);
      const [refreshing, setRefreshing] = React.useState(false);
      const abortRef = React.useRef(null);
      const sequenceRef = React.useRef(0);
      const lastGoodRef = React.useRef(null);
      const pollMsRef = React.useRef(DEFAULT_POLL_MS);
      const nextRefreshAtRef = React.useRef(0);

      const load = React.useCallback(async (manual) => {
        const sequence = ++sequenceRef.current;
        if (abortRef.current) abortRef.current.abort();
        const controller = new AbortController();
        abortRef.current = controller;
        nextRefreshAtRef.current = Date.now() + pollMsRef.current;
        if (manual) setRefreshing(true);
        try {
          const response = await fetch(API_URL, {
            method: 'GET',
            credentials: 'same-origin',
            cache: 'no-store',
            headers: { accept: 'application/json' },
            signal: controller.signal,
          });
          if (!response.ok) {
            const failure = new Error('HTTP ' + response.status);
            failure.code = response.status === 404 ? 'connector-missing' : 'unreachable';
            throw failure;
          }
          const json = await response.json();
          if (sequence !== sequenceRef.current) return;
          const incoming = normalizePayload(json);
          const advertised = pollIntervalOf(json);
          if (advertised !== null) pollMsRef.current = advertised;
          nextRefreshAtRef.current = Date.now() + pollMsRef.current;
          if (incoming.ok) {
            lastGoodRef.current = json;
            setSnapshot({ status: 'ready', json, error: null, updatedAt: Date.now() });
          } else if (json && json.status === 'signed-out') {
            lastGoodRef.current = null;
            setSnapshot({ status: 'ready', json, error: null, updatedAt: Date.now() });
          } else if (lastGoodRef.current) {
            // A signed-in status document can arrive without `credits` when the
            // upstream balance read fails. Keep the last good reading instead
            // of replacing it with a transient error.
            setSnapshot((previous) => ({
              status: 'ready',
              json: lastGoodRef.current,
              error: 'unavailable',
              updatedAt: previous.updatedAt || Date.now(),
            }));
          } else {
            setSnapshot({ status: 'ready', json, error: null, updatedAt: Date.now() });
          }
        } catch (error) {
          if (error && error.name === 'AbortError') return;
          if (sequence !== sequenceRef.current) return;
          const code = errorCode(error);
          setSnapshot((previous) => ({
            status: previous.json ? 'ready' : 'error',
            json: previous.json,
            error: code,
            updatedAt: previous.updatedAt,
          }));
        } finally {
          if (sequence === sequenceRef.current) setRefreshing(false);
        }
      }, []);

      React.useEffect(() => {
        load(false);
        const timer = setInterval(() => {
          if (Date.now() >= nextRefreshAtRef.current) load(false);
        }, SCHEDULER_TICK_MS);
        const refreshOnFocus = () => load(false);
        const refreshOnVisible = () => {
          if (document.visibilityState === 'visible') load(false);
        };
        window.addEventListener('focus', refreshOnFocus);
        document.addEventListener('visibilitychange', refreshOnVisible);
        return () => {
          clearInterval(timer);
          window.removeEventListener('focus', refreshOnFocus);
          document.removeEventListener('visibilitychange', refreshOnVisible);
          sequenceRef.current += 1;
          if (abortRef.current) abortRef.current.abort();
        };
      }, [load]);

      const quota = React.useMemo(
        () => (snapshot.json ? normalizePayload(snapshot.json) : null),
        [snapshot.json],
      );
      const panelId = 'wbq-quota-details';

      const mark = h('span', { className: 'wbq-mark', 'aria-hidden': true },
        h('svg', { viewBox: '0 0 24 24', fill: 'none' },
          h('ellipse', { cx: 12, cy: 6.4, rx: 7.3, ry: 3.1, stroke: 'currentColor', strokeWidth: 1.7 }),
          h('path', { d: 'M4.7 6.4v5c0 1.72 3.27 3.1 7.3 3.1s7.3-1.38 7.3-3.1v-5', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' }),
          h('path', { d: 'M4.7 11.4v5c0 1.72 3.27 3.1 7.3 3.1s7.3-1.38 7.3-3.1v-5', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' }),
        ),
      );
      const identity = h('div', { className: 'wbq-identity' },
        mark,
        h('span', { className: 'wbq-title' }, t('brand')),
        h('span', { className: 'wbq-region' }, t('region')),
      );

      const style = h('style', null, CSS);
      let body;
      if (quota && quota.ok) {
        const percent = quota.ratio !== null ? (quota.ratio * 100).toFixed(1) : null;
        const stale = snapshot.error !== null;
        const conversationHint = conversationUsage === null
          ? t('conversationUsagePending')
          : conversationUsage.unreportedCalls > 0
            ? t('conversationUsagePartial', { count: conversationUsage.unreportedCalls })
            : t('conversationUsageHint');
        const stats = h('div', { className: 'wbq-stats' },
          h('span', { className: 'wbq-stat' },
            h('span', { className: 'wbq-stat-label' }, t('remaining')),
            h('span', { className: 'wbq-stat-value is-remaining' + (quota.low ? ' is-low' : '') }, formatCredits(quota.remaining)),
            h('span', { className: 'wbq-stat-unit' }, t('unit')),
          ),
          quota.used !== null && h('span', { className: 'wbq-stat' },
            h('span', { className: 'wbq-stat-label' }, t('used')),
            h('span', { className: 'wbq-stat-value' }, formatCredits(quota.used)),
            h('span', { className: 'wbq-stat-unit' }, t('unit')),
          ),
          h('span', { className: 'wbq-stat', title: conversationHint },
            h('span', { className: 'wbq-stat-label' }, t('conversationUsed')),
            h('span', { className: 'wbq-stat-value' },
              conversationUsage === null
                ? '—'
                : (conversationUsage.unreportedCalls > 0 ? '≥ ' : '') + formatCredits(conversationUsage.total),
            ),
            conversationUsage !== null && h('span', { className: 'wbq-stat-unit' }, t('unit')),
          ),
        );
        const toggle = h('button', {
          type: 'button',
          className: 'wbq-button wbq-toggle',
          'aria-expanded': expanded,
          'aria-controls': panelId,
          onClick: () => setExpanded((value) => !value),
        },
          h('span', null, t(expanded ? 'collapse' : 'details')),
          h('svg', { className: 'wbq-chevron' + (expanded ? ' is-open' : ''), viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true },
            h('path', { d: 'M4 6.25 8 10.25l4-4', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }),
          ),
        );
        const summary = h('div', { className: 'wbq-summary' }, identity, stats, h('div', { className: 'wbq-actions' }, toggle));
        const track = quota.ratio !== null && h('div', {
          className: 'wbq-track',
          role: 'progressbar',
          'aria-label': t('used'),
          'aria-valuemin': 0,
          'aria-valuemax': 100,
          'aria-valuenow': Math.round(quota.ratio * 100),
          'aria-valuetext': t('detailsSummary', { capacity: formatCredits(quota.capacity), percent }),
        },
          h('div', {
            className: 'wbq-fill' + (quota.ratio >= 0.8 ? ' is-warn' : ''),
            style: { width: (quota.ratio * 100).toFixed(2) + '%' },
          }),
        );
        const staleRow = stale && h('div', { className: 'wbq-stale', role: 'status' },
          h('span', { 'aria-hidden': true }, '!'),
          h('span', null, t(snapshot.error === 'connector-missing' ? 'connectorMissing' : 'stale')),
        );
        let details = null;
        if (expanded) {
          const packageRows = quota.groups.map((row) => {
            let meta = '';
            if (row.monthly) {
              const date = formatDate(row.refreshAtMs);
              if (date) meta = t(row.count > 1 ? 'packageRefreshesEarliest' : 'packageRefreshes', { date });
            } else {
              const date = formatDate(row.expiresAtMs);
              if (date) meta = t(row.count > 1 ? 'packageExpiresEarliest' : 'packageExpires', { date });
            }
            return h('div', { className: 'wbq-package', key: row.key },
              h('div', { className: 'wbq-package-top' },
                h('div', { className: 'wbq-package-name' },
                  row.name || t('packageUnnamed'),
                  row.count > 1 && h('span', { className: 'wbq-package-count' }, t('packageCount', { count: row.count })),
                ),
                h('div', { className: 'wbq-package-values' },
                  h('span', { className: 'wbq-package-value is-remain' },
                    h('span', { className: 'wbq-package-value-label' }, t('packageRemaining')),
                    h('strong', null, formatCredits(row.remain)),
                  ),
                  h('span', { className: 'wbq-package-value' },
                    h('span', { className: 'wbq-package-value-label' }, t('packageUsed')),
                    h('strong', null, formatCredits(row.used)),
                  ),
                ),
              ),
              h('div', { className: 'wbq-package-bottom' },
                h('div', { className: 'wbq-track is-row', 'aria-hidden': true },
                  h('div', { className: 'wbq-fill' + (row.ratio >= 0.8 ? ' is-warn' : ''), style: { width: (row.ratio * 100).toFixed(2) + '%' } }),
                ),
                meta && h('span', { className: 'wbq-package-meta' }, meta),
              ),
            );
          });
          const notices = [];
          if (quota.expiringSoon > 0) notices.push(t('expiring', { amount: formatCredits(quota.expiringSoon) }));
          if (quota.resettingSoon > 0) notices.push(t('resetting', { amount: formatCredits(quota.resettingSoon) }));
          const refreshIcon = h('svg', { className: 'wbq-refresh-icon' + (refreshing ? ' is-spinning' : ''), viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true },
            h('path', { d: 'M13.2 6.15A5.7 5.7 0 1 0 13.5 10', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' }),
            h('path', { d: 'M13.2 2.8v3.35H9.85', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' }),
          );
          const refreshButton = h('button', {
            type: 'button',
            className: 'wbq-button wbq-refresh',
            disabled: refreshing,
            'aria-label': t(refreshing ? 'refreshing' : 'refresh'),
            onClick: () => load(true),
          }, refreshIcon, h('span', null, t(refreshing ? 'refreshing' : 'refresh')));
          const turn = quota.turnCredits;
          details = h('div', { className: 'wbq-details', id: panelId },
            notices.length > 0 && h('div', { className: 'wbq-notice', role: 'note' }, notices.map((notice, index) => h('span', { key: index }, notice))),
            quota.groups.length > 0 && h(React.Fragment, null,
              h('div', { className: 'wbq-details-head' },
                h('span', { className: 'wbq-section-title' }, t('packagesTitle')),
                h('span', { className: 'wbq-details-summary' }, t('detailsSummary', { capacity: formatCredits(quota.capacity), percent })),
              ),
              h('div', { className: 'wbq-packages' }, packageRows),
            ),
            h('div', { className: 'wbq-footer-grid' },
              h('div', null,
                h('div', { className: 'wbq-turn-label' }, t('dshTracked')),
                h('div', { className: 'wbq-turn-value' }, turn ? t('dshTrackedValue', { total: formatCredits(turn.total), turns: turn.turns }) : t('dshNoData')),
                turn && turn.unknownTurns > 0 && h('div', { className: 'wbq-turn-unknown' }, t('dshUnknown', { count: turn.unknownTurns })),
              ),
              h('div', { className: 'wbq-updated' },
                h('span', null, t('updatedAt', { time: formatTime(snapshot.updatedAt) })),
                refreshButton,
              ),
            ),
            h('p', { className: 'wbq-note' }, t('note')),
            conversationUsage !== null && conversationUsage.unreportedCalls > 0
              && h('p', { className: 'wbq-note is-warning' }, conversationHint),
          );
        }
        body = h('div', { className: 'wbq-card' }, summary, track, staleRow, details);
      } else {
        const isLoading = snapshot.status === 'loading';
        const failureKey = snapshot.error === 'connector-missing' && !isLoading ? 'connectorMissing' : null;
        const message = isLoading
          ? t('loading')
          : failureKey || (quota && !quota.ok ? t(quota.reason) : t('unreachable'));
        const retry = !isLoading && h('button', {
          type: 'button',
          className: 'wbq-button',
          disabled: refreshing,
          onClick: () => load(true),
        }, t('retry'));
        body = h('div', { className: 'wbq-card' },
          h('div', { className: 'wbq-summary' },
            identity,
            h('div', { className: 'wbq-state-message' + (!isLoading ? ' is-error' : ''), role: 'status', 'aria-live': 'polite' },
              h('span', { className: 'wbq-state' }, isLoading && h('span', { className: 'wbq-spinner', 'aria-hidden': true }), h('span', null, message)),
            ),
            h('div', { className: 'wbq-actions' }, retry),
          ),
        );
      }
      return h(React.Fragment, null, style, h('section', { className: 'wbq-root', 'aria-label': t('dockLabel') }, body));
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        const t = ctx.locale.bind(NS);
        ctx.effect(() => ctx.locale.register(NS, STRINGS), 'workbuddy-quota: dictionaries');
        ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock',
          id: 'workbuddy-quota-dashboard',
          order: 20,
          label: () => t('dockLabel'),
          locale: NS,
        }, QuotaDock));
      },
    };
  },
});
