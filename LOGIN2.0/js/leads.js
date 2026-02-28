/**
 * leads.js — Módulo de Gestión de Leads
 * CRUD completo, filtros, búsqueda, modal con validación.
 */
'use strict';

/* ── DB simulada ── */
let DB = [
  { id:'L001', name:'Carlos Mendoza',  email:'carlos.mendoza@techcorp.mx',  company:'TechCorp México',    phone:'+52 55 1234 5678', source:'LinkedIn',       status:'hot',  value:45000, assignedTo:'AR', createdAt:'2025-01-15', lastContact:'2025-01-20', notes:'Interesado en plan Enterprise' },
  { id:'L002', name:'Ana Martínez',    email:'ana.martinez@innovagroup.com', company:'InnovaGroup',        phone:'+52 33 9876 5432', source:'Google Ads',     status:'warm', value:28000, assignedTo:'MG', createdAt:'2025-01-12', lastContact:'2025-01-18', notes:'Solicitó demo del módulo reportes' },
  { id:'L003', name:'Roberto Silva',   email:'rsilva@constructora-ns.mx',   company:'Constructora NS',    phone:'+52 81 5555 0011', source:'Referido',       status:'cold', value:12000, assignedTo:'AR', createdAt:'2025-01-08', lastContact:'2025-01-09', notes:'' },
  { id:'L004', name:'Laura Vásquez',   email:'lvasquez@retailmax.com',       company:'RetailMax',          phone:'+52 55 2222 3333', source:'Email Campaign', status:'hot',  value:67000, assignedTo:'MG', createdAt:'2025-01-10', lastContact:'2025-01-21', notes:'Esperando propuesta formal' },
  { id:'L005', name:'Fernando Castro', email:'fcastro@fintech-mx.io',        company:'FinTech MX',         phone:'+52 55 4444 7777', source:'LinkedIn',       status:'warm', value:89000, assignedTo:'AR', createdAt:'2025-01-05', lastContact:'2025-01-19', notes:'Evalúa 3 proveedores' },
  { id:'L006', name:'Sofía Ramírez',   email:'sofia.r@educacion360.edu',     company:'Educación 360',      phone:'+52 33 8888 9999', source:'Evento',         status:'cold', value:8500,  assignedTo:'MG', createdAt:'2025-01-18', lastContact:'2025-01-18', notes:'Conocido en webinar' },
  { id:'L007', name:'Miguel Torres',   email:'mtorres@logistics-pro.mx',     company:'LogisticsPro',       phone:'+52 55 6666 1111', source:'Google Ads',     status:'hot',  value:52000, assignedTo:'AR', createdAt:'2025-01-14', lastContact:'2025-01-22', notes:'Reunión agendada el 28' }
];

const STATE = { filter:'all', query:'', editId:null };

const TEMPS = {
  hot:  { label:'Caliente', cls:'b-hot',  icon:'🔥' },
  warm: { label:'Tibio',    cls:'b-warm', icon:'☀️' },
  cold: { label:'Frío',     cls:'b-cold', icon:'❄️' }
};
const AV_CLS = ['av-blue','av-green','av-orange','av-purple','av-teal'];
const SRC_ICON = { LinkedIn:'💼', 'Google Ads':'🔍', 'Email Campaign':'📧', Referido:'🤝', Evento:'🎤' };

function escape(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;') }
function initials(n){ return n.split(' ').slice(0,2).map(w=>w[0]).join('').toUpperCase() }
function avCls(n){ return AV_CLS[(n.charCodeAt(0)+(n.charCodeAt(1)||0))%AV_CLS.length] }
function fmt$( v){ return new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN',maximumFractionDigits:0}).format(v) }
function fmtDate(s){ return new Intl.DateTimeFormat('es-MX',{day:'2-digit',month:'short',year:'numeric'}).format(new Date(s)) }
function genId(){ return 'L'+String(Date.now()).slice(-5) }

/* ── Filtrado ── */
function filtered(){
  return DB.filter(l => {
    if(STATE.filter !== 'all' && l.status !== STATE.filter) return false;
    if(STATE.query){
      const q = STATE.query.toLowerCase();
      return l.name.toLowerCase().includes(q) || l.email.toLowerCase().includes(q) || l.company.toLowerCase().includes(q);
    }
    return true;
  });
}

/* ── Render fila ── */
function row(l){
  const t = TEMPS[l.status];
  return `<tr data-id="${l.id}">
    <td><div class="t-avatar"><div class="avatar ${avCls(l.name)}">${initials(l.name)}</div><div><div class="t-name">${escape(l.name)}</div><div class="t-email">${escape(l.email)}</div></div></div></td>
    <td>${escape(l.company)}</td>
    <td>${SRC_ICON[l.source]||'📌'} ${escape(l.source)}</td>
    <td><span class="badge ${t.cls}">${t.icon} ${t.label}</span></td>
    <td><strong style="color:var(--success)">${fmt$(l.value)}</strong></td>
    <td style="color:var(--text-m)">${fmtDate(l.lastContact)}</td>
    <td><div class="row-actions">
      <button class="btn btn-ghost btn-icon btn-sm" data-action="edit" data-id="${l.id}" title="Editar">✏️</button>
      <button class="btn btn-danger btn-icon btn-sm" data-action="del"  data-id="${l.id}" title="Eliminar">🗑️</button>
    </div></td>
  </tr>`;
}

/* ── Render tabla ── */
function render(){
  const data = filtered();
  document.getElementById('leads-count').textContent = data.length;
  const tbody = document.getElementById('leads-tbody');
  const empty = document.getElementById('leads-empty');
  if(!data.length){
    tbody.innerHTML='';
    empty.style.display='flex';
    return;
  }
  empty.style.display='none';
  tbody.innerHTML = data.map(row).join('');
  tbody.querySelectorAll('[data-action]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      btn.dataset.action==='edit' ? openModal(btn.dataset.id) : deleteLead(btn.dataset.id);
    });
  });
}

