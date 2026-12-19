/* =====================================================================
 * FarmGov AI — applications (DEMO / SIMULATED)
 * No real application is sent anywhere. Records live in localStorage:
 *   { id, oppId, status, appliedAt (ISO), history: [{ status, at }] }
 * status: submitted -> review -> approved | rejected
 * A new application moves to "review" automatically after a few seconds;
 * the demo panel in the application modal can set any status manually.
 * ===================================================================== */
const Apps = (function () {
  const REVIEW_AFTER_MS = 5000;
  const STATUSES = ['submitted', 'review', 'approved', 'rejected'];

  const all = () => Store.getApps();
  const forOpp = (oppId) => all().find((a) => a.oppId === oppId) || null;
  const get = (id) => all().find((a) => a.id === id) || null;
  const has = (oppId) => !!forOpp(oppId);

  /** Create an application. Returns the record, or 'exists' / 'not-eligible'. */
  function apply(opp, profile) {
    if (has(opp.id)) return 'exists';
    if (!profile || Eligibility.evaluate(opp, profile).status !== 'eligible') return 'not-eligible';
    const now = new Date().toISOString();
    const rec = {
      id: 'app-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      oppId: opp.id, status: 'submitted', appliedAt: now, history: [{ status: 'submitted', at: now }]
    };
    const list = all();
    list.push(rec);
    Store.setApps(list);
    return rec;
  }

  /** Auto-move untouched "submitted" applications to "review" once REVIEW_AFTER_MS has passed. */
  function advance() {
    const list = all();
    let changed = false;
    const now = Date.now();
    list.forEach((a) => {
      if (a.status === 'submitted' && a.history.length === 1) {
        const due = new Date(a.appliedAt).getTime() + REVIEW_AFTER_MS;
        if (now >= due) {
          a.status = 'review';
          a.history.push({ status: 'review', at: new Date(due).toISOString() });
          changed = true;
        }
      }
    });
    if (changed) Store.setApps(list);
    return changed;
  }

  /** True if some application is still waiting for its automatic move to "review". */
  function hasPending() {
    return all().some((a) => a.status === 'submitted' && a.history.length === 1);
  }

  /** Demo helper: set any status manually. */
  function setStatus(id, status) {
    if (!STATUSES.includes(status)) return false;
    const list = all();
    const a = list.find((x) => x.id === id);
    if (!a || a.status === status) return false;
    a.status = status;
    a.history.push({ status: status, at: new Date().toISOString() });
    Store.setApps(list);
    return true;
  }

  return { STATUSES, all, get, forOpp, has, apply, advance, hasPending, setStatus };
})();
