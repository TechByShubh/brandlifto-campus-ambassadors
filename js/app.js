{
/* ============ helpers ============ */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const inr = n => Number(n).toLocaleString('en-IN');
const AVC = ['#FFC21A', '#9ef0ff', '#ffb3d4', '#ffc08a', '#c9b8ff', '#a8f0c6'];
const avc = s => AVC[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % AVC.length];
const initials = n => n.split(' ').map(w => w[0]).slice(0, 2).join('');
const dom = k => DOMAINS.find(d => d.key === k) || { name:'All domains', icon:'spark', hue:'#2340FF' };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const app = $('#app');

function toast(msg, icon){
  const t = $('#toast');
  t.innerHTML = '<i>' + ic(icon || 'check', 16) + '</i><span>' + esc(msg) + '</span>';
  t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2600);
}
window.burst = (x, y) => burst(x, y);
function burst(x, y){
  if (reduce) return;
  const cols = ['#2340FF', '#FFC21A', '#ff5fa2', '#3de1ff', '#ff7a1a'];
  for (let i = 0; i < 26; i++) {
    const d = document.createElement('i'); d.className = 'burst'; d.style.background = cols[i % 5];
    d.style.left = x + 'px'; d.style.top = y + 'px'; document.body.appendChild(d);
    const a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 160;
    d.animate([{ transform:'translate(0,0) rotate(0)', opacity:1 }, { transform:`translate(${Math.cos(a) * v}px,${Math.sin(a) * v + 120}px) rotate(${Math.random() * 720}deg)`, opacity:0 }], { duration:900 + Math.random() * 500, easing:'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => d.remove();
  }
}
function openModal(html, cls){
  const root = $('#modal-root');
  root.innerHTML = '<div class="scrim" data-close>' + '<div class="' + (cls || 'modal') + ' lg" role="dialog" aria-modal="true">' + html + '</div></div>';
  Glass.scan(root);
  const first = root.querySelector('input,button:not([data-close]),textarea'); if (first) setTimeout(() => first.focus(), 60);
  return root.firstChild;
}
function closeModal(){ $('#modal-root').innerHTML = ''; }
document.addEventListener('click', e => {
  if (e.target.matches('[data-close]') || e.target.closest('[data-x]')) closeModal();
});
addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); palette(); }
});

/* logo mark: a prism splitting a beam */
const arrow = '<svg class="lift" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2 12 L11 3" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M5 3 H11 V9" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const wordmark = '<span class="wm">Brand<b>Lifto' + arrow + '</b></span>';
const logo = (sub) => '<a class="logo" href="#home" aria-label="Brandlifto home">' + wordmark + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</a>';

/* the large prism illustration: a white beam in, a spectrum fan out */
function prismArt(cls){
  const cols = [70, 120, 170, 235, 300].map((h, i) => `<rect x="${250 + i * 66}" y="${360 - h}" width="50" height="${h + 60}" rx="14" fill="#fff" fill-opacity="${0.1 + i * 0.05}" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>`).join('');
  const sparks = [[220, 120], [560, 40], [470, 300], [300, 70]].map(p => `<path d="M${p[0]} ${p[1] - 12}l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#fff" fill-opacity=".85"/>`).join('');
  return '<svg class="' + (cls || 'prismart') + '" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + cols +
    '<path d="M215 330 L520 70" stroke="#FFC21A" stroke-width="26" stroke-linecap="round"/><path d="M405 70 H520 V185" fill="none" stroke="#FFC21A" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>' + sparks + '</svg>';
}
/* a printed-looking pattern for thumbnails, seeded so each card differs */
function thumbArt(seed){
  let s = seed * 9973 + 7, out = '';
  const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 6; i++) out += '<circle cx="' + (r() * 400) + '" cy="' + (r() * 250) + '" r="' + (30 + r() * 110) + '" fill="#fff" fill-opacity="' + (0.06 + r() * 0.14) + '"/>';
  for (let i = 0; i < 4; i++) out += '<path d="M' + (-20) + ' ' + (r() * 250) + ' Q 200 ' + (r() * 250) + ' 420 ' + (r() * 250) + '" stroke="#fff" stroke-opacity=".22" stroke-width="' + (2 + r() * 6) + '" fill="none"/>';
  return '<svg class="pt" viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + out + '</svg>';
}

/* ============ router ============ */
const ROUTES = {};
let cleanup = [];
function route(){
  const name = (location.hash || '#home').slice(1) || 'home';
  const key = name.startsWith('lesson') ? 'lesson' : name;
  const r = ROUTES[key] || ROUTES.home;
  cleanup.forEach(f => { try { f(); } catch (e) {} }); cleanup = [];
  if (window.Scenes) Scenes.disposeAll();
  closeModal();
  document.body.classList.toggle('portal', !!r.portal);
  document.body.classList.toggle('auth', key === 'apply' || key === 'login');
  app.innerHTML = r.portal ? shell(key, r) : r.render();
  document.title = (r.title ? r.title + ' · ' : '') + BRAND.name + ' Campus Ambassadors';
  if (r.portal) mountShell();
  r.mount && r.mount();
  paintMascots();
  Glass.scan(document);
  if (!r.keepScroll) scrollTo({ top:0, behavior:'instant' });
  if (!reduce) requestAnimationFrame(reveal);
}
/* entrances: parts of each section rise in, staggered, once; nothing on the first screen is ever hidden */
function reveal(){
  const groups = ['.band .head', '.route', '.stats', '.domains', '.rail', '.stairs', '.topn', '.leaguecols', '.podwrap', '.sorted', '.two', '.faq', '.final', '.g12', '.tgrid', '.courses', '.store', '.lbhead', '.adminkpis'];
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin:'0px 0px -8% 0px' });
  groups.forEach(sel => $$(sel).forEach(g => {
    const kids = g.matches('.sorted,.two,.faq,.final,.band .head,.podwrap') ? [...g.children] : [...g.children].slice(0, 12);
    kids.forEach((k, i) => {
      if (k.getBoundingClientRect().top < innerHeight * 0.95) { if (document.body.classList.contains('portal')) { k.classList.add('stagger'); k.style.setProperty('--d', i * 45 + 'ms'); } return; }
      k.classList.add('rv'); k.style.setProperty('--d', (i % 6) * 75 + 'ms'); io.observe(k);
    });
  }));
  cleanup.push(() => io.disconnect());
}
addEventListener('hashchange', () => {
  if (document.startViewTransition && !reduce) document.startViewTransition(route); else route();
});

