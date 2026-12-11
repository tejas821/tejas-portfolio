const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const reducedMotion = () => motionPreference.matches;

export function initPortfolioMotion() {
  initScrollProgress();
  initScrollReveals();
  initSpotlightCards();
  initMetricCounters();
  initTabSliders();
}

function initScrollProgress() {
  let bar=document.querySelector('.scroll-progress-bar');
  if(!bar){bar=document.createElement('div');bar.className='scroll-progress-bar';bar.setAttribute('aria-hidden','true');document.body.prepend(bar);}
  let pending=false;
  const update=()=>{const max=document.documentElement.scrollHeight-innerHeight;bar.style.transform=`scaleX(${max>0?Math.min(1,scrollY/max):0})`;pending=false;};
  addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(update);}},{passive:true});update();
}

function initScrollReveals() {
  const nodes=document.querySelectorAll('[data-reveal]');
  if(reducedMotion()||!('IntersectionObserver'in window)){nodes.forEach(node=>{node.classList.add('is-visible');node.style.willChange='auto';});return;}
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){const node=entry.target;node.classList.add('is-visible');node.addEventListener('transitionend',()=>{node.style.willChange='auto';},{once:true});observer.unobserve(node);}}),{threshold:.08});
  nodes.forEach((node,index)=>{if(!node.style.getPropertyValue('--reveal-delay'))node.style.setProperty('--reveal-delay',`${(index%4)*65}ms`);observer.observe(node);});
}

function initSpotlightCards() {
  if(reducedMotion()||matchMedia('(pointer: coarse)').matches)return;
  document.querySelectorAll('.spotlight-card').forEach(card=>card.addEventListener('pointermove',event=>{const rect=card.getBoundingClientRect();card.style.setProperty('--mouse-x',`${event.clientX-rect.left}px`);card.style.setProperty('--mouse-y',`${event.clientY-rect.top}px`);},{passive:true}));
}

export function animateCounter(element,target,duration=850) {
  if(!element||!Number.isFinite(Number(target)))return;
  const goal=Number(target),suffix=element.dataset.suffix||'',prefix=element.dataset.prefix||'';
  if(reducedMotion()){element.textContent=`${prefix}${goal}${suffix}`;return;}
  const start=performance.now();
  const step=now=>{const progress=Math.min(1,(now-start)/duration),ease=1-Math.pow(1-progress,3);element.textContent=`${prefix}${Math.round(goal*ease)}${suffix}`;if(progress<1)requestAnimationFrame(step);};
  requestAnimationFrame(step);
}

function initMetricCounters() {
  const counters=document.querySelectorAll('[data-counter]');
  if(!counters.length)return;
  const run=element=>animateCounter(element,Number(element.dataset.counter));
  if(reducedMotion()||!('IntersectionObserver'in window)){counters.forEach(run);return;}
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){run(entry.target);observer.unobserve(entry.target);}}),{threshold:.08});
  counters.forEach(element=>observer.observe(element));
}

function initTabSliders() {
  document.querySelectorAll('.tab-group').forEach(group=>{
    const indicator=group.querySelector('.tab-indicator');if(!indicator)return;
    const move=()=>{const active=group.querySelector('[aria-selected="true"]');if(active){indicator.style.width=`${active.offsetWidth}px`;indicator.style.transform=`translateX(${active.offsetLeft-indicator.offsetLeft}px)`;}};
    move();addEventListener('resize',move,{passive:true});
  });
}

export async function copyWithToast(text,label='Copied to clipboard') {
  let copied=false;
  try{await navigator.clipboard.writeText(text);copied=true;}catch{
    const field=document.createElement('textarea');field.value=text;field.setAttribute('readonly','');field.style.cssText='position:fixed;left:-9999px;top:0';document.body.append(field);field.select();copied=document.execCommand('copy');field.remove();
  }
  let toast=document.querySelector('.copy-toast');
  if(!toast){toast=document.createElement('div');toast.className='copy-toast';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');document.body.append(toast);}
  toast.textContent=copied?label:'Clipboard unavailable — please select and copy the text';toast.classList.add('is-shown');clearTimeout(toast._timer);toast._timer=setTimeout(()=>toast.classList.remove('is-shown'),2400);
  return copied;
}
