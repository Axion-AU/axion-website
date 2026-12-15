import {
  normalizeSearchQuery,
  SEARCH_QUERY_MIN_LENGTH,
  type CleanSearchResult,
  type SearchSectionBadge,
} from './sanitize.ts';
import {
  trackSearchOpen,
  trackSearchQuery,
  trackSearchResultClick,
  type SearchOpenTrigger,
} from './analytics.ts';

interface QuickJumpItem {
  title: string;
  path: string;
  section: SearchSectionBadge;
  excerpt: string;
}

const QUICK_JUMPS: QuickJumpItem[] = [
  {
    title: 'Engineering & Small-Business Builds',
    path: '/services',
    section: 'Services',
    excerpt: 'Production software engineering, platform discovery, and managed local business websites.',
  },
  {
    title: 'Axion Assure Pre-Launch & CI Gates',
    path: '/assure',
    section: 'Assure',
    excerpt: 'Launch-readiness reviews, SlopCheck scans, MergeGate, and Tender Check.',
  },
  {
    title: 'AI Prototype Rescue (A$2,490 ex GST)',
    path: '/prototype-rescue',
    section: 'Services',
    excerpt: 'Five-day engineering sprint rescuing broken workflows, auth rules, or payments.',
  },
  {
    title: 'SlopCheck Code Quality Audit',
    path: '/slopcheck',
    section: 'Assure',
    excerpt: 'Free browser scanner up to 250 GitHub or 500 local ZIP files plus A$79 deep audit.',
  },
  {
    title: 'Free Engineering & Compliance Tools',
    path: '/tools',
    section: 'Tools',
    excerpt: 'Repair-or-rebuild guide, APP 1.7–1.9 ADM checker, QuarantineCheck, and Bundlebound.',
  },
  {
    title: 'Empirical Research & Datasets',
    path: '/research',
    section: 'Research',
    excerpt: 'GitHub agent-instruction censuses, merge-gate audits, and PTV timetable benchmarks.',
  },
  {
    title: 'Agent & MCP Search Access',
    path: '/agents',
    section: 'Agents',
    excerpt: 'Machine-readable search endpoints (/.well-known/search), JSON API, MCP, and llms.txt.',
  },
  {
    title: 'Start a Project Enquiry',
    path: '/contact',
    section: 'Company',
    excerpt: 'Direct project intake or email hello@axionventures.com.au.',
  },
];

const EXAMPLE_QUERIES = [
  'AI prototype rescue pricing',
  'APP 1.7 privacy disclosure checker',
  'FinQA benchmark results',
];

const SESSION_CACHE_PREFIX = 'axion.search.v1:';
const SESSION_CACHE_TTL_MS = 10 * 60 * 1000;
const DEBOUNCE_MS = 450;

const memoryCache = new Map<string, { ts: number; results: CleanSearchResult[] }>();

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function sectionBadgeClasses(section: SearchSectionBadge): string {
  switch (section) {
    case 'Services':
    case 'Work':
      return 'border-cobalt/35 bg-engineering-tint text-cobalt-deep';
    case 'Assure':
    case 'Tools':
      return 'border-orange-ink/35 bg-assure-tint text-orange-ink';
    case 'Research':
    case 'Writing':
      return 'border-obsidian/30 bg-chalk-ash text-obsidian';
    default:
      return 'border-obsidian/25 bg-chalk text-ink-mid';
  }
}

