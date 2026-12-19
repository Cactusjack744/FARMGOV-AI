/* =====================================================================
 * FarmGov AI — dashboard and My List views + card actions
 * ===================================================================== */
(function () {
  const $ = App.$;
  const state = { filter: 'all', query: '', firstLoad: true };
  const TABS = [['all', 'tab_all'], ['eligible', 's_eligible'], ['missing', 's_missing'], ['not', 's_not']];

  /** Evaluate every opportunity against the current profile. */
  function evaluateAll() {
    const profile = Store.getProfile();
    return OPPORTUNITIES.map((o) => ({ opp: o, res: Eligibility.evaluate(o, profile) }));
  }
  /** Profile chip with a Lucide icon. */
  function chip(c) {
    return '<span class="inline-flex items-center gap-1.5 text-xs font-medium bg-white border border-stone-200 rounded-full px-3 py-1">' +
      UI.icon(c[0], 'h-3.5 w-3.5 text-brand-700') + UI.esc(c[1]) + '</span>';
  }
  const FARM_KEY = { crop: 'crop_farming', livestock: 'livestock_farming', fish: 'fish_farming', mixed: 'mixed_farming' };

  function renderHeader(all) {
    const p = Store.getProfile();
    $('dash-greeting').textContent = t('hello') + ', ' + (p.fullName.split(' ')[0] || t('farmer'));
    $('dash-progress').innerHTML = Completion.barHTML(Completion.compute(p), { cta: true });
    $('dash-chips').innerHTML = [
      ['map-pin', p.lga + (p.state === 'Kwara' ? ', Kwara' : '')], ['sprout', t(FARM_KEY[p.farmType])],
      ['ruler', p.farmSize + ' ' + t('ha')], ['hourglass', p.experience + ' ' + t('yrs_exp')],
      p.cooperative === 'yes' ? ['handshake', t('coop_member')] : ['handshake', t('no_coop')],
      ['languages', p.language]
    ].map(chip).join('');

    const count = (s) => all.filter((x) => x.res.status === s).length;
    const soon = all.filter((x) => Eligibility.isClosingSoon(x.opp.deadline)).length;
    const stat = (n, label, cls) => '<div class="rounded-2xl border p-2.5 sm:p-4 text-center min-w-0 ' + cls + '"><div class="text-2xl sm:text-3xl font-extrabold">' + n +
      '</div><div class="text-[11px] sm:text-sm font-medium leading-tight break-words">' + label + '</div></div>';
    $('dash-stats').innerHTML = stat(count('eligible'), t('s_eligible'), 'bg-green-50 border-green-200 text-green-800') +
      stat(count('missing'), t('s_missing'), 'bg-amber-50 border-amber-200 text-amber-800') +
      stat(soon, t('s_soon'), 'bg-red-50 border-red-200 text-red-800');

    $('dash-tabs').innerHTML = TABS.map((tb) => {
      const n = tb[0] === 'all' ? all.length : count(tb[0]);
      const on = state.filter === tb[0];
      return '<button data-action="tab" data-id="' + tb[0] + '" class="shrink-0 whitespace-nowrap text-sm font-medium rounded-full px-4 py-1.5 border ' +
        (on ? 'bg-brand-600 text-white border-brand-600' : 'bg-white border-stone-300 hover:bg-stone-100') + '">' + t(tb[1]) + ' (' + n + ')</button>';
    }).join('');
  }

  function renderCards() {
    const all = evaluateAll();
    renderHeader(all);
    const saved = Store.getSaved();
    const q = state.query.toLowerCase();
    const shown = all.filter((x) => (state.filter === 'all' || x.res.status === state.filter) &&
      (!q || (x.opp.title + ' ' + x.opp.provider + ' ' + x.opp.description).toLowerCase().includes(q)));
    $('dash-list').innerHTML = shown.length
      ? shown.map((x) => UI.cardHTML(x.opp, x.res, { saved: saved })).join('')
      : UI.emptyState(t('none_t'), t('none_p'));
  }

  App.views.dashboard = function () {
    if (state.firstLoad) {
      // brief skeleton so the loading state is visible (simulates fetching data)
      state.firstLoad = false;
      $('dash-list').innerHTML = UI.skeletonCards(4);
      renderHeader(evaluateAll());
      setTimeout(() => { if (location.hash === '#/dashboard') renderCards(); }, 500);
    } else renderCards();
  };

  App.views.list = function () {
    const saved = Store.getSaved();
    const all = evaluateAll().filter((x) => saved.includes(x.opp.id));
    $('list-items').innerHTML = all.length
      ? all.map((x) => UI.cardHTML(x.opp, x.res, { saved: saved })).join('')
      : UI.emptyState(t('list_empty_t'), t('list_empty_p'),
          '<a href="#/dashboard" class="inline-block mt-4 bg-brand-600 text-white font-semibold rounded-xl px-5 py-2">' + t('browse') + '</a>');
  };

  function refreshCurrent() {
    const r = location.hash === '#/list' ? 'list' : (location.hash === '#/apps' ? 'apps' : 'dashboard');
    App.views[r]();
    App.refreshNav(); // updates the saved counter in the nav
  }

  /** Handles data-action clicks on cards, tabs and modal. */
  App.onAction = function (action, id) {
    if (action === 'tab') { state.filter = id; renderCards(); return; }
    const opp = OPPORTUNITIES.find((o) => o.id === id);
    if (!opp) return;
    if (action === 'why') {
      UI.openWhy.has(id) ? UI.openWhy.delete(id) : UI.openWhy.add(id);
      document.querySelectorAll('[data-why="' + id + '"]').forEach((el) => el.classList.toggle('hidden'));
    } else if (action === 'details') {
      UI.openModal(opp, Eligibility.evaluate(opp, Store.getProfile()));
    } else if (action === 'save') {
      const now = Store.toggleSaved(id);
      UI.toast(now ? t('added') : t('removed'));
      refreshCurrent();
    } else if (action === 'apply') {
      // Creates a simulated application record (only possible when Eligible)
      const rec = Apps.apply(opp, Store.getProfile());
      if (rec === 'exists') UI.toast(t('apply_exists'));
      else if (rec === 'not-eligible') UI.toast(t('apply_need'));
      else UI.toast(t('apply_done'));
      UI.closeModal();
      refreshCurrent();
    }
  };

  document.addEventListener('input', (e) => {
    if (e.target.id === 'dash-search') { state.query = e.target.value; renderCards(); }
  });

  App.start();
})();
