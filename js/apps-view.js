/* =====================================================================
 * FarmGov AI — "My Applications" page + application timeline modal (DEMO).
 * Statuses are simulated (see applications.js). Wiring is in apps-wire.js.
 * ===================================================================== */
const AppsView = (function () {
  const $ = App.$;
  const ST = {
    submitted: { key: 'st_submitted', cls: 'bg-sky-100 text-sky-800 border-sky-300', icon: 'send' },
    review: { key: 'st_review', cls: 'bg-amber-100 text-amber-800 border-amber-300', icon: 'hourglass' },
    approved: { key: 'st_approved', cls: 'bg-green-100 text-green-800 border-green-300', icon: 'circle-check' },
    rejected: { key: 'st_rejected', cls: 'bg-red-100 text-red-800 border-red-300', icon: 'circle-x' }
  };
  let openId = null;   // application currently shown in the modal

  const fmt = (iso, withTime) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) +
      (withTime ? ', ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '');
  };
  const oppOf = (a) => OPPORTUNITIES.find((o) => o.id === a.oppId);

  function badge(status) {
    const s = ST[status];
    return '<span class="inline-flex items-center gap-1 text-xs font-semibold border rounded-full px-2.5 py-1 ' + s.cls + '">' +
      UI.icon(s.icon, 'h-3.5 w-3.5') + UI.esc(t(s.key)) + '</span>';
  }

  function cardHTML(a) {
    const o = oppOf(a);
    if (!o) return '';
    return '<article class="bg-white rounded-2xl border border-stone-200 shadow-sm hover:shadow-md transition p-5 flex flex-col">' +
      '<div class="flex items-center justify-between gap-2">' +
        '<span class="text-[11px] font-bold tracking-wide rounded-md px-2 py-1 ' + UI.TYPE_CLS[o.type] + '">' + o.type + '</span>' + badge(a.status) +
      '</div>' +
      '<h3 class="mt-3 text-lg font-bold text-brand-900 leading-snug">' + UI.esc(o.title) + '</h3>' +
      '<p class="text-xs text-stone-500 mt-1">' + UI.esc(o.provider) + '</p>' +
      '<p class="text-sm text-stone-600 mt-3 flex-1 inline-flex items-center gap-1">' + UI.icon('calendar', 'h-4 w-4') +
        UI.esc(t('applied_on')) + ' ' + fmt(a.appliedAt) + '</p>' +
      '<div class="mt-4"><button data-action="app-open" data-id="' + a.id + '" class="inline-flex items-center gap-1 text-sm font-medium border border-stone-300 rounded-lg px-3 py-1.5 hover:bg-stone-100">' +
        UI.icon('file-text') + UI.esc(t('view_app')) + '</button></div></article>';
  }

  function render() {
    const list = Apps.all().slice().sort((a, b) => b.appliedAt.localeCompare(a.appliedAt));
    $('apps-items').innerHTML = list.length
      ? list.map(cardHTML).join('')
      : UI.emptyState(t('apps_empty_t'), t('apps_empty_p'),
          '<a href="#/dashboard" class="inline-block mt-4 bg-brand-600 text-white font-semibold rounded-xl px-5 py-2">' + t('browse') + '</a>');
  }

  /** Timeline of status changes (oldest first), the latest one highlighted. */
  function timelineHTML(a) {
    return '<ol class="mt-3 border-l-2 border-stone-200 ml-2 space-y-4">' + a.history.map((h, i) => {
      const last = i === a.history.length - 1;
      const s = ST[h.status];
      return '<li class="ml-4 relative"><span class="absolute -left-[1.65rem] top-0.5 h-5 w-5 rounded-full flex items-center justify-center text-white ' +
        (last ? 'bg-brand-600' : 'bg-stone-400') + '">' + UI.icon(s.icon, 'h-3 w-3') + '</span>' +
        '<p class="text-sm font-semibold ' + (last ? 'text-brand-900' : 'text-stone-700') + '">' + UI.esc(t(s.key)) + '</p>' +
        '<p class="text-xs text-stone-500">' + fmt(h.at, true) + '</p></li>';
    }).join('') + '</ol>';
  }

  function openApp(id) {
    const a = Apps.get(id);
    const o = a && oppOf(a);
    if (!o) return;
    openId = id;
    const demoBtns = Apps.STATUSES.map((s) =>
      '<button data-action="app-status" data-id="' + a.id + '" data-status="' + s + '" class="text-xs font-medium border rounded-lg px-2.5 py-1 ' +
      (a.status === s ? 'bg-brand-600 text-white border-brand-600' : 'bg-white border-stone-300 hover:bg-stone-100') + '">' + UI.esc(t(ST[s].key)) + '</button>').join('');
    $('modal-body').innerHTML =
      '<div class="flex justify-between items-start gap-3"><div>' + badge(a.status) +
        '<h2 class="mt-3 text-xl font-bold text-brand-900">' + UI.esc(o.title) + '</h2>' +
        '<p class="text-xs text-stone-500 mt-1">' + UI.esc(o.provider) + ' · ' + UI.esc(t('applied_on')) + ' ' + fmt(a.appliedAt) + '</p></div>' +
        '<button data-action="close-modal" class="p-1 rounded-lg hover:bg-stone-100" aria-label="Close">' + UI.icon('x', 'h-5 w-5') + '</button></div>' +
      '<h3 class="mt-5 font-semibold text-sm">' + UI.esc(t('tl_title')) + '</h3>' + timelineHTML(a) +
      '<div class="mt-5 border border-dashed border-stone-300 rounded-xl p-3 bg-stone-50"><p class="text-xs font-semibold text-stone-600">' +
        UI.esc(t('demo_set')) + '</p><div class="mt-2 flex flex-wrap gap-2">' + demoBtns + '</div></div>' +
      '<p class="mt-3 text-xs text-stone-500">' + UI.esc(t('app_note')) + '</p>' +
      '<div class="mt-4 flex flex-col sm:flex-row gap-2">' +
        '<button data-action="details" data-id="' + o.id + '" class="sm:flex-1 inline-flex items-center justify-center gap-1 border border-stone-300 rounded-xl py-2.5 font-medium hover:bg-stone-100">' + UI.icon('file-text') + UI.esc(t('view_details')) + '</button>' +
        '<button data-action="close-modal" class="sm:flex-1 bg-brand-600 text-white font-semibold rounded-xl py-2.5">' + UI.esc(t('close')) + '</button></div>';
    const m = $('modal');
    m.classList.remove('hidden'); m.classList.add('flex');
  }

  return { render, openApp, getOpenId: () => openId, clearOpen: () => { openId = null; } };
})();