function readCachedResults(queryKey: string): CleanSearchResult[] | null {
  const now = Date.now();
  const mem = memoryCache.get(queryKey);
  if (mem && now - mem.ts < SESSION_CACHE_TTL_MS) {
    return mem.results;
  }
  try {
    const raw = window.sessionStorage.getItem(`${SESSION_CACHE_PREFIX}${queryKey}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { ts?: number; results?: CleanSearchResult[] };
    if (parsed && typeof parsed.ts === 'number' && now - parsed.ts < SESSION_CACHE_TTL_MS && Array.isArray(parsed.results)) {
      memoryCache.set(queryKey, { ts: parsed.ts, results: parsed.results });
      return parsed.results;
    }
  } catch {
    // Ignore sessionStorage restrictions.
  }
  return null;
}

function writeCachedResults(queryKey: string, results: CleanSearchResult[]): void {
  const payload = { ts: Date.now(), results };
  memoryCache.set(queryKey, payload);
  try {
    window.sessionStorage.setItem(`${SESSION_CACHE_PREFIX}${queryKey}`, JSON.stringify(payload));
  } catch {
    // Ignore sessionStorage quota or private mode failures.
  }
}

interface PaletteState {
  isOpen: boolean;
  previousFocus: HTMLElement | null;
  activeIndex: number;
  debounceTimer: number | null;
  abortController: AbortController | null;
  lastResults: CleanSearchResult[];
  lastQuery: string;
}

const state: PaletteState = {
  isOpen: false,
  previousFocus: null,
  activeIndex: -1,
  debounceTimer: null,
  abortController: null,
  lastResults: [],
  lastQuery: '',
};

let rootEl: HTMLDivElement | null = null;
let dialogEl: HTMLDivElement | null = null;
let inputEl: HTMLInputElement | null = null;
let clearBtnEl: HTMLButtonElement | null = null;
let statusEl: HTMLDivElement | null = null;
let resultsEl: HTMLDivElement | null = null;

function ensureDom(): void {
  if (rootEl && document.body.contains(rootEl)) return;

  const wrapper = document.createElement('div');
  wrapper.id = 'axion-search-root';
  wrapper.className = 'fixed inset-0 z-[120] hidden';
  wrapper.innerHTML = `
    <div data-search-backdrop class="fixed inset-0 bg-obsidian/60 backdrop-blur-[2px]"></div>
    <div class="relative z-10 flex min-h-full items-start justify-center px-4 pt-[7vh] pb-8 sm:pt-[10vh]">
      <div
        id="axion-search-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Search Axion Ventures"
        class="flex max-h-[80dvh] w-full max-w-2xl flex-col overflow-hidden border-2 border-obsidian bg-chalk-raised text-obsidian"
      >
        <div class="flex items-center gap-3 border-b border-obsidian bg-chalk px-4 py-3 sm:px-5">
          <svg viewBox="0 0 20 20" fill="none" class="h-4 w-4 shrink-0 text-ink-soft" aria-hidden="true">
            <circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor" stroke-width="1.6" />
            <path d="M12.7 12.7L17 17" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" />
          </svg>
          <input
            id="axion-search-input"
            type="search"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded="true"
            aria-controls="axion-search-listbox"
            aria-label="Search Axion Ventures services, tools, and research"
            autocomplete="off"
            autocapitalize="off"
            spellcheck="false"
            placeholder="Search services, pricing, tools, or research..."
            class="min-w-0 flex-1 bg-transparent font-sans text-[15px] text-obsidian placeholder:text-ink-faint focus:outline-none"
          />
          <button
            type="button"
            id="axion-search-clear"
            class="hidden cursor-pointer rounded-[2px] border border-rule-strong px-2 py-1 font-mono text-[11px] font-medium text-ink-soft hover:border-obsidian hover:text-obsidian"
          >
            Clear
          </button>
          <button
            type="button"
            id="axion-search-close"
            aria-label="Close search"
            class="inline-flex h-8 cursor-pointer items-center rounded-[2px] border border-rule-strong bg-chalk-raised px-2.5 font-mono text-[11px] font-semibold text-obsidian hover:border-obsidian hover:bg-obsidian hover:text-chalk-raised"
          >
            Esc
          </button>
        </div>

        <div id="axion-search-status" class="sr-only" aria-live="polite"></div>

        <div
          id="axion-search-listbox"
          role="listbox"
          aria-label="Search results and quick navigation"
          class="flex-1 overflow-y-auto overscroll-contain bg-chalk-raised"
        ></div>

        <div class="flex flex-wrap items-center justify-between gap-3 border-t border-rule bg-chalk px-4 py-2.5 font-mono text-[11px] text-ink-soft sm:px-5">
          <span>↑↓ Navigate · Enter Open · Esc Close</span>
          <a href="/agents" class="text-cobalt hover:underline">Agent &amp; MCP search →</a>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(wrapper);
  rootEl = wrapper;
  dialogEl = wrapper.querySelector('#axion-search-dialog');
  inputEl = wrapper.querySelector('#axion-search-input');
  clearBtnEl = wrapper.querySelector('#axion-search-clear');
  statusEl = wrapper.querySelector('#axion-search-status');
  resultsEl = wrapper.querySelector('#axion-search-listbox');

  const closeBtn = wrapper.querySelector('#axion-search-close');
  const backdrop = wrapper.querySelector('[data-search-backdrop]');

  closeBtn?.addEventListener('click', closeSearchPalette);
  backdrop?.addEventListener('click', closeSearchPalette);
  clearBtnEl?.addEventListener('click', () => {
    if (!inputEl) return;
    inputEl.value = '';
    syncClearButton();
    renderEmptyState();
    inputEl.focus();
  });

  inputEl?.addEventListener('input', () => {
    syncClearButton();
    scheduleQuery();
  });

  inputEl?.addEventListener('keydown', handleKeydown);
  dialogEl?.addEventListener('keydown', trapFocus);

  resultsEl?.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    const exampleBtn = target?.closest<HTMLButtonElement>('[data-example-query]');
    if (exampleBtn && inputEl) {
      const example = exampleBtn.dataset.exampleQuery ?? '';
      inputEl.value = example;
      syncClearButton();
      void executeSearch(example, true);
      inputEl.focus();
      return;
    }

    const resultLink = target?.closest<HTMLAnchorElement>('[data-result-index]');
    if (resultLink) {
      const idx = Number.parseInt(resultLink.dataset.resultIndex ?? '-1', 10);
      const item = state.lastResults[idx];
      if (item && state.lastQuery) {
        trackSearchResultClick({
          targetPath: item.path,
          section: item.section,
          rank: idx + 1,
          score: item.score,
          queryLength: state.lastQuery.length,
        });
      } else {
        trackSearchResultClick({
          targetPath: resultLink.getAttribute('href') || '/',
          section: resultLink.dataset.resultSection || 'Company',
          rank: Math.max(1, idx + 1),
          score: 0,
          queryLength: state.lastQuery.length,
        });
      }
      closeSearchPalette();
    }
  });
}

