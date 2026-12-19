/* =====================================================================
 * FarmGov AI — localStorage wrapper (DEMO ONLY, no real accounts)
 * Passwords are never stored. Do not enter real personal data.
 * ===================================================================== */
const Store = (function () {
  const KEYS = { user: 'farmgov_user', profile: 'farmgov_profile', saved: 'farmgov_saved', apps: 'farmgov_applications' };

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback; // corrupted or blocked storage
    }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage blocked */ }
  }

  return {
    getUser: () => read(KEYS.user, null),
    setUser: (u) => write(KEYS.user, u),
    getProfile: () => read(KEYS.profile, null),
    setProfile: (p) => write(KEYS.profile, p),
    getSaved: () => read(KEYS.saved, []),
    toggleSaved(id) {
      const list = read(KEYS.saved, []);
      const i = list.indexOf(id);
      if (i >= 0) list.splice(i, 1); else list.push(id);
      write(KEYS.saved, list);
      return i < 0; // true if now saved
    },
    /** Applications: [{ id, oppId, status, appliedAt, history: [{status, at}] }] (demo only). */
    getApps: () => read(KEYS.apps, []),
    setApps: (a) => write(KEYS.apps, a),
    /** Log out: remove session only; profile and saved list are kept for the demo. */
    logout() { try { localStorage.removeItem(KEYS.user); } catch (e) { /* ignore */ } },
    /** Wipe all demo data. */
    clearAll() { Object.values(KEYS).forEach((k) => { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }); }
  };
})();
