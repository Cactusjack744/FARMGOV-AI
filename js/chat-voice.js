/* =====================================================================
 * FarmGov AI — voice input for the chat (DEMO).
 * Uses the browser's SpeechRecognition (Chrome/Edge/Safari) when available.
 * Hausa/Igbo/Yoruba recognition depends on the browser; if a language is not
 * supported we retry with Nigerian English. Otherwise a friendly message is shown.
 * ===================================================================== */
const ChatVoice = (function () {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;
  let listening = false;

  function speechTag(code) {
    const l = I18N.LANGS.find((x) => x.code === code);
    return l ? l.speech : 'en-NG';
  }

  /** ctx = { lang(): code, T(key), say(text), onText(text), setBusy(bool) } */
  function start(ctx, tag) {
    rec = new SR();
    rec.lang = tag;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (e) => { ctx.onText(e.results[0][0].transcript); };
    rec.onerror = (e) => {
      listening = false;
      ctx.setBusy(false);
      if (e.error === 'language-not-supported' && tag !== 'en-NG') { start(ctx, 'en-NG'); return; }
      if (e.error !== 'aborted' && e.error !== 'no-speech') ctx.say(ctx.T('voice_err'));
      if (e.error === 'no-speech') ctx.say(ctx.T('voice_err'));
    };
    rec.onend = () => { listening = false; ctx.setBusy(false); };
    try { rec.start(); listening = true; ctx.setBusy(true); } catch (err) { listening = false; ctx.setBusy(false); ctx.say(ctx.T('voice_err')); }
  }

  function toggle(ctx) {
    if (!SR) { ctx.say(ctx.T('voice_unsupported')); return; }
    if (listening && rec) { rec.stop(); return; }
    start(ctx, speechTag(ctx.lang()));
  }

  function stop() { if (listening && rec) { try { rec.stop(); } catch (e) { /* ignore */ } } }

  return { toggle, stop, supported: !!SR };
})();
