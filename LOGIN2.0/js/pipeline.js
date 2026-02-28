/**
 * pipeline.js — Embudo de Ventas (Kanban)
 * Drag & drop nativo HTML5, contadores dinámicos.
 */
'use strict';

const COLUMNS = [
  { id:'prospecto',    label:'Prospecto',    dot:'kd-p', cls:'' },
  { id:'calificado',   label:'Calificado',   dot:'kd-c', cls:'' },
  { id:'propuesta',    label:'Propuesta',    dot:'kd-pr',cls:'' },
  { id:'negociacion',  label:'Negociación',  dot:'kd-n', cls:'' },
  { id:'cierre',       label:'Cierre 🏆',   dot:'kd-cl',cls:'col-close' }
];

let CARDS = [
  { id:'K01', title:'Solución ERP manufactura',      company:'🏭 Metalmex SA de CV',     col:'prospecto',   value:35000, av:'RS', avCls:'av-blue' },
  { id:'K02', title:'Módulo reportes analíticos',    company:'📦 DistribuMax',           col:'prospecto',   value:18500, av:'MG', avCls:'av-green' },
  { id:'K03', title:'CRM para equipo de ventas',     company:'🏬 GrupoRetail Norte',     col:'prospecto',   value:22000, av:'AR', avCls:'av-teal' },
  { id:'K04', title:'Integración ERP-eCommerce',     company:'🛒 TiendaOnline MX',       col:'calificado',  value:48000, av:'FC', avCls:'av-orange' },
  { id:'K05', title:'Automatización marketing B2B',  company:'💊 FarmaTech',             col:'calificado',  value:31000, av:'LV', avCls:'av-purple' },
  { id:'K06', title:'Suite completa Enterprise',     company:'🏦 Banco Regional Norte',  col:'propuesta',   value:125000,av:'AR', avCls:'av-blue' },
  { id:'K07', title:'Módulo RRHH y Nómina',          company:'🏗️ Constructora Pérez',   col:'propuesta',   value:42500, av:'MG', avCls:'av-green' },
  { id:'K08', title:'Licencias + Implementación',    company:'🚚 LogisticsPro MX',       col:'negociacion', value:89000, av:'AR', avCls:'av-teal' },
  { id:'K09', title:'CRM con IA integrada',          company:'💡 FinTech MX',            col:'negociacion', value:67000, av:'FC', avCls:'av-orange' },
  { id:'K10', title:'ERP Manufactura — Firmado ✅',  company:'⚙️ Industrias Morales',    col:'cierre',      value:95000, av:'AR', avCls:'av-blue' },
  { id:'K11', title:'Plan Enterprise Anual ✅',      company:'🏥 Clínica San Rafael',    col:'cierre',      value:58500, av:'MG', avCls:'av-purple' }
];

function fmt$(v){ return new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN',maximumFractionDigits:0}).format(v) }
function esc(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;') }

let dragging = null;

function cardHTML(c){
  return `<div class="k-card" draggable="true" data-id="${c.id}">
    <div class="k-card-title">${esc(c.title)}</div>
    <div class="k-card-company">${c.company}</div>
    <div class="k-card-foot">
      <span class="k-val">${fmt$(c.value)}</span>
      <div class="k-av ${c.avCls}">${c.av}</div>
    </div>
  </div>`;
}

function colTotal(colId){
  return CARDS.filter(c=>c.col===colId).reduce((s,c)=>s+c.value,0);
}

function render(){
  COLUMNS.forEach(col => {
    const cards = CARDS.filter(c=>c.col===col.id);
    const colEl = document.getElementById('col-'+col.id);
    if(!colEl) return;
    colEl.querySelector('.k-count').textContent = cards.length;
    const cardsEl = colEl.querySelector('.k-cards');
    cardsEl.innerHTML = cards.map(cardHTML).join('');
    colEl.querySelector('.k-total strong').textContent = fmt$(colTotal(col.id));

    /* Drag events en cada card */
    cardsEl.querySelectorAll('.k-card').forEach(el => {
      el.addEventListener('dragstart', e => {
        dragging = el.dataset.id;
        setTimeout(()=>el.classList.add('dragging'), 0);
        e.dataTransfer.effectAllowed = 'move';
      });
      el.addEventListener('dragend', () => {
        el.classList.remove('dragging');
        dragging = null;
        document.querySelectorAll('.k-cards').forEach(c=>c.classList.remove('k-card-over'));
      });
    });
  });

  /* Stats del pipeline */
  const total = CARDS.reduce((s,c)=>s+c.value,0);
  const byCol = id => CARDS.filter(c=>c.col===id);
  document.getElementById('ps-total').textContent    = fmt$(total);
  document.getElementById('ps-oportunities').textContent = CARDS.length;
  document.getElementById('ps-negotiation').textContent  = byCol('negociacion').length;
  document.getElementById('ps-closed').textContent       = byCol('cierre').length;
  const closed = byCol('cierre').reduce((s,c)=>s+c.value,0);
  document.getElementById('ps-revenue').textContent      = fmt$(closed);
}

function initDrop(){
  document.querySelectorAll('.k-cards').forEach(zone => {
    zone.addEventListener('dragover', e => {
      e.preventDefault(); e.dataTransfer.dropEffect = 'move';
      zone.classList.add('k-card-over');
    });
    zone.addEventListener('dragleave', () => zone.classList.remove('k-card-over'));
    zone.addEventListener('drop', e => {
      e.preventDefault();
      zone.classList.remove('k-card-over');
      if(!dragging) return;
      const newCol = zone.closest('.k-col').dataset.col;
      const card   = CARDS.find(c=>c.id===dragging);
      if(card && card.col !== newCol){
        card.col = newCol;
        render();
        Auth.showToast('Oportunidad movida ✅','success',2000);
      }
    });
  });
}

document.addEventListener('DOMContentLoaded', ()=>{
  Auth.initProtectedPage();

  /* Construir estructura kanban */
  const board = document.getElementById('kanban-board');
  board.innerHTML = COLUMNS.map(col => `
    <div class="k-col ${col.cls}" id="col-${col.id}" data-col="${col.id}">
      <div class="k-hdr">
        <div class="k-title"><span class="k-dot ${col.dot}"></span>${col.label}</div>
        <span class="k-count">0</span>
      </div>
      <div class="k-cards"></div>
      <div class="k-total">Total: <strong>$0</strong></div>
    </div>`).join('');

  render();
  initDrop();

  document.getElementById('btn-new-opp')?.addEventListener('click', ()=>Auth.showToast('Nueva oportunidad próximamente','info'));
});