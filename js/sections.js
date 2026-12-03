/* Data model + the 8 dashboard sections */
(function(){
const D = window.FG_DATA, { C, make, scales, fmt } = window.FGCharts;
const $ = (s, r=document) => r.querySelector(s);
const state = { product:'all', region:'all', period:3, storyStep:0 };

/* ---------------- Model ---------------- */
const VOL = ['nna','aum','crossSell'];
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
function share(region=state.region, product=state.product){
  return (region==='all'?1:D.regions[region].share) * (product==='all'?1:D.products[product].share);
}
function rateOffset(k, region=state.region, product=state.product){
  return (region==='all'?0:(D.regions[region].rate[k]||0)) + (product==='all'?0:(D.products[product].rate[k]||0));
}
function metric(k, idx=state.period, region=state.region, product=state.product){
  const base = D.series[k][idx];
  if(VOL.includes(k)) return base * share(region, product);
  let v = base + rateOffset(k, region, product);
  if(k==='accuracy') v = Math.min(v, 99.9);
  return clamp(v, 0, 100);
}
function target(k, region=state.region, product=state.product){
  return VOL.includes(k) ? D.targets[k]*share(region,product) : D.targets[k];
}
function revenue(idx=state.period, region=state.region, product=state.product){ return D.revenueSeries[idx]*share(region,product); }
function dqOffset(region=state.region, product=state.product){
  return (region==='all'?0:D.regions[region].dq) + (product==='all'?0:D.products[product].dq);
}
function dqGrid(region=state.region, product=state.product, idx=state.period){
  const off = dqOffset(region,product) + (idx-3)*0.9;
  return D.dqBase.map((row,i)=>row.map((v,j)=> clamp(Math.round(v + off + ((i*7+j*3)%3-1)*0.4), 70, 100)));
}
function dqScore(region,product,idx){ const g=dqGrid(region,product,idx).flat(); return g.reduce((a,b)=>a+b,0)/g.length; }
function funnel(idx=state.period, region=state.region, product=state.product){
  const s = share(region,product), f = D.funnelPeriodFactor[idx];
  return D.funnel.map((st,i)=>({stage:st.stage, value: Math.round(st.value*s*(i===0?1:Math.pow(f, 1+(i-1)*0.35)))}));
}
const ctxLabel = () => `<span class="context"><b>${state.product==='all'?'All Products':state.product}</b> · <b>${state.region==='all'?'All Regions':state.region}</b> · <b>${D.periods[state.period]}</b></span>`;
const head = (title, sub) => `<div class="page-head"><div><h2>${title}</h2><p>${sub}</p></div>${ctxLabel()}</div>`;
const card = (title, body, small='') => `<div class="card"><div class="card-head"><h3>${title}</h3><small>${small}</small></div>${body}</div>`;
const pill = (txt, cls) => `<span class="pill ${cls}">${txt}</span>`;
const dqClass = v => v>=95?'good':v>=92?'warn':'bad';

/* KPI definitions */
const KPIS = [
  {k:'nna',label:'Net New Assets',f:v=>fmt.usdB(v),hb:true,accent:C.brand},
  {k:'aum',label:'Assets Under Mgmt',f:v=>'$'+v.toFixed(0)+'B',hb:true,accent:C.brand},
  {k:'engagement',label:'Advisor Engagement',f:v=>fmt.pct(v,0),hb:true,accent:C.teal},
  {k:'crossSell',label:'Cross-Sell Revenue',f:v=>fmt.usdM(v),hb:true,accent:C.teal},
  {k:'freshness',label:'Data Freshness',f:v=>fmt.pct(v,0),hb:true,accent:C.good},
  {k:'accuracy',label:'AI Accuracy',f:v=>fmt.pct(v,1),hb:true,accent:C.good},
  {k:'precision',label:'Recommendation Precision',f:v=>fmt.pct(v,0),hb:true,accent:C.violet},
  {k:'hallucination',label:'Hallucination Rate',f:v=>fmt.pct(v,0),hb:false,accent:C.warn}
];
function kpiCard(d){
  const v = metric(d.k), prev = state.period>0 ? metric(d.k, state.period-1) : null, t = target(d.k);
  const diff = prev===null?null:v-prev, pct = prev?diff/prev*100:0;
  const good = diff===null?null:(d.hb?diff>=0:diff<=0);
  const cls = diff===null||Math.abs(pct)<0.05?'flat':good?'up':'down';
  const arrow = cls==='flat'?'–':(diff>0?'▲':'▼');
  const met = d.hb ? v>=t : v<=t;
  const pts = [0,1,2,3].map(i=>metric(d.k,i)), mn=Math.min(...pts), mx=Math.max(...pts), rg=(mx-mn)||1;
  const path = pts.map((p,i)=>`${i?'L':'M'}${(i*100/3).toFixed(1)},${(28-((p-mn)/rg)*24).toFixed(1)}`).join(' ');
  const dot = `<circle cx="${(state.period*100/3).toFixed(1)}" cy="${(28-((pts[state.period]-mn)/rg)*24).toFixed(1)}" r="2.8" fill="${d.accent}"/>`;
  return `<div class="card kpi" style="--accent:${d.accent}">
    <div class="label">${d.label}</div>
    <div class="value">${d.f(v)}</div>
    <div class="meta"><span class="delta ${cls}">${arrow} ${diff===null?'n/a':Math.abs(pct).toFixed(1)+'% QoQ'}</span><span>${met?'On target':'Below target'}</span></div>
    <svg class="spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path d="${path}" fill="none" stroke="${d.accent}" stroke-width="2" vector-effect="non-scaling-stroke"/>${dot}</svg>
    <div class="target">Target ${d.f(t)} · <span class="${met?'ok':'miss'}">${met?'✓ met':'gap '+d.f(Math.abs(v-t))}</span></div></div>`;
}

/* ---------------- 1. Executive ---------------- */
function renderExec(){
  const regs = Object.keys(D.regions);
  const rows = regs.map(r=>{
    const dq = dqScore(r,state.product,state.period);
    return `<tr><td>${r}</td><td class="num">${fmt.usdB(metric('nna',state.period,r))}</td><td class="num">${fmt.pct(metric('engagement',state.period,r),0)}</td><td class="num">${fmt.pct(metric('hallucination',state.period,r),0)}</td><td class="num">${pill(dq.toFixed(1)+'%',dqClass(dq))}</td></tr>`;
  }).join('');
  const ins = [];
  const nna=metric('nna'), tn=target('nna');
  ins.push({c:nna>=tn?'':'warn', t:`Net new assets of <b>${fmt.usdB(nna)}</b> are ${nna>=tn?'<b>above</b>':'<b>below</b>'} the ${fmt.usdB(tn)} target (${(nna/tn*100).toFixed(0)}% attainment).`});
  const h=metric('hallucination'); ins.push({c:h<=target('hallucination')?'':'bad', t:`AI hallucination rate is <b>${h.toFixed(1)}%</b>, ${h<=target('hallucination')?'inside':'outside'} the ${D.targets.hallucination}% guardrail${state.period>0?' ('+(metric('hallucination',state.period-1)-h>=0?'improved':'worsened')+' vs prior quarter)':''}.`});
  const worst = regs.map(r=>({r,s:dqScore(r,state.product,state.period)})).sort((a,b)=>a.s-b.s)[0];
  ins.push({c:worst.s<92?'bad':'warn', t:`<b>${worst.r}</b> carries the lowest data-quality score (${worst.s.toFixed(1)}%) — the primary lever for lifting precision.`});
  const e=metric('engagement'); ins.push({c:e>=target('engagement')?'':'warn', t:`Advisor engagement is <b>${e.toFixed(0)}%</b> vs ${D.targets.engagement}% goal; adoption is the largest remaining NNA unlock.`});
  $('#exec').innerHTML = head('Executive Summary','Portfolio health at a glance — growth, adoption, data trust and AI performance.') +
    `<div class="grid g-4">${KPIS.map(kpiCard).join('')}</div>
     <div class="grid g-21 mt">
       ${card('Growth trajectory','<div class="chart-box"><canvas id="c-exec-trend"></canvas></div>','NNA ($B) & AUM ($B)')}
       ${card('Executive insights',`<ul class="insights">${ins.map(i=>`<li class="${i.c}">${i.t}</li>`).join('')}</ul>`,'auto-generated')}
     </div>
     <div class="grid g-2 mt">
       ${card('Target attainment','<div class="chart-box"><canvas id="c-exec-attain"></canvas></div>','% of target (hallucination inverted)')}
       ${card('Regional snapshot',`<table><thead><tr><th>Region</th><th class="num">NNA</th><th class="num">Engagement</th><th class="num">Halluc.</th><th class="num">DQ score</th></tr></thead><tbody>${rows}</tbody></table>`,'product filter applied')}
     </div>`;
  make('c-exec-trend',{data:{labels:D.periods,datasets:[
    {type:'bar',label:'NNA ($B)',data:D.periods.map((_,i)=>+metric('nna',i).toFixed(2)),backgroundColor:D.periods.map((_,i)=>i===state.period?C.teal:'rgba(59,140,255,.55)'),borderRadius:6,yAxisID:'y'},
    {type:'line',label:'AUM ($B)',data:D.periods.map((_,i)=>+metric('aum',i).toFixed(1)),borderColor:C.violet,backgroundColor:C.violet,tension:.35,pointRadius:4,yAxisID:'y1'}]},
    options:{interaction:{mode:'index',intersect:false},scales:{x:{grid:{display:false}},y:{beginAtZero:true,grid:{color:C.grid},title:{display:true,text:'NNA $B'}},y1:{position:'right',grid:{display:false},title:{display:true,text:'AUM $B'}}}}});
  make('c-exec-attain',{type:'bar',data:{labels:KPIS.map(d=>d.label),datasets:[{data:KPIS.map(d=>{const v=metric(d.k),t=target(d.k);return +((d.hb?v/t:t/v)*100).toFixed(1)}),
    backgroundColor:KPIS.map(d=>{const v=metric(d.k),t=target(d.k);return (d.hb?v>=t:v<=t)?C.good:C.warn}),borderRadius:5}]},
    options:{indexAxis:'y',plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>c.raw+'% of target'}}},scales:{x:{grid:{color:C.grid},min:60,suggestedMax:120},y:{grid:{display:false}}}}});
}

