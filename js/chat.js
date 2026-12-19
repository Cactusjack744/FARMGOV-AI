/* =====================================================================
 * FarmGov AI — floating "Ask AI" chat panel (DEMO). UI part.
 * Rule-based answers come from chat-intents.js; voice is in chat-voice.js.
 * ===================================================================== */
const Chat = (function () {
  const QUICK = [['q_start', 'start'], ['q_elig', 'elig'], ['q_apply', 'apply'], ['q_docs', 'docs'], ['q_nin', 'nin']];
  let lang = I18N.current().code;   // chat language (own selector, starts as the site language)
  let msgs = [];
  const $ = (id) => document.getElementById(id);
  const T = (k, v) => I18N.tl(lang, k, v);

  function build() {
    const wrap = document.createElement('div');
    wrap.innerHTML =
      '<button id="chat-fab" class="fixed bottom-4 right-4 z-40 chat-fab-pos inline-flex items-center gap-2 bg-brand-700 hover:bg-brand-800 text-white font-semibold rounded-full px-4 py-3 shadow-lg">' +
        UI.icon('message-circle', 'h-5 w-5') + '<span id="chat-fab-label"></span></button>' +
      '<section id="chat-panel" class="hidden fixed z-40 bottom-4 right-4 w-[calc(100vw-2rem)] sm:w-96 h-[32rem] max-h-[calc(100dvh-2rem)] bg-white border border-stone-200 rounded-2xl shadow-2xl flex-col overflow-hidden" aria-label="FarmGov AI chat">' +
        '<header class="bg-brand-700 text-white px-3 py-2 flex items-center gap-2">' +
          UI.icon('bot', 'h-5 w-5') + '<strong id="chat-title" class="flex-1 text-sm"></strong>' +
          '<select id="chat-lang" class="text-xs text-stone-800 rounded-md px-1 py-1" aria-label="Language"></select>' +
          '<button id="chat-close" class="p-1 rounded hover:bg-white/20" aria-label="Close">' + UI.icon('x', 'h-5 w-5') + '</button>' +
        '</header>' +
        '<div id="chat-msgs" class="flex-1 overflow-y-auto p-3 space-y-2 bg-stone-50 text-sm"></div>' +
        '<div id="chat-quick" class="px-3 py-2 flex gap-2 overflow-x-auto border-t border-stone-200"></div>' +
        '<p id="chat-listen" class="hidden px-3 pb-1 text-xs text-red-700 font-medium"></p>' +
        '<form id="chat-form" class="p-2 border-t border-stone-200 flex gap-2 items-center">' +
          '<button type="button" id="chat-mic" class="shrink-0 p-2.5 rounded-xl border border-stone-300 hover:bg-stone-100">' + UI.icon('mic', 'h-5 w-5') + '</button>' +
          '<input id="chat-input" class="field" autocomplete="off" />' +
          '<button type="submit" id="chat-send" class="shrink-0 p-2.5 rounded-xl bg-brand-600 text-white hover:bg-brand-700">' + UI.icon('send', 'h-5 w-5') + '</button>' +
        '</form>' +
      '</section>';
    document.body.appendChild(wrap);
    $('chat-lang').innerHTML = I18N.LANGS.map((l) => '<option value="' + l.code + '">' + l.name + '</option>').join('');
  }

  function labels() {
    $('chat-fab-label').textContent = T('chat_btn');
    $('chat-title').textContent = T('chat_title');
    $('chat-input').placeholder = T('chat_ph');
    $('chat-mic').title = T('voice');
    $('chat-mic').setAttribute('aria-label', T('voice'));
    $('chat-send').setAttribute('aria-label', T('send'));
    $('chat-lang').value = lang;
    $('chat-quick').innerHTML = QUICK.map((q) =>
      '<button type="button" data-intent="' + q[1] + '" data-q="' + q[0] + '" class="shrink-0 text-xs border border-brand-600 text-brand-800 bg-brand-50 hover:bg-brand-100 rounded-full px-3 py-1.5">' + UI.esc(T(q[0])) + '</button>').join('');
  }

  function renderMsgs() {
    $('chat-msgs').innerHTML = msgs.map((m) => m.from === 'bot'
      ? '<div class="flex gap-2"><span class="shrink-0 h-7 w-7 rounded-full bg-brand-600 text-white flex items-center justify-center">' + UI.icon('bot', 'h-4 w-4') + '</span><div class="bg-white border border-stone-200 rounded-2xl rounded-tl-sm px-3 py-2 max-w-[85%]">' + UI.esc(m.text) + '</div></div>'
      : '<div class="flex justify-end"><div class="bg-brand-600 text-white rounded-2xl rounded-tr-sm px-3 py-2 max-w-[85%]">' + UI.esc(m.text) + '</div></div>').join('');
    const box = $('chat-msgs');
    box.scrollTop = box.scrollHeight;
  }

  function botSay(text) { msgs.push({ from: 'bot', text: text }); renderMsgs(); }

  function ask(text, intent) {
    const q = String(text || '').trim();
    if (!q) return;
    msgs.push({ from: 'user', text: q });
    renderMsgs();
    const it = intent || ChatIntents.detect(q);
    setTimeout(() => botSay(ChatIntents.reply(it, T)), 350); // short delay feels more natural
  }

  function reset() { msgs = []; botSay(T('chat_hello')); }

  function setOpen(on) {
    $('chat-panel').classList.toggle('hidden', !on);
    $('chat-panel').classList.toggle('flex', on);
    $('chat-fab').classList.toggle('hidden', on);
    if (on) $('chat-input').focus(); else ChatVoice.stop();
  }

  function init() {
    build();
    labels();
    reset();
    $('chat-fab').addEventListener('click', () => setOpen(true));
    $('chat-close').addEventListener('click', () => setOpen(false));
    $('chat-mic').addEventListener('click', () => ChatVoice.toggle({
      lang: () => lang, T: T, say: botSay, onText: ask,
      setBusy: (on) => {
        $('chat-listen').classList.toggle('hidden', !on);
        $('chat-listen').textContent = on ? T('listening') : '';
        $('chat-mic').classList.toggle('bg-red-100', on);
      }
    }));
    $('chat-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = $('chat-input').value;
      $('chat-input').value = '';
      ask(v);
    });
    $('chat-quick').addEventListener('click', (e) => {
      const b = e.target.closest('[data-intent]');
      if (b) ask(T(b.dataset.q), b.dataset.intent);
    });
    $('chat-lang').addEventListener('change', (e) => { lang = e.target.value; labels(); reset(); });
    // When the site language changes, the chat follows it
    window.addEventListener('langchange', () => { lang = I18N.current().code; labels(); reset(); });
  }

  return { init };
})();
document.addEventListener('DOMContentLoaded', Chat.init);
