/* =====================================================================
 * FarmGov AI — profile completion percentage (shared by Profile + Dashboard)
 * Counts 9 items: name, phone or email, LGA, farm type, farm size, NIN,
 * experience, cooperative, language. Pure calculation + a progress-bar renderer.
 * ===================================================================== */
const Completion = (function () {
  const has = (x) => x !== undefined && x !== null && String(x).trim() !== '';

  /** The login identifier (email or phone) counts as contact info. */
  function loginId() {
    const u = Store.getUser();
    return u ? (u.id || u.email || '') : '';
  }

  /** [label key, test(values)] — values use profile field names (fullName, phone, lga, ...). */
  const CHECKS = [
    ['fld_name', (v) => has(v.fullName)],
    ['fld_contact', (v) => has(v.phone) || has(v.email) || has(loginId())],
    ['fld_lga', (v) => has(v.lga)],
    ['fld_type', (v) => has(v.farmType)],
    ['fld_size', (v) => has(v.farmSize)],
    ['fld_nin', (v) => has(v.nin)],
    ['fld_exp', (v) => has(v.experience)],
    ['fld_coop', (v) => has(v.cooperative)],
    ['fld_lang', (v) => has(v.language)]
  ];

  /** Returns { pct, done, total, missing: [labelKeys] }. */
  function compute(values) {
    const v = values || {};
    const missing = CHECKS.filter((c) => !c[1](v)).map((c) => c[0]);
    const done = CHECKS.length - missing.length;
    return { pct: Math.round((done / CHECKS.length) * 100), done: done, total: CHECKS.length, missing: missing };
  }

  /** Progress-bar card. opts.cta = show a "Complete profile" link when below 100%. */
  function barHTML(res, opts) {
    const o = opts || {};
    const title = res.pct === 100 ? t('comp_done') : t('comp_title', { n: res.pct });
    const color = res.pct < 40 ? 'bg-amber-500' : (res.pct < 100 ? 'bg-brand-600' : 'bg-green-600');
    const note = res.pct === 100
      ? ''
      : '<p class="text-xs text-stone-500 mt-2">' + UI.esc(t('comp_missing', { list: res.missing.map((k) => t(k)).join(', ') })) + '</p>';
    const cta = (o.cta && res.pct < 100)
      ? '<a href="#/profile" class="inline-flex items-center gap-1 mt-2 text-xs font-semibold text-brand-700 hover:underline">' +
        UI.icon('pencil', 'h-3.5 w-3.5') + UI.esc(t('comp_cta')) + '</a>'
      : '';
    return '<div class="bg-white border border-stone-200 rounded-2xl p-4 shadow-sm">' +
      '<div class="flex items-center justify-between gap-2 text-sm font-semibold text-brand-900">' +
        '<span class="inline-flex items-center gap-2">' + UI.icon(res.pct === 100 ? 'circle-check' : 'user-check', 'h-4 w-4') + UI.esc(title) + '</span>' +
        '<span>' + res.pct + '%</span>' +
      '</div>' +
      '<div class="h-2.5 bg-stone-200 rounded-full mt-2 overflow-hidden" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + res.pct + '">' +
        '<div class="h-full rounded-full transition-all duration-300 ' + color + '" style="width:' + res.pct + '%"></div>' +
      '</div>' + note + cta + '</div>';
  }

  return { compute, barHTML };
})();
