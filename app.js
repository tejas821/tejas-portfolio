async function loadContent() {
  const res = await fetch('content.json');
  const data = await res.json();
  const steps = [
    ['seo', () => applySeo(data.seo)],
    ['nav', () => renderNav(data.nav)],
    ['hero', () => renderHero(data.hero)],
    ['about', () => renderAbout(data.about)],
    ['skills', () => renderSkills(data.skills)],
    ['experience', () => renderExperience(data.experience)],
    ['projects', () => renderProjects(data.projects)],
    ['openSource', () => renderOpenSource(data.openSource)],
    ['contact', () => renderContact(data.contact, data.footer)],
    ['structuredData', () => renderStructuredData(data)]
  ];
  for (const [name, fn] of steps) {
    try { fn(); } catch (err) { console.error('Section failed to render:', name, err); }
  }
}

function applySeo(seo) {
  if (!seo) return;
  document.title = seo.title;
  setMeta('description', seo.description);
  setMeta('keywords', (seo.keywords || []).join(', '));
  setMeta('author', seo.author);
  setMetaProp('og:title', seo.title);
  setMetaProp('og:description', seo.description);
  setMetaProp('og:type', 'website');
  setMetaProp('og:url', seo.siteUrl);
  setMetaProp('twitter:card', 'summary_large_image');
  setMetaProp('twitter:title', seo.title);
  setMetaProp('twitter:description', seo.description);
  const canonical = document.createElement('link');
  canonical.rel = 'canonical';
  canonical.href = seo.siteUrl;
  document.head.appendChild(canonical);
}
function setMeta(name, content) {
  if (!content) return;
  const el = document.createElement('meta');
  el.name = name; el.content = content;
  document.head.appendChild(el);
}
function setMetaProp(prop, content) {
  if (!content) return;
  const el = document.createElement('meta');
  el.setAttribute('property', prop); el.content = content;
  document.head.appendChild(el);
}

function renderNav(nav) {
  document.getElementById('brand').innerHTML = nav.brand + '<span class="cursor">_</span>';
  const links = document.getElementById('navlinks');
  links.innerHTML = nav.links.map(l => `<a href="${l.href}">${l.label}</a>`).join('');
  document.getElementById('statusLabel').textContent = nav.statusLabel;
}

function renderHero(hero) {
  document.getElementById('heroEyebrow').innerHTML = '<b>role://</b> ' + hero.eyebrow;
  let headline = hero.headline;
  (hero.headlineAccents || []).forEach(a => {
    headline = headline.replace(a, `<em>${a}</em>`);
  });
  document.getElementById('heroHeadline').innerHTML = headline;
  document.getElementById('heroSub').textContent = hero.subhead;
  document.getElementById('heroPrimaryCta').textContent = hero.primaryCta.label;
  document.getElementById('heroPrimaryCta').href = hero.primaryCta.href;
  document.getElementById('heroSecondaryCta').textContent = hero.secondaryCta.label;
  document.getElementById('heroSecondaryCta').href = hero.secondaryCta.href;
  document.getElementById('avatarInitials').textContent = hero.avatarInitials;
  document.getElementById('avatarLoc').textContent = hero.location;
  document.getElementById('statsRow').innerHTML = hero.stats.map(s =>
    `<div class="card stat-card"><div class="n">${s.value}</div><div class="l">${s.label}</div></div>`
  ).join('');
}

function renderAbout(about) {
  document.getElementById('aboutLabel').innerHTML = '<b>' + about.sectionLabel.split(' / ')[0] + ' /</b> ' + about.sectionLabel.split(' / ')[1];
  document.getElementById('aboutParagraphs').innerHTML = about.paragraphs.map(p => `<p>${p}</p>`).join('');
  const icons = { star: '★', diamond: '◆', triangle: '▲' };
  document.getElementById('awardsList').innerHTML = about.awards.map(a => `
    <div class="award-row">
      <div class="award-icon">${icons[a.icon] || '●'}</div>
      <div><div class="award-title">${a.title}</div><div class="award-sub">${a.sub}</div></div>
    </div>`).join('');
}

function renderSkills(skills) {
  document.getElementById('skillsLabel').innerHTML = '<b>' + skills.sectionLabel.split(' / ')[0] + ' /</b> ' + skills.sectionLabel.split(' / ')[1];
  document.getElementById('chartTitle').textContent = skills.chartTitle;
  document.getElementById('chartSub').textContent = skills.chartSubtitle;
  document.getElementById('tagGroups').innerHTML = skills.groups.map(g => `
    <div class="tag-row">
      <div class="tag-row-title">${g.title.replace(/_/g, ' ')}</div>
      <div class="tag-pills">${g.tags.map(t => `<span class="pill">${t}</span>`).join('')}</div>
    </div>`).join('');

  document.getElementById('impactGrid').innerHTML = (skills.impact || []).map((item, index) => `
    <div class="impact-item" style="--impact-index:${index}">
      <span class="impact-value">${item.value}</span>
      <span class="impact-label">${item.label}</span>
      <span class="impact-detail">${item.detail}</span>
    </div>`).join('');
}

