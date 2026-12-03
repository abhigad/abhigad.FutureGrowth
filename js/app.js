/* App shell: navigation, filters, shortcuts, export */
(function(){
  const S = window.FGSections, st = S.state;
  const TABS = [['exec','Executive'],['business','Business'],['ops','Operations'],['ai','AI Center'],['adoption','Adoption'],['lineage','Lineage'],['roi','ROI'],['story','Story']];
  const $ = s => document.querySelector(s);
  const tabs = $('#tabs');
  tabs.innerHTML = TABS.map(([id,l],i)=>`<button role="tab" data-id="${id}" aria-selected="false"><span class="n">${i+1}</span>${l}</button>`).join('');

  function show(id, push=true){
    if(!TABS.some(t=>t[0]===id)) id='exec';
    document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id===id));
    tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected',b.dataset.id===id));
    if(push) history.replaceState(null,'','#'+id);
    window.scrollTo({top:0,behavior:'instant'});
    // Charts sized while hidden need a resize pass
    Object.values(window.FGCharts.registry).forEach(c=>c.resize());
  }
  tabs.addEventListener('click',e=>{ const b=e.target.closest('button'); if(b) show(b.dataset.id); });

  const f = { product:$('#f-product'), region:$('#f-region'), period:$('#f-time') };
  function apply(){ st.product=f.product.value; st.region=f.region.value; st.period=+f.period.value; S.renderFilterSections(); }
  Object.values(f).forEach(el=>el.addEventListener('change',apply));
  $('#btn-reset').addEventListener('click',()=>{ f.product.value='all'; f.region.value='all'; f.period.value='3'; apply(); });
  $('#btn-print').addEventListener('click',()=>window.print());
  $('#btn-csv').addEventListener('click',()=>{
    const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([S.csv()],{type:'text/csv'}));
    a.download='futuregrowth-kpis.csv'; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),500);
  });

  document.addEventListener('keydown',e=>{
    if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    if(e.key>='1'&&e.key<='8') show(TABS[+e.key-1][0]);
    const active = document.querySelector('.page.active');
    if(active&&active.id==='story'&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){
      st.storyStep = Math.max(0,Math.min(4,st.storyStep+(e.key==='ArrowRight'?1:-1))); S.renderStory();
    }
  });
  window.addEventListener('hashchange',()=>show(location.hash.slice(1),false));

  S.buildStatic(); S.renderFilterSections();
  show(location.hash.slice(1)||'exec', false);
  // the browser may jump to the #section anchor after load; keep the page at the top
  window.addEventListener('load',()=>requestAnimationFrame(()=>window.scrollTo({top:0,behavior:'instant'})));
})();
