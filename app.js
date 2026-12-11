import { initPortfolioMotion, animateCounter, copyWithToast } from './animations/portfolio-motion.js';

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const escapeHTML = (value = '') => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const metricMarkup = value => { const match=String(value).match(/^(\d+)(.*)$/); return match?`data-counter="${match[1]}" data-suffix="${escapeHTML(match[2])}"`:''; };

async function loadContent() {
  try {
    const response = await fetch('./content.json');
    if (!response.ok) throw new Error(`Content request failed: ${response.status}`);
    const data = await response.json();
    applySeo(data.seo);
    renderNav(data.nav);
    renderHero(data.hero);
    renderAbout(data.about);
    renderSkills(data.skills);
    renderExperience(data.experience);
    renderProjects(data.projects);
    renderOpenSource(data.openSource, data.creative);
    renderContact(data.contact, data.footer);
    renderStructuredData(data);
    initTheme();
    initInteractions(data);
    initPortfolioMotion();
    requestAnimationFrame(() => document.body.classList.add('is-ready'));
  } catch (error) {
    console.error('Portfolio content could not be loaded.', error);
    document.body.classList.add('content-error');
  }
}

function applySeo(seo) {
  if (!seo) return;
  document.title = seo.title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', seo.description);
  const canonical = document.createElement('link'); canonical.rel = 'canonical'; canonical.href = seo.siteUrl; document.head.append(canonical);
  [['og:title',seo.title],['og:description',seo.description],['og:type','website'],['og:url',seo.siteUrl],['twitter:card','summary_large_image']].forEach(([name,value]) => {
    const meta = document.createElement('meta'); meta.setAttribute('property',name); meta.content=value; document.head.append(meta);
  });
}

function renderNav(nav) {
  $('#brand').innerHTML = `${escapeHTML(nav.brand)}<span>_</span>`;
  $('#navlinks').innerHTML = nav.links.map(link => `<a href="${escapeHTML(link.href)}">${escapeHTML(link.label)}</a>`).join('');
}

function sectionLabel(element, label) {
  if (!element || !label) return;
  const [index, ...text] = label.split(' / ');
  element.innerHTML = `<b>${escapeHTML(index)}</b><span>${escapeHTML(text.join(' / '))}</span>`;
}

function renderHero(hero) {
  if(hero.architectureImage) $('#heroGrid').style.setProperty('--hero-art',`url("${hero.architectureImage}")`);
  $('#heroEyebrow').textContent = hero.eyebrow;
  let headline = escapeHTML(hero.headline);
  (hero.headlineAccents || []).forEach(phrase => {
    const safePhrase = escapeHTML(phrase);
    headline = headline.replace(safePhrase, `<em>${safePhrase}</em>`);
  });
  $('#heroHeadline').innerHTML = headline;
  $('#heroSub').textContent = hero.subhead;
  $('#heroLocation').textContent = hero.location;
  for (const id of ['heroPrimaryCta','heroSecondaryCta']) {
    const link = $(`#${id}`), data = id === 'heroPrimaryCta' ? hero.primaryCta : hero.secondaryCta;
    link.textContent = data.label; link.href = data.href;
  }
  $('#statsRow').innerHTML = hero.stats.map((item,index) => `<div class="proof-item" data-reveal style="--reveal-delay:${index*60}ms"><span class="proof-value">${escapeHTML(item.value)}</span><span>${escapeHTML(item.label)}</span></div>`).join('');
  renderImpactTabs(hero.impactTabs || []);
}

function renderImpactTabs(tabs) {
  const tabGroup = $('#impactTabs');
  tabGroup.innerHTML = '<span class="tab-indicator" aria-hidden="true"></span>' + tabs.map((tab,index) => `<button class="tab-button" id="impact-tab-${escapeHTML(tab.id)}" type="button" role="tab" aria-selected="${index===0}" aria-controls="impactMetrics" tabindex="${index===0?0:-1}" data-tab="${escapeHTML(tab.id)}">${escapeHTML(tab.label)}</button>`).join('');
  if (tabs.length) activateImpact(tabs[0],0,false);
  tabGroup.addEventListener('click', event => {
    const button = event.target.closest('[role="tab"]'); if (!button) return;
    const index = tabs.findIndex(tab => tab.id === button.dataset.tab); if (index >= 0) activateImpact(tabs[index],index);
  });
  addTabKeyboard(tabGroup);
}

