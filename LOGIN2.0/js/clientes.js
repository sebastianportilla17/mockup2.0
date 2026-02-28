'use strict';
/**
 * clientes.js — Módulo de Gestión de Clientes
 * NexusCRM · Página: clientes.html
 */

document.addEventListener('DOMContentLoaded', () => {
  Auth.initProtectedPage();

  /* ── Filtros ── */
  document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
      this.classList.add('active');
      const filter = this.dataset.filter;
      let visible = 0;
      document.querySelectorAll('#clients-tbody tr').forEach(row => {
        const show = filter === 'all' || row.dataset.status === filter;
        row.style.display = show ? '' : 'none';
        if (show) visible++;
      });
      document.getElementById('clients-count').textContent = visible;
    });
  });

  /* ── Búsqueda ── */
  document.getElementById('clients-search')?.addEventListener('input', function () {
    const q = this.value.toLowerCase().trim();
    let visible = 0;
    document.querySelectorAll('#clients-tbody tr').forEach(row => {
      const show = row.textContent.toLowerCase().includes(q);
      row.style.display = show ? '' : 'none';
      if (show) visible++;
    });
    document.getElementById('clients-count').textContent = visible;
  });

  /* ── Botón exportar (toast) ya está en el HTML ── */
  /* ── Exportar CSV ── */
  document.querySelector('[onclick*="Exportando"]')?.addEventListener('click', () => {
    Auth.showToast('Exportando lista de clientes...', 'info');
  });
});