/* ---------------- 2. Business ---------------- */
function renderBusiness(){
  const act = funnel()[1].value, acted = funnel()[3].value, viewed = funnel()[2].value;
  const perAdv = act? metric('nna')*1e9/act : 0;
  const opp = D.opportunities.map(o=>{const s=share();return `<tr><td>${o.theme}</td><td class="num">${fmt.int(o.advisors*s)}</td><td class="num">${fmt.usdB(o.nna*s)}</td><td>${pill(o.conf+'%',o.conf>=88?'good':'info')}</td><td><div class="bar-inline"><i style="width:${o.nna/0.62*100}%"></i></div></td></tr>`}).join('');
  $('#business').innerHTML = head('Business Performance','Where growth is coming from and which opportunities convert.') +
    `<div class="grid g-3">
      <div class="card kpi" style="--accent:${C.brand}"><div class="label">Revenue influenced</div><div class="value">${fmt.usdM(revenue())}</div><div class="meta"><span>${state.period>0?'▲ '+((revenue()/revenue(state.period-1)-1)*100).toFixed(1)+'% QoQ':'baseline quarter'}</span></div></div>
      <div class="card kpi" style="--accent:${C.teal}"><div class="label">NNA per activated advisor</div><div class="value">${fmt.usd(perAdv/1e3)}<small>K</small></div><div class="meta"><span>${fmt.int(act)} activated advisors</span></div></div>
      <div class="card kpi" style="--accent:${C.violet}"><div class="label">Opportunity conversion</div><div class="value">${viewed?(acted/viewed*100).toFixed(1):0}<small>%</small></div><div class="meta"><span>viewed → acted</span></div></div>
    </div>
    <div class="grid g-2 mt">
      ${card('NNA by product','<div class="chart-box"><canvas id="c-biz-prod"></canvas></div>','stacked, $B · region filter applied')}
      ${card('NNA mix by region','<div class="chart-box"><canvas id="c-biz-reg"></canvas></div>',D.periods[state.period]+' · product filter applied')}
    </div>
    <div class="grid g-21 mt">
      ${card('Top AI-surfaced opportunities',`<table><thead><tr><th>Opportunity theme</th><th class="num">Advisors</th><th class="num">Est. NNA</th><th>Confidence</th><th>Relative size</th></tr></thead><tbody>${opp}</tbody></table>`)}
      ${card('Revenue influenced','<div class="chart-box short"><canvas id="c-biz-rev"></canvas></div>','$M')}
    </div>`;
  const prods = Object.keys(D.products);
  make('c-biz-prod',{type:'bar',data:{labels:D.periods,datasets:prods.map((p,i)=>({label:p,data:D.periods.map((_,k)=>+metric('nna',k,state.region,p).toFixed(2)),backgroundColor:[C.brand,C.teal,C.violet][i],borderRadius:3}))},
    options:{scales:{x:{stacked:true,grid:{display:false}},y:{stacked:true,grid:{color:C.grid}}},interaction:{mode:'index',intersect:false}}});
  const regs = Object.keys(D.regions);
  make('c-biz-reg',{type:'doughnut',data:{labels:regs,datasets:[{data:regs.map(r=>+metric('nna',state.period,r,state.product).toFixed(2)),backgroundColor:[C.brand,C.teal,C.violet],borderColor:'#0b1626',borderWidth:3}]},
    options:{cutout:'62%',plugins:{legend:{position:'bottom'},tooltip:{callbacks:{label:c=>`${c.label}: $${c.raw}B`}}}}});
  make('c-biz-rev',{type:'line',data:{labels:D.periods,datasets:[{label:'Revenue',data:D.periods.map((_,i)=>+revenue(i).toFixed(1)),borderColor:C.teal,backgroundColor:'rgba(74,214,193,.15)',fill:true,tension:.35,pointRadius:4}]},options:{plugins:{legend:{display:false}},scales:scales()}});
}