function syncClearButton(): void {
  if (!clearBtnEl || !inputEl) return;
  clearBtnEl.classList.toggle('hidden', inputEl.value.trim().length === 0);
}

function getOptionElements(): HTMLAnchorElement[] {
  if (!resultsEl) return [];
  return Array.from(resultsEl.querySelectorAll<HTMLAnchorElement>('a[role="option"]'));
}

function setActiveIndex(nextIndex: number): void {
  const options = getOptionElements();
  if (options.length === 0) {
    state.activeIndex = -1;
    inputEl?.removeAttribute('aria-activedescendant');
    return;
  }

  const clamped = ((nextIndex % options.length) + options.length) % options.length;
  state.activeIndex = clamped;

  options.forEach((opt, idx) => {
    const selected = idx === clamped;
    opt.setAttribute('aria-selected', selected ? 'true' : 'false');
    opt.classList.toggle('bg-chalk', selected);
    opt.classList.toggle('border-l-cobalt', selected);
    opt.classList.toggle('border-l-transparent', !selected);
    const enterBadge = opt.querySelector('[data-enter-hint]');
    enterBadge?.classList.toggle('opacity-100', selected);
    enterBadge?.classList.toggle('opacity-0', !selected);
  });

  const activeOpt = options[clamped];
  if (activeOpt) {
    inputEl?.setAttribute('aria-activedescendant', activeOpt.id);
    activeOpt.scrollIntoView({ block: 'nearest' });
  }
}

function renderEmptyState(): void {
  if (!resultsEl) return;
  state.lastResults = [];
  state.lastQuery = '';
  state.activeIndex = -1;
  inputEl?.removeAttribute('aria-activedescendant');
  if (statusEl) statusEl.textContent = 'Showing quick links and example queries.';

  const examplesHtml = EXAMPLE_QUERIES.map(
    (q) => `
      <button
        type="button"
        data-example-query="${escapeHtml(q)}"
        class="cursor-pointer rounded-[2px] border border-rule-strong bg-chalk px-2.5 py-1 text-left font-mono text-[11px] text-obsidian transition-colors hover:border-cobalt hover:bg-engineering-tint"
      >
        ${escapeHtml(q)}
      </button>
    `,
  ).join('');

  const quickLinksHtml = QUICK_JUMPS.map(
    (item, index) => `
      <a
        id="axion-search-opt-${index}"
        href="${escapeHtml(item.path)}"
        role="option"
        aria-selected="false"
        data-result-index="${index}"
        data-result-section="${escapeHtml(item.section)}"
        class="group flex items-start justify-between gap-4 border-b border-rule border-l-2 border-l-transparent px-4 py-3.5 transition-colors hover:bg-chalk sm:px-5"
      >
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="rounded-[2px] border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.04em] ${sectionBadgeClasses(item.section)}">
              ${escapeHtml(item.section)}
            </span>
            <span class="font-semibold text-[14px] text-obsidian group-hover:text-cobalt">
              ${escapeHtml(item.title)}
            </span>
          </div>
          <p class="mt-1 line-clamp-1 text-xs leading-relaxed text-ink-mid">
            ${escapeHtml(item.excerpt)}
          </p>
        </div>
        <span data-enter-hint class="shrink-0 pt-1 font-mono text-[11px] text-cobalt opacity-0 transition-opacity">
          ↵
        </span>
      </a>
    `,
  ).join('');

  resultsEl.innerHTML = `
    <div class="border-b border-rule bg-chalk/60 px-4 py-3 sm:px-5">
      <p class="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-ink-soft">
        Try a natural-language search
      </p>
      <div class="mt-2 flex flex-wrap gap-2">
        ${examplesHtml}
      </div>
    </div>
    <div>
      <p class="border-b border-rule bg-chalk px-4 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-ink-soft sm:px-5">
        Quick navigation
      </p>
      ${quickLinksHtml}
    </div>
  `;
}

