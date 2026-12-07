'use strict';
(() => {
  const id = document.body.dataset.survey;
  const {surveys, results} = questionnaireData;
  const survey = surveys.find(s => s.id === id);
  const groups = window.questionnaireRoster.filter(g => g.track === 'econ-3').map(g => {
    const received = results.find(r => r.group === g.group)?.counts[id];
    if (!Number.isInteger(received) || received < 0) throw Error(`Нет данных: ${g.group}, ${id}`);
    return {name:g.group, stream:g.stream, size:g.students.length, received, missing:Math.max(0, g.students.length-received)};
  });
  const $ = id => document.getElementById(id);
  const sum = (rows,key) => rows.reduce((a,g) => a+g[key],0);
  const streams = [...new Set(groups.map(g => g.stream))];
  const main = document.querySelector('main');
  main.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="person" viewBox="0 0 24 24"><circle cx="12" cy="7.5" r="4.2"/><path d="M3.5 24v-2.5a8.5 8.5 0 0 1 17 0V24z"/></symbol></svg>
    <header class="top"><h1></h1><p class="subtitle">Экономика · 3 курс</p></header><p class="private"><a href="../index.html">← Каталог анкет</a> · анонимные отправки, не персональные отметки</p>
    <nav class="survey-links" aria-label="Дашборды анкет">${surveys.map((s,i)=>`<a class="card" href="../${s.id}/index.html" ${s.id===id?'aria-current="page"':''}><small>Анкета ${i+1}${s.id===id?' · открыта':''}</small><strong>${s.title}</strong></a>`).join('')}</nav>
    <section class="card controls"><div class="toolbar"><div class="tabs" id="tabs" role="group" aria-label="Выборка"></div></div><div class="legend"><span class="item"><i class="sw ok"></i>Получено отправок</span><span class="item"><i class="sw no"></i>Не хватает до численности группы</span></div></section>
    <div id="streams"></div><section class="card"><div class="panel-head"><div><h2>Сводная таблица</h2><p class="panel-note">Отправки по группам и потокам</p></div></div><div class="table-wrap"><table class="summary" id="summary"></table></div><ul class="notes"><li>Одна зелёная плитка — одна отправка, а не уникальный студент. Красные плитки показывают разницу до численности группы. Повторные отправки возможны.</li></ul></section>
    <div class="tip" id="tip" role="tooltip"></div>`;
  main.querySelector('h1').textContent = survey.title;
  let scope='';
  const selected = () => streams.includes(scope) ? groups.filter(g=>g.stream===scope) : groups;
  function grid(rows,columns) {
    const tile=(g,ok)=>`<div class="tile ${ok?'ok':'no'}" role="img" tabindex="0" aria-label="${g.name}: ${ok?'получена отправка':'не хватает отправки'}"><svg class="person" aria-hidden="true"><use href="#person"></use></svg></div>`;
    const tiles=rows.map(g=>tile(g,true).repeat(g.received)+tile(g,false).repeat(g.missing)).join('');
    return `<div class="grid" style="grid-template-columns:repeat(${Math.max(1,Math.min(columns,sum(rows,'received')+sum(rows,'missing')))},var(--tile))">${tiles}</div>`;
  }
  function render() {
    const rows=selected();
    const buttons=[['',`Весь курс · ${sum(groups,'size')}`],...streams.map(s=>[s,`Поток ${s} · ${sum(groups.filter(g=>g.stream===s),'size')}`]),['groups','По группам']];
    $('tabs').innerHTML=buttons.map(([k,t])=>`<button data-key="${k}" aria-pressed="${scope===k}">${t}</button>`).join('');
    const width=$('streams').clientWidth-30;
    const card=(title,list,body)=>`<section class="card"><div class="panel-head"><div><h2>${title}</h2><p class="panel-note">Групп: ${list.length} · студентов по спискам: ${sum(list,'size')}</p></div><div class="hero"><b>${sum(list,'received')} / ${sum(list,'size')}</b><span>отправок к численности</span></div></div>${body}</section>`;
    if(scope==='groups') $('streams').innerHTML=streams.map(s=>{
      const list=rows.filter(g=>g.stream===s);
      let cols=1;for(let k=list.length;k>=1;k--){if(list.length%k)continue;cols=Math.floor(((width-(k-1)*18)/k+3)/33);if(cols>=4)break;}
      return card(`Поток ${s}`,list,`<div class="groups">${list.map(g=>`<div class="group"><div class="group-head"><b>${g.name}</b><span>${g.received} / ${g.size}</span></div>${grid([g],cols)}</div>`).join('')}</div>`);
    }).join(''); else $('streams').innerHTML=card(scope?`Поток ${scope}`:'Весь курс',rows,grid(rows,Math.floor((width+3)/33)));
    function tr(label,list,cls) {
      const n=sum(list,'size'), r=sum(list,'received'), pct=Math.round(100*r/n);
      return `<tr class="${cls}"><td class="${cls==='grp'?'grp':''}">${label}</td><td class="num">${n}</td><td class="num"><span class="cell">${r}<span class="bar"><i style="width:${Math.min(100,pct)}%"></i></span><span class="pct">${pct}%</span></span></td><td class="num">${sum(list,'missing')}</td></tr>`;
    }
    $('summary').innerHTML='<thead><tr><th>Группа</th><th class="num">Студентов</th><th class="num">Отправки / численность</th><th class="num">Не хватает</th></tr></thead><tbody>'+streams.map(s=>{const list=rows.filter(g=>g.stream===s);return list.length?tr(`Поток ${s}`,list,'sub')+list.map(g=>tr(g.name,[g],'grp')).join(''):'';}).join('')+tr('Итого',rows,'total')+'</tbody>';
  }
  $('tabs').onclick=e=>{const b=e.target.closest('button');if(b){scope=b.dataset.key;render();$('tabs').querySelector('[aria-pressed=true]').focus();}};
  const tip=$('tip');
  for(const event of ['pointerover','focusin']) $('streams').addEventListener(event,e=>{const tile=e.target.closest('.tile');if(!tile)return;tip.textContent=tile.getAttribute('aria-label');tip.classList.add('show');const r=tile.getBoundingClientRect();tip.style.left=Math.max(8,Math.min(r.left,innerWidth-tip.offsetWidth-8))+'px';tip.style.top=Math.max(8,Math.min(r.bottom+4,innerHeight-tip.offsetHeight-8))+'px';});
  for(const event of ['pointerout','focusout']) $('streams').addEventListener(event,()=>tip.classList.remove('show'));

  let timer;addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(render,150);});render();
})();