/* ============ landing ============ */
ROUTES.home = {
  title:'',
  render(){
    const nav = ['Program', 'Domains', 'Rewards', 'Leaderboard', 'Academy', 'FAQ'];
    return `
<header class="topnav lg on-blue" id="topnav" data-lg-strength="1.1" data-lg-blur="4px">
  ${logo('Campus Ambassadors')}
  <nav class="links" aria-label="Sections">${nav.map(n => `<a href="#home" data-scroll="${n.toLowerCase()}">${n}</a>`).join('')}</nav>
  <div class="cta"><a class="btn btn-line btn-sm" href="#login">Sign in</a><a class="btn btn-lime btn-sm" href="#apply">Apply now</a></div>
  <button class="iconbtn burger" id="burger" aria-label="Open menu" aria-expanded="false">${ic('menu', 22)}</button>
</header>
<div id="sheet"></div>

<section class="hero" id="program-top">
  <div class="stage" id="hero3d" aria-label="Your ambassador pass, a 3D glass card you can drag and flip"></div>
  <div class="inner">
    <div class="copy">
            <h1>Lead your campus. Get rewarded.</h1>
      <p class="lede">The ${esc(BRAND.name)} ${esc(BRAND.program)} gives college students real tasks, short video lessons and a live leaderboard. Do the work, get paid, get hired, get seen.</p>
      <div class="row"><a class="btn btn-lime" href="#apply">Apply in 5 minutes ${ic('arrow', 18)}</a><a class="btn btn-glass lg lg-dark" href="#dashboard">See the dashboard</a></div>
      <div class="facts">
        <div class="fact lg lg-dark"><b>₹0</b><span>to apply, ever</span></div>
        <div class="fact lg lg-dark"><b>48 h</b><span>approval</span></div>
        <div class="fact lg lg-dark"><b>${esc(BRAND.closes.replace(' 2027', ''))}</b><span>applications close</span></div>
      </div>
    </div>
    <div class="hint lg lg-dark">${ic('spark', 16)} Drag the pass. Tap to flip it.</div>
  </div>
</section>

<div class="marquee" aria-hidden="true"><div class="track">${[0, 1].map(() => '<span>' + COLLEGES.map(esc).join('</span><span>') + '</span>').join('')}</div></div>

<section class="band" id="program"><div class="wrap">
  <div class="head"><h2 class="d2">From application to rewards in six stops.</h2><p>No guesswork. Every task tells you its points, every point shows on the leaderboard, and every milestone pays out within 7 working days.</p></div>
  <div class="route">${STEPS.map((s, i) => `<div class="stop"><div class="node">${ic(s.icon, 30)}</div><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></div>`).join('')}</div>
  <div class="stats" style="margin-top:clamp(40px,5vw,72px)">${STATS.map(s => `<div><b class="num" data-count="${s.v}" data-pre="${s.pre || ''}" data-suf="${s.s}">${s.pre || ''}${inr(s.v)}${s.s}</b><span>${esc(s.l)}</span></div>`).join('')}</div>
</div></section>

<section class="band" style="padding-top:0"><div class="wrap">
  <div class="head"><h2 class="d2">This is the work.</h2><p>Rooms full of students, a talk you give yourself, a hackathon you help fill. The leaderboard counts what happens offline too.</p></div>
  <div class="work">
    <figure class="ph big"><img src="assets/work-hackathon.jpg" alt="A lecture hall packed with students on laptops at a student hackathon" loading="lazy"><figcaption class="lg lg-dark"><b>Fill the hall</b><span>Special tasks pay up to 600 points for events you help run. Pictured: a student hackathon in New York.</span></figcaption></figure>
    <figure class="ph"><img src="assets/work-talk.jpg" alt="A student speaking at a podium beside a projected slide at a college seminar" loading="lazy"><figcaption class="lg lg-dark"><b>Give the talk</b><span>A 15-minute info session is worth 450 points. Pictured: a seminar at Hijli College, West Bengal.</span></figcaption></figure>
    <figure class="ph"><img src="assets/work-workshop.jpg" alt="Students seated in rows taking notes at a college workshop" loading="lazy"><figcaption class="lg lg-dark"><b>Bring your batch</b><span>Every classmate who signs up through your link adds 30 points. Pictured: a workshop at EH College, Udhagamandalam.</span></figcaption></figure>
  </div>
</div></section>

<section class="band" id="domains" style="background:var(--bg2)"><div class="wrap">
  <div class="head"><h2 class="d2">Pick the work you want on your CV.</h2><p>Choose one of six domains when you apply. Your tasks, lessons and mentors follow your choice, and you can switch once a season.</p></div>
  <div class="domains">${DOMAINS.map(d => `<article class="dom" style="--h:${d.hue}"><img class="mascot" data-mascot="${d.mascot}" alt="" width="200" height="200"><div class="glyph">${ic(d.icon, 26)}</div><div style="display:grid;gap:10px;margin-top:auto"><h3>${esc(d.name)}</h3><p>${esc(d.blurb)}</p></div><ul>${d.tasks.map(t => `<li>${esc(t)}</li>`).join('')}</ul></article>`).join('')}</div>
  <div class="quizcta"><img data-mascot="professor" alt=""><div><b>Not sure which one is you?</b><span class="muted">Three questions, twenty seconds.</span></div><button class="btn btn-ink" id="dq">Find my domain ${ic('arrow', 18)}</button></div>
</div></section>

<section class="band" id="academy"><div class="wrap">
  <div class="head"><h2 class="d2">Learn it in ten minutes.</h2>
    <div style="display:grid;gap:16px;justify-items:start"><p>The ${esc(BRAND.name)} Academy has short video lessons from people who do this for a living, each with a quiz and a task that puts it to work.</p><div class="railnav"><button class="iconbtn" style="border:1.5px solid var(--line2)" data-rail="-1" aria-label="Previous videos">${ic('chevL')}</button><button class="iconbtn" style="border:1.5px solid var(--line2)" data-rail="1" aria-label="Next videos">${ic('chev')}</button></div></div>
  </div>
  <div class="rail" id="vrail" tabindex="0" aria-label="Academy videos">${VIDEOS.map((v, i) => `<a class="vid" href="#lesson-${i}"><div class="thumb" style="--h:${v.hue};background:${v.hue}">${thumbArt(i + 3)}<span class="play lg lg-dark">${ic('play', 22)}</span><span class="len lg lg-dark">${esc(v.m)}</span></div><div class="meta"><span class="tiny">${esc(v.c)}</span><b>${esc(v.t)}</b></div></a>`).join('')}</div>
</div></section>

<section class="band" id="rewards" style="background:var(--bg2)"><div class="wrap">
  <div class="head"><h2 class="d2">Every referral moves you up a step.</h2><p>Milestones are guaranteed, not a lucky draw. Hit the number, get the reward. On top of that, the top of the leaderboard unlocks internships, stays and more.</p></div>
  <div class="stairs">${MILESTONES.map(m => `<div class="stair"><div class="at num">${m.at}<small>sign-ups</small></div><b>${esc(m.title)}</b><p>${esc(m.d)}</p></div>`).join('')}</div>
  <div class="calc" id="calcbox">
    <div class="cl"><h3 class="d3">How far could you go?</h3><p class="muted">Drag to set how many people sign up through your link this season.</p>
      <input type="range" id="calc" min="0" max="150" value="42" aria-label="Sign-ups through your link">
      <div class="cn"><b class="num" id="cn">42</b><span>sign-ups</span></div></div>
    <div class="cr"><div class="cv"><span>Cash milestones</span><b class="num" id="cc">₹1,200</b></div><div class="cv"><span>Points from referrals</span><b class="num" id="cp">1,260</b></div><div class="cv wide"><span>Unlocked</span><b id="cu"></b></div><div class="cv wide"><span>Next</span><b id="cx"></b></div><img class="cm" data-mascot="graduate" alt=""></div>
  </div>
  <div class="topn">${TOPN.map(t => `<div class="t"><h4>${esc(t.n)}</h4><ul>${t.perks.map(p => `<li>${ic('check', 16)}<span>${esc(p)}</span></li>`).join('')}</ul></div>`).join('')}</div>
</div></section>

<section class="band dark" id="leagues"><div class="wrap">
  <div class="head"><h2 class="d2" style="color:#fff">Only 1.25% reach Diamond.</h2><p>Leagues refresh every Monday from your rank among active ambassadors. Tap or hover a medal to spin it.</p></div>
  <div class="medals" id="medals3d" aria-hidden="true"></div>
  <div class="leaguecols">${LEAGUES.map(l => `<div><b style="color:${l.color}">${esc(l.name)}</b><span class="pct">${esc(l.pct)}</span><p>${esc(l.rule)}</p></div>`).join('')}</div>
</div></section>

<section class="band" id="leaderboard"><div class="wrap">
  <div class="head"><h2 class="d2">The leaderboard updates live.</h2><p>Points from approved tasks and verified referrals land within minutes. Filter by college, domain or this week.</p></div>
  <div class="podwrap">
    <div class="card" style="padding:26px"><div class="podium">${[1, 0, 2].map(i => { const b = BOARD[i]; return `<div class="pod"><div class="av" style="background:${avc(b[0])}">${initials(b[0])}</div><div><div class="name">${esc(b[0])}</div><div class="col">${esc(b[1])}</div></div><div class="pts">${inr(b[2])} pts</div><div class="block">${i + 1}</div></div>`; }).join('')}</div></div>
    <div class="card"><div class="list">${BOARD.slice(3, 9).map((b, i) => boardRow(b, i + 4)).join('')}</div><a class="btn btn-line btn-sm" style="margin-top:12px;width:100%" href="#leaderboard">Open the full leaderboard ${ic('arrow', 16)}</a></div>
  </div>
</div></section>

<section class="band" style="background:var(--bg2)"><div class="wrap sorted">
  <div style="display:grid;gap:18px;justify-items:start">
    <h2 class="d2">Your resume, sorted.</h2>
    <p class="lede">Finish the season and your profile turns into proof: the projects you shipped, the skills you used, and internship interviews with our partners. Live speaker sessions walk you through applying.</p>
    <a class="btn btn-ink" href="#profile">See a finished profile ${ic('arrow', 18)}</a>
  </div>
  <div class="resume">
    <div class="d3">Aanya Kapoor</div>
    ${[['Internships', 'Growth intern interview with Intrn partners', 'SORTED'], ['Projects', 'Ran a 7-day campaign: 42 sign-ups, 1,318 clicks', 'SORTED'], ['Skills', 'Copywriting, A/B tests, event hosting', 'SORTED'], ['Proof', 'Verified certificate with a QR link', 'SORTED']].map(r => `<div class="rl"><span class="tiny">${r[0]}</span><b>${esc(r[1])}</b><span class="stamp">${r[2]}</span></div>`).join('')}
  </div>
</div></section>

<section class="band"><div class="wrap two">
  <div style="display:grid;gap:14px;align-content:start">
    <h2 class="d3">Speaker sessions</h2>
    ${SESSIONS.slice(0, 3).map(sessRow).join('')}
  </div>
  <div style="display:grid;gap:14px;align-content:start">
    <h2 class="d3">Partner perks</h2>
    <div class="partners">${PARTNERS.map(p => `<div class="partner"><span class="pl">${esc(p.n)}</span><span class="tiny">${esc(p.k)}</span><span>${esc(p.p)}</span></div>`).join('')}</div>
  </div>
</div></section>

<section class="band" style="background:var(--bg2)"><div class="wrap">
  <div class="head"><h2 class="d2">What last season's ambassadors say.</h2><div style="display:grid;gap:14px;justify-items:start"><p>Five of last season's top ambassadors on what the programme changed. Sample stories in this preview.</p><div class="railnav"><button class="iconbtn" style="border:1.5px solid var(--line2)" data-rail2="-1" aria-label="Previous stories">${ic('chevL')}</button><button class="iconbtn" style="border:1.5px solid var(--line2)" data-rail2="1" aria-label="Next stories">${ic('chev')}</button></div></div></div>
  <div class="rail" id="srail" tabindex="0">${STORIES.map(s => `<figure class="story" style="margin:0"><q>${esc(s.q)}</q><figcaption class="by"><span class="av" style="background:${avc(s.n)}">${initials(s.n)}</span><span><b style="display:block">${esc(s.n)}</b><span class="tiny">${esc(s.r)} · ${esc(s.c)}</span></span></figcaption></figure>`).join('')}</div>
</div></section>

<section class="band" id="faq"><div class="wrap faq">
  <div style="display:grid;gap:14px;align-content:start"><h2 class="d2">Questions, answered.</h2><p class="muted">Still stuck? Write to <b>${esc(BRAND.email)}</b> and a real person replies within a day.</p></div>
  <div>${FAQ.map((f, i) => `<details class="qa" ${i === 0 ? 'open' : ''}><summary>${esc(f[0])}<span class="pm">${ic('plus', 18)}</span></summary><p>${esc(f[1])}</p></details>`).join('')}</div>
</div></section>

<section class="band" style="padding-top:0"><div class="wrap">
  <div class="final"><div style="display:grid;gap:26px;justify-items:start;position:relative;z-index:1"><h2 class="d2">Applications close <span class="nowrap">${esc(BRAND.closes.replace(' 2027', ''))}.</span></h2><p style="opacity:.88;max-width:44ch;margin-top:-10px">${esc(BRAND.season)} takes ambassadors from every college in India and abroad. Five minutes, free, reviewed in 48 hours.</p><div class="acts"><a class="btn btn-lime" href="#apply">Apply now ${ic('arrow', 18)}</a><a class="btn btn-glass lg lg-dark" href="#login">I already applied</a></div></div>${prismArt('prism')}</div>
</div></section>
${footer()}`;
  },
  mount(){
    const h = Scenes.hero($('#hero3d'));
    paintMascots();
    Scenes.medals($('#medals3d'), LEAGUES);
    const nav = $('#topnav'), hero = $('.hero');
    const onScroll = () => nav.classList.toggle('on-blue', scrollY < hero.offsetHeight - 70);
    const ids = ['program', 'domains', 'academy', 'rewards', 'leaderboard', 'faq'];
    const links = $$('.topnav .links a');
    const onScroll2 = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      document.documentElement.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
      let cur = '';
      ids.forEach(id => { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < innerHeight * 0.4) cur = id; });
      links.forEach(l => l.classList.toggle('on', l.dataset.scroll === cur));
    };
    addEventListener('scroll', onScroll, { passive:true }); onScroll();
    addEventListener('scroll', onScroll2, { passive:true }); onScroll2();
    cleanup.push(() => removeEventListener('scroll', onScroll2));
    cleanup.push(() => removeEventListener('scroll', onScroll));
    $$('[data-scroll]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = document.getElementById(a.dataset.scroll); if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); $('#sheet').innerHTML = ''; }));
    $('#burger').onclick = () => {
      const sh = $('#sheet'), open = !!sh.innerHTML;
      $('#burger').setAttribute('aria-expanded', String(!open));
      sh.innerHTML = open ? '' : `<nav class="sheetnav lg">${['Program', 'Domains', 'Rewards', 'Leaderboard', 'Academy', 'FAQ'].map(n => `<a href="#home" data-scroll="${n.toLowerCase()}">${n}</a>`).join('')}<a href="#login">Sign in</a></nav>`;
      Glass.scan(sh);
      $$('[data-scroll]', sh).forEach(a => a.addEventListener('click', e => { e.preventDefault(); sh.innerHTML = ''; document.getElementById(a.dataset.scroll).scrollIntoView({ behavior:'smooth' }); }));
    };
    railButtons('#vrail', '[data-rail]', 'rail');
    calculator(); $('#dq').onclick = domainQuiz; bindRSVP(); $('#adminbtn').onclick = adminPanel;
    if (!reduce && matchMedia('(pointer:fine)').matches) $$('.hero .btn, .final .btn').forEach(b => {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px,${(e.clientY - r.top - r.height / 2) * 0.28}px)`; });
      b.addEventListener('pointerleave', () => b.style.transform = '');
    });
    railButtons('#srail', '[data-rail2]', 'rail2');
    // count the stats up once they come into view
    const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); countUp(e.target); }), { threshold:.6 });
    $$('[data-count]').forEach(n => io.observe(n));
    cleanup.push(() => io.disconnect());
  }
};
/* mascot portraits are rendered once by three.js and reused as images */
function paintMascots(){
  const imgs = $$('img[data-mascot]'); if (!imgs.length || !window.Mascots) return;
  setTimeout(() => Mascots.portraits(Mascots.kinds, 560).then(p => imgs.forEach(i => { if (p[i.dataset.mascot]) { i.src = p[i.dataset.mascot]; i.classList.add('on'); } })), 60);
}
function railButtons(rail, sel, key){
  const r = $(rail);
  $$(sel).forEach(b => b.onclick = () => r.scrollBy({ left: Number(b.dataset[key]) * Math.min(r.clientWidth * .8, 700), behavior: reduce ? 'auto' : 'smooth' }));
  r.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); r.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * 360, behavior:'smooth' }); } });
}
function countUp(n){
  const end = Number(n.dataset.count), pre = n.dataset.pre, suf = n.dataset.suf;
  if (reduce) return;
  const t0 = performance.now();
  const f = t => { const p = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - p, 4); n.textContent = pre + inr(Math.round(end * e)) + suf; if (p < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}
function boardRow(b, rank, me){
  const d = b[3], cls = d > 0 ? 'up' : d < 0 ? 'down' : 'flat', sym = d > 0 ? '▲' + d : d < 0 ? '▼' + (-d) : '–';
  return `<div class="lrow${me ? ' me' : ''}"><span class="r">${rank}</span><span class="av" style="background:${avc(b[0])}">${initials(b[0])}</span><span class="who"><b>${esc(b[0])}</b><span>${esc(b[1])}</span></span><span class="p">${inr(b[2])}</span><span class="dlt ${cls}">${sym}</span></div>`;
}
function icsFor(s){
  const mon = { Dec:12, Jan:1 }[s.m] || 12, yr = mon === 12 ? 2026 : 2027;
  const m = s.time.match(/(\d+):(\d+)\s*(am|pm)/i); let hh = m ? +m[1] % 12 + (/pm/i.test(m[3]) ? 12 : 0) : 19, mm = m ? +m[2] : 0;
  const ist = new Date(Date.UTC(yr, mon - 1, +s.d, hh, mm) - 330 * 60000), end = new Date(ist.getTime() + 3600000);
  const f = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Brandlifto//Sessions//EN', 'BEGIN:VEVENT', 'UID:' + s.d + s.m + '@brandlifto.in', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(ist), 'DTEND:' + f(end), 'SUMMARY:' + s.t + ' (Brandlifto)', 'DESCRIPTION:With ' + s.who + ', ' + s.role, 'BEGIN:VALARM', 'TRIGGER:-PT1H', 'ACTION:DISPLAY', 'DESCRIPTION:Reminder', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}
function bindRSVP(){
  $$('[data-rsvp]').forEach(b => b.onclick = () => {
    const s = SESSIONS[+b.dataset.rsvp];
    if (s.live) { toast('Joining the live room…', 'radio'); return; }
    if (b.dataset.done) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([icsFor(s)], { type: 'text/calendar' })); a.download = 'brandlifto-session-' + s.d + s.m.toLowerCase() + '.ics'; document.body.appendChild(a); a.click(); a.remove(); toast('Calendar file saved', 'calendar'); return; }
    b.dataset.done = '1'; b.innerHTML = ic('calendar', 15) + ' Add to calendar'; b.className = 'btn btn-ink btn-sm'; toast('Registered. Seat saved for you.', 'check');
  });
}
function sessRow(s){
  return `<div class="sess${s.live ? ' live' : ''}"><div class="date"><b>${s.d}</b><span>${s.m}</span></div><div style="display:grid;gap:4px">${s.live ? '<span class="chip live" style="justify-self:start">Live now</span>' : `<span class="tiny">${s.day} · ${esc(s.time)} · ${esc(s.seats)}</span>`}<h4>${esc(s.t)}</h4><span class="tiny">${esc(s.who)}, ${esc(s.role)}</span></div><button class="btn ${s.live ? 'btn-ink' : 'btn-line'} btn-sm" data-rsvp="${SESSIONS.indexOf(s)}">${s.live ? 'Join' : 'Register'}</button></div>`;
}
function footer(){
  return `<footer class="site"><div class="cols">
    <div style="display:grid;gap:12px;align-content:start">${logo()}<p class="muted" style="max-width:36ch">A campus ambassador programme for students who want real work, real rewards and a profile that proves it.</p><div class="socials">${['instagram', 'linkedin', 'youtube', 'xlogo', 'whatsapp'].map(s => `<a href="#home" aria-label="${s}">${ic(s, 18)}</a>`).join('')}</div></div>
    <div><h5>Programme</h5><ul><li><a href="#apply">Apply</a></li><li><a href="#login">Sign in</a></li><li><a href="#leaderboard">Leaderboard</a></li><li><a href="#rewards">Rewards</a></li></ul></div>
    <div><h5>Learn</h5><ul><li><a href="#learn">Academy</a></li><li><a href="#sessions">Speaker sessions</a></li><li><a href="#tasks">Tasks</a></li><li><a href="#admin">Organiser console</a></li></ul></div>
    <div><h5>Contact</h5><ul><li>${esc(BRAND.email)}</li><li>${esc(BRAND.phone)}</li><li>Mon to Sat, 10 am to 7 pm</li></ul></div>
  </div><div class="bottom"><span>© 2026 ${esc(BRAND.name)}. Prototype: names, numbers, partners and people are sample content. Photos: “Spring 2013 hackNY Student Hackathon” by Matylda Czarnecka, CC BY-SA 2.0; “Tanmay Bir Lecturing, Hijli College” by Biswarup Ganguly, CC BY 3.0; “Students in Udhagamandalam EH College Workshop” by Thamizhpparithi Maari, CC BY-SA 3.0; all via Wikimedia Commons, shown with a colour treatment.</span><span>Privacy · Terms · Code of conduct</span><button class="adminbtn" id="adminbtn">${ic('shield', 16)} Admin</button></div></footer>`;
}

/* ============ apply ============ */
const form = { step:0, domain:'marketing', file:null, data:{} };
ROUTES.apply = {
  title:'Apply',
  render(){
    return `<div class="authpage">
      <aside class="side">${prismArt('prismart')}<div>${logo()}</div>
        <div style="display:grid;gap:14px;max-width:440px"><h1 class="d2">Five minutes now. Rewards all season.</h1><p style="opacity:.88">We review every application within 48 hours. Approved ambassadors get a personal dashboard and referral link by email.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><span class="chip lg lg-dark" style="color:#fff">${ic('check', 14)} Free</span><span class="chip lg lg-dark" style="color:#fff">${ic('clock', 14)} 48 h review</span><span class="chip lg lg-dark" style="color:#fff">${ic('award', 14)} Certificate</span></div></div>
        <div class="cast"><img data-mascot="graduate" alt=""><img data-mascot="student" alt=""><img data-mascot="professor" alt=""></div>
        <p class="small" style="opacity:.75">Already applied? <a href="#login" style="text-decoration:underline">Check your status</a></p>
      </aside>
      <main class="main"><div class="box" id="applybox"></div></main></div>`;
  },
  mount(){ drawApply(); paintMascots(); }
};
const APPLY_STEPS = ['About you', 'Your college', 'Your domain', 'Verify', 'Review'];
function drawApply(){
  const b = $('#applybox'), s = form.step, D = form.data;
  const v = k => esc(D[k] || '');
  const head = `<div style="display:grid;gap:12px"><a href="#home" class="btn btn-ghost btn-xs" style="justify-self:start;padding-left:4px">${ic('arrowL', 16)} Back to site</a><div class="stepper">${APPLY_STEPS.map((_, i) => `<i class="${i <= s ? 'on' : ''}"></i>`).join('')}</div><span class="tiny">Step ${s + 1} of 5 · ${APPLY_STEPS[s]}</span></div>`;
  let body = '';
  if (s === 0) body = `<h2 class="d3">Tell us about you</h2>
    <div class="grid2"><div class="field"><label for="f-first">First name</label><input class="input" id="f-first" autocomplete="given-name" value="${v('first')}" required></div><div class="field"><label for="f-last">Last name</label><input class="input" id="f-last" autocomplete="family-name" value="${v('last')}" required></div></div>
    <div class="field"><label for="f-email">Email</label><input class="input" id="f-email" type="email" autocomplete="email" value="${v('email')}" placeholder="you@college.edu" required></div>
    <div class="field"><label for="f-phone">WhatsApp number</label><input class="input" id="f-phone" type="tel" autocomplete="tel" value="${v('phone')}" placeholder="+91 55550 00000" required><span class="hint">Task reminders and payouts go here.</span></div>`;
  if (s === 1) body = `<h2 class="d3">Where do you study?</h2>
    <div class="field"><label for="f-college">College or university</label><input class="input" id="f-college" list="colleges" value="${v('college')}" placeholder="Start typing" required><datalist id="colleges">${COLLEGES.map(c => `<option value="${esc(c)}">`).join('')}</datalist></div>
    <div class="grid2"><div class="field"><label for="f-city">City</label><input class="input" id="f-city" value="${v('city')}" required></div><div class="field"><label for="f-year">Year</label><select class="input" id="f-year">${['1st year', '2nd year', '3rd year', '4th year', 'Postgraduate', 'Class 11 or 12'].map(y => `<option ${D.year === y ? 'selected' : ''}>${y}</option>`).join('')}</select></div></div>
    <div class="field"><label for="f-course">Course</label><input class="input" id="f-course" value="${v('course')}" placeholder="B.Tech CSE, BA Economics…"></div>`;
  if (s === 2) body = `<h2 class="d3">Pick your domain</h2><p class="muted">Your tasks and lessons follow this. You can switch once later.</p>
    <div class="choice">${DOMAINS.map(d => `<button type="button" style="--h:${d.hue}" aria-pressed="${form.domain === d.key}" data-dom="${d.key}"><span class="g">${ic(d.icon, 20)}</span><b>${esc(d.name)}</b></button>`).join('')}</div>
    <div class="field"><label for="f-why">Why you? <span class="tiny">(2 or 3 lines)</span></label><textarea class="input" id="f-why" placeholder="A club you run, a page you grew, an event you hosted…">${v('why')}</textarea></div>
    <div class="field"><label for="f-ig">Instagram or LinkedIn</label><input class="input" id="f-ig" value="${v('ig')}" placeholder="@handle or profile link"></div>`;
  if (s === 3) body = `<h2 class="d3">Verify you're a student</h2><p class="muted">Upload a photo of your college ID. Only the review team sees it, and it's deleted after approval.</p>
    <label class="drop" id="drop" for="f-id">${ic('upload', 30)}<b>${form.file ? esc(form.file) : 'Drop your ID here or browse'}</b><span class="tiny">${form.file ? 'Looks good. Tap to replace.' : 'JPG, PNG or PDF, up to 5 MB'}</span></label><input type="file" id="f-id" accept="image/*,.pdf" class="sr">
    <div class="field"><label for="f-ref">Referral code <span class="tiny">(optional)</span></label><input class="input" id="f-ref" value="${v('ref')}" placeholder="e.g. aanya-ka"></div>
    <label class="check"><input type="checkbox" id="f-agree" ${D.agree ? 'checked' : ''}> I agree to the ambassador code of conduct and the privacy policy.</label>`;
  if (s === 4) body = `<h2 class="d3">Check and submit</h2>
    <div class="review">${[['Name', (D.first || '') + ' ' + (D.last || '')], ['Email', D.email], ['WhatsApp', D.phone], ['College', D.college], ['City · year', (D.city || '') + ' · ' + (D.year || '1st year')], ['Domain', dom(form.domain).name], ['College ID', form.file || 'Not added']].map(r => `<div><span>${r[0]}</span><b>${esc(r[1] || '-')}</b></div>`).join('')}</div>`;
  if (s === 5) {
    b.innerHTML = `<div class="success"><div class="tick">${ic('check', 36)}</div><h2 class="d2">You're in the queue, ${esc(D.first || 'friend')}.</h2><p class="muted">We'll email <b>${esc(D.email || 'you')}</b> within 48 hours. Meanwhile, Ambassador 101 is open to everyone in the Academy.</p>
      <div class="review" style="width:100%"><div><span>Application</span><b class="mono">BL-27-${String(Math.floor(1000 + Math.random() * 8999))}</b></div><div><span>Status</span><b><span class="chip amber">Under review</span></b></div></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn btn-ink" href="#learn">Open the Academy ${ic('play', 16)}</a><a class="btn btn-line" href="#dashboard">Preview the dashboard</a></div></div>`;
    const r = $('.tick').getBoundingClientRect(); burst(r.left + 36, r.top + 36);
    return;
  }
  b.innerHTML = `<form id="af" novalidate style="display:grid;gap:18px">${head}${body}<p class="err" id="ferr" hidden></p>
    <div style="display:flex;justify-content:space-between;gap:10px">${s > 0 ? `<button type="button" class="btn btn-line" id="back">${ic('arrowL', 18)} Back</button>` : '<span></span>'}<button class="btn ${s === 4 ? 'btn-cobalt' : 'btn-ink'}" type="submit">${s === 4 ? 'Submit application' : 'Continue'} ${ic('arrow', 18)}</button></div></form>`;
  $$('[data-dom]').forEach(x => x.onclick = () => { form.domain = x.dataset.dom; $$('[data-dom]').forEach(y => y.setAttribute('aria-pressed', String(y === x))); });
  const fi = $('#f-id');
  if (fi) {
    const dp = $('#drop');
    fi.onchange = () => { if (fi.files[0]) { save(); form.file = fi.files[0].name; drawApply(); } };
    ['dragover', 'dragenter'].forEach(ev => dp.addEventListener(ev, e => { e.preventDefault(); dp.classList.add('over'); }));
    ['dragleave', 'drop'].forEach(ev => dp.addEventListener(ev, e => { e.preventDefault(); dp.classList.remove('over'); }));
    dp.addEventListener('drop', e => { const f = e.dataTransfer.files[0]; if (f) { save(); form.file = f.name; drawApply(); } });
  }
  const save = () => $$('#af input, #af select, #af textarea').forEach(i => { if (!i.id || i.type === 'file') return; D[i.id.slice(2)] = i.type === 'checkbox' ? i.checked : i.value.trim(); });
  if ($('#back')) $('#back').onclick = () => { save(); form.step--; drawApply(); };
  $('#af').onsubmit = e => {
    e.preventDefault(); save();
    const need = { 0:['first', 'last', 'email', 'phone'], 1:['college', 'city'], 2:['why'], 3:[] }[s] || [];
    const miss = need.filter(k => !D[k]);
    $$('#af .input').forEach(i => i.classList.toggle('bad', need.includes(i.id.slice(2)) && !D[i.id.slice(2)]));
    const err = $('#ferr');
    if (miss.length) { err.hidden = false; err.textContent = 'Please fill in the highlighted fields.'; return; }
    if (s === 0 && !/^\S+@\S+\.\S+$/.test(D.email)) { err.hidden = false; err.textContent = 'That email doesn\'t look right.'; $('#f-email').classList.add('bad'); return; }
    if (s === 0 && (D.phone.replace(/\D/g, '').length < 10)) { err.hidden = false; err.textContent = 'Enter a 10-digit WhatsApp number.'; $('#f-phone').classList.add('bad'); return; }
    if (s === 3 && !form.file) { err.hidden = false; err.textContent = 'Add a photo of your college ID so we can verify you.'; $('#drop').classList.add('bad'); return; }
    if (s === 3 && !D.agree) { err.hidden = false; err.textContent = 'Please accept the code of conduct to continue.'; return; }
    form.step++; drawApply();
  };
}