/* ---------------- 3. Operations ---------------- */
function heatHTML(){
  const g = dqGrid();
  const cell = v => `<div class="cell ${v>=95?'g':v>=90?'y':'r'}" title="${v}%">${v}%</div>`;
  return `<div class="heatmap" role="table" aria-label="Data quality heatmap"><div class="hm-row"><div></div>${D.dqDimensions.map(d=>`<div class="hm-h col">${d}</div>`).join('')}</div>`+
    D.dqDomains.map((dom,i)=>`<div class="hm-row"><div class="hm-h">${dom}</div>${g[i].map(cell).join('')}</div>`).join('')+`</div>
    <div class="legend"><span><i style="background:#2ecc8f"></i>≥ 95% healthy</span><span><i style="background:#f0b429"></i>90–94% watch</span><span><i style="background:#f2555a"></i>&lt; 90% action</span></div>`;
}
function renderOps(){
  const score = dqScore(state.region,state.product,state.period), g=dqGrid().flat();
  const red = g.filter(v=>v<90).length, amb = g.filter(v=>v>=90&&v<95).length;
  const sevc = {High:'bad',Medium:'warn',Low:'info'}, stc = {Resolved:'good','In progress':'warn',Monitoring:'info'};
  const inc = D.incidents.map(i=>`<tr><td>${i.id}</td><td>${i.domain}</td><td>${i.issue}</td><td>${pill(i.severity,sevc[i.severity])}</td><td>${i.owner}</td><td>${pill(i.status,stc[i.status])}</td></tr>`).join('');
  $('#ops').innerHTML = head('Operations & Data Quality','Trust in the data product: quality by domain and dimension, freshness against SLA, and open incidents.') +
    `<div class="grid g-4">
      <div class="card kpi" style="--accent:${C.good}"><div class="label">Overall DQ score</div><div class="value">${score.toFixed(1)}<small>%</small></div><div class="meta"><span>${pill(score>=95?'Healthy':score>=92?'Watch':'Action',dqClass(score))}</span></div></div>
      <div class="card kpi" style="--accent:${C.good}"><div class="label">Data freshness</div><div class="value">${metric('freshness').toFixed(0)}<small>%</small></div><div class="meta"><span>SLA ${D.targets.freshness}%</span></div></div>
      <div class="card kpi" style="--accent:${C.warn}"><div class="label">Cells on watch</div><div class="value">${amb}<small>/30</small></div><div class="meta"><span>90–94%</span></div></div>
      <div class="card kpi" style="--accent:${C.bad}"><div class="label">Cells needing action</div><div class="value">${red}<small>/30</small></div><div class="meta"><span>&lt; 90%</span></div></div>
    </div>
    <div class="grid g-2 mt">
      ${card('Data quality heatmap',heatHTML(),'domain × dimension')}
      ${card('Freshness vs SLA','<div class="chart-box tall"><canvas id="c-ops-fresh"></canvas></div>','%')}
    </div>
    ${`<div class="mt">`+card('Open & recent data incidents',`<div style="overflow-x:auto"><table><thead><tr><th>ID</th><th>Domain</th><th>Issue</th><th>Severity</th><th>Owner</th><th>Status</th></tr></thead><tbody>${inc}</tbody></table></div>`)+`</div>`}`;
  make('c-ops-fresh',{type:'line',data:{labels:D.periods,datasets:[
    {label:'Freshness',data:D.periods.map((_,i)=>+metric('freshness',i).toFixed(1)),borderColor:C.teal,backgroundColor:'rgba(74,214,193,.15)',fill:true,tension:.3,pointRadius:4},
    {label:'DQ score',data:D.periods.map((_,i)=>+dqScore(state.region,state.product,i).toFixed(1)),borderColor:C.brand,tension:.3,pointRadius:4},
    {label:'SLA target',data:D.periods.map(()=>D.targets.freshness),borderColor:C.warn,borderDash:[6,5],pointRadius:0}]},
    options:{interaction:{mode:'index',intersect:false},scales:{x:{grid:{display:false}},y:{min:85,max:100,grid:{color:C.grid}}}}});
}

