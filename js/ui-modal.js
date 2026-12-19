/* =====================================================================
 * FarmGov AI — modal, skeleton and empty-state helpers (extends UI)
 * ===================================================================== */
Object.assign(UI, (function () {
  const esc = UI.esc;

  function skeletonCards(n) {
    return Array.from({ length: n }, () => '<div class="skeleton h-56"></div>').join('');
  }

  function emptyState(title, text, btnHTML) {
    return '<div class="md:col-span-2 text-center bg-white border border-dashed border-stone-300 rounded-2xl py-12 px-4">' +
      '<div class="flex justify-center text-brand-600">' + UI.icon('sprout', 'h-10 w-10') + '</div><h3 class="mt-2 font-bold text-brand-900">' + esc(title) + '</h3>' +
      '<p class="text-sm text-stone-600 mt-1">' + esc(text) + '</p>' + (btnHTML || '') + '</div>';
  }

  function openModal(opp, result) {
    const m = document.getElementById('modal');
    document.getElementById('modal-body').innerHTML =
      '<div class="flex justify-between items-start gap-3">' +
        '<div><span class="text-[11px] font-bold rounded-md px-2 py-1 ' + UI.TYPE_CLS[opp.type] + '">' + opp.type + '</span> ' + UI.statusBadge(result.status) +
        '<h2 class="mt-3 text-xl font-bold text-brand-900">' + esc(opp.title) + '</h2>' +
        '<p class="text-xs text-stone-500 mt-1">' + esc(opp.provider) + ' · ' + esc(opp.level) + '</p></div>' +
        '<button data-action="close-modal" class="p-1 rounded-lg hover:bg-stone-100" aria-label="Close">' + UI.icon('x', 'h-5 w-5') + '</button>' +
      '</div>' +
      '<p class="mt-4 text-sm">' + esc(opp.details) + '</p>' +
      '<h3 class="mt-4 font-semibold text-sm">' + t('m_benefits') + '</h3><p class="text-sm">' + esc(opp.benefits) + '</p>' +
      '<h3 class="mt-4 font-semibold text-sm">' + t('m_deadline') + '</h3><p class="text-sm">' + UI.deadlineHTML(opp.deadline) + '</p>' +
      '<h3 class="mt-4 font-semibold text-sm">' + t('m_apply') + '</h3><p class="text-sm">' + esc(opp.howToApply) + '</p>' +
      '<h3 class="mt-4 font-semibold text-sm">' + t('m_docs') + '</h3><ul class="list-disc ml-5 text-sm">' + opp.documents.map((d) => '<li>' + esc(d) + '</li>').join('') + '</ul>' +
      '<h3 class="mt-4 font-semibold text-sm">' + t('m_elig') + '</h3><div class="mt-1 border rounded-xl p-3 bg-stone-50">' + UI.reasonsHTML(result) + '</div>' +
      '<p class="mt-4 text-xs text-stone-500">' + t('m_fiction') + '</p>' +
      '<div class="mt-4 flex flex-col sm:flex-row gap-2">' + UI.applyBtnHTML(opp, result.status, 'sm:flex-1 py-2.5') +
      '<button data-action="close-modal" class="sm:flex-1 bg-brand-600 text-white font-semibold rounded-xl py-2.5">' + t('close') + '</button></div>';
    m.classList.remove('hidden');
    m.classList.add('flex');
  }

  function closeModal() {
    const m = document.getElementById('modal');
    m.classList.add('hidden');
    m.classList.remove('flex');
  }

  return { skeletonCards, emptyState, openModal, closeModal };
})());
