/* =====================================================================
 * FarmGov AI — app core: hash router, navigation, demo login
 * (profile form is in profile.js; dashboard/list in views.js)
 * DEMO ONLY: client-side auth, nothing leaves the browser.
 * ===================================================================== */
const App = (function () {
  const $ = (id) => document.getElementById(id);
  const views = {};   // filled by views.js: views.dashboard(), views.list(), views.check()
  const hooks = {};   // filled by profile.js: hooks.showProfile(), hooks.init()

  const PAGES = ['landing', 'profile', 'dashboard', 'list', 'apps', 'check'];
  const PROTECTED = ['profile', 'dashboard', 'list', 'apps', 'check'];
  let loginMode = 'email'; // 'email' | 'phone'

  function currentRoute() {
    const r = (location.hash || '#/').replace(/^#\/?/, '');
    return PAGES.includes(r) ? r : 'landing';
  }
  function go(r) { location.hash = r === 'landing' ? '#/' : '#/' + r; }

  /** Resolve the route taking login + profile state into account (route guards). */
  function route() {
    let r = currentRoute();
    const user = Store.getUser();
    const profile = Store.getProfile();
    if (PROTECTED.includes(r) && !user) r = 'landing';
    else if (user && !profile) r = 'profile';            // profile is required after first login
    else if (user && r === 'landing') r = 'dashboard';
    if (r === 'check' && !$('page-check')) r = 'dashboard';
    if (currentRoute() !== r) { go(r); return; }          // hashchange re-runs route()

    PAGES.forEach((p) => { const el = $('page-' + p); if (el) el.classList.toggle('active', p === r); });
    renderNav(r);
    window.scrollTo(0, 0);
    if (r === 'profile') hooks.showProfile();
    else if (views[r]) views[r]();
  }

  /** Re-render nav only (e.g. to update the saved counter). */
  function refreshNav() { renderNav(currentRoute()); }

  function renderNav(active) {
    const user = Store.getUser();
    const desktop = $('nav-links'), bottom = $('bottom-nav'), logoutM = $('nav-logout-m');
    document.body.classList.toggle('has-tabs', !!user);
    if (!user) { desktop.innerHTML = ''; bottom.innerHTML = ''; bottom.classList.add('hidden'); logoutM.classList.add('hidden'); return; }
    bottom.classList.remove('hidden'); logoutM.classList.remove('hidden');
    const items = [['dashboard', t('nav_dashboard'), 'layout-dashboard'],
      ['list', t('nav_list') + ' (' + Store.getSaved().length + ')', 'bookmark'],
      ['apps', t('nav_apps') + ' (' + Apps.all().length + ')', 'send']];
    if ($('page-check')) items.push(['check', t('nav_check'), 'shield-check']);
    items.push(['profile', t('nav_profile'), 'user']);
    const link = (k, label, ic, cls) => '<a href="#/' + k + '" class="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 ' + cls + ' ' +
      (k === active ? 'bg-brand-100 text-brand-800' : 'hover:bg-stone-100') + '">' + UI.icon(ic) + UI.esc(label) + '</a>';
    const out = '<button data-action="logout" class="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-red-700 hover:bg-red-50 text-left">' +
      UI.icon('log-out') + t('nav_logout') + '</button>';
    desktop.innerHTML = items.map((i) => link(i[0], i[1], i[2], '')).join('') + out;
    // Bottom tab bar: icon + short label (+ count badge for My List / My Applications)
    const counts = { list: Store.getSaved().length, apps: Apps.all().length };
    const tabLabel = { dashboard: 'tab_home', list: 'tab_saved', apps: 'tab_apps', check: 'tab_check', profile: 'tab_profile' };
    bottom.innerHTML = '<div class="flex max-w-xl mx-auto">' + items.map((i) =>
      '<a href="#/' + i[0] + '" class="tab-item' + (i[0] === active ? ' active' : '') + '"' + (i[0] === active ? ' aria-current="page"' : '') + '>' +
      UI.icon(i[2], 'h-5 w-5') + (counts[i[0]] ? '<span class="tab-badge">' + counts[i[0]] + '</span>' : '') +
      '<span class="tab-label">' + UI.esc(t(tabLabel[i[0]])) + '</span></a>').join('') + '</div>';
  }

  /* ---------- Login (demo) ---------- */
  function setErr(id, msg) {
    const e = $(id + '-err'); e.textContent = msg || ''; e.classList.toggle('hidden', !msg);
    $(id).classList.toggle('invalid', !!msg);
  }
  /** Switch between "Login with Email" and "Login with Phone Number". */
  function setLoginMode(mode) {
    loginMode = mode;
    $('login-email-wrap').classList.toggle('hidden', mode !== 'email');
    $('login-phone-wrap').classList.toggle('hidden', mode !== 'phone');
    ['email', 'phone'].forEach((m) => {
      const b = $('tab-login-' + m);
      const on = m === mode;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.className = 'inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm leading-tight text-center font-semibold rounded-lg py-2.5 px-2 transition ' +
        (on ? 'bg-white text-brand-800 shadow-sm' : 'text-stone-600 hover:text-stone-900');
    });
    setErr('login-email', ''); setErr('login-phone', ''); setErr('login-password', '');
  }
  function onLogin(ev) {
    ev.preventDefault();
    const pass = $('login-password').value;
    let id, ok;
    if (loginMode === 'email') {
      id = $('login-email').value.trim();
      ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(id);
      setErr('login-email', ok ? '' : t('err_email'));
    } else {
      id = $('login-phone').value.replace(/[\s-]/g, '');
      ok = /^\+?\d{10,15}$/.test(id);
      setErr('login-phone', ok ? '' : t('err_phone_login'));
    }
    setErr('login-password', pass ? '' : t('err_pw'));
    if (!ok || !pass) return;
    // Store whichever identifier was used (email or phone). The password is never stored.
    Store.setUser({ id: id, idType: loginMode, loggedInAt: Date.now() });
    $('login-password').value = '';
    UI.toast(t('welcome'));
    go(Store.getProfile() ? 'dashboard' : 'profile');
    route();
  }
  function logout() { Store.logout(); UI.toast(t('logged_out')); go('landing'); route(); }

  /* ---------- Boot ---------- */
  function start() {
    $('login-form').addEventListener('submit', onLogin);
    document.querySelectorAll('[data-login-tab]').forEach((b) =>
      b.addEventListener('click', () => setLoginMode(b.dataset.loginTab)));
    setLoginMode('email');
    if (hooks.init) hooks.init();
    I18N.apply();
    // Language switched: re-apply static text, then re-render the current page
    window.addEventListener('langchange', () => {
      const cur = I18N.current();
      const p = Store.getProfile();
      if (p && p.language !== cur.name) { p.language = cur.name; Store.setProfile(p); }
      I18N.apply();
      UI.closeModal();
      route();
    });
    window.addEventListener('hashchange', route);
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-action]');
      if (!b) return;
      const a = b.dataset.action;
      if (a === 'logout') logout();
      else if (a === 'close-modal') UI.closeModal();
      else if (App.onAction) App.onAction(a, b.dataset.id);
    });
    $('modal').addEventListener('click', (e) => { if (e.target.id === 'modal') UI.closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') UI.closeModal(); });
    route();
  }

  return { views, hooks, start, route, refreshNav, go, $ };
})();