/* ---------------- 4. AI Center ---------------- */
const sim = { goal:'Growth', risk:4, aum:2, equity:55, focus:'Any', tax:'Taxable', thr:80 };
const GOALS = {Growth:1, Income:5, Preservation:4};
function simulate(){
  const desiredRisk = clamp(sim.risk + ((20+sim.risk*14) - sim.equity)/40, 1, 5);
  const scored = D.catalog.map(it=>{
    const f = {
      risk: 1-Math.abs(it.risk-sim.risk)/4,
      income: 1-Math.abs(it.income-GOALS[sim.goal])/4,
      tax: sim.tax==='Taxable'? it.tax/5 : 0.5,
      size: it.type==='SMA' ? (sim.aum>=1?1:sim.aum>=0.5?0.6:0.1) : 0.8,
      fee: 1-Math.min(it.fee,1)*0.6,
      alloc: 1-Math.abs(it.risk-desiredRisk)/4,
      prod: sim.focus==='Any'||it.type===sim.focus ? 1 : 0.35
    };
    let s = .30*f.risk+.18*f.income+.14*f.tax+.10*f.size+.08*f.fee+.12*f.alloc+.08*f.prod;
    if(sim.focus!=='Any' && it.type!==sim.focus) s*=0.85;
    return {it,f,s,blocked: it.risk > sim.risk+1.2};
  });
  const eligible = scored.filter(x=>!x.blocked).sort((a,b)=>b.s-a.s);
  const blocked = scored.filter(x=>x.blocked);
  if(!eligible.length) return {none:true, blocked};
  const top = eligible[0], second = eligible[1]||{s:top.s-0.1};
  const conf = Math.round(clamp(55 + top.s*35 + (top.s-second.s)*120, 55, 97));
  const reasons = [];
  if(top.f.risk>=.8) reasons.push(`Risk profile of ${top.it.name} (${top.it.risk.toFixed(1)}/5) closely matches the client's tolerance (${sim.risk}/5).`);
  if(top.f.income>=.75) reasons.push(`Income characteristics align with the client's ${sim.goal.toLowerCase()} objective.`);
  if(sim.tax==='Taxable' && top.it.tax>=4) reasons.push(`High tax efficiency (${top.it.tax}/5) suits a taxable account.`);
  if(top.it.type==='SMA' && sim.aum>=1) reasons.push(`Account size ($${sim.aum.toFixed(1)}M) meets SMA minimums.`);
  if(top.it.fee<=0.2) reasons.push(`Low expense ratio (${top.it.fee.toFixed(2)}%).`);
  if(Math.abs(sim.equity-(20+sim.risk*14))>=10) reasons.push(`Current equity weight (${sim.equity}%) is ${sim.equity<(20+sim.risk*14)?'below':'above'} the ${20+sim.risk*14}% model target.`);
  if(reasons.length<3) reasons.push('Similar advisors increased allocations to this solution over the last two quarters.');
  const gap = Math.abs((20+sim.risk*14)-sim.equity)/100;
  const flows = sim.aum*1e6*clamp(gap+0.05,0.05,0.4);
  return {top, ranked:eligible.slice(0,4), conf, reasons:reasons.slice(0,4), blocked, flows};
}
function gauge(v,col){
  const r=40, c=2*Math.PI*r, o=c*(1-v/100);
  return `<svg class="gauge" viewBox="0 0 100 100" role="img" aria-label="Confidence ${v}%"><circle cx="50" cy="50" r="${r}" fill="none" stroke="#17325a" stroke-width="9"/><circle cx="50" cy="50" r="${r}" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${o}" transform="rotate(-90 50 50)"/><text x="50" y="55" text-anchor="middle" fill="#fff" font-size="22" font-weight="700">${v}%</text></svg>`;
}
function updateSim(){
  const out = $('#sim-out'); if(!out) return;
  const r = simulate();
  if(r.none){ out.innerHTML = `<div class="guard review"><b>No suitable recommendation.</b> All catalog solutions exceed the client's stated risk tolerance — suitability guardrail blocked ${r.blocked.length} options. Route to advisor judgment.</div>`; return; }
  const ok = r.conf>=sim.thr, col = ok?C.good:C.warn;
  out.innerHTML = `<div class="rec-hero"><div><div class="sub">Top recommendation</div><div class="name">${r.top.it.name}</div><div class="sub">${r.top.it.type} · Expense ratio ${r.top.it.fee.toFixed(2)}% · Est. reallocation ≈ ${fmt.usdK(r.flows)}</div></div>${gauge(r.conf,col)}</div>
    <h4 style="margin:16px 0 4px">Why this recommendation</h4><ul class="reasons">${r.reasons.map(x=>`<li>${x}</li>`).join('')}</ul>
    <h4 style="margin:16px 0 4px">Alternatives ranked</h4>
    ${r.ranked.map(x=>`<div class="rank-row"><span>${x.it.name}</span><div class="bar-inline"><i style="width:${Math.round(x.s*100)}%"></i></div><span>${Math.round(x.s*100)}</span></div>`).join('')}
    <div class="guard ${ok?'ok':'review'}">${ok?`<b>Guardrail passed.</b> Confidence ${r.conf}% ≥ ${sim.thr}% threshold — recommendation auto-surfaced to the advisor with explanation.`:`<b>Routed to human review.</b> Confidence ${r.conf}% is below the ${sim.thr}% threshold.`}${r.blocked.length?` Suitability filter excluded ${r.blocked.length} option(s) above the client's risk tolerance: ${r.blocked.map(b=>b.it.name).join(', ')}.`:''}</div>
    <p class="disclaimer">Illustrative scoring model for demonstration; not investment advice.</p>`;
}
function seg(id, opts, cur){ return `<div class="seg" id="${id}">${opts.map(o=>`<button type="button" data-v="${o}" aria-pressed="${o===cur}">${o}</button>`).join('')}</div>`; }
function buildAI(){
  $('#ai').innerHTML = head('AI Center','Explainable next-best-opportunity recommendations with confidence scoring and guardrails.') +
    `<div class="grid g-12">
      ${card('Recommendation simulator',`<div class="sim-controls">
        <div class="ctl"><label>Client objective</label>${seg('s-goal',Object.keys(GOALS),sim.goal)}</div>
        <div class="ctl"><label>Risk tolerance <b id="v-risk">${sim.risk} / 5</b></label><input type="range" id="s-risk" min="1" max="5" step="1" value="${sim.risk}"></div>
        <div class="ctl"><label>Client investable assets <b id="v-aum">$${sim.aum.toFixed(1)}M</b></label><input type="range" id="s-aum" min="0.25" max="10" step="0.25" value="${sim.aum}"></div>
        <div class="ctl"><label>Current equity allocation <b id="v-eq">${sim.equity}%</b></label><input type="range" id="s-eq" min="10" max="95" step="5" value="${sim.equity}"></div>
        <div class="ctl"><label>Product preference</label>${seg('s-focus',['Any','ETF','Mutual Fund','SMA'],sim.focus)}</div>
        <div class="ctl"><label>Account type</label>${seg('s-tax',['Taxable','Tax-deferred'],sim.tax)}</div>
        <div class="ctl"><label>Auto-surface confidence threshold <b id="v-thr">${sim.thr}%</b></label><input type="range" id="s-thr" min="60" max="95" step="1" value="${sim.thr}"></div>
      </div>`,'adjust inputs')}
      ${card('Model output','<div id="sim-out"></div>','live')}
    </div>
    <div class="grid g-3 mt">
      ${card('Model quality scorecard','<div class="chart-box"><canvas id="c-ai-radar"></canvas></div>',D.periods[state.period])}
      ${card('Accuracy, precision & hallucination','<div class="chart-box"><canvas id="c-ai-trend"></canvas></div>','trend %')}
      ${card('Responsible-AI guardrails',`<ul class="insights">
        <li>Suitability filter blocks products above client risk tolerance.</li>
        <li>Recommendations below the confidence threshold route to human review.</li>
        <li>Every output carries cited factors (explainability).</li>
        <li class="warn">Hallucination rate target ≤ ${D.targets.hallucination}%, monitored weekly.</li>
        <li>Advisor feedback loop retrains ranking monthly.</li></ul>`)}
    </div>`;
  const bind = (id,key,lab,f)=>{ $('#'+id).addEventListener('input',e=>{ sim[key]=+e.target.value; $('#'+lab).textContent=f(sim[key]); updateSim(); }); };
  bind('s-risk','risk','v-risk',v=>v+' / 5'); bind('s-aum','aum','v-aum',v=>'$'+v.toFixed(1)+'M');
  bind('s-eq','equity','v-eq',v=>v+'%'); bind('s-thr','thr','v-thr',v=>v+'%');
  [['s-goal','goal'],['s-focus','focus'],['s-tax','tax']].forEach(([id,key])=>{
    $('#'+id).addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; sim[key]=b.dataset.v;
      $('#'+id).querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b)); updateSim(); });
  });
  updateSim(); updateAICharts();
}
function updateAICharts(){
  const v = k=>+metric(k).toFixed(1);
  make('c-ai-radar',{type:'radar',data:{labels:['Accuracy','Precision','Freshness','Safety (100−halluc.)','Engagement'],datasets:[{label:'Current',data:[v('accuracy'),v('precision'),v('freshness'),+(100-metric('hallucination')).toFixed(1),v('engagement')+40],backgroundColor:'rgba(59,140,255,.25)',borderColor:C.brand,pointBackgroundColor:C.teal}]},
    options:{plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>c.raw}}},scales:{r:{min:60,max:100,angleLines:{color:C.grid},grid:{color:C.grid},ticks:{display:false},pointLabels:{color:C.text,font:{size:11}}}}}});
  make('c-ai-trend',{type:'line',data:{labels:D.periods,datasets:[
    {label:'Accuracy',data:D.periods.map((_,i)=>+metric('accuracy',i).toFixed(1)),borderColor:C.good,tension:.3,yAxisID:'y'},
    {label:'Precision',data:D.periods.map((_,i)=>+metric('precision',i).toFixed(1)),borderColor:C.brand,tension:.3,yAxisID:'y'},
    {label:'Hallucination',data:D.periods.map((_,i)=>+metric('hallucination',i).toFixed(1)),borderColor:C.bad,tension:.3,borderDash:[5,4],yAxisID:'y1'}]},
    options:{interaction:{mode:'index',intersect:false},scales:{x:{grid:{display:false}},y:{min:80,max:100,grid:{color:C.grid}},y1:{position:'right',min:0,max:20,grid:{display:false}}}}});
}

/* ---------------- 5. Adoption ---------------- */
function renderAdoption(){
  const f = funnel(), top=f[0].value||1;
  const cols = ['#3b8cff','#3f9fe8','#43b6d3','#48c9c8','#4ad6c1'];
  const rows = f.map((s,i)=>{
    const w = Math.max(s.value/top*100, 8), conv = i? (f[i-1].value? s.value/f[i-1].value*100:0):100;
    return `<div class="f-row"><div class="lbl">${s.stage}<small>${i?conv.toFixed(1)+'% of previous stage':'baseline population'}</small></div><div class="f-bar" style="width:${w}%;background:${cols[i]}"><span>${fmt.int(s.value)}</span><span class="c">${(s.value/top*100).toFixed(1)}%</span></div></div>`;
  }).join('');
  const drops = f.slice(1).map((s,i)=>({n:`${f[i].stage} → ${s.stage}`, loss: 1-s.value/(f[i].value||1)}));
  const worst = drops.sort((a,b)=>b.loss-a.loss)[0];
  $('#adoption').innerHTML = head('Adoption Funnel','From eligible advisors to repeat weekly users — where the platform loses momentum.') +
    `<div class="grid g-21">
      ${card('Advisor adoption funnel',`<div class="funnel">${rows}</div>`,D.periods[state.period])}
      ${card('Funnel insights',`<ul class="insights">
        <li><b>${(f[4].value/top*100).toFixed(1)}%</b> of eligible advisors are repeat weekly users.</li>
        <li class="warn">Largest drop-off: <b>${worst.n}</b> (${(worst.loss*100).toFixed(0)}% lost).</li>
        <li>Acted-on conversion from viewed recommendations: <b>${f[2].value?(f[3].value/f[2].value*100).toFixed(0):0}%</b>.</li>
        <li>Activation: <b>${(f[1].value/top*100).toFixed(0)}%</b> of eligible advisors onboarded.</li></ul>`)}
    </div>
    <div class="grid g-2 mt">
      ${card('Weekly active advisors by quarter','<div class="chart-box"><canvas id="c-ad-trend"></canvas></div>','repeat users')}
      ${card('Activation rate by region','<div class="chart-box"><canvas id="c-ad-reg"></canvas></div>','% of eligible · '+D.periods[state.period])}
    </div>`;
  make('c-ad-trend',{type:'bar',data:{labels:D.periods,datasets:[{label:'Repeat weekly users',data:D.periods.map((_,i)=>funnel(i)[4].value),backgroundColor:D.periods.map((_,i)=>i===state.period?C.teal:'rgba(59,140,255,.55)'),borderRadius:6}]},options:{plugins:{legend:{display:false}},scales:scales()}});
  const regs = Object.keys(D.regions);
  make('c-ad-reg',{type:'bar',data:{labels:regs,datasets:[{label:'Activation %',data:regs.map(r=>{const ff=funnel(state.period,r,state.product);return +(ff[1].value/ff[0].value*100*(1+D.regions[r].rate.engagement/60)).toFixed(1)}),backgroundColor:[C.brand,C.teal,C.violet],borderRadius:6}]},options:{plugins:{legend:{display:false}},scales:scales({y:{ticks:{callback:v=>v+'%'}}})}});
}

/* ---------------- 6. Lineage ---------------- */
let selNode = 'oi';
function neighbors(id){
  const up=new Set(), dn=new Set();
  (function walk(n,set,dir){ D.lineage.edges.forEach(([a,b])=>{ const nxt = dir==='up'?(b===n?a:null):(a===n?b:null); if(nxt&&!set.has(nxt)){set.add(nxt);walk(nxt,set,dir);} }); })(id,up,'up');
  (function walk(n,set,dir){ D.lineage.edges.forEach(([a,b])=>{ const nxt = dir==='up'?(b===n?a:null):(a===n?b:null); if(nxt&&!set.has(nxt)){set.add(nxt);walk(nxt,set,dir);} }); })(id,dn,'dn');
  return {up,dn};
}
function buildLineage(){
  const N = D.lineage.nodes, W=190, H=64, X0=16, GX=212, Y0=30, GY=95;
  const pos = n => ({x:X0+n.layer*GX, y:Y0+n.row*GY});
  const byId = Object.fromEntries(N.map(n=>[n.id,n]));
  const nb = neighbors(selNode), chain = new Set([selNode,...nb.up,...nb.dn]);
  const edges = D.lineage.edges.map(([a,b])=>{
    const p=pos(byId[a]), q=pos(byId[b]), x1=p.x+W, y1=p.y+H/2, x2=q.x, y2=q.y+H/2, mx=(x1+x2)/2;
    const inChain = chain.has(a)&&chain.has(b);
    return `<path class="ln-edge ${inChain?'hl ln-flow':'dim'}" d="M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}"/>`;
  }).join('');
  const typeCol = {Source:'#8aa3c7',Governance:C.violet,'Data Product':C.teal,AI:C.brand,Consumption:C.good};
  const nodes = N.map(n=>{
    const p=pos(n);
    return `<g class="ln-node ${n.id===selNode?'sel':''} ${chain.has(n.id)?'':'dim'}" data-id="${n.id}" tabindex="0" role="button" aria-label="${n.label}" transform="translate(${p.x},${p.y})">
      <rect class="box" width="${W}" height="${H}" rx="10"/><rect width="5" height="${H}" rx="2" fill="${typeCol[n.type]}"/>
      <text class="t1" x="16" y="26">${n.label}</text><text class="t2" x="16" y="43">${n.sub}</text>
      <circle cx="${W-14}" cy="14" r="5" fill="${n.dq>=95?C.good:n.dq>=92?C.warn:C.bad}"/><text class="t2" x="16" y="57" font-size="10">${n.type}</text></g>`;
  }).join('');
  const heads = ['Sources','Governance','Data product','AI','Consumption'].map((t,i)=>`<text x="${X0+i*GX+W/2}" y="16" text-anchor="middle" fill="#5f7aa1" font-size="11" letter-spacing="1.5">${t.toUpperCase()}</text>`).join('');
  const n = byId[selNode], list = s=>[...s].map(i=>byId[i].label).join(', ')||'—';
  $('#lineage').innerHTML = head('Data Lineage','Trace every recommendation back to its source systems — select a node to highlight its upstream and downstream path.') +
    `<div class="grid g-21">
      ${card('End-to-end lineage',`<div class="lineage-wrap"><svg class="lineage" viewBox="0 0 ${X0*2+GX*4+W} ${Y0+GY*2+H+10}" role="group" aria-label="Data lineage diagram">
        <defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2c5a99"/></marker></defs>
        ${heads}${edges}${nodes}</svg></div>
        <div class="legend"><span><i style="background:${C.good}"></i>DQ ≥ 95%</span><span><i style="background:${C.warn}"></i>92–94%</span><span><i style="background:${C.bad}"></i>&lt; 92%</span></div>`,'click a node')}
      <div class="card detail"><div class="card-head"><h3>${n.label}</h3>${pill(n.type,'info')}</div><p style="color:var(--muted);font-size:13px">${n.desc}</p>
        <dl><dt>Owner</dt><dd>${n.owner}</dd><dt>Refresh SLA</dt><dd>${n.sla}</dd><dt>Freshness</dt><dd>${pill(n.freshness+'%',dqClass(n.freshness))}</dd><dt>DQ score</dt><dd>${pill(n.dq+'%',dqClass(n.dq))}</dd><dt>Volume</dt><dd>${n.volume}</dd><dt>Upstream</dt><dd>${list(nb.up)}</dd><dt>Downstream</dt><dd>${list(nb.dn)}</dd></dl></div>
    </div>
    <div class="mt">${card('Pipeline health by stage',`<div style="overflow-x:auto"><table><thead><tr><th>Stage</th><th>Type</th><th>Owner</th><th>SLA</th><th class="num">Freshness</th><th class="num">DQ</th></tr></thead><tbody>${N.map(x=>`<tr><td>${x.label}</td><td>${x.type}</td><td>${x.owner}</td><td>${x.sla}</td><td class="num">${pill(x.freshness+'%',dqClass(x.freshness))}</td><td class="num">${pill(x.dq+'%',dqClass(x.dq))}</td></tr>`).join('')}</tbody></table></div>`)}</div>`;
  $('#lineage').querySelectorAll('.ln-node').forEach(g=>{
    const pick=()=>{selNode=g.dataset.id;buildLineage();};
    g.addEventListener('click',pick); g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick();}});
  });
}

/* ---------------- 7. ROI ---------------- */
const roi = { reps:350, adopt:65, hours:2.5, rate:85, uplift:6000, platform:1200000, impl:800000 };
const PRESETS = { Conservative:{adopt:45,hours:1.5,uplift:3000}, Base:{adopt:65,hours:2.5,uplift:6000}, Stretch:{adopt:80,hours:3.5,uplift:9000} };
function roiModel(){
  const active = roi.reps*roi.adopt/100, WEEKS=46;
  const prod = active*roi.hours*roi.rate*WEEKS, rev = active*roi.uplift, annual = prod+rev;
  let cb=0, cc=roi.impl, payback=null; const cumNet=[-roi.impl], cumB=[0], cumC=[roi.impl];
  for(let m=1;m<=36;m++){ cb += annual/12*Math.min(1,m/6); cc += roi.platform/12; cumB.push(cb); cumC.push(cc); cumNet.push(cb-cc); if(payback===null && cb>=cc) payback=m; }
  return {active,prod,rev,annual,cb,cc,net:cb-cc,roiPct:(cb-cc)/cc*100,payback,cumNet,cumB,cumC};
}
function updateROI(){
  const m = roiModel();
  $('#roi-out').innerHTML = [
    ['3-year ROI',fmt.pct(m.roiPct,0),m.roiPct>=0?'var(--good)':'var(--bad)'],
    ['Payback period',m.payback?m.payback+' mo':'> 36 mo',''],
    ['3-year net benefit',fmt.usdK(m.net),m.net>=0?'var(--good)':'var(--bad)'],
    ['Annual run-rate benefit',fmt.usdK(m.annual),''],
    ['Productivity value / yr',fmt.usdK(m.prod),''],
    ['Revenue uplift / yr',fmt.usdK(m.rev),'']
  ].map(([l,v,c])=>`<div class="kpi-mini"><div class="l">${l}</div><div class="v" style="${c?'color:'+c:''}">${v}</div></div>`).join('');
  const labels = Array.from({length:37},(_,i)=>i);
  make('c-roi',{type:'line',data:{labels,datasets:[
    {label:'Cumulative benefit',data:m.cumB,borderColor:C.good,tension:.2,pointRadius:0},
    {label:'Cumulative cost',data:m.cumC,borderColor:C.warn,tension:.2,pointRadius:0,borderDash:[6,4]},
    {label:'Net position',data:m.cumNet,borderColor:C.brand,backgroundColor:'rgba(59,140,255,.15)',fill:true,tension:.2,pointRadius:0}]},
    options:{interaction:{mode:'index',intersect:false},plugins:{tooltip:{callbacks:{title:i=>'Month '+i[0].label,label:c=>c.dataset.label+': '+fmt.usdK(c.raw)}}},
      scales:{x:{grid:{display:false},title:{display:true,text:'Months from launch'},ticks:{maxTicksLimit:13}},y:{grid:{color:C.grid},ticks:{callback:v=>fmt.usdK(v)}}}}});
}
function buildROI(){
  const sl = (id,lab,min,max,step,fmtf)=>`<div class="ctl"><label>${lab}<b id="v-${id}">${fmtf(roi[id])}</b></label><input type="range" id="r-${id}" min="${min}" max="${max}" step="${step}" value="${roi[id]}"></div>`;
  $('#roi').innerHTML = head('ROI Calculator','Model the business case: productivity savings plus revenue uplift against platform and implementation cost over 36 months.') +
    `<div class="grid g-12">
      ${card('Assumptions',`<div class="preset">${Object.keys(PRESETS).map(p=>`<button class="btn" data-p="${p}">${p}</button>`).join('')}</div><div class="sim-controls">
        ${sl('reps','Advisors in scope',100,1000,10,v=>fmt.int(v))}
        ${sl('adopt','Adoption rate',20,100,5,v=>v+'%')}
        ${sl('hours','Hours saved / advisor / week',0.5,8,0.5,v=>v+' h')}
        ${sl('rate','Loaded cost per hour',40,200,5,v=>'$'+v)}
        ${sl('uplift','Revenue uplift / active advisor / yr',0,15000,500,v=>fmt.usd(v))}
        ${sl('platform','Annual platform cost',200000,3000000,50000,v=>fmt.usdK(v))}
        ${sl('impl','One-time implementation',0,3000000,50000,v=>fmt.usdK(v))}</div>
        <p class="disclaimer">Assumes 46 working weeks and a 6-month adoption ramp. Illustrative only.</p>`)}
      <div><div class="grid g-3" id="roi-out"></div><div class="mt">${card('Cumulative cost vs benefit','<div class="chart-box tall"><canvas id="c-roi"></canvas></div>','36 months')}</div></div>
    </div>`;
  const fm = {reps:v=>fmt.int(v),adopt:v=>v+'%',hours:v=>v+' h',rate:v=>'$'+v,uplift:v=>fmt.usd(v),platform:v=>fmt.usdK(v),impl:v=>fmt.usdK(v)};
  Object.keys(fm).forEach(k=>$('#r-'+k).addEventListener('input',e=>{ roi[k]=+e.target.value; $('#v-'+k).textContent=fm[k](roi[k]); updateROI(); }));
  $('#roi').querySelectorAll('[data-p]').forEach(b=>b.addEventListener('click',()=>{ Object.assign(roi,PRESETS[b.dataset.p]); Object.keys(PRESETS[b.dataset.p]).forEach(k=>{$('#r-'+k).value=roi[k];$('#v-'+k).textContent=fm[k](roi[k]);}); updateROI(); }));
  updateROI();
}

/* ---------------- 8. Story ---------------- */
function storyChapters(){
  const f=funnel(), dq=dqScore(state.region,state.product,state.period), m=roiModel();
  return [
    {n:'Problem',h:'Advisors cannot see the next best opportunity',lead:'Client, holdings and market signals live in separate systems. Advisors spend hours assembling context and still miss growth opportunities.',stats:[['Eligible advisors',fmt.int(f[0].value)],['Engagement today',fmt.pct(metric('engagement'),0)],['Engagement goal',D.targets.engagement+'%'],['Hours lost / wk (est.)','≈ 4 h']]},
    {n:'Data Product',h:'One certified Opportunity Intelligence data product',lead:'Master data management and a governed data product unify CRM, accounting and market data with published quality contracts.',stats:[['Source systems','3'],['Pipeline stages','7'],['Freshness',fmt.pct(metric('freshness'),0)],['Records / day','≈ 10M']]},
    {n:'Quality',h:'Trust is measured, not assumed',lead:'Quality is monitored across six domains and five dimensions, with incident ownership and SLAs.',stats:[['DQ score',fmt.pct(dq,1)],['Freshness vs SLA',fmt.pct(metric('freshness'),0)+' / '+D.targets.freshness+'%'],['Open incidents',String(D.incidents.filter(i=>i.status!=='Resolved').length)],['Domains monitored','6']]},
    {n:'AI',h:'Explainable AI with guardrails',lead:'Recommendations are ranked, explained and confidence-scored. Suitability filters and human review protect clients.',stats:[['Accuracy',fmt.pct(metric('accuracy'),1)],['Precision',fmt.pct(metric('precision'),0)],['Hallucination',fmt.pct(metric('hallucination'),0)],['Confidence threshold','80%']]},
    {n:'Outcomes',h:'Measurable growth and a clear business case',lead:'Higher adoption turns recommendations into flows and revenue, delivering a positive return within the planning horizon.',stats:[['Net new assets',fmt.usdB(metric('nna'))],['Cross-sell revenue',fmt.usdM(metric('crossSell'))],['3-year ROI',fmt.pct(m.roiPct,0)],['Payback',m.payback?m.payback+' months':'> 36 months']]}
  ];
}
function renderStory(){
  const ch = storyChapters(), s = clamp(state.storyStep,0,ch.length-1), c = ch[s];
  $('#story').innerHTML = head('Executive Story','Five-part narrative from problem to measurable outcomes — metrics update with the global filters.') +
    `<div class="story-steps" role="tablist">${ch.map((x,i)=>`<button role="tab" aria-selected="${i===s}" data-s="${i}"><b>${i+1}. ${x.n}</b>${x.h.split(' ').slice(0,4).join(' ')}…</button>`).join('')}</div>
    <div class="story-body"><div class="card"><h4>Chapter ${s+1} of ${ch.length} · ${c.n}</h4><h2 style="margin-top:8px">${c.h}</h2><p class="lead">${c.lead}</p>
      <div class="story-nav"><button class="btn" data-nav="-1" ${s===0?'disabled':''}>← Previous</button><button class="btn primary" data-nav="1" ${s===ch.length-1?'disabled':''}>Next →</button></div></div>
      <div class="card"><h4>Key metrics</h4><div class="story-stat" style="margin-top:12px">${c.stats.map(([l,v])=>`<div class="kpi-mini"><div class="l">${l}</div><div class="v">${v}</div></div>`).join('')}</div></div></div>`;
  $('#story').querySelectorAll('[data-s]').forEach(b=>b.addEventListener('click',()=>{state.storyStep=+b.dataset.s;renderStory();}));
  $('#story').querySelectorAll('[data-nav]').forEach(b=>b.addEventListener('click',()=>{state.storyStep+=+b.dataset.nav;renderStory();}));
}

/* ---------------- Public API ---------------- */
function renderFilterSections(){
  const keepY = window.scrollY;
  renderExec(); renderBusiness(); renderOps(); renderAdoption(); renderStory();
  const ai=$('#ai .context'); if(ai){ ai.outerHTML = ctxLabel(); updateAICharts(); }
  ['lineage','roi'].forEach(id=>{const c=$('#'+id+' .context'); if(c) c.outerHTML=ctxLabel();});
  window.scrollTo({top:keepY, behavior:'instant'});
}
function buildStatic(){ buildAI(); buildLineage(); buildROI(); }

function csv(){
  const rows=[['Metric','Region','Product',...D.periods]];
  KPIS.forEach(d=>rows.push([d.label,state.region==='all'?'All':state.region,state.product==='all'?'All':state.product,...D.periods.map((_,i)=>metric(d.k,i).toFixed(2))]));
  return rows.map(r=>r.map(c=>`"${c}"`).join(',')).join('\n');
}
window.FGSections = { state, renderFilterSections, buildStatic, renderStory, csv, KPIS, metric };
})();
