/* Custom dark dropdown for <select class="cert-sort-select"> (keeps the native select in sync) */
(() => {
  const init = sel => {
    sel.hidden = true;
    const w = document.createElement('div'); w.className = 'dd';
    w.innerHTML = '<button type="button" class="dd-btn" aria-haspopup="listbox" aria-expanded="false"><span></span><i class="bi bi-chevron-down"></i></button><ul class="dd-list" role="listbox"></ul>';
    sel.after(w);
    const btn = w.querySelector('.dd-btn'), lab = btn.querySelector('span'), ul = w.querySelector('.dd-list');
    const sync = () => { lab.textContent = sel.selectedOptions[0].textContent; ul.querySelectorAll('li').forEach(li => li.setAttribute('aria-selected', li.dataset.v === sel.value)); };
    [...sel.options].forEach(o => { const li = document.createElement('li'); li.setAttribute('role', 'option'); li.dataset.v = o.value; li.textContent = o.textContent; ul.appendChild(li); });
    const open = b => { w.classList.toggle('open', b); btn.setAttribute('aria-expanded', b); };
    const pick = v => { sel.value = v; sel.dispatchEvent(new Event('change', { bubbles: true })); sync(); };
    btn.addEventListener('click', () => open(!w.classList.contains('open')));
    ul.addEventListener('click', e => { const li = e.target.closest('li'); if (li) { pick(li.dataset.v); open(false); btn.focus(); } });
    document.addEventListener('click', e => { if (!w.contains(e.target)) open(false); });
    w.addEventListener('keydown', e => {
      if (e.key === 'Escape') open(false);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); const i = sel.selectedIndex + (e.key === 'ArrowDown' ? 1 : -1);
        if (sel.options[i]) pick(sel.options[i].value); open(true);
      }
    });
    sync();
  };
  const go = () => document.querySelectorAll('select.cert-sort-select').forEach(init);
  document.readyState !== 'loading' ? go() : document.addEventListener('DOMContentLoaded', go);
})();
