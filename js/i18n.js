/* =====================================================================
 * FarmGov AI — tiny i18n engine (DEMO).
 * - Dictionaries are added with I18N.add(code, {...}) in i18n-*.js files.
 * - Languages without a dictionary fall back to English (with a toast).
 * - Static HTML uses data-i18n / data-i18n-html / data-i18n-ph attributes.
 * - Eligibility "reason" sentences (eligibility.js) remain English in this prototype.
 * - Translations are best-effort and should be reviewed by native speakers.
 * ===================================================================== */
const I18N = (function () {
  const KEY = 'farmgov_lang';
  const dict = {};
  /** The 5 supported languages. `speech` = BCP-47 tag used by the browser's voice recognition/speech. */
  const LANGS = [
    { code: 'en', name: 'English', speech: 'en-NG' },
    { code: 'ha', name: 'Hausa', speech: 'ha-NG' },
    { code: 'ig', name: 'Igbo', speech: 'ig-NG' },
    { code: 'pcm', name: 'Nigerian Pidgin', speech: 'en-NG' },
    { code: 'yo', name: 'Yoruba', speech: 'yo-NG' }
  ];
  let cur = localStorage.getItem(KEY) || 'en';
  if (!LANGS.some((l) => l.code === cur)) cur = 'en';

  function add(code, entries) { dict[code] = Object.assign(dict[code] || {}, entries); }
  function hasDict(code) { return !!dict[code]; }
  function current() { return LANGS.find((l) => l.code === cur); }

  /** Translate a key into a specific language code (used by the chat, which has its own language box). */
  function tl(code, key, vars) {
    let s = (dict[code] && dict[code][key]) || (dict.en && dict.en[key]) || key;
    if (vars) Object.keys(vars).forEach((k) => { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }
  /** Translate a key into the current site language. {name} placeholders are filled from vars. */
  function t(key, vars) { return tl(cur, key, vars); }

  /** Apply translations to all static elements. */
  function apply() {
    document.documentElement.lang = hasDict(cur) ? cur : 'en';
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
    document.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    const sel = document.getElementById('lang-select');
    if (sel) {
      if (!sel.options.length) {
        sel.innerHTML = LANGS.map((l) => '<option value="' + l.code + '">' + l.name + '</option>').join('');
      }
      sel.value = cur;
    }
  }

  function setLang(code) {
    if (!LANGS.some((l) => l.code === code) || code === cur) return;
    cur = code;
    localStorage.setItem(KEY, code);
    apply();
    window.dispatchEvent(new Event('langchange'));
  }
  function setByName(name) {
    const l = LANGS.find((x) => x.name === name);
    if (l) setLang(l.code);
  }

  return { add, t, tl, apply, setLang, setByName, current, hasDict, LANGS };
})();
const t = I18N.t;

document.addEventListener('DOMContentLoaded', function () {
  const sel = document.getElementById('lang-select');
  if (sel) sel.addEventListener('change', () => I18N.setLang(sel.value));
});
