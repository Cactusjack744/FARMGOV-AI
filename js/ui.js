/* =====================================================================
 * FarmGov AI — UI helpers: escaping, toast, badges, opportunity card
 * (modal + empty states live in ui-modal.js, which extends UI)
 * ===================================================================== */
const UI = (function () {
  const openWhy = new Set(); // ids whose "See why" panel is expanded

  /** Escape text before inserting into HTML (prevents injection from user input). */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  let toastTimer;
  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.remove('hidden-toast');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.add('hidden-toast'), 2200);
  }

  /** Lucide icon placeholder; converted to SVG by lucide.createIcons() (see observer below). */
  function icon(name, cls) {
    return '<i data-lucide="' + name + '" class="' + (cls || 'h-4 w-4') + '"></i>';
  }
  let iconTimer;
  function refreshIcons() {
    if (!window.lucide || !document.querySelector('i[data-lucide]')) return;
    window.lucide.createIcons();
  }
  // Re-run after any DOM change that adds new <i data-lucide> placeholders (no loop: converted icons are <svg>).
  new MutationObserver(function () {
    cancelAnimationFrame(iconTimer);
    iconTimer = requestAnimationFrame(refreshIcons);
  }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('load', refreshIcons);

  const STATUS = {
    eligible: { key: 's_eligible', cls: 'bg-green-100 text-green-800 border-green-300', icon: 'circle-check' },
    not: { key: 's_not', cls: 'bg-red-100 text-red-800 border-red-300', icon: 'circle-x' },
    missing: { key: 's_missing', cls: 'bg-amber-100 text-amber-800 border-amber-300', icon: 'circle-help' }
  };
  const TYPE_CLS = {
    GRANT: 'bg-emerald-600 text-white',
    SUBSIDY: 'bg-sky-600 text-white',
    PROGRAM: 'bg-violet-600 text-white'
  };
  const RESULT_ICON = {
    pass: '<span class="text-green-600 shrink-0">' + icon('circle-check', 'h-4 w-4 mt-0.5') + '</span>',
    fail: '<span class="text-red-600 shrink-0">' + icon('circle-x', 'h-4 w-4 mt-0.5') + '</span>',
    missing: '<span class="text-amber-600 shrink-0">' + icon('circle-help', 'h-4 w-4 mt-0.5') + '</span>'
  };

  function statusBadge(status) {
    const s = STATUS[status];
    return '<span class="inline-flex items-center gap-1 text-xs font-semibold border rounded-full px-2.5 py-1 ' + s.cls + '">' +
      icon(s.icon, 'h-3.5 w-3.5') + t(s.key) + '</span>';
  }

  function formatDate(iso) {
    return new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function deadlineHTML(iso) {
    const d = Eligibility.daysLeft(iso);
    if (d < 0) return '<span class="text-stone-500 inline-flex items-center gap-1">' + icon('calendar', 'h-3.5 w-3.5') + t('closed') + ' ' + formatDate(iso) + '</span>';
    const soon = Eligibility.isClosingSoon(iso);
    const left = d === 0 ? t('today') : d + ' ' + (d === 1 ? t('day_left') : t('days_left'));
    return '<span class="inline-flex items-center gap-1 ' + (soon ? 'text-red-700 font-semibold' : 'text-stone-600') + '">' +
      icon(soon ? 'alarm-clock' : 'calendar', 'h-3.5 w-3.5') + t('deadline') + ' ' + formatDate(iso) + ' · ' + left + '</span>';
  }

  /** Explanation list used in "See why" and the details modal. */
  function reasonsHTML(result) {
    return '<p class="font-medium text-sm">' + esc(result.headline) + '</p>' +
      '<ul class="mt-2 space-y-1 text-sm">' +
      result.reasons.map((r) => '<li class="flex gap-2">' + RESULT_ICON[r.result] + '<span>' + esc(r.text) + '</span></li>').join('') +
      '</ul>';
  }

  /** "Apply" button: enabled only when Eligible; shows "Applied" (disabled) once an application exists. */
  function applyBtnHTML(opp, status, extraCls) {
    const base = 'inline-flex items-center justify-center gap-1 text-sm font-semibold rounded-lg px-3 py-1.5 ' + (extraCls || '');
    if (Apps.has(opp.id)) {
      return '<button disabled class="' + base + ' bg-stone-100 text-stone-500 border border-stone-200 cursor-not-allowed">' + icon('circle-check') + t('applied') + '</button>';
    }
    if (status !== 'eligible') {
      return '<button disabled title="' + esc(t('apply_need')) + '" class="' + base + ' bg-stone-100 text-stone-400 border border-stone-200 cursor-not-allowed">' + icon('send') + t('apply') + '</button>';
    }
    return '<button data-action="apply" data-id="' + opp.id + '" class="' + base + ' bg-amber-500 hover:bg-amber-600 text-white">' + icon('send') + t('apply') + '</button>';
  }

  /** One opportunity card. `ctx.saved` = array of saved ids. */
  function cardHTML(opp, result, ctx) {
    const isSaved = ctx.saved.includes(opp.id);
    const whyOpen = openWhy.has(opp.id);
    const tone = { eligible: 'border-green-200 bg-green-50', not: 'border-red-200 bg-red-50', missing: 'border-amber-200 bg-amber-50' }[result.status];
    return '<article class="bg-white rounded-2xl border border-stone-200 shadow-sm hover:shadow-md transition p-5 flex flex-col">' +
      '<div class="flex items-center justify-between gap-2">' +
        '<span class="text-[11px] font-bold tracking-wide rounded-md px-2 py-1 ' + TYPE_CLS[opp.type] + '">' + opp.type + '</span>' +
        statusBadge(result.status) +
      '</div>' +
      '<h3 class="mt-3 text-lg font-bold text-brand-900 leading-snug">' + esc(opp.title) + '</h3>' +
      '<p class="text-xs text-stone-500 mt-1">' + esc(opp.provider) + '</p>' +
      '<p class="text-sm text-stone-700 mt-3 flex-1">' + esc(opp.description) + '</p>' +
      '<p class="text-xs mt-3">' + deadlineHTML(opp.deadline) + '</p>' +
      '<div data-why="' + opp.id + '" class="' + (whyOpen ? '' : 'hidden ') + 'mt-3 border rounded-xl p-3 ' + tone + '">' + reasonsHTML(result) + '</div>' +
      '<div class="card-actions mt-4 grid grid-cols-2 sm:flex sm:flex-wrap gap-2">' +
        '<button data-action="why" data-id="' + opp.id + '" class="inline-flex items-center gap-1 text-sm font-medium border border-stone-300 rounded-lg px-3 py-1.5 hover:bg-stone-100">' + icon('lightbulb') + t('see_why') + '</button>' +
        '<button data-action="details" data-id="' + opp.id + '" class="inline-flex items-center gap-1 text-sm font-medium border border-stone-300 rounded-lg px-3 py-1.5 hover:bg-stone-100">' + icon('file-text') + t('view_details') + '</button>' +
        '<button data-action="save" data-id="' + opp.id + '" class="inline-flex items-center gap-1 text-sm font-medium rounded-lg px-3 py-1.5 ' +
          (isSaved ? 'bg-brand-100 text-brand-800 border border-brand-600' : 'bg-brand-600 text-white hover:bg-brand-700') + '">' +
          icon(isSaved ? 'bookmark-check' : 'bookmark-plus') + (isSaved ? t('saved') : t('add_list')) + '</button>' +
        applyBtnHTML(opp, result.status) +
      '</div>' +
    '</article>';
  }

  return { applyBtnHTML, icon, refreshIcons, esc, toast, statusBadge, cardHTML, openWhy, reasonsHTML, deadlineHTML, TYPE_CLS };
})();
