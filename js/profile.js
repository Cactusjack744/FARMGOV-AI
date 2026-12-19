/* =====================================================================
 * FarmGov AI — profile form (create / edit), saved to localStorage
 * DEMO: do not enter real personal data or a real NIN.
 * ===================================================================== */
(function () {
  const $ = App.$;
  const FIELDS = ['fullName', 'phone', 'age', 'lga', 'farmSize', 'farmType', 'experience', 'nin', 'cooperative', 'language'];

  function fillSelects() {
    if ($('p-lga').options.length) { $('p-lga').options[0].textContent = t('select'); return; }
    $('p-lga').innerHTML = '<option value="">' + t('select') + '</option>' +
      KWARA_LGAS.map((l) => '<option>' + l + '</option>').join('') +
      '<option>' + OUTSIDE_KWARA + '</option>';
    $('p-language').innerHTML = LANGUAGES.map((l) => '<option>' + l + '</option>').join('');
  }

  App.hooks.showProfile = function () {
    fillSelects();
    const p = Store.getProfile();
    $('profile-title').textContent = p ? t('prof_edit') : t('prof_new');
    $('profile-cancel').classList.toggle('hidden', !p);
    $('profile-err').classList.add('hidden');
    const u = Store.getUser();
    FIELDS.forEach((f) => {
      $('p-' + f).value = p && p[f] !== undefined ? p[f] : (f === 'language' ? I18N.current().name : '');
    });
    // Logged in with a phone number? Use it as the starting value for the phone field.
    if (!$('p-phone').value && u && u.idType === 'phone') $('p-phone').value = u.id;
    if (!$('p-language').value) $('p-language').value = I18N.current().name; // e.g. an old unsupported language
    updateProgress();
  }

  /** Read the current form values (trimmed) into an object. */
  function formValues() {
    const v = {};
    FIELDS.forEach((f) => { v[f] = $('p-' + f).value.trim(); });
    return v;
  }

  /** Live completion bar: recalculated on every input/change in the form. */
  function updateProgress() {
    $('profile-progress').innerHTML = Completion.barHTML(Completion.compute(formValues()));
  };

  function onSave(ev) {
    ev.preventDefault();
    const v = formValues();
    const errs = [];
    if (!v.fullName) errs.push(t('err_name'));
    if (!v.phone) errs.push(t('err_phone'));
    if (!v.lga) errs.push(t('err_lga'));
    if (v.farmSize === '' || Number(v.farmSize) < 0) errs.push(t('err_size'));
    if (!v.farmType) errs.push(t('err_type'));
    if (v.experience === '' || Number(v.experience) < 0) errs.push(t('err_exp'));
    if (!v.cooperative) errs.push(t('err_coop'));
    if (v.nin && !/^\d{11}$/.test(v.nin)) errs.push(t('err_nin'));
    const box = $('profile-err');
    if (errs.length) {
      box.textContent = t('err_check') + errs.join(', ') + '.';
      box.classList.remove('hidden');
      return;
    }
    v.state = v.lga === OUTSIDE_KWARA ? 'Outside Kwara' : 'Kwara'; // used by eligibility rules
    Store.setProfile(v);
    I18N.setByName(v.language); // picking a preferred language switches the interface language
    UI.toast(t('profile_saved'));
    App.go('dashboard');
    App.route();
  }

  App.hooks.init = function () {
    $('profile-form').addEventListener('submit', onSave);
    $('profile-form').addEventListener('input', updateProgress);
    $('profile-form').addEventListener('change', updateProgress);
    window.addEventListener('langchange', updateProgress); // re-translate the bar text
  };
})();