/* ============ login ============ */
ROUTES.login = {
  title:'Sign in',
  render(){
    return `<div class="authpage">
      <aside class="side">${prismArt('prismart')}<div>${logo()}</div>
        <div style="display:grid;gap:14px;max-width:440px"><h1 class="d2">Welcome back, ambassador.</h1><p style="opacity:.88">Your tasks, points and rank are waiting. You climbed 64 places this week.</p></div>
        <div class="cast"><img data-mascot="coder" alt=""><img data-mascot="graduate" alt=""><img data-mascot="designer" alt=""></div>
        <p class="small" style="opacity:.75">New here? <a href="#apply" style="text-decoration:underline">Apply to join</a></p>
      </aside>
      <main class="main"><div class="box" id="loginbox"></div></main></div>`;
  },
  mount(){ drawLogin(0); paintMascots(); }
};
function drawLogin(stage, email){
  const b = $('#loginbox');
  if (stage === 0) {
    b.innerHTML = `<a href="#home" class="btn btn-ghost btn-xs" style="justify-self:start;padding-left:4px">${ic('arrowL', 16)} Back to site</a><h2 class="d2">Sign in</h2><p class="muted">Use the email you applied with.</p>
      <a class="btn btn-line" href="#dashboard" style="width:100%">${googleG} Continue with Google</a>
      <div class="or">or get a one-time code</div>
      <form id="lf" style="display:grid;gap:14px" novalidate><div class="field"><label for="l-email">Email</label><input class="input" id="l-email" type="email" autocomplete="email" placeholder="you@college.edu"></div><p class="err" id="lerr" hidden>Enter the email you applied with.</p><button class="btn btn-ink" type="submit" style="width:100%">Send code ${ic('arrow', 18)}</button></form>
      <p class="tiny">Prototype: any email works and the code is shown on the next screen.</p>`;
    $('#lf').onsubmit = e => { e.preventDefault(); const v = $('#l-email').value.trim(); if (!/^\S+@\S+\.\S+$/.test(v)) { $('#lerr').hidden = false; $('#l-email').classList.add('bad'); return; } drawLogin(1, v); };
  } else {
    b.innerHTML = `<button class="btn btn-ghost btn-xs" style="justify-self:start;padding-left:4px" id="lback">${ic('arrowL', 16)} Use a different email</button><h2 class="d2">Check your inbox</h2><p class="muted">We sent a 6-digit code to <b>${esc(email)}</b>. For this prototype it's <b class="mono">271027</b>.</p>
      <form id="of" style="display:grid;gap:16px"><div class="otp">${[0, 1, 2, 3, 4, 5].map(i => `<input inputmode="numeric" maxlength="1" aria-label="Digit ${i + 1}" id="o${i}"${i ? '' : ' autocomplete="one-time-code"'}>`).join('')}</div><p class="err" id="oerr" hidden>That code isn't right. Try 271027.</p><button class="btn btn-ink" type="submit" style="width:100%">Verify and sign in</button></form>
      <button class="btn btn-ghost btn-sm" id="resend" style="justify-self:start">Resend code in <span id="cd">30</span>s</button>`;
    const ins = $$('.otp input');
    ins.forEach((inp, i) => {
      inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, '').slice(-1); if (inp.value && ins[i + 1]) ins[i + 1].focus(); if (ins.every(x => x.value)) $('#of').requestSubmit(); });
      inp.addEventListener('keydown', e => { if (e.key === 'Backspace' && !inp.value && ins[i - 1]) ins[i - 1].focus(); });
      inp.addEventListener('paste', e => { const t = (e.clipboardData.getData('text') || '').replace(/\D/g, ''); if (t.length >= 6) { e.preventDefault(); ins.forEach((x, k) => x.value = t[k]); $('#of').requestSubmit(); } });
    });
    ins[0].focus();
    $('#lback').onclick = () => drawLogin(0);
    $('#of').onsubmit = e => { e.preventDefault(); const code = ins.map(x => x.value).join(''); if (code === '271027') { location.hash = '#dashboard'; setTimeout(() => toast('Signed in. Welcome back, ' + ME.first + '.'), 300); } else { $('#oerr').hidden = false; ins.forEach(x => x.value = ''); ins[0].focus(); } };
    let n = 30; const t = setInterval(() => { n--; const c = $('#cd'); if (!c) return clearInterval(t); c.textContent = n; if (n <= 0) { clearInterval(t); $('#resend').textContent = 'Resend code'; } }, 1000);
    cleanup.push(() => clearInterval(t));
  }
}

/* ============ portal shell ============ */
const NAV = [
  ['dashboard', 'Home', 'grid'], ['tasks', 'Tasks', 'tasks', 'open'], ['projects', 'Projects', 'layers'], ['learn', 'Academy', 'play'], ['leaderboard', 'Leaderboard', 'trophy'],
  ['rewards', 'Rewards', 'gift'], ['sessions', 'Sessions', 'calendar'], ['profile', 'Profile', 'user']
];
function shell(key, r){
  const dock = [['dashboard', 'Home', 'grid'], ['tasks', 'Tasks', 'tasks'], ['learn', 'Learn', 'play'], ['leaderboard', 'Ranks', 'trophy'], ['rewards', 'Rewards', 'gift']];
  return `<div class="shell">
  <div class="side"><aside class="sidebar lg" data-lg-strength=".7">${logo()}
    <nav class="nav" aria-label="Portal">${NAV.map(n => `<a href="#${n[0]}" ${key === n[0] || (key === 'lesson' && n[0] === 'learn') ? 'aria-current="page"' : ''}>${ic(n[2], 20)}${n[1]}${n[3] ? `<span class="badge">${TASKS.filter(t => t.status === 'open').length}</span>` : ''}</a>`).join('')}
      <div class="sep"></div><a href="#admin" ${key === 'admin' ? 'aria-current="page"' : ''}>${ic('shield', 20)}Organiser console</a><a href="#home">${ic('logout', 20)}Sign out</a></nav>
    <a class="me" href="#profile"><span class="avatar">${ME.initials}</span><span style="min-width:0"><b style="display:block;font-size:14px">${esc(ME.first + ' ' + ME.last)}</b><span class="tiny">${esc(ME.league)} league · #${inr(ME.rank)}</span></span></a>
  </aside></div>
  <div class="main">
    <div class="topbar"><div class="tbar lg" data-lg-strength=".8">
      <h1>${esc(r.title)}</h1><span class="sp"></span>
      <button class="search" id="openpal">${ic('search', 18)}<span>Search or jump to…</span><kbd>Ctrl K</kbd></button>
      <a class="ptsbadge" href="#rewards" aria-label="${inr(ME.balance)} points to spend"><i>${ic('zap', 15)}</i><span class="num" id="ptsnum">${inr(ME.balance)}</span></a>
      <button class="iconbtn" id="bell" aria-label="Notifications">${ic('bell', 21)}<span class="dot"></span></button>
      <a class="iconbtn" href="#profile" aria-label="Profile" style="padding:0"><span class="avatar" style="width:36px;height:36px;font-size:12px">${ME.initials}</span></a>
    </div></div>
    <div class="content view" id="content">${r.render()}</div>
  </div>
  <nav class="dock lg" aria-label="Portal">${dock.map(n => `<a href="#${n[0]}" ${key === n[0] || (key === 'lesson' && n[0] === 'learn') ? 'aria-current="page"' : ''}>${ic(n[2], 21)}<span>${n[1]}</span></a>`).join('')}</nav>
</div>`;
}
function mountShell(){
  $('#bell').onclick = notifications;
  $('#openpal').onclick = palette;
}
function refreshPoints(){ const n = $('#ptsnum'); if (n) n.textContent = inr(ME.balance); }
function earn(n){ ME.points += n; ME.balance += n; ME.week += n; refreshPoints(); }
const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };

function notifications(){
  const root = $('#modal-root');
  root.innerHTML = `<div class="scrim" data-close style="background:rgba(6,8,25,.2)"></div><aside class="drawer lg" role="dialog" aria-label="Notifications"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><h3 class="d3">Notifications</h3><button class="iconbtn" data-x aria-label="Close">${ic('x')}</button></div>
    <div style="display:grid;gap:4px">${NOTES.map(n => `<a class="notif ${n.unread ? 'unread' : ''}" href="${n.h || '#dashboard'}"><span class="ni">${ic(n.icon, 19)}</span><span><b style="display:block;font-size:15px;line-height:1.35">${esc(n.t)}</b><span class="tiny">${esc(n.k)}</span></span>${n.unread ? '<span style="width:9px;height:9px;border-radius:50%;background:var(--cobalt)"></span>' : '<span></span>'}</a>`).join('')}</div>
    <button class="btn btn-line btn-sm" style="width:100%;margin-top:14px" id="markall">Mark all as read</button></aside>`;
  Glass.scan(root);
  $('#markall').onclick = () => { NOTES.forEach(n => n.unread = false); const d = $('#bell .dot'); if (d) d.remove(); closeModal(); toast('All caught up'); };
}
function palette(){
  const items = [...NAV.map(n => ({ t:n[1], k:'Go to', h:'#' + n[0], i:n[2] })), { t:'Organiser console', k:'Go to', h:'#admin', i:'shield' }, { t:'Copy my referral link', k:'Action', a:'copy', i:'link' }, { t:'Submit a task', k:'Action', h:'#tasks', i:'upload' }, { t:'Continue lesson: Writing captions', k:'Action', h:'#lesson-1', i:'play' }, { t:'Public website', k:'Go to', h:'#home', i:'home' }, { t:'Apply form', k:'Go to', h:'#apply', i:'file' }];
  const sc = openModal(`<input id="palq" placeholder="Search pages and actions" aria-label="Search"><div class="res" id="palr"></div>`, 'palette');
  let sel = 0;
  const draw = () => {
    const q = $('#palq').value.toLowerCase(), list = items.filter(x => x.t.toLowerCase().includes(q));
    sel = Math.min(sel, Math.max(0, list.length - 1));
    $('#palr').innerHTML = list.map((x, i) => `<a href="${x.h || '#'}" class="${i === sel ? 'sel' : ''}" data-i="${i}">${ic(x.i, 18)}<span style="flex:1">${esc(x.t)}</span><span class="tiny" style="color:inherit;opacity:.7">${x.k}</span></a>`).join('') || '<p class="muted" style="padding:14px">Nothing matches.</p>';
    $$('#palr a').forEach(a => a.onclick = e => { const x = list[a.dataset.i]; if (x.a === 'copy') { e.preventDefault(); copyLink(); } closeModal(); });
    return list;
  };
  draw();
  $('#palq').oninput = () => { sel = 0; draw(); };
  $('#palq').onkeydown = e => {
    const list = draw();
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % list.length; draw(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + list.length) % list.length; draw(); }
    if (e.key === 'Enter' && list[sel]) { e.preventDefault(); const x = list[sel]; closeModal(); if (x.a === 'copy') copyLink(); else location.hash = x.h; }
  };
  return sc;
}
function shareTo(k){
  const url = refURL(), text = 'I am a Brandlifto Campus Ambassador. Join free with my link and we both win:';
  const e = encodeURIComponent;
  const links = {
    whatsapp: 'https://wa.me/?text=' + e(text + ' ' + url),
    xlogo: 'https://twitter.com/intent/tweet?text=' + e(text) + '&url=' + e(url),
    linkedin: 'https://www.linkedin.com/sharing/share-offsite/?url=' + e(url),
    mail: 'mailto:?subject=' + e('Join the Brandlifto Campus Ambassador Program') + '&body=' + e(text + '\n' + url)
  };
  if (k === 'qr') return qrModal();
  if (k === 'instagram') { paintMascots(); return setTimeout(shareStory, 150); }
  if (navigator.share && matchMedia('(pointer:coarse)').matches && k !== 'mail') { navigator.share({ title: 'Brandlifto', text, url }).catch(() => {}); return; }
  const a = document.createElement('a'); a.href = links[k]; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
}
function copyLink(){
  const url = 'https://' + BRAND.site + '/r/' + ME.slug;
  const ok = () => toast('Referral link copied', 'link');
  try { navigator.clipboard.writeText(url).then(ok, ok); } catch (e) { ok(); }
}