function renderShortQueryHint(): void {
  if (!resultsEl) return;
  state.lastResults = [];
  state.activeIndex = -1;
  inputEl?.removeAttribute('aria-activedescendant');
  if (statusEl) statusEl.textContent = `Enter at least ${SEARCH_QUERY_MIN_LENGTH} characters.`;
  resultsEl.innerHTML = `
    <div class="px-5 py-8 text-center">
      <p class="text-sm font-medium text-obsidian">Keep typing to search</p>
      <p class="mt-1.5 text-xs text-ink-soft">
        Enter at least ${SEARCH_QUERY_MIN_LENGTH} characters to query across Axion Ventures pages.
      </p>
    </div>
  `;
}

function renderLoadingState(query: string): void {
  if (!resultsEl) return;
  state.activeIndex = -1;
  inputEl?.removeAttribute('aria-activedescendant');
  if (statusEl) statusEl.textContent = `Searching for ${query}.`;
  const skeletons = [0, 1, 2]
    .map(
      () => `
        <div class="border-b border-rule px-5 py-4 animate-pulse">
          <div class="flex items-center gap-2">
            <span class="h-4 w-16 bg-chalk-ash"></span>
            <span class="h-4 w-48 bg-chalk-ash"></span>
          </div>
          <div class="mt-2 h-3 w-4/5 bg-chalk-ash"></div>
        </div>
      `,
    )
    .join('');
  resultsEl.innerHTML = skeletons;
}

function renderResults(query: string, results: CleanSearchResult[]): void {
  if (!resultsEl) return;
  state.lastResults = results;
  state.lastQuery = query;
  state.activeIndex = -1;
  inputEl?.removeAttribute('aria-activedescendant');

  if (results.length === 0) {
    if (statusEl) statusEl.textContent = `No results found for ${query}.`;
    resultsEl.innerHTML = `
      <div class="px-5 py-8">
        <p class="text-sm font-semibold text-obsidian">No matching pages found for “${escapeHtml(query)}”.</p>
        <p class="mt-1.5 text-sm leading-relaxed text-ink-mid">
          Try broader keywords, or jump directly to a main section:
        </p>
        <div class="mt-4 flex flex-wrap gap-3 font-mono text-xs">
          <a href="/services" class="rounded-[2px] border border-obsidian bg-chalk px-3 py-1.5 font-semibold text-obsidian hover:bg-cobalt hover:text-chalk-raised">Services</a>
          <a href="/assure" class="rounded-[2px] border border-obsidian bg-chalk px-3 py-1.5 font-semibold text-obsidian hover:bg-orange">Axion Assure</a>
          <a href="/tools" class="rounded-[2px] border border-obsidian bg-chalk px-3 py-1.5 font-semibold text-obsidian hover:bg-obsidian hover:text-chalk-raised">Free tools</a>
          <a href="/contact" class="rounded-[2px] border border-obsidian bg-chalk px-3 py-1.5 font-semibold text-obsidian hover:bg-cobalt hover:text-chalk-raised">Contact</a>
        </div>
      </div>
    `;
    return;
  }

  if (statusEl) {
    statusEl.textContent = `${results.length} ${results.length === 1 ? 'result' : 'results'} for ${query}.`;
  }

  resultsEl.innerHTML = results
    .map(
      (item, index) => `
        <a
          id="axion-search-opt-${index}"
          href="${escapeHtml(item.path)}"
          role="option"
          aria-selected="false"
          data-result-index="${index}"
          data-result-section="${escapeHtml(item.section)}"
          class="group flex items-start justify-between gap-4 border-b border-rule border-l-2 border-l-transparent px-4 py-4 transition-colors hover:bg-chalk sm:px-5"
        >
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <span class="rounded-[2px] border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.04em] ${sectionBadgeClasses(item.section)}">
                ${escapeHtml(item.section)}
              </span>
              <span class="font-semibold text-[15px] text-obsidian group-hover:text-cobalt">
                ${escapeHtml(item.title)}
              </span>
            </div>
            <p class="mt-1.5 text-[13px] leading-relaxed text-ink-mid">
              ${escapeHtml(item.excerpt)}
            </p>
            <p class="mt-1 font-mono text-[11px] text-ink-soft">
              ${escapeHtml(item.path)}
            </p>
          </div>
          <span data-enter-hint class="shrink-0 pt-1 font-mono text-xs font-semibold text-cobalt opacity-0 transition-opacity">
            ↵
          </span>
        </a>
      `,
    )
    .join('');

  setActiveIndex(0);
}

