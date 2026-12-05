/* Progressive enhancement shared by WordPress and the static preview. */
(() => {
 const cents = value => {
  if (typeof value !== 'string' || !/^\d{1,7}(\.\d{1,2})?$/.test(value)) return null;
  return Math.round(Number(value) * 100);
 };
 function estimateCost(rates, starts, minutes, firstYear) {
  if (![starts,minutes].every(n=>Number.isSafeInteger(n) && n>=0 && n<=100000)) return {error:'invalid'};
  const amounts = Object.fromEntries(Object.entries(rates).map(([key,value])=>[key,cents(value)]));
  const quantities = {admission:firstYear?1:0,annual:1,start:starts,minute:minutes};
  const missing = Object.keys(quantities).filter(key=>quantities[key]>0 && amounts[key]==null);
  if (missing.length) return {error:'missing',missing};
  return {totalCents:Object.entries(quantities).reduce((sum,[key,quantity])=>sum+quantity*(amounts[key]??0),0)};
 }
 if (typeof module!=='undefined') module.exports={estimateCost};
 if (typeof document==='undefined') return;
 const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

 document.querySelectorAll('.acgn-carousel, .is-style-acgn-swipe').forEach(track=>{
  const items=[...track.children].filter(e=>e.matches('figure'));
  if(items.length<2)return;
  track.tabIndex=0;track.setAttribute('role','region');track.setAttribute('aria-label','Bildergalerie – mit Wischen oder Pfeiltasten wechseln');
  const controls=document.createElement('div');controls.className='carousel-controls';
  const previous=document.createElement('button'),next=document.createElement('button'),status=document.createElement('span');
  previous.type=next.type='button';previous.textContent='Vorheriges Bild';next.textContent='Nächstes Bild';
  status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.setAttribute('aria-atomic','true');
  controls.append(previous,status,next);track.after(controls);
  const index=()=>{const left=track.getBoundingClientRect().left;return items.reduce((best,item,i)=>Math.abs(item.getBoundingClientRect().left-left)<Math.abs(items[best].getBoundingClientRect().left-left)?i:best,0);};
  const update=()=>{const i=index();status.textContent=`Bild ${i+1} von ${items.length}`;previous.disabled=i===0;next.disabled=i===items.length-1;};
  const move=direction=>{const target=items[Math.max(0,Math.min(items.length-1,index()+direction))];track.scrollTo({left:track.scrollLeft+target.getBoundingClientRect().left-track.getBoundingClientRect().left,behavior:reduce()?'instant':'smooth'});};
  previous.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
  track.addEventListener('keydown',event=>{if(event.target!==track)return;if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();move(event.key==='ArrowRight'?1:-1);}});
  let pending;track.addEventListener('scroll',()=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(update);},{passive:true});
  window.addEventListener('resize',update);update();
 });

 document.querySelectorAll('.club-archive').forEach(archive=>{
  const search=archive.querySelector('[data-archive-search]'),year=archive.querySelector('[data-archive-year]');
  const update=()=>{
   let count=0;const term=search.value.trim().toLocaleLowerCase('de');
   archive.querySelectorAll('.archive-year').forEach(group=>{
    let visible=0;group.querySelectorAll('.archive-entry').forEach(entry=>{const match=(!year.value||year.value===group.dataset.year)&&entry.textContent.toLocaleLowerCase('de').includes(term);entry.hidden=!match;if(match){visible++;count++;}});group.hidden=visible===0;
   });
   archive.querySelector('.archive-status').textContent=`${count} ${count===1?'Beitrag':'Beiträge'}`;
   archive.querySelector('.archive-no-results').hidden=count!==0;
  };
  search.addEventListener('input',update);year.addEventListener('change',update);
 });

 document.querySelectorAll('.acgn-cost-estimate').forEach(widget=>{
  const rates=Object.fromEntries([...widget.querySelectorAll('[data-fee]')].map(e=>[e.dataset.fee,e.dataset.rate]));
  const starts=widget.querySelector('[data-cost-starts]'),minutes=widget.querySelector('[data-cost-minutes]'),year=widget.querySelector('[data-cost-year]');
  const result=widget.querySelector('.cost-total');
  const update=()=>{
   const outcome=estimateCost(rates,starts.value===''?NaN:Number(starts.value),minutes.value===''?NaN:Number(minutes.value),year.value==='first');
   result.textContent=outcome.error==='invalid'?'Bitte ganze, nicht negative Planungswerte bis 100.000 eingeben.':outcome.error==='missing'?'Noch nicht berechenbar: Die benötigten Gebühren sind noch nicht freigegeben.':`Geschätzte Kosten: ${new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'}).format(outcome.totalCents/100)}`;
  };
  [starts,minutes].forEach(input=>input.addEventListener('input',update));year.addEventListener('change',update);update();
 });

 document.querySelectorAll('[data-weglide-src]').forEach(button=>button.addEventListener('click',()=>{
  const url=button.dataset.weglideSrc;
  if(!/^https:\/\/www\.weglide\.org\/embedded\/club\/[1-9]\d{0,8}\?bgcolor=ffffff$/.test(url))return;
  const iframe=document.createElement('iframe');iframe.title='Aktuelle Vereinsflüge auf WeGlide';iframe.src=url;iframe.loading='lazy';iframe.width='100%';iframe.height='650';iframe.referrerPolicy='strict-origin-when-cross-origin';
  button.parentElement.querySelector('.weglide-frame').append(iframe);button.hidden=true;
 }));
})();