/* ============ dashboard ============ */
ROUTES.dashboard = {
  title:'Home', portal:true,
  render(){
    const next = MILESTONES.find(m => m.at > ME.referrals) || MILESTONES[MILESTONES.length - 1];
    const prevAt = [...MILESTONES].reverse().find(m => m.at <= ME.referrals);
    const pct = Math.round((ME.referrals - (prevAt ? prevAt.at : 0)) / (next.at - (prevAt ? prevAt.at : 0)) * 100);
    const open = TASKS.filter(t => t.status === 'open' || t.status === 'progress').slice(0, 4);
    return `
<section class="welcome">${prismArt('prismart')}
  <div><span class="chip lg lg-dark" style="color:#fff">${ic('flame', 14)} ${ME.streak}-day streak</span><h2 style="margin-top:14px">${greeting()}, ${esc(ME.first)}. You're 8 sign-ups from your next ₹2,000.</h2><p>Two tasks close in the next 3 days. The weekly stand-up is live right now.</p></div>
  <div class="acts"><a class="btn btn-lime" href="#tasks">Do today's tasks ${ic('arrow', 18)}</a><button class="btn btn-glass lg lg-dark" id="copy1">${ic('link', 18)} Copy my link</button><button class="btn btn-glass lg lg-dark" id="chest1">${ic('gift', 18)} Daily chest</button><button class="btn btn-glass lg lg-dark" id="story1">${ic('share', 18)} Share my rank</button></div>
</section>
<div class="g12">
  ${[['Points earned', inr(ME.points), '+' + ME.week + ' this week', 'zap', 'up'], ['National rank', '#' + inr(ME.rank), '▲ ' + ME.rankDelta + ' places', 'trophy', 'up'], ['Verified sign-ups', ME.referrals, '+9 this week', 'users', 'up'], ['Link clicks', inr(ME.clicks), '3.2% convert', 'eye', 'flat']].map(k => `<div class="card s3 kpi"><span class="l"><span class="ico">${ic(k[3], 18)}</span>${k[0]}</span><span class="v num">${k[1]}</span><span class="d ${k[4]}">${k[2]}</span></div>`).join('')}

  <div class="card s8"><div class="ch"><h2>Your link, last 30 days</h2><div class="legend"><span><i style="background:var(--cobalt)"></i>Clicks</span><span><i style="background:var(--lime);outline:1.5px solid #0a0b14;outline-offset:-1.5px"></i>Sign-ups</span></div></div><div class="chart" id="chart"></div></div>
  <div class="card s4"><div class="ch"><h2>Referral link</h2><span class="chip green">${ic('check', 13)} Active</span></div>
    <div class="reflink"><code>${esc(BRAND.site)}/r/${esc(ME.slug)}</code><button class="btn btn-ink btn-xs" id="copy2">${ic('copy', 15)} Copy</button></div>
    <div class="sharerow">${['whatsapp', 'instagram', 'linkedin', 'xlogo', 'mail', 'qr'].map(s => `<button aria-label="Share via ${s}" data-share="${s}">${ic(s, 19)}</button>`).join('')}</div>
    <div style="margin-top:18px;display:grid;gap:8px"><div style="display:flex;justify-content:space-between;font-weight:600;font-size:14px"><span>Next: ${esc(next.title)}</span><span class="num">${ME.referrals}/${next.at}</span></div><div class="bar lime"><i style="width:${pct}%"></i></div><span class="tiny">${next.at - ME.referrals} more verified sign-ups to go.</span></div>
  </div>

  <div class="card s7"><div class="ch"><h2>Up next</h2><a class="btn btn-ghost btn-xs" href="#tasks">All tasks ${ic('chev', 14)}</a></div>
    ${open.map(t => taskRow(t)).join('')}
  </div>
  <div class="card s5"><div class="ch"><h2>League</h2><a class="btn btn-ghost btn-xs" href="#rewards">How leagues work</a></div>
    <div class="leaguecard"><div class="m3d" id="m3d"></div><div style="display:grid;gap:8px"><b class="d3" style="color:#c59a1e">Gold league</b><span class="muted small">You're in the top ${ME.percentile}% of active ambassadors. Diamond starts at the top 1.25%.</span><div class="bar"><i style="width:68%;background:#e7b53c"></i></div><span class="tiny">About ${inr(ME.nextLeague.pointsTo)} points to Diamond at the current pace.</span></div></div>
    <div class="ltrack">${LEAGUES.map(l => { const st = l.name === 'Gold' ? 'now' : ['Bronze', 'Silver'].includes(l.name) ? 'done' : ''; return `<span class="${st}" style="--c:${l.color}"><i>${st === 'done' ? ic('check', 13) : ''}</i>${l.name}</span>`; }).join('')}</div>
  </div>

  <div class="card s4"><div class="ch"><h2>Milestones</h2></div><div class="ladder">${MILESTONES.map(m => { const st = ME.referrals >= m.at ? 'done' : m === next ? 'next' : ''; return `<div class="lad ${st}"><span class="b">${m.at}</span><span><b>${esc(m.title)}</b><span class="tiny">${st === 'done' ? 'Unlocked' : st === 'next' ? (m.at - ME.referrals) + ' to go' : 'Locked'}</span></span>${st === 'done' ? `<span class="chip green">${ic('check', 13)}</span>` : st === 'next' ? '<span class="chip cobalt">Next</span>' : ic('lock', 16)}</div>`; }).join('')}</div></div>
  <div class="card s4"><div class="ch"><h2>Keep learning</h2><a class="btn btn-ghost btn-xs" href="#learn">Academy ${ic('chev', 14)}</a></div>
    <a class="vid" href="#lesson-1" style="width:100%;border:0"><div class="thumb" style="background:#FF7A1A;border-radius:20px">${thumbArt(4)}<span class="play lg lg-dark">${ic('play', 22)}</span><span class="len lg lg-dark">4:10 left</span></div><div class="meta" style="padding:12px 2px 0"><span class="tiny">Growth on ₹0 · lesson 6 of 8</span><b>Writing captions that get clicks</b></div></a>
  </div>
  <div class="card s4"><div class="ch"><h2>Activity</h2></div><div class="feed">${ACTIVITY.map(a => `<div><span><b>${esc(a.t)}</b><span class="tiny">${esc(a.k)} · ${esc(a.when)}</span></span><span class="mono up" style="font-weight:600">${esc(a.pts)}</span></div>`).join('')}</div></div>

  <div class="card s12"><div class="ch"><h2>People who joined through you</h2><span class="tiny">Showing 5 of ${ME.referrals}</span></div>
    <div class="scroll"><table class="table"><thead><tr><th>Student</th><th class="hide-sm">College</th><th>Status</th><th class="p">Joined</th></tr></thead><tbody>${REFERRED.map(r => `<tr><td><span class="person"><span class="av" style="background:${avc(r[0])}">${initials(r[0])}</span><b>${esc(r[0])}</b></span></td><td class="hide-sm muted">${esc(r[1])}</td><td><span class="chip ${r[2] === 'Verified' ? 'green' : 'amber'}">${r[2]}</span></td><td class="p">${r[3]}</td></tr>`).join('')}</tbody></table></div>
  </div>
</div>`;
  },
  mount(){
    drawChart($('#chart'));
    Scenes.medals($('#m3d'), [LEAGUES[2]], { tilt:true });
    $('#copy1').onclick = copyLink; $('#copy2').onclick = copyLink; $('#chest1').onclick = chest; $('#story1').onclick = () => { paintMascots(); setTimeout(shareStory, 150); };
    if (!reduce) $$('.kpi .v').forEach(v => { const txt = v.textContent, m = txt.match(/^(\D*)([\d,]+)(.*)$/); if (!m) return; const end = +m[2].replace(/,/g, ''), t0 = performance.now(); const f = t => { const p = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - p, 4); v.textContent = m[1] + inr(Math.round(end * e)) + m[3]; if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });
    tour();
    $$('[data-share]').forEach(b => b.onclick = () => shareTo(b.dataset.share));
    bindTaskOpeners();
  }
};
function taskRow(t){
  const d = dom(t.domain);
  return `<button class="task" data-task="${t.id}" style="--h:${d.hue}"><span class="g">${ic(d.icon, 22)}</span><span><b>${esc(t.title)}</b><span class="meta">${statusChip(t)}<span class="tiny">${dueText(t.due)}</span></span></span><span class="pts">+${t.pts}</span></button>`;
}
function dueText(d){ return d < 1 ? Math.round(d * 24) + ' h left' : d + ' days left'; }
function statusChip(t){
  return { open:'<span class="chip">' + esc(t.type) + '</span>', progress:'<span class="chip cobalt">In progress</span>', submitted:'<span class="chip amber">In review</span>', approved:'<span class="chip green">Approved</span>', rejected:'<span class="chip red">Needs changes</span>' }[t.status];
}
function drawChart(host){
  const draw = () => {
    const W = host.clientWidth, H = host.clientHeight, L = 34, R = 8, Tp = 10, B = 26;
    const maxC = Math.ceil(Math.max(...SERIES.map(s => s.clicks)) / 20) * 20, maxR = 4;
    const x = i => L + (W - L - R) * i / (SERIES.length - 1), y = v => Tp + (H - Tp - B) * (1 - v / maxC);
    const line = SERIES.map((s, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(s.clicks).toFixed(1)).join(' ');
    const area = line + ` L${x(SERIES.length - 1)} ${H - B} L${x(0)} ${H - B}Z`;
    const bw = Math.max(3, (W - L - R) / SERIES.length * 0.45);
    const bars = SERIES.map((s, i) => s.regs ? `<rect x="${(x(i) - bw / 2).toFixed(1)}" y="${(H - B - (H - Tp - B) * 0.45 * s.regs / maxR).toFixed(1)}" width="${bw.toFixed(1)}" height="${((H - Tp - B) * 0.45 * s.regs / maxR).toFixed(1)}" rx="2" fill="var(--lime)" stroke="#0a0b14" stroke-width="1"/>` : '').join('');
    const grid = [0, .5, 1].map(f => `<line x1="${L}" x2="${W - R}" y1="${y(maxC * f)}" y2="${y(maxC * f)}" stroke="var(--line)" stroke-dasharray="${f ? '3 4' : '0'}"/><text x="${L - 8}" y="${y(maxC * f) + 4}" text-anchor="end">${Math.round(maxC * f)}</text>`).join('');
    const ticks = [0, 7, 14, 21, 29].filter((_, k) => W > 520 || k % 2 === 0).map(i => `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${i === 29 ? 'Today' : (29 - i) + 'd ago'}</text>`).join('');
    const last = SERIES[SERIES.length - 1];
    host.innerHTML = `<svg viewBox="0 0 ${W} ${H}"><defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2340FF" stop-opacity=".12"/><stop offset="1" stop-color="#2340FF" stop-opacity=".12"/></linearGradient></defs>${grid}<path d="${area}" fill="url(#ag)"/>${bars}<path d="${line}" fill="none" stroke="var(--cobalt)" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${x(29)}" cy="${y(last.clicks)}" r="5" fill="var(--cobalt)" stroke="var(--card)" stroke-width="2.5"/><text x="${x(29) - 10}" y="${y(last.clicks) - 12}" text-anchor="end" style="font-weight:700;fill:var(--ink)">${last.clicks} clicks today</text>${ticks}</svg>`;
  };
  const ro = new ResizeObserver(draw); ro.observe(host); cleanup.push(() => ro.disconnect());
}
/* real, scannable QR codes (qrcode-generator) */
function qrMatrix(text){
  if (!window.qrcode) return null;
  const q = qrcode(0, 'M'); q.addData(text); q.make();
  const n = q.getModuleCount(), m = [];
  for (let r = 0; r < n; r++) { m.push([]); for (let c = 0; c < n; c++) m[r].push(q.isDark(r, c)); }
  return m;
}
function qrSVG(text){
  const m = qrMatrix(text); if (!m) return '';
  const n = m.length; let d = '';
  m.forEach((row, r) => row.forEach((on, c) => { if (on) d += `M${c + 4} ${r + 4}h1v1h-1z`; }));
  return `<svg viewBox="0 0 ${n + 8} ${n + 8}" shape-rendering="crispEdges" role="img" aria-label="QR code for ${esc(text)}"><rect width="${n + 8}" height="${n + 8}" fill="#fff"/><path d="${d}" fill="#0a0b14"/></svg>`;
}
function drawQR(g, text, x, y, size){
  const m = qrMatrix(text); if (!m) return;
  const n = m.length, cell = size / (n + 4);
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x, y, size, size, size * 0.06); g.fill();
  g.fillStyle = '#0a0b14';
  m.forEach((row, r) => row.forEach((on, c) => { if (on) g.fillRect(x + (c + 2) * cell, y + (r + 2) * cell, cell + 0.5, cell + 0.5); }));
}
const refURL = () => 'https://' + BRAND.site + '/r/' + ME.slug;
function download(canvas, name){
  canvas.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); toast('Saved ' + name, 'download'); }, 'image/png');
}
function qrModal(){
  openModal(`<div class="mh"><h3>Your referral QR</h3><button class="iconbtn" data-x aria-label="Close">${ic('x')}</button></div><div style="background:#fff;border-radius:24px;padding:14px;width:min(280px,100%);margin:0 auto">${qrSVG(refURL())}</div><p class="tiny" style="text-align:center;margin-top:12px">Scan to open ${esc(BRAND.site)}/r/${esc(ME.slug)}</p><button class="btn btn-ink" style="width:100%;margin-top:14px" id="qrdl">${ic('download', 18)} Download poster PNG</button>`);
  $('#qrdl').onclick = () => download(posterCanvas(), 'brandlifto-poster-' + ME.slug + '.png');
}
/* A3-ish notice-board poster with the referral QR */
function posterCanvas(){
  const W = 1240, H = 1754, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#2340FF'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#fff'; g.font = '700 64px Unbounded'; g.fillText('Brand', 90, 150); const bw = g.measureText('Brand').width; g.fillStyle = '#FFC21A'; g.fillText('Lifto', 90 + bw, 150);
  g.fillStyle = '#fff'; g.font = '700 118px Unbounded'; ['Lead your', 'campus.', 'Get', 'rewarded.'].forEach((l, i) => g.fillText(l, 90, 360 + i * 130));
  g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '500 40px "Instrument Sans"'; g.fillText('Free to join · real tasks · cash rewards · certificate', 90, 920);
  drawQR(g, refURL(), 90, 1010, 520);
  g.fillStyle = '#fff'; g.font = '700 46px Unbounded'; g.fillText('Scan to join', 660, 1120); g.fillText('with my link', 660, 1180);
  g.font = '500 34px "Instrument Sans"'; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText(BRAND.site + '/r/' + ME.slug, 660, 1250);
  g.fillText(ME.first + ' ' + ME.last + ' · ' + ME.college, 660, 1300);
  const im = $('img[data-mascot="graduate"].on'); if (im) g.drawImage(im, 700, 1330, 420, 420);
  return c;
}

