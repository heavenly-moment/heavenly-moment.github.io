{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
// Phrases écrites par le script, dans la langue de la page
const T={
fr:{jours:j=>j>1?` (encore ${j} jours)`:' (dernier jour)',lire:'Lire la vidéo',pause:'Mettre en pause',va:'Relancer le défilement',stop:'Arrêter le défilement',n:n=>t9.n(n),ote:'Retirer ',msg:(n,l,ou)=>`Bonjour,\n\nPourriez-vous me donner le prix de ${n>1?'ces soins':'ce soin'} ?\n${l}\n\nJe viendrais à ${ou}. Quand pouvez-vous me recevoir ?\n\nMerci d’avance`},
en:{jours:j=>j>1?` (${j} days left)`:' (last day)',lire:'Play video',pause:'Pause',va:'Resume scrolling',stop:'Stop scrolling',n:n=>n>1?`${n} treatments chosen`:'1 treatment chosen',ote:'Remove ',msg:(n,l,ou)=>`Hello,\n\nCould you give me the price of ${n>1?'these treatments':'this treatment'}?\n${l}\n\nI would come to ${ou}. When could you see me?\n\nThank you`},
ar:{jours:j=>j>1?` (الأيام المتبقية: ${j})`:' (اليوم الأخير)',lire:'تشغيل الفيديو',pause:'إيقاف مؤقت',va:'تشغيل الحركة',stop:'إيقاف الحركة',n:n=>`الخدمات المختارة: ${n}`,ote:'حذف ',msg:(n,l,ou)=>`مرحبًا،\n\nما هو سعر ${n>1?'هذه الخدمات':'هذه الخدمة'} من فضلكم؟\n${l}\n\nسآتي إلى ${ou}. متى يمكنكم استقبالي؟\n\nشكرًا لكم`}}, L=document.documentElement.lang, t9=T[L]||T.fr;
// Changer de langue garde la page et l'endroit où l'on était
$$('.langues a').forEach(a=>a.addEventListener('click',()=>{ const s=$$('main>section').findLastIndex(x=>x.getBoundingClientRect().top<innerHeight/2); try{sessionStorage.setItem('hm-place',s)}catch{} }));
try{ const s=sessionStorage.getItem('hm-place'); sessionStorage.removeItem('hm-place'); if(s>0)$$('main>section')[s]?.scrollIntoView({behavior:'instant'}) }catch{}
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const tete=$('.tete'), pose=()=>tete.classList.toggle('pose',scrollY>40); addEventListener('scroll',pose,{passive:true}); pose();
// Offre datée : retirée après son dernier jour
$$('[data-fin]').forEach(o=>{ if(new Date()>new Date(o.dataset.fin+'T23:59:59'))o.remove() });
// Jours restants avant la fin du pack
$$('[data-reste]').forEach(o=>{ const j=Math.ceil((new Date(o.dataset.reste+'T23:59:59')-new Date())/864e5); if(j>0){o.textContent=t9.jours(j);o.hidden=false} });
// Paroles qui se relaient dans l'ouverture
$$('[data-tour]').forEach(o=>{ const l=$$('.mot',o); let i=0; if(!l.length)return; o.classList.add('va'); l[0].classList.add('la'); if(calme||l.length<2)return; setInterval(()=>{ if(o.matches(':hover'))return; l[i].classList.remove('la'); i=(i+1)%l.length; l[i].classList.add('la') },6000) });
// Avis sous les adresses : un à la fois, très lentement ; le doigt ou la souris reprend la main
$$('.souffle').forEach(o=>{
  const n=o.children.length; if(n<2)return; const c=o.children[0].cloneNode(true); c.setAttribute('aria-hidden','true'); o.append(c);
  let vu=false,tenu=false,va=0,t,x0=null,s0=0; const L=()=>o.clientWidth;
  const glisse=(k,ms)=>{ cancelAnimationFrame(va); o.classList.add('libre'); const d=o.scrollLeft, f=k*L(), t0=performance.now();
    const pas=u=>{ const p=Math.max(0,Math.min(1,(u-t0)/ms)); o.scrollLeft=d+(f-d)*(.5-Math.cos(Math.PI*p)/2); if(p<1)va=requestAnimationFrame(pas); else{ if(k>=n)o.scrollLeft=0; va=0; o.classList.remove('libre') } }; va=requestAnimationFrame(pas) };
  // Chaque avis reste 4,5 s, puis glisse en 2,8 s, même si la souris est posée dessus ; tenir l'avis le retient
  const attend=(ms=7300)=>{ clearTimeout(t); t=setTimeout(()=>{ if(vu&&!tenu&&!arret&&!o.matches(':focus-visible'))glisse(Math.round(o.scrollLeft/L())+1,2800); attend() },ms) };
  $$('[data-souffle]',o.parentNode).forEach(b=>b.addEventListener('click',()=>{ const s=+b.dataset.souffle; let k=Math.round(o.scrollLeft/L()); cancelAnimationFrame(va); o.classList.add('libre'); if(k>=n&&s>0){o.scrollLeft-=n*L();k-=n} if(k<=0&&s<0){o.scrollLeft+=n*L();k+=n} glisse(k+s,calme?1:1100); attend(8500) }));
  const prend=()=>{ tenu=true; if(va){cancelAnimationFrame(va);va=0;o.classList.remove('libre')} }, rend=()=>{ tenu=false; attend() };
  o.addEventListener('touchstart',prend,{passive:true}); ['touchend','touchcancel'].forEach(e=>o.addEventListener(e,rend,{passive:true}));
  o.addEventListener('scrollend',()=>{ if(!va&&!tenu&&Math.round(o.scrollLeft/L())>=n)o.scrollTo({left:0,behavior:'instant'}) });
  o.addEventListener('pointerdown',e=>{ if(e.pointerType==='mouse'&&!e.button){prend();x0=e.clientX;s0=o.scrollLeft;o.classList.add('tire','libre')} });
  addEventListener('pointermove',e=>{ if(x0!==null)o.scrollLeft=s0-(e.clientX-x0) });
  addEventListener('pointerup',e=>{ if(x0===null)return; const m=e.clientX-x0; x0=null; o.classList.remove('tire'); glisse(Math.max(0,Math.min(n,Math.round(s0/L())+(Math.abs(m)>50?(m<0?1:-1):0))),700); rend() });
  new IntersectionObserver(e=>{const v=e.at(-1).isIntersecting; if(v&&!vu)attend(3500); vu=v},{threshold:.6}).observe(o);
});
// Vidéo muette : se charge et joue seulement quand elle est à l'écran
$$('.film').forEach(f=>{ const v=$('video',f), b=$('[data-film]',f); let voulu=!calme; const dit=()=>b.textContent=v.paused?t9.lire:t9.pause;
  v.addEventListener('play',dit); v.addEventListener('pause',dit); b.addEventListener('click',()=>{ voulu=v.paused; voulu?v.play().catch(()=>{}):v.pause() });
  new IntersectionObserver(e=>{ if(!e.at(-1).isIntersecting)v.pause(); else if(voulu)v.play().catch(()=>{}) },{threshold:.35}).observe(v) });
// Avis qui défilent : tout seuls, au doigt ou à la souris
let arret=calme; const stop=$('[data-pause]');
$$('.ruban').forEach(o=>{
  const n=o.children.length, souris=matchMedia('(hover:hover)').matches, bouge=()=>!arret&&!tenu&&!(souris&&o.matches(':hover'))&&!o.matches(':focus-visible'); let tenu=false,x0=null,s0=0,x,vu=false,h,r,doigt=false,av=0;
  // Trois copies à la suite : on part de celle du milieu, on peut donc glisser dans les deux sens sans butée
  const l=[...o.children]; for(let k=0;k<2;k++)l.forEach(c=>{ const d=c.cloneNode(true); d.setAttribute('aria-hidden','true'); o.append(d) });
  const tour=()=>o.children[n].offsetLeft-o.children[0].offsetLeft; milieu=s=>{const T=tour();return T?((s%T)+T)%T+T:s}; x=tour(); o.scrollLeft=x;
  new IntersectionObserver(e=>{vu=e[0].isIntersecting}).observe(o);
  const pas=t=>{ const dt=Math.min(50,t-av); av=t; if(vu&&bouge()){ x=milieu(x+o.dataset.sens*dt*.038); o.scrollLeft=x } else if(vu)x=o.scrollLeft; requestAnimationFrame(pas) }; requestAnimationFrame(pas);
  o.addEventListener('touchstart',()=>{tenu=doigt=true;clearTimeout(h)},{passive:true}); ['touchend','touchcancel'].forEach(e=>o.addEventListener(e,()=>{ doigt=false; clearTimeout(h); h=setTimeout(()=>tenu=false,2500) },{passive:true}));
  o.addEventListener('scroll',()=>{ clearTimeout(r); r=setTimeout(()=>{ if(doigt||x0!==null)return; const s=milieu(o.scrollLeft); if(Math.abs(s-o.scrollLeft)>2)o.scrollLeft=x=s },160) },{passive:true});
  o.addEventListener('pointerdown',e=>{ if(e.pointerType==='mouse'&&!e.button){x0=e.clientX;s0=o.scrollLeft;tenu=true;o.classList.add('tire')} });
  addEventListener('pointermove',e=>{ if(x0===null)return; o.scrollLeft=milieu(s0-(e.clientX-x0)) });
  addEventListener('pointerup',()=>{ if(x0===null)return; x0=null; tenu=false; o.classList.remove('tire') });
});
if(stop&&!calme){ stop.hidden=false; stop.addEventListener('click',()=>{ arret=!arret; stop.textContent=arret?t9.va:t9.stop }) }
// Composez votre moment : les soins touchés s'écrivent dans la demande, puis WhatsApp s'ouvre avec le message prêt
const dem=$('.demande');
if(dem){
  const cartes=$$('.carte'), liste=$('ul',dem), pleine=$('.pleine',dem), suivi=$('.suivi'), btn=$('.btn',dem), cle=b=>b.dataset.cle+('roi' in b.dataset?'|roi':'');
  let choix=[]; const lis=()=>{ try{choix=(JSON.parse(sessionStorage.getItem('hm-soins'))||[]).filter(k=>cartes.some(b=>cle(b)===k))}catch{} };
  const maj=()=>{
    try{sessionStorage.setItem('hm-soins',JSON.stringify(choix))}catch{}
    const n=choix.length, l=choix.map(k=>cartes.find(b=>cle(b)===k)), ou=$('input:checked',dem), tousRois=n&&l.every(b=>'roi' in b.dataset);
    cartes.forEach(b=>b.setAttribute('aria-pressed',choix.includes(cle(b)))); pleine.hidden=!n; if(n)$('.salles').classList.remove('invite'); $('.vide',dem).hidden=!!n; suivi.toggleAttribute('data-vide',!n); if(n)$('span',suivi).textContent=t9.n(n);
    liste.replaceChildren(...l.map(b=>{ const li=document.createElement('li'), s=document.createElement('span'), x=document.createElement('button'); s.textContent=b.dataset.soin;
      if('roi' in b.dataset){const m=document.createElement('small');m.textContent='Le Refuge des Rois';s.append(m)}
      x.type='button'; x.setAttribute('aria-label',t9.ote+b.dataset.soin); x.innerHTML='<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M1 1l12 12M13 1L1 13"/></svg>'; x.onclick=()=>{choix=choix.filter(k=>k!==cle(b));maj();(choix.length?$('button',liste):b).focus({preventScroll:true})}; li.append(s,x); return li }));
    const texte=t9.msg(n,l.map(b=>'• '+b.dataset.soin+(L==='fr'?'':` (${b.dataset.cle})`)+('roi' in b.dataset?' (Le Refuge des Rois)':'')).join('\n'),ou.value);
    btn.href=`https://wa.me/${tousRois?dem.dataset.roi:ou.dataset.wa}?text=${encodeURIComponent(texte)}` };
  cartes.forEach(b=>b.addEventListener('click',()=>{ const k=cle(b); choix=choix.includes(k)?choix.filter(o=>o!==k):[...choix,k]; maj() }));
  dem.addEventListener('change',maj); addEventListener('pageshow',e=>{ if(e.persisted){lis();maj()} }); lis(); maj();
  const salles=$('.salles'), signe=new IntersectionObserver(e=>{ if(e.at(-1).isIntersecting){signe.disconnect();if(!choix.length)salles.classList.add('invite')} },{threshold:1}); signe.observe($('.geste',salles));
  // La barre du bas s'efface quand la demande est à l'écran, et hors de la section
  let vue=false,zone=false; const range=()=>suivi.style.display=vue||!zone?'none':'';
  new IntersectionObserver(e=>{vue=e.at(-1).isIntersecting;range()},{rootMargin:'0px 0px -25% 0px'}).observe(dem); new IntersectionObserver(e=>{zone=e.at(-1).isIntersecting;range()}).observe($('.soins'));
}
// Avis : la suite du mur s'ouvre au clic
const suite=$('#suite');
if(suite){ const b=$('.plus button'); suite.hidden=true; b.hidden=false; b.addEventListener('click',()=>{ suite.hidden=false; b.hidden=true; const q=$('blockquote',suite); q.tabIndex=-1; q.focus({preventScroll:true}) }) }
// Photos en grand : flèches, clavier, doigt, souris
const d=$('dialog');
if(d){
  const r=$('.rail',d), n=$('[data-n]',d), k=r.children.length; let i=0,t,x0=null,s0=0;
  const va=(j,net)=>{ i=(j+k)%k; n.textContent=i+1; r.scrollTo({left:i*r.clientWidth,behavior:net||calme?'instant':'smooth'}) };
  const ferme=()=>{ d.close(); const b=$(`[data-voir="${i}"]`), c=b.getBoundingClientRect(); if(c.bottom<80||c.top>innerHeight-80)b.scrollIntoView({block:'center',behavior:'instant'}); b.focus({preventScroll:true}) };
  $$('[data-voir]').forEach(b=>b.addEventListener('click',()=>{ d.showModal(); va(+b.dataset.voir,true); r.focus({preventScroll:true}) }));
  $$('[data-va]',d).forEach(b=>b.addEventListener('click',()=>va(i+ +b.dataset.va)));
  $('.fermer',d).addEventListener('click',ferme); d.addEventListener('cancel',e=>{e.preventDefault();ferme()});
  d.addEventListener('keydown',e=>{ const s={ArrowLeft:-1,ArrowRight:1}[e.key]; if(s){e.preventDefault();va(i+s)} });
  r.addEventListener('scroll',()=>{ clearTimeout(t); t=setTimeout(()=>{ if(x0===null){i=Math.round(r.scrollLeft/r.clientWidth);n.textContent=i+1} },120) },{passive:true});
  r.addEventListener('pointerdown',e=>{ if(e.pointerType==='mouse'&&!e.button){x0=e.clientX;s0=r.scrollLeft} });
  addEventListener('pointermove',e=>{ if(x0===null)return; r.classList.add('tire'); r.scrollLeft=s0-(e.clientX-x0) });
  addEventListener('pointerup',e=>{ if(x0===null)return; const m=e.clientX-x0; x0=null; r.classList.remove('tire'); r.scrollLeft=s0-m; va(Math.max(0,Math.min(k-1,i+(Math.abs(m)>50?(m<0?1:-1):0)))) });
  addEventListener('resize',()=>d.open&&va(i,true)); r.addEventListener('dragstart',e=>e.preventDefault());
}
}