function renderExperience(experience) {
  document.getElementById('experienceLabel').innerHTML = '<b>' + experience.sectionLabel.split(' / ')[0] + ' /</b> ' + experience.sectionLabel.split(' / ')[1];
  document.getElementById('expRows').innerHTML = experience.roles.map(r => `
    <div class="exp-row">
      <div class="exp-date">${r.period}</div>
      <div><div class="exp-role">${r.role}</div><div class="exp-org">${r.org}</div>
        <div class="exp-desc">${r.description}</div></div>
      <div class="exp-metric"><div class="n">${r.metricValue}</div><div class="l">${r.metricLabel}</div></div>
    </div>`).join('');
}

function renderProjects(projects) {
  document.getElementById('projectsLabel').innerHTML = '<b>' + projects.sectionLabel.split(' / ')[0] + ' /</b> ' + projects.sectionLabel.split(' / ')[1];
  document.getElementById('projGrid').innerHTML = projects.items.map(p => `
    <div class="card proj-card">
      <span class="badge">${p.badge}</span>
      <h3>${p.title}</h3>
      <p>${p.description}</p>
      <div class="proj-foot">${p.metrics.map(m => `<div><div class="n">${m.value}</div><div class="l">${m.label}</div></div>`).join('')}</div>
    </div>`).join('');
}

function renderOpenSource(openSource) {
  if (!openSource) return;
  document.getElementById('openSourceLabel').innerHTML = '<b>' + openSource.sectionLabel.split(' / ')[0] + ' /</b> ' + openSource.sectionLabel.split(' / ')[1];
  document.getElementById('openSourceGrid').innerHTML = openSource.packages.map((pkg, index) => `
    <article class="card package-card" style="--package-index:${index}">
      <div class="package-topline"><span class="package-symbol">npm</span><span class="package-tag">${pkg.tag}</span></div>
      <h3>${pkg.name}</h3>
      <p>${pkg.description}</p>
      <div class="package-links">
        <a href="${pkg.url}" target="_blank" rel="noopener noreferrer">View on npm <span aria-hidden="true">↗</span></a>
        <a href="${pkg.repo}" target="_blank" rel="noopener noreferrer">Source <span aria-hidden="true">↗</span></a>
      </div>
    </article>`).join('');
}

function renderContact(contact, footer) {
  document.getElementById('contactHeadline').textContent = contact.headline;
  document.getElementById('contactSub').textContent = contact.subline;
  document.getElementById('contactSocial').innerHTML = `
    <div class="email-action">
      <a class="email-link" href="mailto:${contact.email}" aria-label="Email ${contact.email}">${contact.email}</a>
      <button class="copy-email" id="copyEmail" type="button" aria-label="Copy email address">Copy email</button>
      <span class="copy-feedback" id="copyFeedback" role="status" aria-live="polite"></span>
    </div>
    ${contact.phone ? `<a href="tel:${contact.phoneHref || contact.phone}">${contact.phone}</a>` : ''}
    <a href="${contact.linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
    <a href="${contact.github}" target="_blank" rel="noopener noreferrer">GitHub</a>
  `;
  document.getElementById('copyEmail').addEventListener('click', async () => {
    const feedback = document.getElementById('copyFeedback');
    try {
      await navigator.clipboard.writeText(contact.email);
      feedback.textContent = 'Email copied';
    } catch (error) {
      const input = document.createElement('textarea');
      input.value = contact.email;
      input.setAttribute('readonly', '');
      input.style.position = 'fixed'; input.style.opacity = '0';
      document.body.appendChild(input); input.select();
      const copied = document.execCommand('copy'); input.remove();
      feedback.textContent = copied ? 'Email copied' : 'Copy unavailable — select the address';
    }
    window.setTimeout(() => { feedback.textContent = ''; }, 3000);
  });
  document.getElementById('footerNote').textContent = footer.note;
}

function renderStructuredData(data) {
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Person",
    "name": "Tejas Kadam",
    "jobTitle": "Senior Software Engineer & Front-End Architect",
    "url": data.seo.siteUrl,
    "email": "mailto:" + data.contact.email,
    "telephone": data.contact.phone,
    "sameAs": [data.contact.linkedin, data.contact.github],
    "knowsAbout": data.seo.keywords,
    "worksFor": { "@type": "Organization", "name": "Reserve Bank Information Technology (ReBIT)" }
  });
  document.head.appendChild(script);
}

loadContent();
