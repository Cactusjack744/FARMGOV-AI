/* =====================================================================
 * FarmGov AI — shared constants (DEMO / FICTIONAL DATA)
 * All programmes in data-kwara.js and data-federal.js are FICTIONAL and
 * only INSPIRED BY real schemes. They are NOT real offers.
 * ===================================================================== */

/** Helper: ISO date (YYYY-MM-DD) n days from today, so the demo always has "closing soon" items. */
function daysFromNow(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

/** The 16 Local Government Areas of Kwara State + an option for farmers outside Kwara. */
const OUTSIDE_KWARA = 'Outside Kwara';
const KWARA_LGAS = [
  'Asa', 'Baruten', 'Edu', 'Ekiti', 'Ifelodun', 'Ilorin East', 'Ilorin South',
  'Ilorin West', 'Irepodun', 'Isin', 'Kaiama', 'Moro', 'Offa', 'Oke Ero',
  'Oyun', 'Pategi'
];

/** Preferred-language options (kept in sync with I18N.LANGS names in i18n.js). */
const LANGUAGES = ['English', 'Hausa', 'Igbo', 'Nigerian Pidgin', 'Yoruba'];

/** Human-friendly labels for profile fields (used in "missing info" messages). */
const FIELD_LABELS = {
  state: 'location', farmSize: 'farm size', farmType: 'type of farming',
  lga: 'LGA', nin: 'NIN', experience: 'years of experience', cooperative: 'cooperative membership', age: 'age'
};

/**
 * Rule format (evaluated in eligibility.js):
 *   field : profile field (state, farmSize, farmType, nin, experience, cooperative, age)
 *   op    : '<=' | '>=' | '==' | 'in' | 'exists'
 *   value : comparison value (array for 'in')
 *   label : the requirement, phrased to follow "requires ..."
 *   why   : phrase used when the rule is met ("You are eligible because ...")
 */
