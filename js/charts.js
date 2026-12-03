/* Chart.js foundation: theme defaults, registry, safe factory, formatters */
(function(){
  const C = {
    text:'#cfe0f7', muted:'#8aa3c7', grid:'rgba(138,163,199,.12)',
    brand:'#3b8cff', teal:'#4ad6c1', good:'#2ecc8f', warn:'#f0b429', bad:'#f2555a', violet:'#8b7bff',
    palette:['#3b8cff','#4ad6c1','#8b7bff','#f0b429','#f2555a','#2ecc8f']
  };
  const registry = {};
  const hasChart = () => typeof window.Chart !== 'undefined';

  function applyDefaults(){
    if(!hasChart() || applyDefaults.done) return;
    Chart.defaults.color = C.muted;
    Chart.defaults.font.family = '"Segoe UI",Inter,system-ui,sans-serif';
    Chart.defaults.font.size = 12;
    Chart.defaults.borderColor = C.grid;
    Chart.defaults.maintainAspectRatio = false;
    Chart.defaults.plugins.legend.labels.usePointStyle = true;
    Chart.defaults.plugins.legend.labels.boxWidth = 8;
    Chart.defaults.plugins.tooltip.backgroundColor = '#0b1a30';
    Chart.defaults.plugins.tooltip.borderColor = '#27487a';
    Chart.defaults.plugins.tooltip.borderWidth = 1;
    Chart.defaults.plugins.tooltip.padding = 10;
    Chart.defaults.plugins.tooltip.titleColor = '#fff';
    Chart.defaults.animation.duration = 500;
    applyDefaults.done = true;
  }

  /* Create (or replace) a chart on canvas id. Falls back gracefully if Chart.js did not load (e.g. offline). */
  function make(id, config){
    const canvas = document.getElementById(id);
    if(!canvas) return null;
    if(registry[id]){ registry[id].destroy(); delete registry[id]; }
    if(!hasChart()){
      const box = canvas.parentElement;
      if(box && !box.querySelector('.chart-fallback')){
        canvas.style.display='none';
        const d=document.createElement('div'); d.className='chart-fallback';
        d.textContent='Chart library unavailable (check network access to cdn.jsdelivr.net). KPI tables and widgets remain functional.';
        box.appendChild(d);
      }
      return null;
    }
    applyDefaults();
    registry[id] = new Chart(canvas, config);
    return registry[id];
  }

  const scales = (o={}) => ({
    x:{grid:{display:false}, ...(o.x||{})},
    y:{grid:{color:C.grid}, beginAtZero:o.zero!==false, ...(o.y||{})}
  });

  const fmt = {
    usdB:v=>'$'+v.toFixed(2)+'B', usdBs:v=>'$'+v.toFixed(1)+'B',
    usdM:v=>'$'+Math.round(v)+'M', pct:(v,d=1)=>v.toFixed(d)+'%',
    int:v=>Math.round(v).toLocaleString('en-US'),
    usd:v=>'$'+Math.round(v).toLocaleString('en-US'),
    usdK:v=>Math.abs(v)>=1e6?'$'+(v/1e6).toFixed(2)+'M':'$'+Math.round(v/1e3).toLocaleString('en-US')+'K'
  };

  window.FGCharts = { C, make, scales, fmt, registry, hasChart };
})();