function activateImpact(tab,index,shouldAnimate=true) {
  const buttons = $$('#impactTabs [role="tab"]');
  buttons.forEach(button => { const selected=button.dataset.tab===tab.id; button.setAttribute('aria-selected',String(selected)); button.tabIndex=selected?0:-1; });
  $('#impactMetrics').setAttribute('aria-labelledby',`impact-tab-${tab.id}`);
  const image=$('#impactImage'); image.src=tab.image; image.alt=tab.alt;
  $('#impactIndex').textContent=`${String(index+1).padStart(2,'0')} / ${String(buttons.length).padStart(2,'0')}`;
  $('#impactMetrics').innerHTML=tab.metrics.map((metric,i)=>`<div class="impact-stat" style="--item-index:${i}"><span class="impact-number" data-counter="${Number(metric.value)}" data-suffix="${escapeHTML(metric.suffix)}">${Number(metric.value)}${escapeHTML(metric.suffix)}</span><span class="impact-label">${escapeHTML(metric.label)}</span><span class="impact-detail">${escapeHTML(metric.detail)}</span></div>`).join('');
  if(shouldAnimate) $$('#impactMetrics [data-counter]').forEach(counter => animateCounter(counter,Number(counter.dataset.counter),700));
  const group=$('#impactTabs'), active=$('[aria-selected="true"]',group), indicator=$('.tab-indicator',group);
  if (active && indicator) { indicator.style.width=`${active.offsetWidth}px`; indicator.style.transform=`translateX(${active.offsetLeft-indicator.offsetLeft}px)`; }
}

function renderAbout(about) {
  sectionLabel($('#aboutLabel'),about.sectionLabel);
  $('#aboutParagraphs').innerHTML=about.paragraphs.map(text=>`<p>${text}</p>`).join('');
  const glyph={star:'✳',diamond:'◇',triangle:'△'};
  $('#awardsList').innerHTML=about.awards.map(award=>`<div class="award-row"><span class="award-glyph" aria-hidden="true">${glyph[award.icon]||'✳'}</span><div><strong>${escapeHTML(award.title)}</strong><span>${escapeHTML(award.sub)}</span></div></div>`).join('');
  $('#educationBlock').innerHTML=`<span class="micro-label">EDUCATION & CERTIFICATIONS</span>${about.education.map(item=>`<div class="education-item"><strong>${escapeHTML(item.degree)}</strong><span>${escapeHTML(item.school)}</span></div>`).join('')}<div class="cert-list">${about.certifications.map(item=>`<span>${escapeHTML(item)}</span>`).join('')}</div>`;
}

function renderSkills(skills) {
  sectionLabel($('#skillsLabel'),skills.sectionLabel);
  $('#tagGroups').innerHTML=skills.groups.map((group,index)=>`<article class="skill-cluster" data-reveal style="--reveal-delay:${(index%4)*65}ms"><span class="skill-index">0${index+1}</span><h3>${escapeHTML(group.title)}</h3><div class="tag-pills">${group.tags.map(tag=>`<span>${escapeHTML(tag)}</span>`).join('')}</div></article>`).join('');
}

function renderExperience(experience) {
  sectionLabel($('#experienceLabel'),experience.sectionLabel);
  $('#experienceFilters').innerHTML=experience.filters.map((filter,index)=>`<button class="filter-chip" type="button" data-filter="${escapeHTML(filter.id)}" aria-pressed="${index===0}">${escapeHTML(filter.label)}</button>`).join('');
  $('#expRows').innerHTML=experience.roles.map((role,index)=>`<article class="timeline-item" data-domain="${escapeHTML(role.domain)}" data-reveal style="--reveal-delay:${(index%3)*65}ms"><div class="timeline-marker" aria-hidden="true"></div><div class="timeline-date">${escapeHTML(role.period)}</div><div class="timeline-main"><div class="timeline-title"><div><h3>${escapeHTML(role.role)}</h3><span>${escapeHTML(role.org)}</span></div><div class="timeline-metric"><strong ${metricMarkup(role.metricValue)}>${escapeHTML(role.metricValue)}</strong><small>${escapeHTML(role.metricLabel)}</small></div></div><p>${escapeHTML(role.context)}</p><details class="deep-dive"><summary>Architecture & impact</summary><div class="detail-copy"><p><b>Architecture</b> ${escapeHTML(role.architecture)}</p><p><b>Impact</b> ${escapeHTML(role.impact)}</p></div></details><div class="tag-pills small-tags">${role.tags.map(tag=>`<span>${escapeHTML(tag)}</span>`).join('')}</div></div></article>`).join('');
}

