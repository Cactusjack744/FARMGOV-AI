/* =====================================================================
 * FarmGov AI — extract simple rules from pasted grant text (keywords + regex).
 * Output uses the same rule format as the data files. Pure function.
 * DEMO: heuristic only; it can miss or misread requirements.
 * ===================================================================== */
const CheckRules = (function () {
  const NUM = '(\\d+(?:\\.\\d+)?)';
  const HA = '\\s*(?:ha\\b|hectares?)';
  const EXAMPLE = 'Eligibility: Applicants must be smallholder farmers resident in Kwara State with a maximum of 4 hectares. ' +
    'Applicants must be registered members of a cooperative, hold a valid NIN, and have at least 2 years of farming experience. ' +
    'Crop farmers only.';

  function extract(text) {
    const t = text.replace(/\s+/g, ' ');
    const rules = [];
    let m;

    if (/\bkwara\b/i.test(t)) {
      rules.push({ field: 'state', op: '==', value: 'Kwara', label: 'residence in Kwara State', why: 'you farm in Kwara State' });
    }
    if (/\bLGAs?\b|local government/i.test(t)) {
      const hit = KWARA_LGAS.filter((l) => l !== 'Ekiti' && new RegExp('\\b' + l + '\\b').test(t));
      if (hit.length) rules.push({ field: 'lga', op: 'in', value: hit, label: 'residence in ' + hit.join(' / ') + ' LGA', why: 'you live in ' + hit.join(' / ') });
    }
    if (/co-?operative/i.test(t) && /(member|registered|must|require|belong)/i.test(t)) {
      rules.push({ field: 'cooperative', op: '==', value: 'yes', label: 'registered cooperative membership', why: 'you belong to a registered cooperative' });
    }
    if ((m = t.match(new RegExp('(?:up to|maximum(?: of)?|max\\.?|not more than|not exceeding|below|under|less than|at most|within)\\s*' + NUM + HA, 'i')))) {
      rules.push({ field: 'farmSize', op: '<=', value: Number(m[1]), label: 'a farm of ' + m[1] + ' hectares or less', why: 'your farm is within the ' + m[1] + ' hectare limit' });
    }
    if ((m = t.match(new RegExp('(?:at least|minimum(?: of)?|min\\.?|not less than|above|over|more than)\\s*' + NUM + HA, 'i')))) {
      rules.push({ field: 'farmSize', op: '>=', value: Number(m[1]), label: 'a farm of at least ' + m[1] + ' hectares', why: 'your farm is at least ' + m[1] + ' hectares' });
    }
    if ((m = t.match(/(?:aged?|between)\s*(\d{2})\s*(?:-|–|to|and)\s*(\d{2})/i))) {
      rules.push({ field: 'age', op: '>=', value: Number(m[1]), label: 'age ' + m[1] + ' or above', why: 'you are at least ' + m[1] });
      rules.push({ field: 'age', op: '<=', value: Number(m[2]), label: 'age ' + m[2] + ' or below', why: 'you are ' + m[2] + ' or younger' });
    } else if (/\byouths?\b/i.test(t)) {
      rules.push({ field: 'age', op: '>=', value: 18, label: 'youth age range (18–35)', why: 'you are within the youth age range' });
      rules.push({ field: 'age', op: '<=', value: 35, label: 'youth age range (18–35)', why: 'you are within the youth age range' });
    }
    if (/\bNIN\b|national identi(?:ty|fication)/i.test(t)) {
      rules.push({ field: 'nin', op: 'exists', value: true, label: 'a National Identification Number (NIN)', why: 'you have provided your NIN' });
    }
    if ((m = t.match(new RegExp(NUM + '\\s*\\+?\\s*years?(?:\\s+of)?(?:\\s+\\w+){0,2}?\\s+experience', 'i')))) {
      rules.push({ field: 'experience', op: '>=', value: Number(m[1]), label: 'at least ' + m[1] + ' years of experience', why: 'you have at least ' + m[1] + ' years of experience' });
    }
    // Farm type: any type mentioned is accepted (mixed farmers also qualify)
    const types = [];
    if (/\bcrops?\b|\bmaize\b|\brice\b|\bcassava\b|\bvegetables?\b/i.test(t)) types.push('crop');
    if (/livestock|poultry|\bcattle\b|\bgoats?\b|\bsheep\b/i.test(t)) types.push('livestock');
    if (/\bfish(?:ery|eries)?\b|aquaculture|\bpond\b/i.test(t)) types.push('fish');
    if (types.length && types.length < 3) {
      rules.push({ field: 'farmType', op: 'in', value: types.concat('mixed'), label: types.join(' or ') + ' farming', why: 'your farm type matches (' + types.join('/') + ')' });
    }
    return rules;
  }

  return { extract, EXAMPLE };
})();
