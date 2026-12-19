/* =====================================================================
 * FarmGov AI — chat brain (DEMO, rule-based, no external AI API).
 * detect(text) -> intent name; reply(intent, T) -> answer text in the chat language.
 * Text is lower-cased and stripped of accents (ọ -> o, ẹ -> e, ƙ -> k ...) before matching,
 * and keywords from all 5 languages are included.
 * ===================================================================== */
const ChatIntents = (function () {
  function norm(s) {
    return String(s || '').toLowerCase()
      .replace(/ƙ/g, 'k').replace(/ɗ/g, 'd').replace(/ɓ/g, 'b')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'`]/g, '');
  }

  /** Order matters: the first matching rule wins. */
  const RULES = [
    ['nin', /\bnin\b|identification|shaida/],
    ['coop', /co-?operative|kungiya|otu oru|egbe alajo|alajo/],
    ['track', /track|status|follow|diddigi|soro ya|\btele\b|my applications|nemana/],
    ['deadline', /deadline|closing|rufewa|ranar karshe|njedebe|ikeyin/],
    ['profile', /profile|bayani|profailu|iwifun/],
    ['lang', /language|harshe|asusu|\bede\b/],
    ['apply', /\bapply|applying|\bnema\b|tinye|beere/],
    ['docs', /document|\bpapers?\b|takard|\biwe\b|akwukwo/],
    ['elig', /grant|eligible|eligibility|qualify|fit get|tallafi|cancant|\bsamu\b|enyemaka|tozuru|inweta|iranwo|toye|gba\b/],
    ['start', /\buse\b|how to|start|help|amfani|manhaj|eji ngwa|ngwa a|ohun elo/],
    ['hello', /\b(hello|hi|hey|sannu|nnoo|bawo|how far|kaabo|e kaaro)\b/]
  ];

  function detect(text) {
    const n = norm(text);
    const hit = RULES.find((r) => r[1].test(n));
    return hit ? hit[0] : 'fallback';
  }

  /** Eligible programmes for the current user (personalised answer). */
  function eligibleTitles() {
    const p = Store.getProfile();
    if (!p) return null;
    return OPPORTUNITIES.filter((o) => Eligibility.evaluate(o, p).status === 'eligible').map((o) => o.title);
  }

  const KEY = {
    start: 'r_start', apply: 'r_apply', docs: 'r_docs', nin: 'r_nin', coop: 'r_coop', track: 'r_track',
    profile: 'r_profile', deadline: 'r_deadline', lang: 'r_lang', hello: 'chat_hello', fallback: 'r_fallback'
  };

  function reply(intent, T) {
    if (intent === 'elig') {
      const list = eligibleTitles();
      if (list === null) return T('r_noprofile');
      if (!list.length) return T('r_elig_none');
      return T('r_elig', { n: list.length, list: list.slice(0, 4).join('; ') });
    }
    return T(KEY[intent] || 'r_fallback');
  }

  return { detect, reply, norm };
})();