/* ============ tasks ============ */
let taskFilter = 'All';
ROUTES.tasks = {
  title:'Tasks', portal:true,
  render(){
    const filters = ['All', 'Daily', 'Weekly', 'Special', 'In review', 'Done'];
    const earned = TASKS.filter(t => t.status === 'approved').reduce((a, t) => a + t.pts, 0);
    return `<div class="g12">
      <div class="card s4 kpi"><span class="l"><span class="ico">${ic('tasks', 18)}</span>Open tasks</span><span class="v num">${TASKS.filter(t => t.status === 'open').length}</span><span class="d muted">worth ${inr(TASKS.filter(t => t.status === 'open').reduce((a, t) => a + t.pts, 0))} points</span></div>
      <div class="card s4 kpi"><span class="l"><span class="ico">${ic('clock', 18)}</span>In review</span><span class="v num">${TASKS.filter(t => t.status === 'submitted').length}</span><span class="d muted">usually approved within 24 h</span></div>
      <div class="card s4 kpi"><span class="l"><span class="ico">${ic('check', 18)}</span>Completed this season</span><span class="v num">${ME.tasksDone}</span><span class="d up">+${ME.week} points this week</span></div>
    </div>
    <div class="toolbar"><div class="seg" role="group" aria-label="Filter tasks">${filters.map(f => `<button aria-pressed="${f === taskFilter}" data-f="${f}">${f}</button>`).join('')}</div><label class="sortsel"><span class="tiny">Sort</span><select class="input" id="tsort" aria-label="Sort tasks"><option value="due">Closing soon</option><option value="pts">Most points</option><option value="easy">Easiest first</option></select></label></div>
    <div class="tgrid" id="tgrid"></div>`;
  },
  mount(){ drawTasks(); $('#tsort').onchange = drawTasks; $$('[data-f]').forEach(b => b.onclick = () => { taskFilter = b.dataset.f; $$('[data-f]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); drawTasks(); }); }
};
function drawTasks(){
  const f = taskFilter;
  const srt = ($('#tsort') || {}).value || 'due', rank = { Easy:0, Medium:1, Hard:2 };
  const list = TASKS.filter(t => f === 'All' || t.type === f || (f === 'In review' && t.status === 'submitted') || (f === 'Done' && t.status === 'approved'))
    .slice().sort((a, b) => srt === 'pts' ? b.pts - a.pts : srt === 'easy' ? rank[a.diff] - rank[b.diff] || a.due - b.due : a.due - b.due);
  $('#tgrid').innerHTML = list.map(t => {
    const d = dom(t.domain);
    return `<button class="tcard" data-task="${t.id}" style="--h:${d.hue}"><div class="top"><span class="g">${ic(d.icon, 20)}</span>${statusChip(t)}</div><h3>${esc(t.title)}</h3><span class="tiny">${esc(d.name)} · ${esc(t.diff)} · proof: ${esc(t.proof)}</span>
      ${t.status === 'progress' ? `<div><div class="bar"><i style="width:${t.progress * 100}%"></i></div><span class="tiny">${Math.round(t.progress * 15)} of 15 sign-ups</span></div>` : ''}
      ${t.status === 'rejected' ? `<div class="fb"><b>Reviewer:</b> ${esc(t.feedback)}</div>` : ''}
      <div class="foot"><span class="ptsbig num">+${t.pts}<small>pts</small></span><span class="tiny nowrap">${ic('clock', 14, 'inl')} ${dueText(t.due)}</span></div></button>`;
  }).join('') || '<div class="card" style="grid-column:1/-1;text-align:center;padding:40px"><b>Nothing here yet.</b><p class="muted">Tasks you finish will show up in this tab.</p></div>';
  bindTaskOpeners();
}
function bindTaskOpeners(){ $$('[data-task]').forEach(b => b.onclick = () => taskModal(TASKS.find(t => t.id == b.dataset.task))); }
function taskModal(t){
  const d = dom(t.domain);
  const canSubmit = t.status === 'open' || t.status === 'rejected';
  openModal(`<div class="mh"><div style="display:grid;gap:10px"><div style="display:flex;gap:8px;flex-wrap:wrap">${statusChip(t)}<span class="chip">${esc(d.name)}</span><span class="chip">${dueText(t.due)}</span></div><h3>${esc(t.title)}</h3></div><button class="iconbtn" data-x aria-label="Close">${ic('x')}</button></div>
    <p class="muted">${esc(t.desc || t.d)}</p>
    <div style="display:flex;gap:18px;margin:18px 0;flex-wrap:wrap"><div><span class="tiny">Reward</span><div class="d3 num">+${t.pts} pts</div></div><div><span class="tiny">Difficulty</span><div class="d3">${esc(t.diff)}</div></div><div><span class="tiny">Proof</span><div class="d3" style="font-size:18px">${esc(t.proof)}</div></div></div>
    ${t.status === 'rejected' ? `<div class="tcard" style="cursor:default;box-shadow:none;padding:14px;margin-bottom:14px"><div class="fb"><b>Reviewer:</b> ${esc(t.feedback)}</div></div>` : ''}
    ${canSubmit ? `<form id="sf" style="display:grid;gap:14px"><div class="field"><label for="s-link">Link to your proof</label><input class="input" id="s-link" type="url" inputmode="url" placeholder="https://"></div>
      <label class="drop" for="s-file" id="sdrop" style="padding:18px">${ic('upload', 24)}<b id="sfn">Add screenshots or photos</b><span class="tiny">Up to 5 files</span></label><input id="s-file" type="file" multiple class="sr">
      <div class="field"><label for="s-note">Note for the reviewer <span class="tiny">(optional)</span></label><textarea class="input" id="s-note" style="min-height:80px"></textarea></div>
      <p class="err" id="serr" hidden>Add a link or at least one file.</p>
      <button class="btn btn-cobalt" type="submit">${t.status === 'rejected' ? 'Resubmit' : 'Submit for review'} ${ic('send', 17)}</button></form>`
      : t.status === 'progress' ? `<div class="bar"><i style="width:${t.progress * 100}%"></i></div><p class="tiny" style="margin-top:8px">Tracked automatically from your referral link. ${Math.round(t.progress * 15)} of 15 done.</p><button class="btn btn-ink" style="width:100%;margin-top:16px" id="m-copy">${ic('link', 17)} Copy my link</button>`
      : t.status === 'submitted' ? `<div class="review"><div><span>Submitted</span><b>Today, 6:12 pm</b></div><div><span>Status</span><b><span class="chip amber">Waiting for a reviewer</span></b></div></div>`
      : `<div class="review"><div><span>Approved</span><b>Yesterday</b></div><div><span>Points</span><b class="up">+${t.pts} added</b></div></div>`}`);
  const fi = $('#s-file'); if (fi) fi.onchange = () => { $('#sfn').textContent = fi.files.length + ' file' + (fi.files.length > 1 ? 's' : '') + ' added'; };
  const mc = $('#m-copy'); if (mc) mc.onclick = copyLink;
  const sf = $('#sf');
  if (sf) sf.onsubmit = e => {
    e.preventDefault();
    const lk = $('#s-link').value.trim();
    if (lk && !/^https?:\/\/\S+\.\S+/.test(lk)) { $('#serr').hidden = false; $('#serr').textContent = 'That link should start with https:// and point to your proof.'; $('#s-link').classList.add('bad'); return; }
    if (!lk && !(fi.files && fi.files.length)) { $('#serr').hidden = false; return; }
    t.status = 'submitted';
    const r = sf.querySelector('button[type=submit]').getBoundingClientRect(); burst(r.left + r.width / 2, r.top);
    closeModal(); toast('Submitted. A reviewer usually responds within 24 hours.');
    const y = scrollY; route(); scrollTo(0, y);
  };
}

/* ============ projects ============ */
ROUTES.projects = {
  title:'Projects', portal:true,
  render(){
    return `<div class="welcome">${prismArt('prismart')}<div><h2>Real projects, real teams.</h2><p>Join a team of ambassadors on work the programme actually ships. Finished projects go on your resume with a mentor's sign-off.</p></div><div class="acts"><button class="btn btn-lime" id="pitch">${ic('plus', 18)} Pitch a project</button></div></div>
    <div class="tgrid">${PROJECTS.map((p, i) => { const d = dom(p.dom), full = p.status === 'Full'; return `<article class="tcard" style="--h:${d.hue};cursor:default"><div class="top"><span class="g">${ic(d.icon, 20)}</span><span class="chip ${full ? '' : p.status === 'Open' ? 'green' : 'amber'}">${p.status}</span></div><h3>${esc(p.t)}</h3><span class="tiny">${esc(d.name)} · ${p.weeks} weeks · mentor ${esc(p.mentor)}</span><div style="display:flex;gap:6px;flex-wrap:wrap">${p.skills.map(k => `<span class="chip">${esc(k)}</span>`).join('')}</div><div class="review" style="font-size:14px"><div style="grid-template-columns:70px 1fr"><span>Team</span><b>${esc(p.team)}</b></div><div style="grid-template-columns:70px 1fr"><span>Reward</span><b>${esc(p.reward)}</b></div></div><div class="foot"><span class="tiny">Apply by 20 Dec</span><button class="btn ${full ? 'btn-line' : 'btn-ink'} btn-sm" data-join="${i}" ${full ? 'disabled style="opacity:.55;cursor:not-allowed"' : ''}>${full ? 'Team full' : 'Request to join'}</button></div></article>`; }).join('')}</div>`;
  },
  mount(){
    $$('[data-join]').forEach(b => b.onclick = () => {
      const p = PROJECTS[b.dataset.join];
      openModal(`<div class="mh"><h3>Join “${esc(p.t)}”</h3><button class="iconbtn" data-x aria-label="Close">${ic('x')}</button></div><form id="jf" style="display:grid;gap:14px"><div class="field"><label for="j-why">What will you bring?</label><textarea class="input" id="j-why" placeholder="One or two lines and a link to your work"></textarea></div><div class="field"><label for="j-hrs">Hours per week</label><select class="input" id="j-hrs"><option>3 to 5</option><option>5 to 8</option><option>8+</option></select></div><p class="err" id="jerr" hidden>Tell the mentor a little about you first.</p><button class="btn btn-cobalt" type="submit">Send request ${ic('send', 17)}</button></form>`);
      $('#jf').onsubmit = e => { e.preventDefault(); if (!$('#j-why').value.trim()) { $('#jerr').hidden = false; return; } closeModal(); b.textContent = 'Requested'; b.disabled = true; toast(p.mentor + ' will reply within 2 days', 'send'); };
    });
    $('#pitch').onclick = () => toast('Opens the project pitch form', 'plus');
  }
};

/* ============ academy ============ */
ROUTES.learn = {
  title:'Academy', portal:true,
  render(){
    const done = COURSES.reduce((a, c) => a + c.done, 0), all = COURSES.reduce((a, c) => a + c.lessons, 0);
    return `<div class="g12">
      <a class="card s8" href="#lesson-1" style="display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:20px;align-items:center;padding:16px">
        <div class="thumb" style="border-radius:22px;overflow:hidden;position:relative;aspect-ratio:16/10;background:#FF7A1A;color:#fff">${thumbArt(4)}<span class="play lg lg-dark" style="position:absolute;left:18px;bottom:18px;width:56px;height:56px;border-radius:50%;display:grid;place-items:center">${ic('play', 24)}</span></div>
        <div style="display:grid;gap:10px;align-content:center"><span class="chip cobalt" style="justify-self:start">Continue · 4:10 left</span><h2 class="d3">Writing captions that get clicks</h2><span class="muted small">Growth marketing on a ₹0 budget · lesson 6 of 8</span><div class="bar"><i style="width:56%"></i></div></div>
      </a>
      <div class="card s4" style="display:flex;gap:18px;align-items:center"><div class="ring" style="--p:${Math.round(done / all * 100)}"><div><b>${Math.round(done / all * 100)}%</b><span class="tiny">of the Academy</span></div></div><div style="display:grid;gap:6px"><b>${done} of ${all} lessons</b><span class="muted small">${ME.hours} hours watched. Each finished course adds 100 points and a badge.</span></div></div>
    </div>
    <div class="toolbar"><h2 class="d3">Courses</h2><div class="seg" role="group" aria-label="Domain">${['All', 'Mine', 'Not started'].map((f, i) => `<button aria-pressed="${i === 0}" data-cf="${f}">${f}</button>`).join('')}</div></div>
    <div class="courses" id="clist"></div>`;
  },
  mount(){
    const draw = f => {
      $('#clist').innerHTML = COURSES.filter(c => f === 'All' || (f === 'Mine' && (c.domain === 'marketing' || c.domain === 'all')) || (f === 'Not started' && !c.done)).map((c, i) => {
        const p = Math.round(c.done / c.lessons * 100);
        return `<a class="course" href="#lesson-${i}"><div class="art" style="background:${c.hue}">${thumbArt(i + 11)}<span class="chip lg lg-dark" style="color:#fff">${c.lessons} lessons · ${c.mins} min</span></div><div class="body"><h3>${esc(c.title)}</h3><span class="tiny">${esc(c.by)}</span><div class="bar"><i style="width:${p}%;background:${c.hue}"></i></div><span class="tiny">${p === 100 ? 'Completed · certificate earned' : p ? p + '% done' : 'Not started'}</span></div></a>`;
      }).join('');
      Glass.scan($('#clist'));
    };
    draw('All');
    $$('[data-cf]').forEach(b => b.onclick = () => { $$('[data-cf]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); draw(b.dataset.cf); });
  }
};

ROUTES.lesson = {
  title:'Lesson', portal:true,
  render(){
    const L = LESSON;
    return `<div class="player">
      <div style="display:grid;gap:18px;min-width:0">
        <div class="screen" id="screen">
          <svg class="scene" id="scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"></svg>
          <div class="cap" id="cap"></div>
          <button class="bigplay lg lg-dark" id="bigplay" aria-label="Play">${ic('play', 34)}</button>
          <div class="controls lg lg-dark" data-lg-strength=".6">
            <button class="iconbtn" id="pp" aria-label="Play">${ic('play', 20)}</button>
            <span class="time num" id="tm">0:00 / ${L.mins}</span>
            <div class="scrub" id="scrub" role="slider" tabindex="0" aria-label="Seek" aria-valuemin="0" aria-valuemax="${L.secs}" aria-valuenow="0"><div class="tr">${L.chapters.slice(1).map(c => `<span class="tick" style="left:${c.t / L.secs * 100}%"></span>`).join('')}<div class="fill" id="fill"></div><div class="knob" id="knob"></div></div></div>
            <button class="iconbtn hide-sm" id="spd" aria-label="Speed" style="width:auto;padding:0 10px;border-radius:12px;font:600 13px var(--fm)">1×</button>
            <button class="iconbtn" id="ccb" aria-label="Captions" aria-pressed="true">${ic('cc', 20)}</button>
            <button class="iconbtn hide-sm" id="fs" aria-label="Full screen">${ic('max', 19)}</button>
          </div>
        </div>
        <div class="card"><div style="display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;align-items:flex-start"><div style="display:grid;gap:6px"><span class="tiny">${esc(L.course)} · lesson ${L.n} of ${L.of}</span><h2 class="d3">${esc(L.title)}</h2></div><div style="display:flex;gap:8px"><button class="btn btn-line btn-sm" id="savenote">${ic('note', 16)} Note at this moment</button><button class="btn btn-ink btn-sm" id="done">${ic('check', 16)} Mark complete · +50</button></div></div>
          <div class="tabs" role="tablist" style="margin-top:18px">${['Transcript', 'Quiz', 'Resources', 'Notes'].map((t, i) => `<button role="tab" aria-selected="${i === 0}" data-tab="${t}">${t}</button>`).join('')}</div>
          <div id="tabbody"></div>
        </div>
      </div>
      <div style="display:grid;gap:18px;align-content:start">
        <div class="card"><div class="ch"><h2>Chapters</h2><span class="tiny">${L.mins}</span></div><div class="chapters" id="chaps">${L.chapters.map((c, i) => `<button data-seek="${c.t}"><span class="ts">${fmt(c.t)}</span><span>${esc(c.l)}</span>${ic('play', 14)}</button>`).join('')}</div></div>
        <div class="card"><div class="ch"><h2>In this course</h2><span class="tiny">5 of 8 done</span></div><div class="ladder">${['Know your audience', 'The ₹0 toolkit', 'WhatsApp that works', 'Posters people read', 'Stories and reels', 'Writing captions that get clicks', 'Running a referral sprint', 'Reading your dashboard'].map((t, i) => `<div class="lad ${i < 5 ? 'done' : i === 5 ? 'next' : ''}"><span class="b">${i + 1}</span><span><b>${t}</b><span class="tiny">${i < 5 ? 'Watched' : i === 5 ? 'Now playing' : (6 + i) + ' min'}</span></span>${i < 5 ? ic('check', 16) : i === 5 ? ic('play', 16) : ic('lock', 16)}</div>`).join('')}</div></div>
      </div></div>`;
  },
  mount(){ player(); }
};
function fmt(s){ s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
const quizState = { answered: new Map(), right: 0, paid: false, miss: '' };
function player(){
  const L = LESSON;
  let t = 0, playing = false, speed = 1, cc = true, last = performance.now(), notes = [];
  const scr = $('#screen'), scene = $('#scene');
  const chapterAt = s => [...L.chapters].reverse().find(c => c.t <= s) || L.chapters[0];
  let lastChap = null;
  const drawScene = () => {
    const c = chapterAt(t), i = L.chapters.indexOf(c);
    if (c === lastChap) { const k = $('#pulse'); if (k) k.setAttribute('r', 110 + Math.sin(t * 2) * 10); return; }
    lastChap = c;
    const hues = ['#2340FF', '#FF7A1A', '#12B886', '#9B5CFF', '#FF5FA2'];
    let s = (i + 3) * 777, dots = '';
    for (let k = 0; k < 9; k++) { s = s * 16807 % 2147483647; const x = s % 1600; s = s * 16807 % 2147483647; dots += `<circle cx="${x}" cy="${s % 900}" r="${40 + (s % 160)}" fill="#fff" fill-opacity=".07"/>`; }
    scene.innerHTML = `<rect width="1600" height="900" fill="${hues[i]}"/>${dots}<circle id="pulse" cx="1400" cy="250" r="110" fill="#FFC21A"/><path d="M1260 560 L1560 560 L1410 200Z" fill="#fff" fill-opacity=".25" stroke="#fff" stroke-width="5"/><text x="120" y="150" fill="#fff" fill-opacity=".7" style="font:600 40px var(--fm)">Chapter ${i + 1} · ${fmt(c.t)}</text><text x="120" y="260" fill="#fff" style="font:700 80px var(--fd);letter-spacing:-4px">${esc(c.l)}</text><text class="sub" x="120" y="330" fill="#fff" fill-opacity=".8" style="font:500 40px var(--ft)">${esc(L.course)}</text>`;
    $$('#chaps button').forEach(b => b.classList.toggle('on', Number(b.dataset.seek) === c.t));
  };
  const lineAt = s => [...L.transcript].reverse().find(l => l[0] <= s);
  const ui = () => {
    const p = t / L.secs * 100;
    $('#fill').style.width = p + '%'; $('#knob').style.left = p + '%';
    $('#tm').textContent = fmt(t) + ' / ' + L.mins; $('#scrub').setAttribute('aria-valuenow', Math.round(t));
    const ln = lineAt(t); const cap = $('#cap'); cap.hidden = !cc || !ln || !playing && t === 0; if (ln) cap.textContent = ln[1];
    $$('.transcript p').forEach(n => n.classList.toggle('on', ln && Number(n.dataset.seek) === ln[0]));
    drawScene();
  };
  const setPlay = v => { playing = v; scr.classList.toggle('playing', v); $('#pp').innerHTML = ic(v ? 'pause' : 'play', 20); $('#pp').setAttribute('aria-label', v ? 'Pause' : 'Play'); last = performance.now(); ui(); };
  let raf;
  const tick = now => { if (playing) { t = Math.min(L.secs, t + (now - last) / 1000 * speed); if (t >= L.secs) { setPlay(false); finish(); } ui(); } last = now; raf = requestAnimationFrame(tick); };
  raf = requestAnimationFrame(tick); cleanup.push(() => cancelAnimationFrame(raf));
  $('#bigplay').onclick = () => setPlay(true); $('#pp').onclick = () => setPlay(!playing);
  scene.onclick = () => setPlay(!playing);
  const seek = s => { t = Math.max(0, Math.min(L.secs, s)); ui(); };
  const sc = $('#scrub');
  const fromX = e => { const b = sc.getBoundingClientRect(); seek((e.clientX - b.left) / b.width * L.secs); };
  sc.addEventListener('pointerdown', e => { sc.setPointerCapture(e.pointerId); fromX(e); sc.onpointermove = fromX; });
  sc.addEventListener('pointerup', () => sc.onpointermove = null);
  sc.onkeydown = e => { if (e.key === 'ArrowRight') seek(t + 10); if (e.key === 'ArrowLeft') seek(t - 10); };
  $('#spd').onclick = () => { speed = speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1; $('#spd').textContent = speed + '×'; };
  $('#ccb').onclick = () => { cc = !cc; $('#ccb').setAttribute('aria-pressed', String(cc)); $('#ccb').style.opacity = cc ? 1 : .5; ui(); };
  $('#fs').onclick = () => { try { document.fullscreenElement ? document.exitFullscreen() : scr.requestFullscreen(); } catch (e) {} };
  $$('#chaps [data-seek]').forEach(b => b.onclick = () => { seek(Number(b.dataset.seek)); setPlay(true); });
  const finish = () => { const r = $('#done').getBoundingClientRect(); burst(r.left + r.width / 2, r.top); earn(50); $('#done').innerHTML = ic('check', 16) + ' Completed'; $('#done').disabled = true; toast('Lesson complete. +50 points'); };
  $('#done').onclick = finish;
  $('#savenote').onclick = () => { notes.push([t, 'Remember: ' + (lineAt(t) || L.transcript[0])[1].slice(0, 60) + '…']); tab('Notes'); toast('Note saved at ' + fmt(t), 'note'); };
  const tab = name => {
    $$('[data-tab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
    const body = $('#tabbody');
    if (name === 'Transcript') { body.innerHTML = '<div class="transcript">' + L.transcript.map(l => `<p data-seek="${l[0]}"><span class="ts">${fmt(l[0])}</span><span>${esc(l[1])}</span></p>`).join('') + '</div>'; $$('.transcript p').forEach(p => p.onclick = () => { seek(Number(p.dataset.seek)); setPlay(true); }); }
    if (name === 'Quiz') { body.innerHTML = '<div class="quiz">' + L.quiz.map((q, i) => `<div class="q"><b>${i + 1}. ${esc(q.q)}</b><div class="opts">${q.a.map((a, j) => `<button data-q="${i}" data-a="${j}">${esc(a)}<span></span></button>`).join('')}</div></div>`).join('') + '<p class="tiny" id="qs">Answer all three for +30 points.</p></div>'; const answered = quizState.answered; let right = quizState.right;
      answered.forEach((aj, qi) => { const c = L.quiz[qi].c; [aj, c].forEach(k => { const el = $(`[data-q="${qi}"][data-a="${k}"]`); el.classList.add(k === c ? 'right' : 'wrong'); el.querySelector('span').innerHTML = ic(k === c ? 'check' : 'x', 16); }); });
      if (answered.size === L.quiz.length) $('#qs').textContent = right + ' of 3 right' + (right === 3 ? '. +30 points!' : '.');
      $$('[data-q]').forEach(b => b.onclick = () => { const qi = +b.dataset.q, aj = +b.dataset.a; if (answered.has(qi)) return; answered.set(qi, aj); const ok = L.quiz[qi].c === aj; if (ok) { right++; quizState.right = right; } else quizState.miss = L.chapters[L.quiz[qi].ch].l; b.classList.add(ok ? 'right' : 'wrong'); b.querySelector('span').innerHTML = ic(ok ? 'check' : 'x', 16); if (!ok) { const c = $(`[data-q="${qi}"][data-a="${L.quiz[qi].c}"]`); c.classList.add('right'); c.querySelector('span').innerHTML = ic('check', 16); } if (answered.size === L.quiz.length) { $('#qs').textContent = right + ' of 3 right' + (right === 3 ? '. +30 points!' : '. Rewatch “' + quizState.miss + '” and retry tomorrow.'); if (right === 3 && !quizState.paid) { quizState.paid = true; earn(30); toast('Perfect quiz. +30 points'); } } }); }
    if (name === 'Resources') body.innerHTML = '<div class="feed">' + L.resources.map(r => `<div><span><b>${esc(r.t)}</b><span class="tiny">${esc(r.k)}</span></span><button class="btn btn-line btn-xs">${ic('download', 15)} Get</button></div>`).join('') + '</div>';
    if (name === 'Notes') body.innerHTML = notes.length ? '<div class="feed">' + notes.map(n => `<div><span><b>${esc(n[1])}</b><span class="tiny">at ${fmt(n[0])}</span></span><button class="btn btn-ghost btn-xs" data-jump="${n[0]}">Jump</button></div>`).join('') + '</div>' : '<p class="muted">No notes yet. Pause anywhere and press “Note at this moment”.</p>';
    $$('[data-jump]').forEach(b => b.onclick = () => seek(Number(b.dataset.jump)));
  };
  $$('[data-tab]').forEach(b => b.onclick = () => tab(b.dataset.tab));
  tab('Transcript'); ui();
}

/* ============ leaderboard ============ */
let lbScope = 'National';
ROUTES.leaderboard = {
  title:'Leaderboard', portal:true,
  render(){
    return `<div class="lbhead">
      <div class="card" style="padding:22px 22px 0;display:grid"><div class="ch"><h2>Top three this season</h2><span class="tiny">Updated 2 min ago</span></div><div class="podium" style="min-height:340px">${[1, 0, 2].map(i => { const b = BOARD[i]; return `<div class="pod"><div class="av" style="background:${avc(b[0])}">${initials(b[0])}</div><div><div class="name">${esc(b[0])}</div><div class="col">${esc(b[1])}</div></div><div class="pts">${inr(b[2])} pts</div><div class="block">${i + 1}</div></div>`; }).join('')}</div></div>
      <div class="card" style="display:grid;gap:16px;align-content:start"><div class="ch" style="margin:0"><h2>Where you stand</h2><span class="chip lime">Gold league</span></div>
        <div style="display:flex;gap:22px;flex-wrap:wrap;align-items:center"><div class="ring" style="--p:${100 - ME.percentile}"><div><b style="font-size:22px">#${inr(ME.rank)}</b><span class="tiny">of 9,800</span></div></div><div style="display:grid;gap:10px;flex:1;min-width:200px">${[['Points', inr(ME.points)], ['To rank 1,000', inr(5380 - ME.points) + ' pts'], ['To Diamond (top 122)', inr(ME.nextLeague.pointsTo) + ' pts'], ['This week', '+' + ME.week + ' pts']].map(r => `<div style="display:flex;justify-content:space-between;gap:10px;border-bottom:1px dashed var(--line2);padding-bottom:8px"><span class="muted">${r[0]}</span><b class="num">${r[1]}</b></div>`).join('')}</div></div>
        <p class="tiny">Ranks lock on 15 Jan 2027. Ties are broken by who reached the score first.</p></div>
    </div>
    <div class="card"><div class="toolbar" style="margin-bottom:12px"><div class="seg" role="group" aria-label="Scope">${['National', 'My college', 'Marketing', 'This week'].map(s => `<button aria-pressed="${s === lbScope}" data-s="${s}">${s}</button>`).join('')}</div><span class="tiny" id="lbcap">Showing the national top 12</span><label class="lbsearch">${ic('search', 16)}<input id="lbq" placeholder="Find a name or college" aria-label="Find a name or college"></label></div>
      <div class="scroll"><table class="table"><thead><tr><th>Rank</th><th>Ambassador</th><th class="hide-sm">League</th><th class="p">Points</th><th class="p">Week</th></tr></thead><tbody id="lbt"></tbody></table></div>
      <div class="mypin lg" data-lg-strength="0"><span class="avatar">${ME.initials}</span><span><b>You · #${inr(ME.rank)}</b><span class="tiny" style="display:block">${inr(5380 - ME.points)} points behind rank 1,000</span></span><a class="btn btn-ink btn-sm" href="#tasks">Earn points</a></div>
    </div>`;
  },
  mount(){
    const draw = () => {
      let rows = BOARD.map((b, i) => [...b, i + 1]);
      if (lbScope === 'My college') rows = [['Aanya Kapoor', 'Graphic Era University', ME.points, 64, 'Gold', 1], ['Vikas Rawat', 'Graphic Era University', 3980, -1, 'Silver', 2], ['Neha Bisht', 'Graphic Era University', 3120, 2, 'Silver', 3], ['Arnav Thapa', 'Graphic Era University', 2210, 0, 'Bronze', 4]];
      if (lbScope === 'This week') rows = rows.map((r, i) => [r[0], r[1], Math.round(r[2] / 14 * (0.55 + ((i * 37) % 10) / 10)), r[3], r[4]]).sort((a, b) => b[2] - a[2]).map((r, i) => [...r, i + 1]);
      $('#lbcap').textContent = { 'National':'Showing the national top 12', 'My college':'Graphic Era University · 4 ambassadors', 'Marketing':'Top of the Marketing domain', 'This week':'Points earned since Monday' }[lbScope];
      if (lbScope === 'Marketing') rows = rows.filter((_, i) => i % 2 === 0).map((r, i) => [...r.slice(0, 5), i + 1]);
      const q = ($('#lbq') || {}).value?.trim().toLowerCase(); if (q) rows = rows.filter(r => (r[0] + ' ' + r[1]).toLowerCase().includes(q));
      $('#lbt').innerHTML = rows.map(r => { const d = r[3], me = r[0] === 'Aanya Kapoor'; return `<tr class="${me ? 'me' : ''}"><td class="r">${r[5]}</td><td><span class="person"><span class="av" style="background:${avc(r[0])}">${initials(r[0])}</span><span><b style="display:block">${esc(r[0])}</b><span class="tiny">${esc(r[1])}</span></span></span></td><td class="hide-sm"><span class="chip" style="background:color-mix(in srgb,${LEAGUES.find(l => l.name === r[4]).color} 22%,transparent);color:var(--ink)">${r[4]}</span></td><td class="p">${inr(r[2])}</td><td class="p ${d > 0 ? 'up' : d < 0 ? 'down' : 'flat'}">${d > 0 ? '▲' + d : d < 0 ? '▼' + (-d) : '–'}</td></tr>`; }).join('');
    };
    draw(); $('#lbq').oninput = () => { draw(); if (!$('#lbt').children.length) $('#lbt').innerHTML = '<tr><td colspan="5" class="muted" style="text-align:center;padding:24px">Nobody by that name in this view.</td></tr>'; };
    $$('[data-s]').forEach(b => b.onclick = () => { lbScope = b.dataset.s; $$('[data-s]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); draw(); });
  }
};

/* ============ rewards ============ */
ROUTES.rewards = {
  title:'Rewards', portal:true,
  render(){
    return `<div class="g12">
      <div class="card s8" style="background:#07080f;color:#fff;border-color:#23263a;padding:22px 22px 10px"><div class="ch"><h2 style="color:#fff">Leagues</h2><span class="chip lime">You: Gold</span></div><div class="medals" id="medals3d" style="height:270px"></div><div class="leaguecols">${LEAGUES.map(l => `<div><b style="color:${l.color}">${l.name}</b><span class="pct">${l.pct}</span><p>${inr(l.count)} ambassadors</p></div>`).join('')}</div></div>
      <div class="card s4 s4full" style="display:grid;gap:14px;align-content:start"><div class="ch" style="margin:0"><h2>Your certificate</h2><span class="chip green">Unlocked</span></div>
        <div class="cert"><div><small>${esc(BRAND.name)} · ${esc(BRAND.program)}</small><h3 style="margin-top:6px">Certificate of Ambassadorship</h3></div><div><small>Awarded to</small><div class="nm">${esc(ME.first + ' ' + ME.last)}</div><small>${esc(ME.college)} · ${esc(BRAND.season)}</small></div><small>ID ${esc(ME.id)} · verify at ${esc(BRAND.site)}/v</small><span class="seal"></span></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-ink btn-sm" data-cert="dl">${ic('download', 16)} Download PNG</button><button class="btn btn-line btn-sm" data-cert="li">${ic('linkedin', 16)} Add to LinkedIn</button></div></div>
    </div>
    <div class="card"><div class="ch"><h2>Cash milestones</h2><span class="tiny">Paid to your UPI within 7 working days</span></div>
      <div class="stairs" style="gap:8px">${MILESTONES.map(m => { const got = ME.referrals >= m.at; return `<div class="stair" style="${got ? '' : 'opacity:.92'}"><div class="at num">${m.at}<small>sign-ups</small></div><b>${esc(m.title)}</b><p>${got ? 'Paid · ' + (m.cash ? '₹' + inr(m.cash) : 'certificate issued') : (m.at - ME.referrals) + ' to go'}</p></div>`; }).join('')}</div></div>
    <div class="toolbar"><h2 class="d3">Points store</h2><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div class="seg" role="group" aria-label="Category">${['All', 'Merch', 'Access', 'Career', 'Voucher'].map((c, i) => `<button aria-pressed="${i === 0}" data-k="${c}">${c}</button>`).join('')}</div></div></div>
    <div class="store" id="store"></div>
    <div class="g12"><div class="card s6"><div class="ch"><h2>Top-rank perks</h2><span class="tiny">Awarded at season end</span></div>${TOPN.map(t => `<div style="display:grid;grid-template-columns:90px 1fr;gap:12px;padding:10px 0;border-top:1px solid var(--line)"><b class="d3" style="font-size:16px">${t.n}</b><span class="muted small">${t.perks.map(esc).join(' · ')}</span></div>`).join('')}</div>
      <div class="card s6"><div class="ch"><h2>Partner incentives</h2></div><div class="partners">${PARTNERS.map(p => `<div class="partner" style="background:var(--bg2);border:0"><span class="pl" style="font-size:17px">${esc(p.n)}</span><span class="small muted">${esc(p.p)}</span></div>`).join('')}</div></div></div>`;
  },
  mount(){
    Scenes.medals($('#medals3d'), LEAGUES);
    const draw = k => {
      $('#store').innerHTML = STORE.filter(s => k === 'All' || s.k === k).map(s => { const can = ME.balance >= s.pts; return `<div class="item" style="--h:${s.hue}"><div class="pic"><span class="chip k">${s.k}</span><div class="obj">${ic(s.icon, 40)}</div></div><div class="b"><h3>${esc(s.t)}</h3><span class="tiny">${esc(s.stock)}</span><div class="row"><span class="cost num">${inr(s.pts)} pts</span><button class="btn ${can ? 'btn-ink' : 'btn-line'} btn-xs" data-buy="${s.id}" ${can ? '' : 'disabled style="opacity:.55;cursor:not-allowed"'}>${can ? 'Redeem' : 'Need ' + inr(s.pts - ME.balance)}</button></div></div></div>`; }).join('');
      $$('[data-buy]').forEach(b => b.onclick = () => redeem(STORE.find(s => s.id === b.dataset.buy), () => draw(k)));
    };
    draw('All');
    $$('[data-k]').forEach(b => b.onclick = () => { $$('[data-k]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); draw(b.dataset.k); });
    $$('[data-cert]').forEach(b => b.onclick = () => b.dataset.cert === 'dl' ? download(certCanvas(), 'brandlifto-certificate-' + ME.slug + '.png') : toast('Opens LinkedIn with the certificate pre-filled', 'award'));
  }
};
function redeem(s, after){
  openModal(`<div class="mh"><h3>Redeem ${esc(s.t)}?</h3><button class="iconbtn" data-x aria-label="Close">${ic('x')}</button></div>
    <div class="review"><div><span>Cost</span><b class="num">${inr(s.pts)} pts</b></div><div><span>Balance after</span><b class="num">${inr(ME.balance - s.pts)} pts</b></div><div><span>Delivery</span><b>${s.k === 'Merch' ? 'Shipped to your profile address in 7 to 10 days' : 'Code emailed within 24 hours'}</b></div></div>
    <p class="tiny" style="margin-top:12px">Points don't change your rank. Rank is based on points earned, not points held.</p>
    <div style="display:flex;gap:10px;margin-top:18px;justify-content:flex-end"><button class="btn btn-line" data-x>Cancel</button><button class="btn btn-cobalt" id="confirm">Redeem now</button></div>`);
  $('#confirm').onclick = e => { const r = e.target.getBoundingClientRect(); burst(r.left + r.width / 2, r.top); ME.balance -= s.pts; refreshPoints(); closeModal(); toast('Redeemed: ' + s.t); after && after(); };
}

/* ============ sessions ============ */
ROUTES.sessions = {
  title:'Sessions', portal:true,
  render(){
    const days = []; const first = 2; // December 2026 starts on a Tuesday
    for (let i = 0; i < first; i++) days.push('<span class="d dim"></span>');
    for (let d = 1; d <= 31; d++) days.push(`<span class="d ${d === 2 ? 'today' : [6, 9, 13, 16, 20, 23].includes(d) ? 'has' : ''}">${d}</span>`);
    return `<div class="g12">
      <div class="card s8" style="display:grid;gap:12px;align-content:start"><div class="ch" style="margin:0"><h2>Upcoming</h2><span class="tiny">All times IST</span></div>${SESSIONS.slice().sort((a, b) => b.live - a.live).map(sessRow).join('')}
        <div class="ch" style="margin:10px 0 0"><h2>Recordings</h2></div><div class="rail">${VIDEOS.slice(0, 4).map((v, i) => `<a class="vid" href="#lesson-${i}" style="width:250px"><div class="thumb" style="background:${v.hue}">${thumbArt(i + 21)}<span class="play lg lg-dark">${ic('play', 20)}</span><span class="len lg lg-dark">5${i}:00</span></div><div class="meta"><b style="font-size:15px">${esc(v.t)}</b></div></a>`).join('')}</div></div>
      <div class="card s4" style="align-self:start"><div class="ch"><h2>December 2026</h2></div><div class="cal">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d => `<span class="dw">${d}</span>`).join('')}${days.join('')}</div><p class="tiny" style="margin-top:14px">Dots are sessions. Registered sessions are added to your Google Calendar with a reminder an hour before.</p></div>
    </div>`;
  },
  mount(){ bindRSVP(); }
};

/* ============ profile ============ */
ROUTES.profile = {
  title:'Profile', portal:true,
  render(){
    const badges = [['First task', 'tasks', '#2340FF', 1], ['7-day streak', 'flame', '#FF7A1A', 1], ['Gold league', 'trophy', '#E7B53C', 1], ['Course finisher', 'book', '#12B886', 1], ['Event host', 'ticket', '#FF5FA2', 0], ['50 sign-ups', 'users', '#9B5CFF', 0], ['Diamond', 'spark', '#00B3E6', 0], ['Top 10', 'award', '#0a0b14', 0]];
    return `<div class="card"><div class="profilehead"><div class="bigav">${ME.initials}</div><div style="display:grid;gap:6px"><h2 class="d2" style="font-size:clamp(1.5rem,3vw,2.2rem)">${esc(ME.first + ' ' + ME.last)}</h2><span class="muted">${esc(ME.year)} · ${esc(ME.college)}, ${esc(ME.city)}</span><div style="display:flex;gap:8px;flex-wrap:wrap"><span class="chip cobalt">${esc(ME.domain)}</span><span class="chip lime">Gold league</span><span class="chip mono">${esc(ME.id)}</span></div></div><div class="acts" style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-line btn-sm" id="edit">${ic('edit', 16)} Edit profile</button><button class="btn btn-ink btn-sm" id="pdf">${ic('download', 16)} Export resume</button></div></div></div>
    <div class="g12">
      <div class="card s7"><div class="ch"><h2>Auto-built resume</h2><span class="tiny">Updates as tasks are approved</span></div>
        <div class="resume" style="transform:none;box-shadow:none;border:0;padding:0">${[['Role', 'Campus Ambassador, ' + BRAND.name + ' (' + BRAND.season + ')'], ['Impact', ME.referrals + ' verified sign-ups · ' + inr(ME.clicks) + ' link clicks · rank #' + inr(ME.rank) + ' of 9,800 (top ' + ME.percentile + '%)'], ['Projects', 'Open-source bug fix (merged) · notice-board poster (in review) · 7-day referral sprint (in progress)'], ['Learning', 'Ambassador 101 · Growth on ₹0 (in progress)'], ['Skills', 'Copywriting · A/B testing · event hosting · Canva']].map(r => `<div class="rl" style="grid-template-columns:96px 1fr"><span class="tiny">${r[0]}</span><b style="font:600 15px var(--ft)">${esc(r[1])}</b></div>`).join('')}</div></div>
      <div class="card s5"><div class="ch"><h2>Skills</h2></div>${[['Marketing', 82], ['Writing', 70], ['Events', 46], ['Design', 38]].map(s => `<div style="margin-bottom:14px"><div class="skill"><span>${s[0]}</span><span class="num">${s[1]}</span></div><div class="bar"><i style="width:${s[1]}%"></i></div></div>`).join('')}<p class="tiny">Skill scores grow with approved tasks in each domain.</p></div>
      <div class="card s7"><div class="ch"><h2>Badges</h2><span class="tiny">4 of 8</span></div><div class="badges">${badges.map(b => `<div class="badge3 ${b[3] ? '' : 'locked'}" style="--h:${b[2]}"><span class="hx">${ic(b[1], 22)}</span>${esc(b[0])}</div>`).join('')}</div></div>
      <div class="card s5"><div class="ch"><h2>Payout details</h2><span class="chip green">Verified</span></div><div class="review"><div><span>UPI ID</span><b class="mono">aanya••••@okaxis</b></div><div><span>Ship merch to</span><b>Dehradun, Uttarakhand 248001</b></div><div><span>Domain switch</span><b>1 left this season</b></div></div></div>
    </div>`;
  },
  mount(){
    $('#pdf').onclick = () => download(resumeCanvas(), 'brandlifto-resume-' + ME.slug + '.png');
    $('#edit').onclick = () => {
      openModal(`<div class="mh"><h3>Edit profile</h3><button class="iconbtn" data-x aria-label="Close">${ic('x')}</button></div>
        <form id="pf" style="display:grid;gap:14px"><div class="grid2"><div class="field"><label for="p-first">First name</label><input class="input" id="p-first" value="${esc(ME.first)}"></div><div class="field"><label for="p-last">Last name</label><input class="input" id="p-last" value="${esc(ME.last)}"></div></div>
        <div class="field"><label for="p-college">College</label><input class="input" id="p-college" value="${esc(ME.college)}" list="colleges2"><datalist id="colleges2">${COLLEGES.map(c => `<option value="${esc(c)}">`).join('')}</datalist></div>
        <div class="grid2"><div class="field"><label for="p-city">City</label><input class="input" id="p-city" value="${esc(ME.city)}"></div><div class="field"><label for="p-dom">Domain <span class="tiny">(1 switch left)</span></label><select class="input" id="p-dom">${DOMAINS.map(d => `<option ${d.name === ME.domain ? 'selected' : ''}>${d.name}</option>`).join('')}</select></div></div>
        <p class="err" id="perr" hidden>Name and college can't be empty.</p>
        <div style="display:flex;justify-content:flex-end;gap:8px"><button type="button" class="btn btn-line" data-x>Cancel</button><button class="btn btn-cobalt" type="submit">Save changes</button></div></form>`);
      $('#pf').onsubmit = e => { e.preventDefault(); const v = id => $('#' + id).value.trim(); if (!v('p-first') || !v('p-college')) { $('#perr').hidden = false; return; }
        Object.assign(ME, { first: v('p-first'), last: v('p-last'), college: v('p-college'), city: v('p-city'), domain: v('p-dom') }); ME.initials = (ME.first[0] + (ME.last[0] || '')).toUpperCase();
        closeModal(); route(); toast('Profile saved'); };
    };
  }
};

/* ============ organiser console ============ */
ROUTES.admin = {
  title:'Organiser', portal:true,
  render(){
    return `<div class="adminkpis">${[['Awaiting review', '1,284', '+86 today', 'file'], ['Approved', '9,800', '64% of 15.4k applied', 'shield'], ['Submissions to review', '214', 'avg 5 h wait', 'clock'], ['Sign-ups via ambassadors', '41,370', '+1,920 this week', 'users']].map(k => `<div class="card kpi"><span class="l"><span class="ico">${ic(k[3], 18)}</span>${k[0]}</span><span class="v num">${k[1]}</span><span class="d muted">${k[2]}</span></div>`).join('')}</div>
    <div class="g12">
      <div class="card s7"><div class="ch"><h2>Applications to approve</h2><span class="chip amber" id="qcount">${QUEUE.length} waiting</span></div><div id="queue">${QUEUE.map((q, i) => `<div class="qrow" data-qi="${i}"><span class="avatar" style="background:${avc(q.n)}">${initials(q.n)}</span><span><b style="display:block">${esc(q.n)}</b><span class="tiny">${esc(q.c)} · ${esc(q.dom)} · ${esc(q.when)}</span></span><span class="score" title="Application score">${q.score}</span><span class="acts" style="display:flex;gap:6px"><button class="btn btn-line btn-xs" data-dec="reject">Decline</button><button class="btn btn-ink btn-xs" data-dec="approve">Approve</button></span></div>`).join('')}</div></div>
      <div class="card s5"><div class="ch"><h2>Funnel this season</h2></div><div class="funnel">${[['Applications', 15400], ['Approved', 9800], ['Did 1+ task', 7360], ['10+ sign-ups', 2140]].map(f => `<div class="f"><span>${f[0]}</span><div class="bar"><i style="width:${(f[1] / 15400 * 100).toFixed(1)}%"></i></div><b class="num" style="text-align:right">${Math.round(f[1] / 100) / 10}k</b></div>`).join('')}</div><p class="tiny" style="margin-top:14px">3.7% of 412k site visitors applied. 22% of approved ambassadors have reached 10 sign-ups.</p></div>
      <div class="card s7"><div class="ch"><h2>Task submissions</h2><span class="chip" id="scount">214 to review</span></div><div id="subs">${SUBMISSIONS.map((s, i) => `<div class="qrow" data-si="${i}"><span class="avatar" style="background:${avc(s.n)}">${initials(s.n)}</span><span><b style="display:block">${esc(s.task)}</b><span class="tiny">${esc(s.n)} · ${esc(s.kind)} · ${esc(s.when)}</span></span><span class="score">+${s.pts}</span><span class="acts" style="display:flex;gap:6px"><button class="btn btn-line btn-xs" data-sub="back">Send back</button><button class="btn btn-ink btn-xs" data-sub="ok">Approve</button></span></div>`).join('')}</div></div>
      <div class="card s5"><div class="ch"><h2>Create a task</h2></div><form id="newtask" style="display:grid;gap:12px"><div class="field"><label for="n-title">Title</label><input class="input" id="n-title" placeholder="e.g. Share the finale teaser"></div><div class="grid2"><div class="field"><label for="n-pts">Points</label><input class="input" id="n-pts" type="number" value="150" min="10" step="10"></div><div class="field"><label for="n-type">Type</label><select class="input" id="n-type"><option>Weekly</option><option>Daily</option><option>Special</option></select></div></div><div class="field"><label for="n-dom">Domain</label><select class="input" id="n-dom"><option value="all">All domains</option>${DOMAINS.map(d => `<option value="${d.key}">${d.name}</option>`).join('')}</select></div><button class="btn btn-cobalt" type="submit">${ic('plus', 17)} Publish task</button></form></div>
      <div class="card s12"><div class="ch"><h2>Broadcast</h2><span class="tiny">Email, WhatsApp and in-app</span></div><form id="bc" style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:end"><div class="field"><label for="b-msg">Message to all approved ambassadors</label><input class="input" id="b-msg" placeholder="Stand-up at 7 pm tonight"></div><button class="btn btn-ink" type="submit">${ic('send', 17)} Send</button></form></div>
    </div>`;
  },
  mount(){
    let waiting = QUEUE.length, toReview = 214;
    const empty = (box, text) => { if (!box.querySelector('.qrow')) box.innerHTML = '<div style="padding:28px 0;text-align:center"><b>All caught up.</b><p class="muted small">' + text + '</p></div>'; };
    const remove = (row, msg) => {
      const box = row.parentNode;
      if (box.id === 'queue') { waiting--; $('#qcount').textContent = waiting ? waiting + ' waiting' : 'Queue clear'; }
      else { toReview--; $('#scount').textContent = toReview + ' to review'; }
      row.animate([{ opacity:1, transform:'none' }, { opacity:0, transform:'translateX(30px)' }], { duration:300, easing:'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => { row.remove(); empty(box, box.id === 'queue' ? 'New applications appear here the moment they arrive.' : 'Submissions from ambassadors land here for review.'); };
      toast(msg);
    };
    $$('[data-dec]').forEach(b => b.onclick = () => { const row = b.closest('.qrow'), q = QUEUE[row.dataset.qi]; remove(row, b.dataset.dec === 'approve' ? q.n + ' approved. Welcome email sent.' : q.n + ' declined with a kind note.'); });
    $$('[data-sub]').forEach(b => b.onclick = () => { const row = b.closest('.qrow'), s = SUBMISSIONS[row.dataset.si]; if (b.dataset.sub === 'ok' && s.n === ME.first + ' ' + ME.last) { const t = TASKS.find(x => x.title === s.task); if (t) { t.status = 'approved'; earn(t.pts); } } remove(row, b.dataset.sub === 'ok' ? '+' + s.pts + ' points to ' + s.n : 'Sent back to ' + s.n + ' with feedback'); });
    $('#newtask').onsubmit = e => { e.preventDefault(); const t = $('#n-title').value.trim(); if (!t) { $('#n-title').classList.add('bad'); $('#n-title').focus(); return; } TASKS.unshift({ id:Date.now(), title:t, type:$('#n-type').value, domain:$('#n-dom').value, pts:+$('#n-pts').value || 100, due:7, diff:'Medium', status:'open', proof:'Link', d:'New task from the organiser console.' }); e.target.reset(); toast('Task published to every ambassador'); };
    $('#bc').onsubmit = e => { e.preventDefault(); if (!$('#b-msg').value.trim()) { $('#b-msg').classList.add('bad'); return; } $('#b-msg').value = ''; toast('Broadcast queued for 9,800 ambassadors', 'send'); };
  }
};

/* ============ share card (Instagram story size) ============ */
function storyCanvas(){
  const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#2340FF'; g.fillRect(0, 0, W, H);
  const bands = ['#ff5fa2', '#ff9a3d', '#FFC21A', '#3de1ff', '#7a6bff'];
  bands.forEach((col, i) => { g.fillStyle = col; g.globalAlpha = .9; g.beginPath(); g.moveTo(W, 260 + i * 70); g.lineTo(W * 0.42, 600); g.lineTo(W, 330 + i * 70); g.fill(); });
  g.globalAlpha = 1;
  g.fillStyle = '#fff'; g.font = '700 58px Unbounded'; g.fillText('Brand', 80, 140); const bw = g.measureText('Brand').width; g.fillStyle = '#FFC21A'; g.fillText('Lifto', 80 + bw, 140);
  const im = $('img[data-mascot="graduate"].on'); if (im) g.drawImage(im, 90, 260, 560, 560);
  g.fillStyle = '#fff'; g.font = '700 86px Unbounded'; ['I lead my', 'campus.'].forEach((l, i) => g.fillText(l, 80, 950 + i * 100));
  g.font = '500 44px "Instrument Sans"'; g.fillStyle = 'rgba(255,255,255,.9)'; g.fillText(ME.first + ' ' + ME.last + ' · ' + ME.college, 80, 1150);
  [['#' + inr(ME.rank), 'National rank'], [inr(ME.points), 'Points'], [ME.league, 'League']].forEach((s, i) => { const x = 80 + i * 320; g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.roundRect(x, 1210, 290, 170, 28); g.fill(); g.fillStyle = '#fff'; g.font = '700 56px Unbounded'; g.fillText(s[0], x + 28, 1300); g.font = '500 30px "Instrument Sans"'; g.fillText(s[1], x + 28, 1350); });
  drawQR(g, refURL(), 80, 1450, 380);
  g.fillStyle = '#FFC21A'; g.font = '700 52px Unbounded'; g.fillText('Join with', 510, 1560); g.fillText('my link', 510, 1625);
  g.fillStyle = '#fff'; g.font = '500 34px "Instrument Sans"'; g.fillText(BRAND.site + '/r/' + ME.slug, 510, 1700);
  return c;
}
function shareStory(){
  const c = storyCanvas();
  openModal(`<div class="mh"><h3>Share your rank</h3><button class="iconbtn" data-x aria-label="Close">${ic('x')}</button></div><div class="shareprev"><img src="${c.toDataURL('image/png')}" alt="Your story card: rank, points, league and referral QR"><div style="display:grid;gap:12px"><p class="muted">A ready-made Instagram story with your rank, league and a working referral QR. Post it and every scan counts for you.</p><button class="btn btn-ink" id="stdl">${ic('download', 18)} Download PNG</button><button class="btn btn-line" id="stcp">${ic('link', 18)} Copy caption</button></div></div>`);
  $('#stdl').onclick = () => download(c, 'brandlifto-story-' + ME.slug + '.png');
  $('#stcp').onclick = () => { const t = 'I am a Brandlifto Campus Ambassador at ' + ME.college + '. Join free with my link: ' + refURL() + ' #BrandliftoCA27'; try { navigator.clipboard.writeText(t).then(() => toast('Caption copied'), () => toast('Caption copied')); } catch (e) { toast('Caption copied'); } };
}
function resumeCanvas(){
  const W = 1240, H = 1754, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#2340FF'; g.fillRect(0, 0, W, 300);
  g.fillStyle = '#fff'; g.font = '700 76px Unbounded'; g.fillText(ME.first + ' ' + ME.last, 90, 150);
  g.font = '500 32px "Instrument Sans"'; g.fillText(ME.year + ' · ' + ME.college + ', ' + ME.city, 90, 215);
  g.fillStyle = '#FFC21A'; g.fillText('Campus Ambassador, Brandlifto · ' + BRAND.season, 90, 260);
  const rows = [['Impact', ME.referrals + ' verified sign-ups · ' + inr(ME.clicks) + ' link clicks · rank #' + inr(ME.rank) + ' of 9,800 (top ' + ME.percentile + '%)'], ['Projects', 'Open-source bug fix (merged) · notice-board poster · 7-day referral sprint'], ['Learning', 'Ambassador 101 · Growth marketing on a ₹0 budget'], ['Skills', 'Copywriting · A/B testing · event hosting · Canva'], ['Verify', BRAND.site + '/v/' + ME.id]];
  let y = 420;
  rows.forEach(r => { g.fillStyle = '#6c6f85'; g.font = '600 28px "Instrument Sans"'; g.fillText(r[0].toUpperCase(), 90, y); g.fillStyle = '#0a0b14'; g.font = '500 34px "Instrument Sans"';
    const words = r[1].split(' '); let line = '', yy = y + 50; words.forEach(w => { if (g.measureText(line + w).width > 1040) { g.fillText(line, 90, yy); line = ''; yy += 46; } line += w + ' '; }); g.fillText(line, 90, yy); y = yy + 90; });
  drawQR(g, 'https://' + BRAND.site + '/v/' + ME.id, 890, 1380, 260);
  return c;
}
function certCanvas(){
  const W = 2000, H = 1414, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#fffdf7'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#d9cfae'; g.lineWidth = 4; g.beginPath(); g.roundRect(40, 40, W - 80, H - 80, 30); g.stroke();
  g.fillStyle = '#14151f'; g.font = '700 54px Unbounded'; g.fillText('Brand', 140, 200); const bw = g.measureText('Brand').width; g.fillStyle = '#FFB800'; g.fillText('Lifto', 140 + bw, 200);
  g.fillStyle = '#555'; g.font = '500 34px "Instrument Sans"'; g.fillText(BRAND.program + ' · ' + BRAND.season, 140, 260);
  g.fillStyle = '#14151f'; g.font = '700 92px Unbounded'; g.fillText('Certificate of', 140, 470); g.fillText('Ambassadorship', 140, 580);
  g.fillStyle = '#555'; g.font = '500 36px "Instrument Sans"'; g.fillText('Awarded to', 140, 720);
  g.fillStyle = '#1428c9'; g.font = '700 120px Unbounded'; g.fillText(ME.first + ' ' + ME.last, 140, 860);
  g.fillStyle = '#333'; g.font = '500 38px "Instrument Sans"'; g.fillText(ME.college + ' · ' + ME.referrals + ' verified sign-ups · rank #' + inr(ME.rank) + ' nationally', 140, 940);
  g.fillStyle = '#555'; g.font = '500 30px "Instrument Sans"'; g.fillText('Certificate ID ' + ME.id + ' · scan to verify', 140, 1250);
  drawQR(g, 'https://' + BRAND.site + '/v/' + ME.id, 1560, 1000, 300);
  const cols = ['#ff5fa2', '#ffb03a', '#FFC21A', '#3de1ff', '#7a6bff']; cols.forEach((col, i) => { g.fillStyle = col; g.beginPath(); g.arc(1700, 380, 170 - i * 22, 0, 7); g.fill(); });
  g.fillStyle = '#fffdf7'; g.beginPath(); g.arc(1700, 380, 60, 0, 7); g.fill();
  return c;
}
function chest(){
  let opened = false; try { opened = sessionStorage.getItem('bl-chest') === '1'; } catch (e) {}
  openModal(`<div class="mh"><h3>Day ${ME.streak + 1} chest</h3><button class="iconbtn" data-x aria-label="Close">${ic('x')}</button></div>
    <div class="chest${opened ? ' open' : ''}" id="chestbox" role="button" tabindex="0" aria-label="Open the chest"><div class="box"><div class="f fr"></div><div class="f bk"></div><div class="f l"></div><div class="f r"></div><div class="lid"></div></div><span class="prize">+25 pts</span></div>
    <p class="muted" id="chestmsg" style="text-align:center">${opened ? 'Opened today. Come back tomorrow to keep your streak.' : 'Tap the chest. Open one every day to grow your streak.'}</p>`);
  const box = $('#chestbox');
  const open = () => { if (box.classList.contains('open')) return; box.classList.add('open'); try { sessionStorage.setItem('bl-chest', '1'); } catch (e) {} earn(25); ME.streak++; const r = box.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 40); $('#chestmsg').textContent = '+25 points and a ' + ME.streak + '-day streak. See you tomorrow.'; };
  box.onclick = open; box.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } };
}
function tour(){
  let done = false; try { done = localStorage.getItem('bl-tour') === '1'; } catch (e) {}
  if (done || !$('.welcome')) return;
  const steps = [
    ['KPIS', 'Your numbers, live', 'Points, rank, sign-ups and clicks update the moment a reviewer approves your work.'],
    ['.reflink', 'Your referral link', 'Every sign-up through this link counts for you. Share it, or download a poster with a real QR.'],
    ['.task', 'What to do next', 'Tasks closing soonest sit at the top. Tap one to see the brief and submit proof.'],
    ['#liftobtn', 'Ask Lifto anytime', 'Stuck? I answer questions about points, payouts and leagues in seconds.']
  ];
  let i = 0;
  const t = document.createElement('div'); t.id = 'tour';
  t.innerHTML = `<div class="hole"></div><div class="tip lg"><div class="who"><img data-mascot="graduate" alt=""><div><b id="tt"></b><p class="small muted" id="td"></p></div></div><div class="row"><span class="tiny" id="tn"></span><div style="display:flex;gap:6px"><button class="btn btn-ghost btn-xs" id="tskip">Skip</button><button class="btn btn-ink btn-xs" id="tnext">Next</button></div></div></div>`;
  document.body.appendChild(t); paintMascots(); Glass.scan(t);
  const end = () => { t.remove(); try { localStorage.setItem('bl-tour', '1'); } catch (e) {} removeEventListener('resize', place); };
  const place = () => {
    const els = steps[i][0] === 'KPIS' ? $$('.g12 > .kpi') : [$(steps[i][0])].filter(Boolean); if (!els.length) return end();
    els[0].scrollIntoView({ block:'center', behavior:'instant' });
    const rs = els.map(e => e.getBoundingClientRect()), r = { left: Math.min(...rs.map(x => x.left)), top: Math.min(...rs.map(x => x.top)), right: Math.max(...rs.map(x => x.right)), bottom: Math.max(...rs.map(x => x.bottom)) }; r.width = r.right - r.left; r.height = r.bottom - r.top;
    const pad = 8, h = $('.hole', t), tip = $('.tip', t);
    Object.assign(h.style, { left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px' });
    $('#tt').textContent = steps[i][1]; $('#td').textContent = steps[i][2]; $('#tn').textContent = (i + 1) + ' of ' + steps.length; $('#tnext').textContent = i === steps.length - 1 ? 'Done' : 'Next';
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    let top = r.bottom + 16; if (top + th > innerHeight - 12) top = Math.max(12, r.top - th - 16);
    tip.style.top = top + 'px'; tip.style.left = Math.min(innerWidth - tw - 12, Math.max(12, r.left)) + 'px';
  };
  $('#tskip').onclick = end; $('#tnext').onclick = () => { i++; if (i >= steps.length) end(); else place(); };
  addEventListener('resize', place); cleanup.push(() => { if (t.isConnected) t.remove(); });
  setTimeout(place, 400);
}

/* ============ admin: quick links to every page of the demo ============ */
const PAGES = [
  ['Public site', [['home', 'Home page', 'home'], ['apply', 'Apply form', 'file'], ['login', 'Sign in', 'lock']]],
  ['Student portal', [['dashboard', 'Dashboard', 'grid'], ['tasks', 'Tasks', 'tasks'], ['projects', 'Projects', 'layers'], ['learn', 'Academy', 'play'], ['lesson-1', 'Video lesson', 'book'], ['leaderboard', 'Leaderboard', 'trophy'], ['rewards', 'Rewards & medals', 'gift'], ['sessions', 'Sessions', 'calendar'], ['profile', 'Profile', 'user']]],
  ['Organiser', [['admin', 'Organiser console', 'shield']]]
];
function adminPanel(){
  openModal(`<div class="mh"><div style="display:grid;gap:6px"><h3>Admin</h3><span class="tiny">Jump to any page of the demo. Sign-in code: <b class="mono">271027</b></span></div><button class="iconbtn" data-x aria-label="Close">${ic('x')}</button></div>
    ${PAGES.map(g => `<div class="admgrp"><span class="tiny">${g[0]}</span><div class="admgrid">${g[1].map(p => `<a href="#${p[0]}" class="admlink" data-close-go>${ic(p[2], 18)}<span>${p[1]}</span>${ic('chev', 14)}</a>`).join('')}</div></div>`).join('')}
    <button class="btn btn-line btn-sm" id="admcopy" style="margin-top:6px">${ic('copy', 16)} Copy the link to this site</button>`);
  $$('[data-close-go]').forEach(a => a.addEventListener('click', () => closeModal()));
  $('#admcopy').onclick = () => { const u = location.href.split('#')[0]; try { navigator.clipboard.writeText(u).then(() => toast('Link copied'), () => toast(u)); } catch (e) { toast(u); } };
}

/* ============ earnings calculator ============ */
function calculator(){
  const r = $('#calc'); if (!r) return;
  const draw = () => {
    const n = +r.value, got = MILESTONES.filter(m => n >= m.at), next = MILESTONES.find(m => n < m.at);
    const cash = got.reduce((a, m) => a + m.cash, 0);
    $('#cn').textContent = n; $('#cc').textContent = '₹' + inr(cash); $('#cp').textContent = inr(n * 30);
    $('#cu').textContent = got.length ? got.map(m => m.title.split(' + ')[0]).join(', ') : 'Nothing yet. Your first 10 unlock the certificate.';
    $('#cx').textContent = next ? next.title + ' in ' + (next.at - n) + ' more' : 'Every milestone, including your grand prize entry.';
    r.style.setProperty('--v', (n / 150 * 100) + '%');
    const m = $('.calc .cm'); if (m) m.style.transform = `translateY(${-Math.min(1, n / 100) * 26}px) rotate(${(n % 2 ? 1 : -1) * Math.min(6, n / 20)}deg) scale(${0.9 + Math.min(1, n / 100) * 0.2})`;
  };
  r.oninput = draw; draw();
}

/* ============ find-my-domain quiz ============ */
const DQ = [
  { q:'A free Saturday. You would rather…', a:[['Make something look great', 'creatives'], ['Build or fix something', 'web'], ['Get people talking', 'marketing']] },
  { q:'Friends come to you for…', a:[['Planning the trip', 'events'], ['Bringing everyone together', 'outreach'], ['The best photos', 'media']] },
  { q:'Pick a tool', a:[['Canva or Figma', 'creatives'], ['A code editor', 'web'], ['A stage mic', 'events'], ['A camera', 'media'], ['A WhatsApp group', 'outreach'], ['A sheet of numbers', 'marketing']] }
];
function domainQuiz(){
  const score = {}; let step = 0, last = 'marketing';
  const box = openModal('<div id="dqb"></div>');
  const draw = () => {
    const b = $('#dqb');
    if (step < DQ.length) {
      const Q = DQ[step];
      b.innerHTML = `<div class="mh"><div style="display:grid;gap:8px"><div class="stepper" style="width:140px">${DQ.map((_, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div><h3>${esc(Q.q)}</h3></div><button class="iconbtn" data-x aria-label="Close">${ic('x')}</button></div>
        <div class="choice" style="grid-template-columns:repeat(${Q.a.length > 3 ? 2 : 1},minmax(0,1fr))">${Q.a.map((o, i) => { const d = dom(o[1]); return `<button type="button" data-o="${i}" style="--h:${d.hue};grid-template-columns:40px 1fr;align-items:center;display:grid"><span class="g">${ic(d.icon, 20)}</span><b>${esc(o[0])}</b></button>`; }).join('')}</div>`;
      $$('[data-o]', b).forEach(x => x.onclick = () => { const k = Q.a[x.dataset.o][1]; score[k] = (score[k] || 0) + 1; last = k; step++; draw(); });
    } else {
      const best = Object.keys(score).sort((a, b) => score[b] - score[a] || (b === last) - (a === last))[0];
      const d = dom(best);
      b.innerHTML = `<div class="mh"><span></span><button class="iconbtn" data-x aria-label="Close">${ic('x')}</button></div>
        <div style="display:grid;justify-items:center;text-align:center;gap:10px"><img data-mascot="${d.mascot}" alt="" style="width:180px;height:180px"><span class="tiny">You're a natural for</span><h3 class="d2" style="color:${d.hue}">${esc(d.name)}</h3><p class="muted" style="max-width:40ch">${esc(d.blurb)}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:8px"><button class="btn btn-ink" id="dqapply">Apply as ${esc(d.name)} ${ic('arrow', 18)}</button><button class="btn btn-line" id="dqagain">Try again</button></div></div>`;
      paintMascots();
      const r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 120);
      $('#dqapply').onclick = () => { form.domain = best; closeModal(); location.hash = '#apply'; };
      $('#dqagain').onclick = () => { step = 0; for (const k in score) delete score[k]; draw(); };
    }
  };
  draw();
}

/* ============ Ask Lifto: a small helper that answers from the FAQ ============ */
const LIFTO_EXTRA = [
  ['apply join register sign up how start', 'Applying takes about five minutes and is free. Tap “Apply now” at the top, and you will hear back within 48 hours.', '#apply'],
  ['certificate linkedin', 'Your certificate unlocks at 10 verified sign-ups, with a QR that anyone can scan to verify it.', null],
  ['internship job ppi ppo hire', 'The top 50 get shortlisted for internship interviews with partners, and the top 3 get a paid summer internship interview.', null],
  ['contact email phone human help', 'You can reach a real person at ' + BRAND.email + ' (Mon to Sat, 10 am to 7 pm).', null],
  ['hi hello hey namaste', 'Hi! I am Lifto. Ask me about applying, points, payouts, leagues or certificates.', null]
];
const STOP = new Set('the a an and or but you your yours can could would should will what when where which who whom why how does did do is are was were be been am i me my we our us it its this that these those there here for from with about into onto tell please hey hi any some get got have has had not no yes to of in on at by as if so just like more most very much many'.split(' '));
const FAQ_KEYS = ['who eligible apply join student students college school year stream class', 'fee fees cost free charge price', 'approval approve approved time long review reviewed hours days wait', 'points point work works earn earning score task tasks', 'cash paid payment payout money upi bank reward rewards when', 'league leagues bronze silver gold diamond tier tiers rank', 'switch change domain domains', 'certificate certificates'];
function liftoAnswer(q){
  const words = q.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length > 1 && !STOP.has(w));
  let best = null, bestScore = 0;
  const consider = (keys, text, link) => { const k = ' ' + keys.toLowerCase() + ' '; const sc = words.reduce((a, w) => a + (k.includes(' ' + w + ' ') || (w.length > 4 && k.includes(' ' + w.slice(0, -1))) ? 1 : 0), 0); if (sc > bestScore) { bestScore = sc; best = [text, link]; } };
  FAQ.forEach((f, i) => consider(f[0].replace(/[^a-z0-9\s]/gi, ' ') + ' ' + (FAQ_KEYS[i] || ''), f[1], null));
  LIFTO_EXTRA.forEach(e => consider(e[0], e[1], e[2]));
  return bestScore ? best : ['I only know about the ambassador programme, so I can\'t help with that one. Try asking about applying, points, payouts, leagues or certificates, or write to ' + BRAND.email + '.', null];
}
function lifto(){
  if ($('#liftobtn')) return;
  const b = document.createElement('button'); b.id = 'liftobtn'; b.className = 'lg'; b.setAttribute('aria-label', 'Ask Lifto');
  b.innerHTML = '<img data-mascot="graduate" alt=""><span>Ask Lifto</span>';
  document.body.appendChild(b);
  const panel = document.createElement('div'); panel.id = 'liftop'; panel.className = 'lg'; panel.hidden = true; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Ask Lifto');
  panel.innerHTML = `<div class="lh"><img data-mascot="graduate" alt=""><div><b>Lifto</b><span class="tiny">Answers in seconds</span></div><button class="iconbtn" id="liftox" aria-label="Close">${ic('x')}</button></div>
    <div class="lm" id="liftom"><div class="msg bot">Hi, I'm Lifto. What would you like to know?</div></div>
    <div class="lq">${['Is it free?', 'How do points work?', 'When do I get paid?', 'How do leagues work?'].map(q => `<button>${q}</button>`).join('')}</div>
    <form id="liftof"><input id="liftoi" placeholder="Ask anything" autocomplete="off" aria-label="Your question"><button class="iconbtn" aria-label="Send">${ic('send', 18)}</button></form>`;
  document.body.appendChild(panel);
  Glass.scan(document); paintMascots();
  const add = (text, who, link) => { const m = document.createElement('div'); m.className = 'msg ' + who; m.textContent = text; if (link) { const a = document.createElement('a'); a.href = link; a.textContent = ' Open it →'; a.onclick = () => panel.hidden = true; m.appendChild(a); } $('#liftom').appendChild(m); $('#liftom').scrollTop = 1e6; };
  const ask = q => {
    if (!q.trim()) return; add(q, 'me');
    const t = document.createElement('div'); t.className = 'msg bot typing'; t.innerHTML = '<i></i><i></i><i></i>'; $('#liftom').appendChild(t); $('#liftom').scrollTop = 1e6;
    setTimeout(() => { t.remove(); const [a, l] = liftoAnswer(q); add(a, 'bot', l); }, reduce ? 0 : 650);
  };
  b.onclick = () => { panel.hidden = !panel.hidden; if (!panel.hidden) setTimeout(() => $('#liftoi').focus(), 50); };
  $('#liftox').onclick = () => panel.hidden = true;
  $$('.lq button', panel).forEach(x => x.onclick = () => ask(x.textContent));
  $('#liftof').onsubmit = e => { e.preventDefault(); const i = $('#liftoi'); ask(i.value); i.value = ''; };
}

/* ============ start ============ */
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
route();
lifto();
{
  const sp = document.getElementById('splash');
  let seen = false; try { seen = sessionStorage.getItem('bl-splash') === '1'; sessionStorage.setItem('bl-splash', '1'); } catch (e) {}
  if (sp) setTimeout(() => sp.classList.add('done'), seen || reduce ? 0 : 1100);
}
}