/* ── Modal ── */
function openModal(id=null){
  STATE.editId = id;
  const modal = document.getElementById('lead-modal-overlay');
  const title = document.getElementById('modal-title');
  const form  = document.getElementById('lead-form');
  form.reset(); clearErrors();
  if(id){
    const l = DB.find(x=>x.id===id); if(!l) return;
    title.textContent = 'Editar Lead';
    ['name','email','company','phone','source','status','value','notes'].forEach(f=>{
      const el = document.getElementById('f-'+f);
      if(el) el.value = l[f]||'';
    });
  } else { title.textContent = 'Nuevo Lead' }
  modal.classList.add('active');
  setTimeout(()=>document.getElementById('f-name')?.focus(), 100);
}

function closeModal(){
  document.getElementById('lead-modal-overlay').classList.remove('active');
  STATE.editId=null;
}

function clearErrors(){
  document.querySelectorAll('#lead-form .form-control').forEach(el=>el.classList.remove('error'));
  document.querySelectorAll('#lead-form .form-error').forEach(el=>el.style.display='none');
}

function fieldErr(id, msg){
  const el=document.getElementById('f-'+id);
  const er=document.getElementById('e-'+id);
  el?.classList.add('error');
  if(er){ er.textContent='⚠️ '+msg; er.style.display='flex' }
}

function validate(d){
  let ok=true;
  if(!d.name||d.name.length<2){ fieldErr('name','Mínimo 2 caracteres'); ok=false }
  if(!d.email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)){ fieldErr('email','Email inválido'); ok=false }
  if(!d.company){ fieldErr('company','Campo obligatorio'); ok=false }
  if(!d.status) { fieldErr('status','Selecciona un estado'); ok=false }
  return ok;
}

/* ── CRUD ── */
function saveLead(e){
  e.preventDefault(); clearErrors();
  const d = {
    name:    document.getElementById('f-name').value.trim(),
    email:   document.getElementById('f-email').value.trim(),
    company: document.getElementById('f-company').value.trim(),
    phone:   document.getElementById('f-phone').value.trim(),
    source:  document.getElementById('f-source').value,
    status:  document.getElementById('f-status').value,
    value:   parseFloat(document.getElementById('f-value').value)||0,
    notes:   document.getElementById('f-notes').value.trim()
  };
  if(!validate(d)) return;
  const now = new Date().toISOString().split('T')[0];
  if(STATE.editId){
    const idx=DB.findIndex(l=>l.id===STATE.editId);
    if(idx>=0){ DB[idx]={...DB[idx],...d,lastContact:now} }
    Auth.showToast('Lead actualizado ✅','success');
  } else {
    DB.unshift({id:genId(),...d,assignedTo:'AR',createdAt:now,lastContact:now});
    Auth.showToast('Lead creado 🎉','success');
  }
  closeModal(); render();
}

function deleteLead(id){
  const l=DB.find(x=>x.id===id); if(!l) return;
  if(!confirm(`¿Eliminar el lead de ${l.name}?`)) return;
  DB=DB.filter(x=>x.id!==id);
  render();
  Auth.showToast('Lead eliminado','danger',2000);
}

/* ── Init ── */
document.addEventListener('DOMContentLoaded', ()=>{
  Auth.initProtectedPage();
  render();

  // Filtros
  document.querySelectorAll('.filter-tab').forEach(tab=>{
    tab.addEventListener('click', ()=>{
      document.querySelectorAll('.filter-tab').forEach(t=>t.classList.remove('active'));
      tab.classList.add('active');
      STATE.filter=tab.dataset.filter;
      render();
    });
  });

  // Búsqueda
  let timer;
  document.getElementById('leads-search')?.addEventListener('input', e=>{
    clearTimeout(timer);
    timer=setTimeout(()=>{ STATE.query=e.target.value; render() }, 220);
  });

  // Nuevo lead
  document.getElementById('btn-new-lead')?.addEventListener('click', ()=>openModal());

  // Modal
  document.getElementById('lead-form')?.addEventListener('submit', saveLead);
  document.getElementById('btn-close-modal')?.addEventListener('click', closeModal);
  document.getElementById('btn-cancel')?.addEventListener('click', closeModal);
  document.getElementById('lead-modal-overlay')?.addEventListener('click', e=>{
    if(e.target.id==='lead-modal-overlay') closeModal();
  });

  // Limpiar error al escribir
  document.querySelectorAll('#lead-form .form-control').forEach(el=>{
    el.addEventListener('input', ()=>{
      el.classList.remove('error');
      const er=document.getElementById('e-'+el.id.replace('f-',''));
      if(er) er.style.display='none';
    });
  });
});