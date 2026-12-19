/* =====================================================================
 * FarmGov AI — eligibility rule engine (pure functions, no DOM)
 * evaluate(opp, profile) -> { status, headline, reasons[] }
 *   status  : 'eligible' | 'not' | 'missing'
 *   reasons : [{ result: 'pass'|'fail'|'missing', text }]
 * ===================================================================== */
const Eligibility = (function () {
  const NUMERIC = ['farmSize', 'experience', 'age'];

  /** Read a profile field; returns undefined when blank/not provided. */
  function getField(profile, field) {
    const v = profile ? profile[field] : undefined;
    if (v === undefined || v === null || String(v).trim() === '') return undefined;
    if (NUMERIC.includes(field)) {
      const n = Number(v);
      return Number.isNaN(n) ? undefined : n;
    }
    return v;
  }

  /** Describe the user's actual value for fail messages. */
  function describe(field, v) {
    if (field === 'farmSize') return v + ' ha';
    if (field === 'experience') return v + ' year' + (v === 1 ? '' : 's');
    if (field === 'age') return 'age ' + v;
    if (field === 'cooperative') return v === 'yes' ? 'a cooperative member' : 'not in a cooperative';
    return String(v);
  }

  function evalRule(rule, profile) {
    const v = getField(profile, rule.field);
    if (v === undefined) {
      if (rule.op === 'exists') {
        return { result: 'missing', text: 'Missing info: add your ' + FIELD_LABELS[rule.field] + ' to your profile (requires ' + rule.label + ').' };
      }
      return { result: 'missing', text: 'Missing info: add your ' + (FIELD_LABELS[rule.field] || rule.field) + ' to your profile (requires ' + rule.label + ').' };
    }
    let ok;
    switch (rule.op) {
      case '<=': ok = v <= rule.value; break;
      case '>=': ok = v >= rule.value; break;
      case '==': ok = String(v) === String(rule.value); break;
      case 'in': ok = rule.value.includes(v); break;
      case 'exists': ok = true; break;
      default: ok = false;
    }
    if (ok) return { result: 'pass', text: 'Met: ' + rule.label + '.', why: rule.why };
    const actual = rule.op === 'exists' ? '' : ' (you: ' + describe(rule.field, v) + ')';
    return { result: 'fail', text: 'Not eligible: requires ' + rule.label + actual + '.' };
  }

  function evaluate(opp, profile) {
    const results = opp.rules.map((r) => evalRule(r, profile));
    const fails = results.filter((r) => r.result === 'fail');
    const missing = results.filter((r) => r.result === 'missing');
    let status, headline;
    if (fails.length) {
      status = 'not';
      headline = fails[0].text;
    } else if (missing.length) {
      status = 'missing';
      headline = 'We cannot confirm yet. ' + missing[0].text;
    } else {
      status = 'eligible';
      const whys = results.map((r) => r.why).filter(Boolean);
      headline = 'You are eligible because ' + joinNice(whys) + '.';
    }
    return { status: status, headline: headline, reasons: results };
  }

  function joinNice(arr) {
    if (arr.length <= 1) return arr[0] || 'you meet the requirements';
    return arr.slice(0, -1).join(', ') + ' and ' + arr[arr.length - 1];
  }

  /** Days until deadline (negative = closed). */
  function daysLeft(iso) {
    const end = new Date(iso + 'T23:59:59');
    return Math.ceil((end - new Date()) / 86400000);
  }
  function isClosingSoon(iso) {
    const d = daysLeft(iso);
    return d >= 0 && d <= 30;
  }

  return { evaluate: evaluate, daysLeft: daysLeft, isClosingSoon: isClosingSoon };
})();
