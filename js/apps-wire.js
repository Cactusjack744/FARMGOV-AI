/* =====================================================================
 * FarmGov AI — wiring for My Applications (DEMO, simulated statuses).
 * A new application becomes "Under Review" automatically after a few
 * seconds; the demo panel in the modal can set any status manually.
 * ===================================================================== */
(function () {
  const $ = App.$;
  let timer = null;

  /** Keep checking for the automatic "Under Review" move while something is pending. */
  function watch() {
    clearInterval(timer);
    if (!Apps.hasPending()) return;
    timer = setInterval(() => {
      if (Apps.advance()) {
        if (location.hash === '#/apps') AppsView.render();
        const id = AppsView.getOpenId();
        // Only refresh the modal if the application window is still the one on screen
        if (id && !$('modal').classList.contains('hidden') && $('modal-body').querySelector('[data-action="app-status"]')) AppsView.openApp(id);
      }
      if (!Apps.hasPending()) clearInterval(timer);
    }, 1000);
  }

  App.views.apps = function () { Apps.advance(); AppsView.render(); watch(); };

  // Pending applications keep advancing when the user moves to another page
  window.addEventListener('hashchange', () => { Apps.advance(); watch(); });
  watch();

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-action]');
    if (!b) return;
    const a = b.dataset.action;
    if (a === 'app-open') AppsView.openApp(b.dataset.id);
    else if (a === 'app-status') {
      if (Apps.setStatus(b.dataset.id, b.dataset.status)) { AppsView.render(); AppsView.openApp(b.dataset.id); }
    } else if (a === 'close-modal') AppsView.clearOpen();
    else if (a === 'apply') setTimeout(watch, 0); // run after views.js has created the record
  });
  window.addEventListener('langchange', () => { if (location.hash === '#/apps') AppsView.render(); });
})();
