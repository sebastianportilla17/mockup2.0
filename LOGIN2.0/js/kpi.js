/**
 * kpi.js — Reportes KPI
 */
'use strict';

const KPIS = [
  { id:'cac',     title:'CAC',         full:'Costo de Adquisición',      icon:'🎯', bg:'rgba(99,102,241,.12)',  color:'#6366F1', val:1240,  prev:1480,  pre:'$',  suf:'',  dec:0, lower:true,  hist:[1800,1650,1480,1390,1280,1240] },
  { id:'ltv',     title:'LTV',         full:'Lifetime Value Promedio',   icon:'💎', bg:'rgba(16,185,129,.12)',  color:'#10B981', val:28500, prev:24200, pre:'$',  suf:'',  dec:0, lower:false, hist:[19000,21000,24200,25800,27100,28500] },
  { id:'mrr',     title:'MRR',         full:'Ingresos Recurrentes Mes',  icon:'📈', bg:'rgba(14,165,233,.12)',  color:'#0EA5E9', val:148500,prev:121000,pre:'$',  suf:'',  dec:0, lower:false, hist:[98000,108000,121000,131000,139000,148500] },
  { id:'churn',   title:'Churn Rate',  full:'Tasa de Abandono Mensual',  icon:'📉', bg:'rgba(239,68,68,.12)',   color:'#EF4444', val:2.1,   prev:3.4,   pre:'',   suf:'%', dec:1, lower:true,  hist:[5.2,4.8,3.4,2.9,2.4,2.1] },
  { id:'nps',     title:'NPS',         full:'Net Promoter Score',        icon:'⭐', bg:'rgba(245,158,11,.12)',  color:'#F59E0B', val:72,    prev:65,    pre:'',   suf:'',  dec:0, lower:false, hist:[48,55,65,68,70,72] },
  { id:'winrate', title:'Win Rate',    full:'Tasa de Cierre',            icon:'🏆', bg:'rgba(139,92,246,.12)', color:'#8B5CF6', val:32.4,  prev:28.1,  pre:'',   suf:'%', dec:1, lower:false, hist:[22,25,28.1,29.5,31.2,32.4] }
];

const REPS = [
  { name:'Alejandro Reyes', av:'AR', cls:'av-blue',   leads:127, deals:41, rev:86500, rate:32.3 },
  { name:'María González',  av:'MG', cls:'av-green',  leads:98,  deals:35, rev:62000, rate:35.7 },
  { name:'Jorge Fuentes',   av:'JF', cls:'av-orange', leads:84,  deals:28, rev:49500, rate:33.3 },
  { name:'Laura Pérez',     av:'LP', cls:'av-purple', leads:76,  deals:22, rev:38000, rate:28.9 }
];

function fmt$(v){ return new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN',maximumFractionDigits:0}).format(v) }

function counter(el, target, opts={}){
  const {pre='',suf='',dec=0,dur=1100}=opts;
  const ease=t=>1-Math.pow(1-t,3);
  const t0=performance.now();
  requestAnimationFrame(function tick(now){
    const p=Math.min((now-t0)/dur,1), v=target*ease(p);
    el.textContent=pre+v.toLocaleString('es-MX',{minimumFractionDigits:dec,maximumFractionDigits:dec})+suf;
    if(p<1) requestAnimationFrame(tick);
  });
}

function renderKPIs(){
  const grid = document.getElementById('kpi-grid');
  const months = ['Ago','Sep','Oct','Nov','Dic','Ene'];
  grid.innerHTML = KPIS.map(k => {
    const chg = (k.val-k.prev)/k.prev*100;
    const good = k.lower ? chg<0 : chg>0;
    const cls  = good?'trend-up':'trend-down';
    const sign = chg>0?'+':'';
    const arrow= chg>0?'↑':'↓';
    const maxH = Math.max(...k.hist);
    const bars = k.hist.map((v,i)=>`<div class="kpi-bar${i===5?' cur':''}" style="background:${k.color};height:0" data-h="${Math.max(Math.round(v/maxH*48),3)}" title="${months[i]}: ${k.pre}${v}${k.suf}"></div>`).join('');
    return `
    <div class="kpi-card anim">
      <div class="kpi-hdr">
        <div class="kpi-icon" style="background:${k.bg}">${k.icon}</div>
        <div><div class="kpi-name">${k.title}</div><div class="kpi-full">${k.full}</div></div>
      </div>
      <div class="kpi-val" id="kv-${k.id}" style="color:${k.color}">${k.pre}0${k.suf}</div>
      <div class="kpi-change">
        <span class="metric-trend ${cls}">${arrow} ${sign}${chg.toFixed(1)}%</span>
        <span style="font-size:.78rem;color:var(--text-m)">vs mes anterior</span>
      </div>
      <div class="kpi-mini-chart">${bars}</div>
      <div class="kpi-months"><span>Ago</span><span>Ene</span></div>
    </div>`;
  }).join('');

  // Animar contadores y barras
  setTimeout(()=>{
    KPIS.forEach((k,i)=>{
      setTimeout(()=>counter(document.getElementById('kv-'+k.id), k.val, {pre:k.pre,suf:k.suf,dec:k.dec}), i*80);
    });
    setTimeout(()=>{
      document.querySelectorAll('.kpi-bar[data-h]').forEach(b=>{
        b.style.transition='height .8s cubic-bezier(.16,1,.3,1)';
        b.style.height=b.dataset.h+'px';
      });
    },200);
  },100);
}

function renderReps(){
  const maxR = Math.max(...REPS.map(r=>r.rev));
  document.getElementById('reps-tbody').innerHTML = REPS.map(r=>`
    <tr>
      <td><div class="t-avatar"><div class="avatar ${r.cls}">${r.av}</div><span class="t-name">${r.name}</span></div></td>
      <td>${r.leads}</td>
      <td>${r.deals}</td>
      <td><strong style="color:var(--success)">${fmt$(r.rev)}</strong></td>
      <td><span class="badge ${r.rate>33?'b-success':'b-warning'}">${r.rate}%</span></td>
      <td style="width:120px"><div class="prog-bar"><div class="prog-fill" style="width:${Math.round(r.rev/maxR*100)}%"></div></div></td>
    </tr>`).join('');
}

document.addEventListener('DOMContentLoaded', ()=>{
  Auth.initProtectedPage();
  renderKPIs();
  renderReps();
  document.getElementById('btn-export')?.addEventListener('click', ()=>Auth.showToast('Generando reporte PDF...','info'));
});