function renderErrorState(message: string): void {
  if (!resultsEl) return;
  state.lastResults = [];
  state.activeIndex = -1;
  inputEl?.removeAttribute('aria-activedescendant');
  if (statusEl) statusEl.textContent = message;

  resultsEl.innerHTML = `
    <div class="px-5 py-8">
      <p class="text-sm font-semibold text-obsidian">${escapeHtml(message)}</p>
      <p class="mt-1.5 text-sm leading-relaxed text-ink-mid">
        Site navigation works normally. Browse any section directly:
      </p>
      <div class="mt-4 flex flex-wrap gap-3 font-mono text-xs">
        <a href="/services" class="rounded-[2px] border border-obsidian bg-chalk px-3 py-1.5 font-semibold text-obsidian hover:bg-cobalt hover:text-chalk-raised">Services</a>
        <a href="/assure" class="rounded-[2px] border border-obsidian bg-chalk px-3 py-1.5 font-semibold text-obsidian hover:bg-orange">Axion Assure</a>
        <a href="/tools" class="rounded-[2px] border border-obsidian bg-chalk px-3 py-1.5 font-semibold text-obsidian hover:bg-obsidian hover:text-chalk-raised">Tools</a>
        <a href="/research" class="rounded-[2px] border border-obsidian bg-chalk px-3 py-1.5 font-semibold text-obsidian hover:bg-cobalt hover:text-chalk-raised">Research</a>
        <a href="/contact" class="rounded-[2px] border border-obsidian bg-chalk px-3 py-1.5 font-semibold text-obsidian hover:bg-cobalt hover:text-chalk-raised">Contact</a>
      </div>
    </div>
  `;
}

function scheduleQuery(): void {
  if (!inputEl) return;
  if (state.debounceTimer !== null) {
    window.clearTimeout(state.debounceTimer);
    state.debounceTimer = null;
  }

  const raw = inputEl.value;
  const trimmed = raw.replace(/\s+/g, ' ').trim();
  if (trimmed.length === 0) {
    state.abortController?.abort();
    renderEmptyState();
    return;
  }
  if (trimmed.length < SEARCH_QUERY_MIN_LENGTH) {
    state.abortController?.abort();
    renderShortQueryHint();
    return;
  }

  state.debounceTimer = window.setTimeout(() => {
    void executeSearch(trimmed, false);
  }, DEBOUNCE_MS);
}

