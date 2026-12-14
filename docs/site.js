(() => {
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
  const es = document.documentElement.lang === 'es';
  const t = (en,sp) => es ? sp : en;
  const header = $('.masthead');
  const menu = $('#menu'), toggle = $('#menu-toggle');
  const nav = $$('#menu a');
  const sections = [...nav.map(a => $(a.hash)), $('#contact')];
  function openMenu(on) {
    menu.classList.toggle('open',on);
    toggle.setAttribute('aria-expanded',String(on));
  }
  toggle.onclick=()=>openMenu(!menu.classList.contains('open'));
  document.addEventListener('click',e=>{ if (!toggle.contains(e.target)) openMenu(false); });
  document.addEventListener('focusin',e=>{ if (!header.contains(e.target)) openMenu(false); });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && menu.classList.contains('open')) { openMenu(false); toggle.focus(); }
  });
  const targets=$$('.langs a');
  const syncNav=()=>{
    const active=sections.filter(section=>section.getBoundingClientRect().top<=header.offsetHeight+Math.min(innerHeight*.24,175)).pop() || sections[0];
    const current=(window.innerHeight+scrollY>=document.documentElement.scrollHeight-4)?(location.hash==='#teaching'?'teaching':'contact'):active.id;
    for(const a of nav){
      if(a.hash==='#'+current) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
    const showTalk= Math.abs($('#hemarai').getBoundingClientRect().top-header.offsetHeight)<130;
    const topic=$('.topic[aria-expanded=true]');
    for(const a of targets) a.hash=showTalk?'hemarai':current==='research'&&topic?topic.hash:current==='profile'?'':current;
  };
  window.addEventListener('scroll', syncNav, {passive:true});
  window.addEventListener('resize', syncNav);
  window.addEventListener('load', syncNav);

  // Topic links remain ordinary anchors in the static version.
  const cards=$$('.topic');
  const focusArea=key=>{
    for(const a of cards){
      const on=a.hash===key;
      a.setAttribute('aria-expanded',String(on));
      const panel=$(a.hash);
      panel.hidden=!on;
      const close=$('.panel-close',panel);
      close.hidden=false;
      close.onclick=()=>{ focusArea(''); history.replaceState(null,'','#research'); a.focus(); };
    }
    syncNav();
  };
  for (const card of cards){
    card.onclick=e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
      e.preventDefault();
      const close=card.getAttribute('aria-expanded')==='true';
      focusArea(close?'':card.hash);
      history.replaceState(null,'',close?'#research':card.hash);
      if(!close){
        const panel=$(card.hash);
        const top=card.getBoundingClientRect().top;
        if (matchMedia('(max-width:760px)').matches) panel.scrollIntoView({block:'start'});
        else if(panel.getBoundingClientRect().bottom>innerHeight || top<header.offsetHeight)
          card.scrollIntoView({block:'start'});
      }
    };
  }
  focusArea(location.hash);
  window.addEventListener('hashchange',()=>{ if(cards.some(c=>c.hash===location.hash))focusArea(location.hash); });

  // Keyboard, touch and select all operate on the same slide.
  const viewer=$('#viewer'), slide=$('#slide'), chooser=$('select',viewer);
  const num=chooser.options.length;
  let index=1;
  function show(n){
    index=Math.max(1,Math.min(n,num));
    chooser.value=String(index);
    slide.alt=chooser.selectedOptions[0].text;
    slide.src='assets/slides/'+String(index).padStart(2,'0')+'.webp';
    $('output',viewer).textContent=index+' / '+num;
    $('#prev').disabled=index===1;
    $('#next').disabled=index===num;
  }
  if(viewer.showModal){
    for(const trigger of $$('[data-open]')){
      trigger.hidden=false;
      trigger.onclick=e=>{ e.preventDefault(); show(index); viewer.showModal(); };
    }
  }
  $('#prev').onclick=()=>show(index-1);
  $('#next').onclick=()=>show(index+1);
  chooser.onchange=()=>show(+chooser.value);
  viewer.onkeydown=e=>{
    if(e.target===chooser||e.ctrlKey||e.altKey||e.metaKey)return;
    const keys={ArrowRight:index+1,ArrowLeft:index-1,PageDown:index+1,PageUp:index-1,Home:1,End:num};
    if(Object.hasOwn(keys,e.key)){ e.preventDefault(); show(keys[e.key]); }
  };
  let touch;
  slide.ontouchstart=e=>{touch=e.touches.length===1 ? e.touches[0]:null;};
  slide.ontouchend=e=>{
    if(!touch)return;
    const dx=e.changedTouches[0].clientX-touch.clientX;
    const dy=e.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.5) show(index-Math.sign(dx));
    touch=null;
  };
  for(const dialog of $$('dialog')){
    $('.close',dialog).onclick=()=>dialog.close();
    dialog.onclick=e=>{
      if(e.target!==dialog)return;
      const {top,right,bottom,left}=dialog.getBoundingClientRect();
      if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom) dialog.close();
    };
  }

  const search=$('input[type="search"]');
  const articles=$$('.paper');
  const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
  const catalog=articles.map(a=>norm(a.textContent+' '+$('h3 a',a).href));
  const picks=$('#selected'), all=$('#all'), more=$('#show-all');
  $('#paper-tools').hidden=false;
  function filter(selected){
    const words=norm(search.value.trim()).split(/\s+/);
    let count=0;
    for(const [i,paper] of articles.entries()){
      paper.hidden=selected?!paper.hasAttribute('data-pick'):!words.every(w=>catalog[i].includes(w));
      if(!paper.hidden) count++;
    }
    picks.setAttribute('aria-pressed',String(selected));
    all.setAttribute('aria-pressed',String(!selected));
    more.hidden=!selected;
    $('.no-results').hidden=!!count;
  }
  picks.onclick=()=>{search.value='';filter(true)};
  all.onclick=()=>{search.value='';filter(false)};
  more.onclick=()=>{all.click();$('#publications').scrollIntoView();all.focus({preventScroll:true});};
  search.oninput=()=>filter(false);
  $('.no-results button').onclick=()=>{all.click();search.focus();};
  filter(!search.value);

  let timer;
  async function copy(value,success,feedback){
    try{
      await navigator.clipboard.writeText(value);
      clearTimeout(timer);
      for(const n of [$('#notify'),$('#copy-feedback')]) n.textContent='';
      feedback.textContent=success;
      timer=setTimeout(()=>feedback.textContent='',2600);
    }catch{
      const dlg=$('#cite-dialog');
      dlg.setAttribute('aria-label',feedback.id==='copy-feedback'?t('Email address','Correo electrónico'):t('Citation','Referencia'));
      $('p',dlg).textContent=value;
      dlg.showModal();
      getSelection().selectAllChildren($('p',dlg));
      dlg.onclose=()=>{ $('p',dlg).textContent=''; };
    }
  }
  for(const p of articles){
    const btn=$('.cite',p);
    btn.hidden=false;
    const ref=$('h3 a',p);
    const citation=$('.authors',p).textContent+' ('+$('.year',p).textContent+'). '+ref.textContent.trim()+'. '+$('.journal',p).textContent+'. '+ref.href;
    btn.onclick=()=>copy(citation,t('Citation copied','Referencia copiada'),$('#notify'));
  }
  $('#copy').hidden=false;
  $('#copy').onclick=()=>{
    const domain=$('#domain').textContent.replaceAll(' [dot] ','.');
    const address=[$('#mailbox').textContent,domain].join('@');
    copy(address,t('Copied','Copiado'),$('#copy-feedback'));
  };
  syncNav();
})();