function renderProjects(projects) {
  sectionLabel($('#projectsLabel'),projects.sectionLabel);
  $('#projGrid').innerHTML=projects.items.map((project,index)=>`<article class="case-card spotlight-card" data-reveal style="--reveal-delay:${(index%4)*70}ms">${project.visual?`<div class="case-visual"><img src="${escapeHTML(project.visual)}" alt="${escapeHTML(project.title)} architecture illustration" loading="lazy" decoding="async" width="640" height="400"></div>`:''}<div class="case-top"><span>${escapeHTML(project.badge)}</span><span class="case-domain">${escapeHTML(project.domain)}</span></div><h3>${escapeHTML(project.title)}</h3><p class="case-context">${escapeHTML(project.context)}</p><div class="case-metrics">${project.metrics.map(metric=>`<div><strong ${metricMarkup(metric.value)}>${escapeHTML(metric.value)}</strong><span>${escapeHTML(metric.label)}</span></div>`).join('')}</div><details class="deep-dive"><summary>Architecture deep-dive <span aria-hidden="true">＋</span></summary><div class="detail-copy"><p><b>Architecture</b> ${escapeHTML(project.architecture)}</p><p><b>Impact</b> ${escapeHTML(project.impact)}</p></div></details><div class="tag-pills small-tags">${project.tags.map(tag=>`<span>${escapeHTML(tag)}</span>`).join('')}</div></article>`).join('');
}

function renderOpenSource(data,creative) {
  if(!data)return;
  sectionLabel($('#openSourceLabel'),data.sectionLabel);
  $('#ossArtwork').src=data.artwork||creative?.openSource||'';
  $('#packageCount').textContent=String(data.packages.length).padStart(2,'0');
  $('#packageTabs').innerHTML='<span class="tab-indicator" aria-hidden="true"></span>'+data.packages.map((pkg,index)=>`<button class="tab-button package-tab" id="package-tab-${index}" type="button" role="tab" aria-selected="${index===0}" aria-controls="packagePreview" tabindex="${index===0?0:-1}" data-package="${index}">${escapeHTML(pkg.name)}</button>`).join('');
  const renderPackage=index=>{
    const pkg=data.packages[index]; if(!pkg)return;
    $$('#packageTabs [role="tab"]').forEach((button,i)=>{button.setAttribute('aria-selected',String(i===index));button.tabIndex=i===index?0:-1;});
    $('#packagePreview').setAttribute('aria-labelledby',`package-tab-${index}`);
    $('#packagePreview').innerHTML=`<div class="preview-title"><span class="package-tag">${escapeHTML(pkg.tag)} · ${escapeHTML(pkg.license)}</span><a href="${escapeHTML(pkg.url)}" target="_blank" rel="noopener noreferrer">npm ↗</a></div><h3>${escapeHTML(pkg.name)}</h3><p>${escapeHTML(pkg.description)}</p><div class="install-line"><code>${escapeHTML(pkg.install)}</code><button class="copy-mini" type="button" data-copy="install">Copy install</button></div><div class="code-window"><div class="code-head"><span>example.ts</span><button class="copy-mini" type="button" data-copy="snippet">Copy snippet</button></div><pre><code>${highlightCode(pkg.snippet)}</code></pre></div>`;
    $('#packagePreview').dataset.install=pkg.install; $('#packagePreview').dataset.snippet=pkg.snippet;
    const group=$('#packageTabs'),active=$('[aria-selected="true"]',group),indicator=$('.tab-indicator',group);
    if(active&&indicator){indicator.style.width=`${active.offsetWidth}px`;indicator.style.transform=`translateX(${active.offsetLeft-indicator.offsetLeft}px)`;}
  };
  renderPackage(0);
  $('#packageTabs').addEventListener('click',event=>{const button=event.target.closest('[role="tab"]');if(button)renderPackage(Number(button.dataset.package));});
  $('#packageTabs').addEventListener('keydown',event=>handleTabKey(event,$$('#packageTabs [role="tab"]'),renderPackage));
  $('#packagePreview').addEventListener('click',event=>{const button=event.target.closest('[data-copy]');if(!button)return;const value=button.dataset.copy==='install'?$('#packagePreview').dataset.install:$('#packagePreview').dataset.snippet;copyText(value,button.dataset.copy==='install'?'Install command copied':'Code snippet copied');});
  $('#openSourceGrid').innerHTML=data.packages.map((pkg,index)=>`<a class="package-link-card" href="${escapeHTML(pkg.repo)}" target="_blank" rel="noopener noreferrer" data-reveal style="--reveal-delay:${(index%3)*60}ms"><span class="package-card-top"><span class="npm-mark">npm</span><span>${escapeHTML(pkg.tag)}</span></span><strong>${escapeHTML(pkg.name)}</strong><span>${escapeHTML(pkg.description)}</span><span class="package-card-foot">Explore source <b aria-hidden="true">↗</b></span></a>`).join('');
}