async function executeSearch(rawQuery: string, forceImmediate: boolean): Promise<void> {
  if (state.debounceTimer !== null && forceImmediate) {
    window.clearTimeout(state.debounceTimer);
    state.debounceTimer = null;
  }

  const check = normalizeSearchQuery(rawQuery);
  if (!check.ok) {
    renderShortQueryHint();
    return;
  }

  const cacheKey = check.query.toLowerCase();
  const cachedResults = readCachedResults(cacheKey);
  if (cachedResults !== null) {
    renderResults(check.query, cachedResults);
    trackSearchQuery({
      query: check.query,
      resultCount: cachedResults.length,
      latencyMs: 0,
      cached: true,
      degraded: false,
    });
    return;
  }

  state.abortController?.abort();
  const controller = new AbortController();
  state.abortController = controller;

  renderLoadingState(check.query);
  const startedAt = performance.now();

  try {
    const response = await fetch(`/api/search?q=${encodeURIComponent(check.query)}&limit=6`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    const latencyMs = performance.now() - startedAt;

    if (controller.signal.aborted) return;

    const payload = (await response.json().catch(() => null)) as {
      ok?: boolean;
      results?: CleanSearchResult[];
      cached?: boolean;
      error?: string;
    } | null;

    if (!response.ok || !payload?.ok) {
      trackSearchQuery({
        query: check.query,
        resultCount: 0,
        latencyMs,
        cached: false,
        degraded: true,
      });
      renderErrorState(payload?.error || 'Search is temporarily unavailable right now.');
      return;
    }

    const results = Array.isArray(payload.results) ? payload.results : [];
    writeCachedResults(cacheKey, results);
    renderResults(check.query, results);
    trackSearchQuery({
      query: check.query,
      resultCount: results.length,
      latencyMs,
      cached: Boolean(payload.cached),
      degraded: false,
    });
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') return;
    trackSearchQuery({
      query: check.query,
      resultCount: 0,
      latencyMs: performance.now() - startedAt,
      cached: false,
      degraded: true,
    });
    renderErrorState('Search could not reach the index right now.');
  }
}

function handleKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault();
    closeSearchPalette();
    return;
  }

  if (event.key === 'ArrowDown') {
    event.preventDefault();
    const options = getOptionElements();
    if (options.length > 0) {
      setActiveIndex(state.activeIndex < 0 ? 0 : state.activeIndex + 1);
    }
    return;
  }

  if (event.key === 'ArrowUp') {
    event.preventDefault();
    const options = getOptionElements();
    if (options.length > 0) {
      setActiveIndex(state.activeIndex <= 0 ? options.length - 1 : state.activeIndex - 1);
    }
    return;
  }

  if (event.key === 'Enter') {
    const options = getOptionElements();
    const activeOpt = state.activeIndex >= 0 ? options[state.activeIndex] : undefined;
    if (activeOpt) {
      event.preventDefault();
      activeOpt.click();
      return;
    }
    const raw = inputEl?.value.trim() ?? '';
    if (raw.length >= SEARCH_QUERY_MIN_LENGTH) {
      event.preventDefault();
      void executeSearch(raw, true);
    }
  }
}

function trapFocus(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault();
    closeSearchPalette();
    return;
  }
  if (event.key !== 'Tab' || !dialogEl) return;

  const focusables = Array.from(
    dialogEl.querySelectorAll<HTMLElement>(
      'input:not([disabled]), button:not([disabled]):not(.hidden), a[href]:not([tabindex="-1"])',
    ),
  ).filter((el) => el.offsetParent !== null);

  if (focusables.length === 0) return;
  const first = focusables[0]!;
  const last = focusables[focusables.length - 1]!;

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

export function openSearchPalette(trigger: SearchOpenTrigger = 'shortcut'): void {
  ensureDom();
  if (!rootEl || !inputEl) return;
  if (state.isOpen) {
    inputEl.focus();
    return;
  }

  state.previousFocus =
    document.activeElement instanceof HTMLElement ? document.activeElement : null;
  state.isOpen = true;
  rootEl.classList.remove('hidden');
  document.documentElement.style.overflow = 'hidden';

  // Close mobile menu drawer if open before showing modal.
  const mobileNav = document.getElementById('mobile-nav');
  if (mobileNav && mobileNav.hasAttribute('open')) {
    mobileNav.removeAttribute('open');
  }

  renderEmptyState();
  syncClearButton();
  trackSearchOpen(trigger);

  window.requestAnimationFrame(() => {
    inputEl?.focus();
    inputEl?.select();
  });
}

export function closeSearchPalette(): void {
  if (!state.isOpen || !rootEl) return;
  state.isOpen = false;
  state.abortController?.abort();
  if (state.debounceTimer !== null) {
    window.clearTimeout(state.debounceTimer);
    state.debounceTimer = null;
  }
  rootEl.classList.add('hidden');
  document.documentElement.style.overflow = '';

  const target = state.previousFocus;
  state.previousFocus = null;
  if (target && document.body.contains(target)) {
    target.focus();
  }
}

export function toggleSearchPalette(trigger: SearchOpenTrigger = 'shortcut'): void {
  if (state.isOpen) {
    closeSearchPalette();
  } else {
    openSearchPalette(trigger);
  }
}
