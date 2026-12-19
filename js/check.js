/* =====================================================================
 * FarmGov AI — "Check an opportunity" page (UI). Uses check-rules.js
 * to extract rules and Eligibility.evaluate to compare with the profile.
 * ===================================================================== */
(function () {
  const $ = App.$;

  function render(rules, result) {
    const box = $('check-result');
    if (!rules.length) {
      box.innerHTML = '<div class="bg-white border border-stone-200 rounded-2xl p-5"><h3 class="font-bold flex items-center gap-2">' + UI.icon('info', 'h-5 w-5') + t('no_req_t') + '</h3>' +
        '<p class="text-sm text-stone-600 mt-1">' + t('no_req_p') + '</p></div>';
      return;
    }
    const tone = { eligible: 'border-green-300', not: 'border-red-300', missing: 'border-amber-300' }[result.status];
    box.innerHTML = '<div class="bg-white border-2 ' + tone + ' rounded-2xl p-5">' +
      '<div class="flex items-center justify-between gap-2"><h3 class="font-bold text-brand-900">' + t('result') + '</h3>' + UI.statusBadge(result.status) + '</div>' +
      '<div class="mt-3">' + UI.reasonsHTML(result) + '</div>' +
      '<p class="text-xs text-stone-500 mt-3">' + t('detected', { n: rules.length }) + '</p></div>';
  }

  function run() {
    const text = $('check-text').value.trim();
    if (!text) { UI.toast(t('paste_first')); return; }
    const btn = $('check-run');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> ' + t('checking');
    $('check-result').innerHTML = '<div class="skeleton h-32"></div>';
    setTimeout(() => {
      const rules = CheckRules.extract(text);
      render(rules, rules.length ? Eligibility.evaluate({ rules: rules }, Store.getProfile()) : null);
      btn.disabled = false;
      btn.innerHTML = UI.icon('shield-check') + '<span>' + t('check_btn') + '</span>';
    }, 600);
  }

  let bound = false;
  App.views.check = function () {
    if (bound) return;
    bound = true;
    $('check-run').addEventListener('click', run);
    $('check-example').addEventListener('click', () => { $('check-text').value = CheckRules.EXAMPLE; });
    $('check-clear').addEventListener('click', () => { $('check-text').value = ''; $('check-result').innerHTML = ''; });
  };
})();