function highlightCode(code) {
  const escaped=escapeHTML(code);
  return escaped.replace(/("[^"\n]*"|'[^'\n]*')/g,'<span class="syntax-string">$1</span>').replace(/\b(const|let|await|for|of|if|return|new)\b/g,'<span class="syntax-keyword">$1</span>');
}

function renderContact(contact,footer) {
  $('#contactHeadline').textContent=contact.headline;$('#contactSub').textContent=contact.subline;
  $('#contactEmail').href=`mailto:${contact.email}`;$('#contactEmail').textContent=contact.email;
  $('#contactSocial').innerHTML=`<a href="tel:${escapeHTML(contact.phoneHref)}">${escapeHTML(contact.phone)}</a><a href="${escapeHTML(contact.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a><a href="${escapeHTML(contact.github)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>`;
  $('#footerNote').textContent=footer.note;
}

function renderStructuredData(data) {
  const script=document.createElement('script');script.type='application/ld+json';script.textContent=JSON.stringify({'@context':'https://schema.org','@type':'Person','name':'Tejas Kadam','jobTitle':'Lead Software Engineer','url':data.seo.siteUrl,'email':`mailto:${data.contact.email}`,'telephone':data.contact.phone,'sameAs':[data.contact.linkedin,data.contact.github],'knowsAbout':data.seo.keywords,'worksFor':{'@type':'Organization','name':'Reserve Bank Information Technology (ReBIT)'}});document.head.append(script);
}

function addTabKeyboard(group) {
  group.addEventListener('keydown',event=>handleTabKey(event,$$('[role="tab"]',group),index=>$$('[role="tab"]',group)[index]?.click()));
}
function handleTabKey(event,tabs,activate) {
  const current=tabs.indexOf(document.activeElement);if(current<0)return;
  let next=current;if(event.key==='ArrowRight')next=(current+1)%tabs.length;else if(event.key==='ArrowLeft')next=(current-1+tabs.length)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;
  event.preventDefault();tabs[next].focus();activate(next);
}
function initInteractions(data) {
  $('#experienceFilters').addEventListener('click',event=>{const button=event.target.closest('[data-filter]');if(!button)return;$$('[data-filter]',$('#experienceFilters')).forEach(item=>item.setAttribute('aria-pressed',String(item===button)));$$('.timeline-item').forEach(item=>{const visible=button.dataset.filter==='all'||item.dataset.domain.split(/\s+/).includes(button.dataset.filter);item.hidden=!visible;});});
  $('#copyEmail').addEventListener('click',()=>copyText(data.contact.email,'Email address copied'));
  $('#navCopyEmail').addEventListener('click',()=>copyText(data.contact.email,'Email address copied'));
  initScrollSpy();initAmbientSpotlight();
}
function copyText(text,label) { return copyWithToast(text,label); }
function initTheme() {
  const root=document.documentElement,button=$('#themeToggle');let saved='dark';try{saved=localStorage.getItem('portfolio-theme')||'dark';}catch{}
  root.dataset.theme=saved;button.setAttribute('aria-label',saved==='dark'?'Switch to light theme':'Switch to dark theme');
  button.addEventListener('click',()=>{const next=root.dataset.theme==='dark'?'light':'dark';root.dataset.theme=next;button.setAttribute('aria-label',next==='dark'?'Switch to light theme':'Switch to dark theme');try{localStorage.setItem('portfolio-theme',next);}catch{}});
}
function initScrollSpy() {
  if(!('IntersectionObserver'in window))return;const links=$$('#navlinks a');const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){links.forEach(link=>{if(link.hash===`#${entry.target.id}`)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});}}),{rootMargin:'-25% 0px -65% 0px'});
  links.forEach(link=>{const target=$(link.hash);if(target)observer.observe(target);});
}
function initAmbientSpotlight() {
  if(matchMedia('(pointer: coarse)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  let scheduled=false,lastEvent;window.addEventListener('pointermove',event=>{lastEvent=event;if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{document.documentElement.style.setProperty('--spot-x',`${lastEvent.clientX}px`);document.documentElement.style.setProperty('--spot-y',`${lastEvent.clientY}px`);scheduled=false;});},{passive:true});
}
loadContent();
