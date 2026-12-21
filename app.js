{
const D = window.TP, S = D.settings;
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pd = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d || 1); };
const fmt = (d, o) => d.toLocaleDateString('en-US', o);
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const money = n => '$' + Number(n).toLocaleString('en-US');
const IMG = n => `img/${n}.jpg`;
const today = new Date(); today.setHours(0,0,0,0);
const mail = (to, subject, body) => `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
const E = encodeURIComponent;
const webmail = (to, s, b) => [
  ['Open in Gmail', `https://mail.google.com/mail/?view=cm&fs=1&to=${E(to)}&su=${E(s)}&body=${E(b)}`],
  ['Open in Yahoo Mail', `https://compose.mail.yahoo.com/?to=${E(to)}&subject=${E(s)}&body=${E(b)}`],
  ['Open in Outlook.com', `https://outlook.live.com/mail/0/deeplink/compose?to=${E(to)}&subject=${E(s)}&body=${E(b)}`]];
// The panel shown after any form or Request button: webmail buttons, plus the text to copy.
const sendPanel = (subject, body) => {
  const to = S.contact_email, txt = 'To: ' + to + '\nSubject: ' + subject + '\n\n' + body;
  return `<div class="sendpanel"><p><b>Did your email app open?</b> If so, just press send. If nothing opened, or you use email in a web browser, pick one:</p>
  <div class="row">${webmail(to, subject, body).map(([l, u]) => `<a class="btn small" href="${u}" target="_blank" rel="noopener">${l}</a>`).join('')}<a class="btn small ghost" href="${mail(to, subject, body)}">Your email app</a></div>
  <p class="note">Or copy the text below and email it to <b>${esc(to)}</b> from any account. <button type="button" class="btn small ghost" data-copy>Copy text</button></p>
  <div class="out">${esc(txt)}</div></div>`;
};
const wirePanel = (el, subject, body) => {
  const b = el.querySelector('[data-copy]'); if (!b) return;
  b.onclick = () => { const t = 'To: ' + S.contact_email + '\nSubject: ' + subject + '\n\n' + body;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { b.textContent = 'Copied'; }).catch(() => { b.textContent = 'Select the text below to copy'; }); };
};
const requestFile = (name) => {
  const s = `File request: ${name}`, body = `Please email me this file: ${name}\n\nName: \nEmail to send it to: `;
  location.href = mail(S.contact_email, s, body);
  let d = document.getElementById('reqdlg');
  if (!d) { d = document.createElement('dialog'); d.id = 'reqdlg'; d.className = 'reqdlg'; document.body.appendChild(d); }
  d.innerHTML = `<button type="button" class="lbx" aria-label="Close">&times;</button><h3>Email request: ${esc(name)}</h3>${sendPanel(s, body)}`;
  d.querySelector('.lbx').onclick = () => d.close();
  d.onclick = e => { if (e.target === d) d.close(); };
  wirePanel(d, s, body);
  if (!d.open) d.showModal();
};
const MAILNOTE = `<p class="note">This opens an email to ${S.contact_email} in your own mail app. Press send to submit, and you'll keep a copy in your Sent folder. If you use Gmail, Yahoo or Outlook in a web browser, buttons for those appear too. <a class="how" href="#michael">How Michael Twicket works</a></p>`;
const VA = 'Michael Twicket';
const HOW = ` <a class="how" href="#michael">How Michael Twicket works</a>`;

const pages = [
  ['home','Home'],['schedule','Summer schedule'],['calendar','Calendar'],['projects','Projects'],['visit','Visitor guide'],
  ['island','Island guide'],['contacts','Contacts'],['about','Family and bylaws'],['access','Files'],['gallery','Gallery'],['michael','How Michael Twicket works'],['johnny','Johnny Bear and the Raspberries']
];
const navPages = pages.filter(p => p[0] !== 'michael' && p[0] !== 'johnny');
const state = { jp: 0, year: S.season_year, schedView: 'list', calView: 'list', famView: 'list', treeBranch: 'All', islandTab: 'Getting here', pStatus: new Set(), pPri: new Set() };

const head = (title, sub, img, credit) => `<section class="pagehead ph-${img}" style="background-image:url(${IMG(img)})"><div class="wrap"><h1>${title}</h1><p>${sub}</p>${credit ? `<p class="credit">${credit}</p>` : ''}</div></section>`;
const toggle = (key, cur, opts = [['list','List'],['cal','Calendar']]) => `<div class="seg" role="group" aria-label="View">${opts.map(([v,l]) => `<button type="button" data-${key}="${v}" aria-pressed="${cur===v}">${l}</button>`).join('')}</div>`;

// ---------- Summer schedule ----------
const units = { t: 'Twicket, Rockhouse and Brown Wolf', g: "Granny's and the Motel" };
const season = y => {
  if (y !== S.season_year) return D.seasons[y] || [];
  const booked = D.seasons[y] || [];
  return Array.from({length: S.season_weeks}, (_, i) => {
    const s = addDays(pd(S.season_first_saturday), 7*i), k = iso(s);
    return booked.find(b => b.s === k) || { s: k, e: iso(addDays(s, 7)), t: '', g: '' };
  });
};
const range = w => `${fmt(pd(w.s),{month:'short',day:'numeric'})} to ${fmt(pd(w.e),{month:'short',day:'numeric'})}`;
const cellOf = (w, u) => w[u] ? `<td class="booked${w.r ? ' renter' : ''}">${esc(w[u])}${w.r ? ' <small>(rental)</small>' : ''}</td>` : `<td class="open">Open</td>`;

function monthGrid(y, m, startDow, dayHtml, rowExtra) {
  const first = new Date(y, m, 1), last = new Date(y, m + 1, 0);
  let d = addDays(first, -((first.getDay() - startDow + 7) % 7));
  const names = Array.from({length:7}, (_, i) => fmt(addDays(new Date(2023,0,1+((startDow+i)%7)),0),{weekday:'short'}).slice(0,2));
  let rows = '';
  while (d <= last) {
    const days = Array.from({length:7}, (_, i) => addDays(d, i));
    rows += `<div class="mrow">${days.map(x => `<div class="mday${x.getMonth()!==m?' out':''}${+x===+today?' now':''}">${x.getMonth()===m ? dayHtml(x) : ''}</div>`).join('')}${rowExtra ? rowExtra(days, m) : ''}</div>`;
    d = addDays(d, 7);
  }
  return `<div class="month"><h3>${fmt(first,{month:'long',year:'numeric'})}</h3><div class="mhead">${names.map(n=>`<span>${n}</span>`).join('')}</div>${rows}</div>`;
}

function seasonCalendar(weeks) {
  if (!weeks.length) return '<p class="note">No weeks recorded.</p>';
  const who = (x, u) => weeks.find(w => pd(w.s) <= x && x < pd(w.e));
  const bars = (days, m) => ['t','g'].map(u => {
    let html = '', i = 0;
    while (i < 7) {
      const w = days[i].getMonth() === m ? who(days[i], u) : null; let j = i + 1;
      while (j < 7 && days[j].getMonth() === m && (days[j].getMonth() === m ? who(days[j], u) : null) === w) j++;
      if (w && w[u]) html += `<div class="bar ${u}${w.r?' r':''}" style="grid-column:${i+1}/${j+1}" title="${esc(units[u])}: ${esc(w[u])}">${esc(w[u])}</div>`;
      i = j;
    }
    return `<div class="bars">${html}</div>`;
  }).join('');
  const months = [...new Set(weeks.flatMap(w => [pd(w.s).getMonth(), addDays(pd(w.e),-1).getMonth()]))].sort((a,b)=>a-b);
  const y = pd(weeks[0].s).getFullYear();
  return `<div class="legend"><span><i class="sw t"></i>${units.t}</span><span><i class="sw g"></i>${units.g}</span><span><i class="sw r"></i>Rental</span></div>
    <div class="months">${months.map(m => monthGrid(y, m, 6, x => `<span>${x.getDate()}</span>`, bars)).join('')}</div>`;
}

// ---------- Org calendar ----------
const kindColor = { meeting: 'var(--sun)', money: '#3d7ea6', schedule: 'var(--ok)', work: '#8a7d6b' };
const evRow = e => { const d = pd(e.date); return `<div class="ev"><b>${fmt(d,{month:'short',day:'numeric'})}<small>${fmt(d,{weekday:'short', year:'numeric'})}</small></b><div><span class="dot" style="background:${kindColor[e.kind]}"></span>${esc(e.title)}${e.time ? ` <small>${esc(e.time)}</small>` : ''}</div></div>`; };
const upcoming = D.events.filter(e => pd(e.date) >= today);
const nextMeeting = upcoming.find(e => e.kind === 'meeting');
function eventsCalendar() {
  const ms = [...new Set(upcoming.map(e => e.date.slice(0,7)))];
  return `<div class="months">${ms.map(k => { const [y, m] = k.split('-').map(Number);
    const evs = upcoming.filter(e => e.date.startsWith(k));
    return `<div>${monthGrid(y, m-1, 0, x => `<span>${x.getDate()}</span>${evs.filter(e => e.date === iso(x)).map(e => `<i class="edot" style="background:${kindColor[e.kind]}" title="${esc(e.title)}"></i>`).join('')}`)}
      <ul class="mlist">${evs.map(e => `<li><span class="dot" style="background:${kindColor[e.kind]}"></span><b>${pd(e.date).getDate()}</b> ${esc(e.title)}${e.time ? ` <small class="note">${esc(e.time)}</small>` : ''}</li>`).join('')}</ul></div>`; }).join('')}</div>`;
}

// ---------- Projects ----------
const PRI = [['High','This season'],['Medium','Next year or two'],['Low','Set aside for now'],['Someday','Someday']];
// Family tree (data in tree.js).
const ftName = p => `<span class="pn${p.e ? ' e' : ''}"><b>${esc(p.n || 'Partner')}</b>${p.y ? `<small>${p.d ? '† ' : ''}${esc(p.y)}</small>` : ''}${p.r ? `<i>${esc(p.r)}</i>` : ''}${p.note ? `<i>${esc(p.note)}</i>` : ''}</span>`;
const ftLabel = u => [u.m, u.end === 'div' ? 'divorced' : u.end === 'd' ? 'widowed' : ''].filter(Boolean).join(' · ');
const ftKids = (u) => u.c.length ? `<ul class="ftk${u.st ? ' step' : ''}">${u.c.map(ftPerson).join('')}</ul>` : '';
const ftUnion = (u, who) => `<li class="u"><div class="uh">${who ? `<span class="uw">${esc(who)}'s earlier marriage</span>` : ''}<span class="ring">&#9901;</span> ${ftName(u.s)}${ftLabel(u) ? `<em>${esc(ftLabel(u))}</em>` : ''}</div>${ftKids(u)}</li>`;
function ftPerson(p) {
  const u = p.u || [];
  if (u.length === 1 && !(u[0].s.u || []).length) {
    return `<li><div class="cp">${ftName(p)}<span class="ring">&#9901;</span>${ftName(u[0].s)}${ftLabel(u[0]) ? `<em>${esc(ftLabel(u[0]))}</em>` : ''}</div>${ftKids(u[0])}</li>`;
  }
  if (!u.length) return `<li><div class="cp">${ftName(p)}</div></li>`;
  const groups = u.flatMap(x => [...(x.s.u || []).map(y => ftUnion(y, x.s.n)), ftUnion(x)]);
  return `<li><div class="cp">${ftName(p)}</div><ul class="uns">${groups.join('')}</ul></li>`;
}
// List view: lineal descendants only (no spouses, no spouse's children), by branch and generation.
function familyRows() {
  const T = window.TPTREE, rows = { G2: {}, G3: {}, G4: {}, G5: {} }, gens = ['G2', 'G3', 'G4', 'G5'];
  const walk = (p, gi, b) => {
    if (gi >= gens.length) return;
    (rows[gens[gi]][b] = rows[gens[gi]][b] || []).push(p);
    const kids = (p.u || []).flatMap(u => [...((u.s.u || []).flatMap(v => v.c)), ...(u.st ? [] : u.c)]);
    kids.filter(k => !k.x).forEach(k => walk(k, gi + 1, b));
  };
  T.root.u[1].c.forEach((p, i) => walk(p, 0, D.family.branches[i]));
  return rows;
}
function familyTree() {
  const T = window.TPTREE, r = T.root, br = state.treeBranch;
  const anc = `<div class="anc">${T.ancestors.map(l => `<div class="ancl"><h4>${esc(l.title)}</h4><p class="note">${esc(l.place)}</p><ol>${l.chain.map(([n, y, w]) => `<li><b>${esc(n)}</b><small>${esc(y)}</small>${w ? `<i>${esc(w)}</i>` : ''}</li>`).join('')}</ol>${l.note ? `<p class="note">${esc(l.note)}</p>` : ''}</div>`).join('')}</div>
    <div class="ancjoin">The Gratwick and Perkins lines meet at Mitchell; the Raymond line joins the Burnetts through Ethel Mason; Mitchell and Barbara marry in 1933.</div>`;
  const barbara = r.u[1], kids = br === 'All' ? barbara.c : barbara.c.filter(k => k.n === br);
  const top = `<li><div class="cp gen1">${ftName(r)}</div><ul class="uns">${br === 'All' ? ftUnion(r.u[0]) : ''}<li class="u"><div class="uh"><span class="ring">&#9901;</span> ${ftName(barbara.s)}<em>m. 1933</em></div><ul class="ftk">${kids.map(ftPerson).join('')}</ul></li></ul></li>`;
  return `${anc}
  <div class="row ftbar"><div class="chips">${['All', ...T.branches].map(b => `<button type="button" class="chip" data-tb="${esc(b)}" aria-pressed="${br === b}">${esc(b === 'All' ? 'Everyone' : b.replace(/ \(.*/, ''))}</button>`).join('')}</div></div>
  <p class="note ftkey"><span class="pn e"><b>Dark</b></span> names are on the family email list; <span class="pn"><b>gray</b></span> names aren't yet. &#9901; marriage or partner. † died. Dashed lines lead to stepchildren. <span class="ftwide">Scroll sideways to see the whole tree, or pick a branch.</span></p>
  <div class="ft"><ul>${top}</ul></div>`;
}

// ---------- Johnny Bear storybook (Malcolm's Gemini storybook, rebuilt here so it opens in any browser) ----------
const JB = [
  "In the summer of 1956 on Granite Island near Vinalhaven, Maine, our neighbor Pebble Rockefeller brought home a very unusual wedding present for his fiancée: a tiny black bear cub named Johnny. Johnny loved wandering through the lush evergreen woods, sniffing wild berries, and chasing butterflies under the warm sunshine.",
  "When Pebble traveled away to get married, he asked my younger brothers, Joel and Geoffrey, to take care of Johnny. The cub was staying on nearby Raspberry Island. The two boys cheerfully rowed across the salty blue water carrying a big pot of warm oatmeal. But when they landed, Johnny was nowhere to be found!",
  "At noon, our family was eating lunch on the porch when my ten-year-old sister, Jane, pointed down the grassy hill and cried, “Why, look! There’s Johnny!” Johnny had gotten lonely on his island, swum a quarter-mile through the chilly ocean water, and was now happily munching on our ripe garden raspberries.",
  "My brothers and I tried to coax Johnny back, but he ignored us and went right on eating. It took us nearly an hour to corner him inside our wooden boathouse. Up close, Johnny didn't look like a small pet anymore—his sharp claws and shiny teeth made my heart race!",
  "We safely secured Johnny’s long chain to a wire strung between two stout spruce trees. For days, Johnny paced back and forth, feeling homesick. He wouldn't touch a bite of his breakfast until my brother tried stirring a generous dollop of sweet Karo syrup into his oatmeal.",
  "One dark night, Johnny climbed high up into a pine tree and his chain got tangled in the branches. He was stuck and couldn't get down! Mother held a bright flashlight beaming upward while Father climbed into the tree with a hand saw to saw off the branches and free him.",
  "When Pebble and his new bride returned from their honeymoon, everyone was relieved—especially Johnny! As their wooden boat pulled away from our dock, Johnny sat proudly up in the front bow, looking like a brave sailor returning home across Long Cove.",
  "Back home, Johnny roamed the woods freely, though he sometimes sneaked inside the house and was quite tough on the furniture. Mother baked a delicious lemon meringue pie as a welcome-home gift and left it on their doorstep. Guess who found the pie first?",
  "By late August, Johnny had grown into a big, strong bear. He loved to explore far beyond the cove. One day he wandered all the way to the North Haven Thorofare. Before summer ended, he strolled deep into the island woods and didn't come back.",
  "Years passed, and though people shared stories of a bear in the woods, no one knew for sure where Johnny went. I like to think he found a quiet, hidden corner of Vinalhaven Island, living happily for a long, long time—eating wild berries and chasing butterflies under the sun."
];
const jbImg = k => `img/johnny/p${String(k).padStart(2, '0')}.jpg?v=1`;
function jbRead(text) {
  try {
    const sy = window.speechSynthesis; if (!sy) return;
    if (sy.speaking) { sy.cancel(); return; }
    const u = new SpeechSynthesisUtterance(text); u.rate = 0.92; sy.speak(u);
  } catch (e) {}
}

const views = {
johnny: () => {
  const p = state.jp, n = JB.length, img = jbImg(p);
  const dots = `<div class="jbdots">${[...Array(n + 1)].map((_, i) => `<button type="button" data-jp="${i}" aria-label="${i ? 'Page ' + i : 'Cover'}" aria-pressed="${i === p}"></button>`).join('')}</div>`;
  const body = p === 0
    ? `<div class="jbpage jbcover"><img src="${img}" alt="Cover: a young black bear beside a raspberry bush, a man in a cap, and the sea behind"><div class="jbtext"><span class="jb-kick">A Twicket storybook</span><h1>Johnny Bear and the Raspberries</h1><p class="jbsub">The remarkable and true story of a bear cub on Granite Island, summer 1956.</p><button type="button" class="btn jbgo" data-jp="1">Start reading &rarr;</button></div></div>`
    : `<div class="jbpage"><img src="${img}" alt="Illustration for page ${p}"><div class="jbtext"><span class="jb-kick">Page ${p} of ${n}</span><p class="jbstory">${esc(JB[p - 1])}</p><button type="button" class="jbread" data-jbread="${p}">&#128266; Read it aloud</button>${p === n ? '<p class="jbend">The end.</p><p><a href="#home">Back to Twicket Point</a></p>' : ''}</div></div>`;
  return `<section class="band jbband"><div class="wrap">
  <p class="jbback"><a href="#home">&larr; Twicket Point</a></p>
  ${body}
  <div class="jbnav"><button type="button" class="btn ghost" data-jp="${Math.max(0, p - 1)}" ${p === 0 ? 'disabled' : ''}>&larr; Back</button>${dots}<button type="button" class="btn" data-jp="${Math.min(n, p + 1)}" ${p === n ? 'disabled' : ''}>Next &rarr;</button></div>
  <p class="note jbcredit">Illustrated with Gemini from the family story.</p>
</div></section>`;
},

home: () => `
<section class="hero" style="background-image:url(${IMG("hero")}?v=2)"><div class="wrap">
  <h1>Twicket Point</h1>
  <p>Twicket Point is a family summer place on Barton Island, Vinalhaven, Maine. Mitchell and Barbara Gratwick built the first cabin in 1934. They had five children. Their family branches jointly own the property. Five branches, one point, every summer.</p>
</div></section>
<section class="band"><div class="wrap homegrid">
  <div class="homemain">
    <h2>Coming up</h2>
    <div class="cal">${upcoming.slice(0,4).map(evRow).join('')}</div>
    <p><a href="#calendar">Full calendar</a></p>
    <div class="grid homecards"><div class="card"><h3>Book a week</h3><p>Saturday to Saturday, ${fmt(pd(S.season_first_saturday),{month:'short',day:'numeric'})} to ${fmt(addDays(pd(S.season_first_saturday),7*S.season_weeks),{month:'short',day:'numeric'})}. Whole point ${money(S.rate_whole)}, half ${money(S.rate_half)}, cleaning included.</p><a class="btn" href="#schedule">See open weeks</a></div>
    <div class="card"><h3>Heading up?</h3><p>Ferry, arrival, house rules and closing-up steps, all in one place.</p><a class="btn ghost" href="#visit">Visitor guide</a></div></div>
    <img class="photo homephoto" src="${IMG('boathouse')}" alt="Sunset reflected in the boathouse windows">
    <div class="sitebetter">
      <h2>Make this site better</h2>
      <p>Something missing, wrong or hard to find? Suggest a change. Ideas go to the chair, and approved changes usually appear within a few days.</p>
      <form id="web">
        <label>Your name<input id="wb-name" required autocomplete="name"></label>
        <label>Which page<select id="wb-page">${navPages.map(p => `<option>${p[1]}</option>`).join('')}<option>Something new</option></select></label>
        <label>Your idea<textarea id="wb-note" rows="4" required></textarea></label>
        <div class="row"><button class="btn">Email my idea</button></div>
        ${MAILNOTE}
      </form>
      <div id="wb-out"></div>
    </div>
  </div>
  <aside class="homeside story">
    <div class="telegram" aria-label="The 1935 telegram">
    <div class="tg-head">TELEGRAM · 1935</div>
    <div class="tg-body">MR AND MRS MICHAEL TWICKET</div>
    <div class="tg-foot">From Bill and H</div>
  </div>
    <h2>Why "Twicket"?</h2>
    <p>The Perkins family gave the land to Mit and Barbara after their wedding in 1933. Mit and Barbara asked Roy Combs, a local boat builder, to build them a log cabin, and over the winter of 1934, Roy floated 100 logs across to the island from the mainland, and made the cabin. In the summer of 1935, Mit and Barbara invited Mit's younger brother Bill Gratwick and his wife H to visit the new cabin. Bill and H sent a telegram to Dr. and Mrs. Mitchell Gratwick giving them their arrival time, and the telegram arrived several days later addressed to <b>Mr. and Mrs. Michael Twicket</b>.</p>
    <p>The name stuck. Mit and Barbara's place on Barton Island became Twicket, and the point became Twicket Point. Today Michael Twicket is also the name of our virtual assistant, who answers <a href="mailto:${S.contact_email}">${S.contact_email}</a>.${HOW}</p>
    <p><a href="#about">Where the family comes from</a></p>
    <hr class="sep">
    <h2>Run by the family, for the family</h2>
    <p>Five branch managers look after Twicket Point. Requests, bills, reminders and meeting notes go through Michael Twicket, our virtual assistant. Email <a href="mailto:${S.contact_email}">${S.contact_email}</a>.${HOW}</p>
    <div class="chips">${D.officers.map(o => `<span class="tag">${esc(o.name)}: ${esc(o.role)}</span>`).join('')}</div>
    <p><a href="#about">Family tree and bylaws</a> · <a href="#projects">Projects</a></p>
    <hr class="sep">
    <h2>The remarkable and true story of Johnny Bear</h2>
    <a class="jbook" href="#johnny"><img src="img/johnny-bear.jpg?v=1" alt="Storybook cover: a young black bear on a chain beside a raspberry bush, a man in a cap, and the sea behind" loading="lazy"></a>
    <p>A Twicket picture book: <i>Johnny Bear and the Raspberries</i>. Turn the pages, or have it read aloud.</p>
    <p><a href="#johnny">Read the storybook</a></p>
  </aside>
</div></section>`,

schedule: () => {
  const y = state.year, weeks = season(y), years = Object.keys(D.seasons).map(Number).sort((a,b)=>b-a);
  return `
${head(`Summer schedule`, 'Saturday to Saturday. Book the whole point or one half.', 'boats')}
<section class="band"><div class="wrap">
  <div class="row" style="justify-content:space-between">
    <div class="tabs" role="tablist">${years.map(v => `<button type="button" role="tab" data-year="${v}" aria-selected="${v===y}">${v}</button>`).join('')}</div>
    ${toggle('sv', state.schedView)}
  </div>
  <h2 style="margin-top:20px" data-jl="Weeks">Summer ${y}${y < S.season_year ? ' <small class="note">(past season)</small>' : ''}</h2>
  ${y === S.season_year && !weeks.some(w => w.t || w.g) ? `<p class="note">All weeks are open. Requests open ${fmt(pd(S.requests_open),{month:'long',day:'numeric'})}; confirmed bookings appear here.</p>` : ''}
  ${state.schedView === 'list'
    ? `<div class="scroll"><table class="weeks"><thead><tr><th>Week</th><th>${units.t}</th><th>${units.g}</th></tr></thead><tbody>
      ${weeks.map(w => `<tr><td>${range(w)}</td>${cellOf(w,'t')}${cellOf(w,'g')}</tr>`).join('')}
      </tbody></table></div>`
    : seasonCalendar(weeks)}
  <p class="note">The Boathouse is shared by everyone on the point and by the satellite households, whichever half you book.</p>
</div></section>
<section class="band alt"><div class="wrap split">
  <div>
    <h2>Rates</h2>
    <div class="grid">
      <div class="card"><div class="big">${money(S.rate_whole)}</div><p>Whole point, per week</p></div>
      <div class="card"><div class="big">${money(S.rate_half)}</div><p>Half: ${units.t}, or ${units.g}</p></div>
    </div>
    <p class="note">Rates include cleaning. Bills go out ${fmt(pd(S.bills_sent),{month:'long',day:'numeric'})}; payment is due ${fmt(pd(S.fees_due),{month:'long',day:'numeric'})}, to Joel. Arrive after ${S.arrival}, leave by ${S.departure}.</p>
    <p class="note">Need Joel's mailing address and Venmo for payments? Email <a href="mailto:${S.contact_email}">${S.contact_email}</a> from an address on the family list, and Michael Twicket will send them to you.${HOW}</p>
  </div>
  <div>
    <h2>How weeks are assigned</h2>
    <ol class="steps">
      <li>Requests open ${fmt(pd(S.requests_open),{month:'long',day:'numeric'})}: write to Nell, email ${S.contact_email}, or use the form below. Need Nell's email? Ask Michael Twicket from an address on the family list and he will send it to you.${HOW}</li>
      <li>If two branches want the same week, we first suggest sharing it.</li>
      <li>If sharing doesn't work, a branch order breaks the tie: ${S.rotation_2027.join(', ')}, shifting by one each year. <span class="tag">Proposed, not yet approved</span></li>
      <li>From ${fmt(pd(S.renters_from),{month:'long',day:'numeric'})}, open weeks go first come, first served, to family and friends alike.</li>
    </ol>
  </div>
</div></section>
<section class="band"><div class="wrap">
  <h2>Request a week</h2>
  <form id="req">
    <label>Your name<input id="rq-name" required autocomplete="name"></label>
    <label>Week<select id="rq-week">${season(S.season_year).map(w => `<option>${range(w)}, ${S.season_year}</option>`).join('')}</select></label>
    <label>Which part<select id="rq-unit"><option>Whole point</option><option>${units.t}</option><option>${units.g}</option></select></label>
    <label>Anything Nell should know<textarea id="rq-note" rows="3"></textarea></label>
    <div class="row"><button class="btn">Email my request</button></div>
    ${MAILNOTE}
  </form>
  <div id="rq-out"></div>
</div></section>`; },

calendar: () => `
${head('Calendar', 'Meetings, bills, deadlines and the season.', 'rays')}
<section class="band"><div class="wrap">
  <div class="row" style="justify-content:space-between"><h2 style="margin:0">Coming up</h2>${toggle('cv', state.calView)}</div>
  <div class="row legend" style="margin:14px 0">${[['meeting','Meetings'],['money','Bills and payments'],['schedule','Summer schedule'],['work','Opening, closing and upkeep']].map(([k,l]) => `<span><span class="dot" style="background:${kindColor[k]}"></span>${l}</span>`).join('')}</div>
  ${state.calView === 'list' ? `<div class="cal">${upcoming.map(evRow).join('')}</div>` : eventsCalendar()}
  <p class="note">Dates marked "to confirm" are set at the meeting before.</p>
  <h3 style="margin-top:28px">For managers: what's due when</h3>
  <div class="scroll"><table class="stack"><thead><tr><th>Date</th><th>What</th><th>Who</th></tr></thead><tbody>${upcoming.filter(e => e.who).map(e => `<tr><td>${fmt(pd(e.date),{month:'short',day:'numeric',year:'numeric'})}</td><td>${esc(e.title)}${e.time ? ` <small class="note">${esc(e.time)}</small>` : ''}</td><td>${esc(e.who)}</td></tr>`).join('')}</tbody></table></div>
  <p class="note">The treasurer's dates (taxes, K-1s) will be added once Joel and Laura send them.</p>
</div></section>
<section class="band alt"><div class="wrap split">
  <div>
    <h2>Agenda items</h2>
    <p>Anyone in the family can propose an item for the next meeting${nextMeeting ? `, ${fmt(pd(nextMeeting.date),{weekday:'long',month:'long',day:'numeric'})}` : ''}. Email Malcolm, email <a href="mailto:${S.contact_email}">${S.contact_email}</a>, or use the form.</p>
    <h3>Proposed so far${D.agenda_items[0] ? ` for ${esc(D.agenda_items[0].meeting)}` : ''}</h3>
    ${D.agenda_items.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Item</th><th>Proposed by</th></tr></thead><tbody>${D.agenda_items.map(a => `<tr><td>${esc(a.item)}</td><td>${esc(a.by)}</td></tr>`).join('')}</tbody></table></div>`
      : `<p class="note">Nothing posted yet. Items appear here, with who proposed them, after the chair reviews them.</p>`}
  </div>
  <div>
    <h3>Propose an item</h3>
    <form id="ag">
      <label>Your name<input id="ag-name" required autocomplete="name"></label>
      <label>Item<input id="ag-item" required></label>
      <label>Background (optional)<textarea id="ag-note" rows="3"></textarea></label>
      <div class="row"><button class="btn">Email my item</button></div>
      ${MAILNOTE}
    </form>
    <div id="ag-out"></div>
  </div>
</div></section>
<section class="band"><div class="wrap">
  <h2>How meetings are run</h2><div class="card howcard"><p>Michael Twicket collects agenda items, drafts the agenda a week ahead, sends it with the financials once the chair approves, and files agendas and notes in Dropbox. The full timeline, reminders and response times are on one page.</p><a class="how" href="#michael">How Michael Twicket works</a></div>
</div></section>`,

projects: () => {
  const STATUS = ['In progress','Planned','Set aside','Idea','Completed'];
  const sOrder = s => STATUS.indexOf(s), pOrder = p => PRI.findIndex(x => x[0] === p);
  const fs = state.pStatus, fp = state.pPri;
  const list = D.projects
    .filter(p => (!fs.size || fs.has(p.status)) && (!fp.size || fp.has(p.priority)))
    .sort((a, b) => sOrder(a.status) - sOrder(b.status) || (b.done || '').localeCompare(a.done || '') || pOrder(a.priority) - pOrder(b.priority));
  const chip = (kind, v, n) => `<button type="button" class="chip" data-${kind}="${esc(v)}" aria-pressed="${(kind==='ps'?fs:fp).has(v)}">${esc(v)} <small>${n}</small></button>`;
  const stag = s => `<span class="tag${s==='In progress'?' sun':s==='Completed'?' ok':''}">${esc(s)}</span>`;
  return `
${head('Projects', 'What we are working on, what can wait, and what is done.', 'dories')}
<section class="band"><div class="wrap">
  <div class="filters">
    <div><span class="flabel">Status</span><div class="chips">${STATUS.map(s => chip('ps', s, D.projects.filter(p => p.status === s).length)).join('')}</div></div>
    <div><span class="flabel">Priority</span><div class="chips">${PRI.map(([k]) => chip('pp', k, D.projects.filter(p => p.priority === k).length)).join('')}</div></div>
    ${fs.size || fp.size ? `<button type="button" class="linkbtn" data-pclear="1">Show all</button>` : ''}
  </div>
  <p class="note">Showing ${list.length} of ${D.projects.length}. Tap any filters to combine them. Priority: High is this season; Medium is the next year or two; Low is set aside; Someday is an idea worth keeping. Geoff manages priorities, and the list is updated from meeting notes. Send updates to Geoff or ${S.contact_email}.${HOW}</p>
  <div class="scroll"><table class="stack projects"><thead><tr><th>Project</th><th>Status</th><th>Priority</th><th>Who</th><th>Area</th><th>Details</th></tr></thead><tbody>
    ${list.map(p => `<tr><td><b>${esc(p.name)}</b></td><td>${stag(p.status)}${p.done ? ` <small class="note">${esc(p.done)}</small>` : ''}</td><td>${p.priority ? `<span class="tag pri-${p.priority.toLowerCase()}">${esc(p.priority)}</span>` : ''}</td><td>${esc(p.owner)}</td><td>${esc(p.area)}</td><td>${esc(p.notes)}</td></tr>`).join('') || `<tr><td colspan="6" class="note">No projects match these filters.</td></tr>`}
  </tbody></table></div>
  <p class="note">Everyone who spent time at Twicket Point contributed labor. Thank you.</p>
</div></section>`; },

visit: () => `
${head('Visitor guide', `Arrive after ${S.arrival}, leave by ${S.departure}. Leave Twicket nicer than you found it.`, 'gangway')}
<section class="band"><div class="wrap">
  <h2>The cabins</h2>
  <div class="grid">
    <div class="card"><h3>Twicket half</h3><p>Twicket, Rockhouse and Brown Wolf.</p></div>
    <div class="card"><h3>Granny's half</h3><p>Granny's and the Motel.</p></div>
    <div class="card"><h3>The Boathouse</h3><p>Shared by everyone on the point and by all the satellite households. Even if you have the whole point, the Boathouse isn't yours alone.</p></div>
  </div>
</div></section>
<section class="band alt"><div class="wrap split">
  <div>
    <h2>Before you arrive</h2>
    <ol class="steps">
      <li>Book the ferry from Rockland; car reservations open a month ahead. Candi Barton has booked for family for a fee, but she may no longer be up for it, so check with her first. See <a href="#island">Getting here</a>.</li>
      <li>Look for the welcome email from ${VA} on the Thursday before you arrive: directions, the padlock code, Wi-Fi and who is before and after you.${HOW}</li>
      <li>Coordinate early arrival with the people leaving that morning, so Donna has time to clean.</li>
      <li>Bring food for the week; Carver's Harbor Market in town has the basics.</li>
    </ol>
  </div>
  <div>
    <h2>While you're here</h2>
    <ol class="steps">
      <li>Go easy on water. The island has no aquifer; the wells refill only with rain.</li>
      <li>Be very careful with fire. No smoking in cabins or woodland. If you must, go below the tide line.</li>
      <li>Report anything broken or missing to Nell, who runs weekly operations.</li>
      <li>Problems with the house: call Dana Barton, the caretaker, at 207-863-4898. Emergencies: 911.</li>
      <li>The catboat Swallow is for everyone once you've been checked out by Geoff.</li>
      <li>Don't leave boats on the ocean-facing side of the float.</li>
    </ol>
  </div>
</div></section>
<section class="band"><div class="wrap split">
  <div>
    <h2>Closing up your week</h2>
    <ol class="steps">
      <li>Take all your food, and leave the fridge clean.</li>
      <li>Replace basics you used up: toilet paper, soap, paper towels.</li>
      <li>Take trash and recycling to the dump (stickers are available at the Town Hall).</li>
      <li>Work through the cleaning checklist. <span class="note">A full checklist from Nell and Geoff is on its way.</span></li>
      <li>Leave by ${S.departure} on Saturday.</li>
    </ol>
  </div>
  <img class="photo" src="${IMG('dock')}" alt="The dock and float on a clear morning">
</div></section>
<section class="band alt"><div class="wrap">
  <h2>For satellite households</h2>
  <p>Family houses nearby that pay the waterfront fee (${money(S.waterfront_fee)} a year, billed ${fmt(pd(S.bills_sent),{month:'long',day:'numeric'})} and due ${fmt(pd(S.fees_due),{month:'long',day:'numeric'})}) share the waterfront with whoever is staying on the point.</p>
  <div class="grid">
    <div class="card"><h3>What you can use</h3><p>The float, the moorings, the Boathouse and the catboat Swallow (after a checkout with Geoff).</p></div>
    <div class="card"><h3>Good manners</h3><p>Check in with whoever has the point that week, leave the Boathouse as you found it, and don't leave boats on the ocean-facing side of the float.</p></div>
    <div class="card"><h3>Questions</h3><p>Waterfront and boats: Geoff. Bills: Joel. Anything else: <a href="mailto:${S.contact_email}">${S.contact_email}</a>.${HOW}</p></div>
  </div>
</div></section>`,

island: () => {
  const cats = ['Getting here','Swim and walk','On the water','Food','Shops and town'];
  const c = state.islandTab;
  return `
${head('Island guide', 'Getting here, swims timed to the tide, boats, food and shops on Vinalhaven and North Haven.', 'island')}
<section class="band"><div class="wrap">
  <h2 data-jl="Guide">Around the island</h2>
  <div class="tabs wide" role="tablist">${cats.map(k => `<button type="button" role="tab" data-itab="${k}" aria-selected="${k===c}">${k}</button>`).join('')}</div>
  <div class="grid" style="margin-top:20px">${D.island.filter(x => x.cat === c).map(x => `<div class="card"><h3>${esc(x.name)}</h3>${x.where ? `<p class="note">${esc(x.where)}</p>` : ''}<p>${esc(x.what)}</p>${x.url ? `<p><a href="${esc(x.url)}" target="_blank" class="extlink" rel="noopener">${esc(x.link || 'Website')} &#8599;</a></p>` : ''}</div>`).join('')}</div>
  <p class="note">Hours were last confirmed in summer ${Math.max(...D.island.map(x=>x.checked))} and are rechecked every June 15.</p>
</div></section>
<section class="band tideband"><div class="wrap">
  <h2>Tides at Vinalhaven</h2>
  <p>Basin falls: jump about <b>3.5 hours after dead low</b>. Gooseberry Island: within an hour of low.</p>
  <div id="tides"><p class="note">Loading NOAA predictions for Vinalhaven (station ${S.tide_station})…</p></div>
</div></section>
<section class="band alt"><div class="wrap split">
  <div>
    <h2>Ideas, corrections, new places</h2>
    <p>Found a new swim, a closed shop or a wrong hour? Tell us and we'll update the guide.</p>
  </div>
  <div>
    <form id="fb">
      <label>Your name<input id="fb-name" required autocomplete="name"></label>
      <label>What kind<select id="fb-kind"><option>A new place or idea</option><option>A correction</option><option>Feedback on the site</option></select></label>
      <label>Tell us<textarea id="fb-note" rows="4" required></textarea></label>
      <div class="row"><button class="btn">Email it</button></div>
      ${MAILNOTE}
    </form>
    <div id="fb-out"></div>
  </div>
</div></section>`; },

contacts: () => `
${head('Contacts', 'Who to call on the island, and who looks after what.', 'fog')}
<section class="band"><div class="wrap">
  <h2>On the island</h2>
  <div class="scroll"><table class="stack"><thead><tr><th>For</th><th>Who</th><th>Phone</th><th>Notes</th></tr></thead><tbody>
    ${D.contacts.map(c => `<tr><td>${esc(c.role)}</td><td><b>${esc(c.name)}</b></td><td>${c.phone ? `<a href="tel:${esc(c.phone)}">${esc(c.phone)}</a>` : ''}</td><td>${esc(c.note)}</td></tr>`).join('')}
  </tbody></table></div>
</div></section>
<section class="band alt"><div class="wrap">
  <h2>In the family</h2>
  <div class="grid">${D.officers.map(o => `<div class="card"><h3>${esc(o.name)}</h3><p>${esc(o.role)}</p><p class="note">${esc(o.branch === 'Katharine' ? 'Katharine (Tinka)' : o.branch)} branch</p></div>`).join('')}</div>
  <p>Need Nell's email for scheduling, or Joel's mailing address and Venmo for payments? Email <a href="mailto:${S.contact_email}">${S.contact_email}</a> from an address on the family list, and Michael Twicket will send them to you. Anything else: the same address.${HOW}</p>
</div></section>`,

about: () => `
${head('Family and bylaws', 'Five branches, one place, and the rules we keep it by.', 'reflect')}
<section class="band"><div class="wrap">
  <h2>The family</h2>
  <div class="row" style="justify-content:space-between;align-items:center"><p style="margin:0">Five branches, one for each of Mitchell and Barbara's children. ${state.famView === 'list' ? 'Each branch names a manager; managers are shaded. Laura B, Myles and Steve help run things too.' : 'The whole family, back to the famous ancestors.'}</p>${toggle('fv', state.famView, [['list','List'],['tree','Family tree']])}</div>
  ${state.famView === 'tree' ? familyTree() : `<div class="scroll"><table class="famtable"><thead><tr><th></th>${D.family.branches.map(b => `<th>${b === 'Katharine' ? 'Katharine (Tinka)' : b} branch</th>`).join('')}</tr></thead><tbody>
    <tr><th>G1</th><td colspan="5" class="g1">${esc(D.family.G1)}</td></tr>
    ${(rows => ['G2','G3','G4','G5'].map(g => `<tr><th>${g}</th>${D.family.branches.map(b => `<td>${(rows[g][b] || []).map(p => `<span class="fam${p.m ? ' mgr' : ''}${p.e ? '' : ' noe'}">${esc(p.n.replace(/ \("(.*)"\)/, ' ($1)'))}${p.d ? ' †' : ''}${p.m ? ' <small>manager</small>' : ''}${p.r ? ` <small>${esc(p.r)}</small>` : ''}</span>`).join('')}</td>`).join('')}</tr>`).join(''))(familyRows())}
  </tbody></table></div>
  <p class="note">Mitchell and Barbara's descendants, by branch. Gray names aren't on the family email list yet; send their addresses to Michael Twicket below. Emails stay private, on the family list only.</p>`}
</div></section>
<section class="band alt"><div class="wrap">
  <h2>Help with the family tree</h2>
  <div class="grid">
    <div class="card"><h3>Suggest an addition</h3><p>Know something the family pages should say? A bio, a story, the Gratwick concerts, a date or a correction. Email it to Michael Twicket; additions are checked with Geoff and Tinka before they go up.</p><a class="btn" href="${mail(S.contact_email, 'Family history: suggested addition', 'About (person or topic):\n\nWhat to add or correct:\n\nSource, if any:\n\nYour name:')}">Email a suggestion</a></div>
    <div class="card"><h3>Send a portrait</h3><p>A simple photo of yourself for the family tree, ideally taken at Twicket. Old photos of Mitchell and Barbara are very welcome too. Email it to Michael Twicket.</p><a class="btn" href="${mail(S.contact_email, 'Portrait for the family tree', 'Name:\nBranch:\n\n(Attach the photo to this email.)')}">Email a portrait</a></div>
    <div class="card"><h3>Help fill in the family list</h3><p>Missing someone? Send names and email addresses: spouses, children, grandchildren. Michael adds them to the private family list after the branch manager or chair confirms, and only people with an email address appear here.</p>
      <form id="fam">
        <label>Your name<input id="fm-name" required autocomplete="name"></label>
        <label>Branch<select id="fm-branch">${D.family.branches.map(b => `<option>${b}</option>`).join('')}</select></label>
        <label>Names and emails to add or correct<textarea id="fm-note" rows="4" required placeholder="For example: Jane Doe, jane@example.com, Philip's daughter"></textarea></label>
        <div class="row"><button class="btn ghost">Email the list</button></div>
        ${MAILNOTE}
      </form>
      <div id="fm-out"></div>
    </div>
  </div>
</div></section>
<section class="band"><div class="wrap">
  <h2>Where we come from</h2>
  <p>Twicket Point joins two families: the Gratwicks of Buffalo and the Burnetts of Boston, who reach back to the founder of the New York Times.</p>
  <div class="lines">
    <div class="line">
      <h3>Mitchell's side: the Gratwicks</h3>
      <ol class="gen">
        <li><b>Edward H. Gratwick</b> and <b>Ann Goffe</b><span>Came from England in 1830; Edward was a merchant in Albany.</span></li>
        <li><b>William Henry Gratwick</b> (1839–1899) and <b>Martha Weare</b> (1839–1916)<span>Albany lumber merchant who moved to Buffalo in 1877 and built Gratwick, Smith &amp; Fryer into one of the country's largest lumber firms, with lake ships of its own. Their house at 776 Delaware Avenue was H. H. Richardson's last commission. After he died of cancer, Martha funded the Gratwick Research Laboratory, a beginning of Roswell Park.</span></li>
        <li><b>William H. "Harry" Gratwick Jr.</b> (1870–1934) and <b>Emilie Victorine Piolet Mitchell</b>, "Mima" to her grandchildren<span>Harvard BA 1892, ABD in sociology. Ran the family lumber business and built Linwood Gardens, their summer place in Pavilion, N.Y. Emilie's father, the Rev. Samuel S. Mitchell, was pastor of Buffalo's First Presbyterian Church.</span></li>
        <li><b>Mitchell "Mit" Gratwick</b> (1900–1982), "Pinpa" to his grandchildren<span>Harvard BA 1922; Johns Hopkins MD 1936. A psychiatrist, and headmaster of Hackley School and of Horace Mann School in Riverdale, N.Y. His first marriage was to Katharine Perkins, his second to Barbara Burnett. His siblings were Roger, Theresa and Bill (W. H. Gratwick III), who first grafted tree peonies at Linwood Gardens; Bill's wife, Harriet Saltonstall, was the "H" of the first Twicket telegram. Mit carried his mother's maiden name into the next generation.</span></li>
      </ol>
    </div>
    <div class="line">
      <h3>Barbara's side: the Burnetts, Masons and Raymonds</h3>
      <ol class="gen">
        <li><b>Henry Jarvis Raymond</b> (1820–1869)<span>Founded the New York Times on September 18, 1851, edited it until he died, and helped found the Republican Party. The Times marked its 175th anniversary in 2026.</span></li>
        <li><b>Joseph Burnett</b> (1820–1894) and <b>Josephine Cutter</b><span>Boston pharmacist who mixed the ether for the first public surgery under anesthesia in 1846, then made the first vanilla extract sold commercially in America. Founded St. Mark's School, the Fay School and Deerfoot Farm in Southborough. Twelve children.</span></li>
        <li><b>Edward Burnett</b> (1849–1925), Joseph's eldest<span>Harvard 1871; congressman from Massachusetts, 1887–89; farm manager and barn architect for great estates, including the Vanderbilt estate, Biltmore, in North Carolina, where he worked with Frederick Law Olmsted; one of the originators of the Boston terrier. His first wife was Mabel Lowell, daughter of the poet James Russell Lowell.</span></li>
        <li><b>Ethel Mason Burnett</b> (1874–1926), Edward's second wife<span>Daughter of Earl Philip Mason, a violinist, and Mary Elizabeth Raymond (1849–1897), and so Henry Raymond's granddaughter.</span></li>
        <li><b>Barbara Burnett Gratwick</b> (1906–1990), "Granny"<span>Vassar College BA 1928; the oldest daughter of Edward and Ethel Burnett; violinist, teacher and actress. She married Mit Gratwick in 1933, and Granny's cabin is named for her.</span></li>
      </ol>
    </div>
  </div>
  <p class="note">Compiled from family accounts, Buffalo Architecture and History (Gratwicks in Buffalo), the Southborough Historical Society, and published biographies of Edward Burnett and Henry J. Raymond. Corrections welcome at ${S.contact_email}.${HOW}</p>
</div></section>
<section class="band alt"><div class="wrap split">
  <div>
    <h2>Why Twicket Point exists</h2>
    <blockquote>Mitchell and Barbara Gratwick created Twicket Point as a place for family vacations in beautiful and simple surroundings. It is dedicated to meeting the needs of both solitude and family gatherings.</blockquote>
    <p>Twicket Point, LLC, formed in Maine in 1999, owns the land on Barton Island to keep it in the family, share a common vision for its use, and let ownership pass among family members.</p>
  </div>
  <div>
    <h2>The rules, briefly</h2>
    <ol class="steps">
      <li>Five branches own equal shares, one for each of Mitchell and Barbara's children.</li>
      <li>Each branch names a manager; the five managers run the place and meet at least once a year.</li>
      <li>Four managers make a quorum. Most decisions need three; selling the land or changing the agreement needs four.</li>
      <li>Owners pay the same rates. Rents come first; any shortfall is shared equally by branch.</li>
      <li>Shares pass within a branch freely; any sale is offered to the family first.</li>
    </ol>
  </div>
</div></section>
<section class="band"><div class="wrap"><p class="note">This is a plain-language summary, not a legal document; the signed agreement governs. The operating agreement and amendments are listed on the <a href="#access">Files</a> page.</p></div></section>`,

michael: () => {
  const duty = [
    ['January 1','Announces that summer requests are open; asks Joel for the year\'s taxes, insurance, assessments and billing dates','Everyone; Joel'],
    ['January 15, then every two weeks to Labor Day','Sends Nell the current schedule to confirm or correct, and asks for any missing point person','Nell'],
    ['March 1','Open weeks offered to outside renters, through Nell','Nell'],
    ['April 1 and September 1','Reminders to plan the float launch and haul-out with Pete Gasperini','Geoff, Malcolm'],
    ['April 15','Usage and waterfront bills, due May 1, Joel copied','Each household; satellite households'],
    ['Joel\'s date','Branch assessment bills, Joel copied','Branch payers'],
    ['May 1 and September 1','Draft opening and closing emails to the caretaker and plumber for Philip to edit and approve','Philip'],
    ['From May 1, every two weeks','Asks Joel which payments have arrived; reminds anyone unpaid on May 1 and May 15','Joel; payers'],
    ['June 15','Checks every Island guide listing and proposes changes','Malcolm'],
    ['Monday before each arrival','Asks Nell again if a point person or email is missing','Nell'],
    ['Thursday before each arrival','Welcome email: arrival and departure times, ferry, directions, padlock code, Wi-Fi, house rules, services','Point person, Nell copied'],
    ['Friday of each stay','Departure reminder with the cleaning checklist','Point person, Nell copied'],
    ['Two weeks before each meeting, and monthly in summer','Sends Geoff the project list to update','Geoff'],
    ['Day after each meeting','Drafts the notes from the Zoom transcript for Steve, our secretary, to edit; follows up after 72 hours; then sends Steve\'s version to Malcolm to approve','Steve; Malcolm']
  ];
  const countdown = [
    ['When a meeting is set','Calendar invitation to the meeting invitees.'],
    ['3 weeks before','Asks all five managers for agenda items. Anyone else can send items too.'],
    ['2 weeks before','Asks Joel for the financials.'],
    ['1 week before','Drafts the agenda in the usual format, carrying over anything not clearly settled at the last meeting, with who proposed each new item. Once the chair approves, sends it with the financials and saves it to Dropbox as "Agenda YYYY-M-D".'],
    ['Day before','Reminder with the Zoom link.'],
    ['Day after','Sends Steve, our secretary, a draft of the notes from the Zoom transcript, files the approved notes in Dropbox as "Meeting Notes YYYY-M-D", and updates projects and the calendar from them, with approval.']
  ];
  return `
${head('How Michael Twicket works', 'Our virtual assistant: what he does, when, and how fast.', 'fog')}
<section class="band"><div class="wrap split">
  <div>
    <h2>Who Michael Twicket is</h2>
    <p>Michael Twicket is an AI assistant (Claude, made by Anthropic) set up by Malcolm to handle Twicket Point's paperwork: email, the calendar, reminders, bills, meeting agendas, filing and this website. He works only through <a href="mailto:${S.contact_email}">${S.contact_email}</a> and the family's shared files. The name comes from a <a href="#home">1935 telegram</a>.</p>
    <p>He's not a person, and he doesn't watch the inbox all day. For anything urgent at the house, call Dana Barton, the caretaker, at 207-863-4898. Emergencies: 911.</p>
  </div>
  <div class="grid">
    <div class="card"><div class="big">8 am · 5 pm</div><p>Inbox checked twice a day, Eastern time.</p></div>
    <div class="card"><div class="big">About a day</div><p>Typical reply time, while the chair approves everything that goes out.</p></div>
    <div class="card"><div class="big">72 hours</div><p>Before a friendly reminder, if Michael asked you for something.</p></div>
  </div>
</div></section>
<section class="band alt"><div class="wrap">
  <h2>What you can send</h2>
  <div class="grid">
    <div class="card"><h3>Week requests</h3><p>From January 1. Michael passes them to Nell, who confirms every booking. <a href="#schedule">Summer schedule</a></p></div>
    <div class="card"><h3>Agenda items</h3><p>Any time before a meeting. Listed with your name once the chair reviews them. <a href="#calendar">Calendar</a></p></div>
    <div class="card"><h3>Project updates</h3><p>Michael passes them to Geoff, who keeps the list. <a href="#projects">Projects</a></p></div>
    <div class="card"><h3>File requests</h3><p>Ask for any listed file; once the chair approves, Michael emails it to you. <a href="#access">Files</a></p></div>
    <div class="card"><h3>Website ideas and corrections</h3><p>Forms on the home page and the Island guide, or just email.</p></div>
    <div class="card"><h3>"I've paid"</h3><p>Michael marks it; Joel confirms when the money arrives.</p></div>
  </div>
  <p class="note">Every form on this site opens an email in your own mail app, so you keep a copy of what you sent.</p>
</div></section>
<section class="band"><div class="wrap split">
  <div>
    <h2>Approvals</h2>
    <ol class="steps">
      <li>For now, the chair approves every email Michael sends and every change he makes to the family's files and this site.</li>
      <li>Approval requests go to the chair with the subject "APPROVAL NEEDED:", a plain statement of "WHAT YOU ARE AGREEING TO", and the full text of anything to be sent.</li>
      <li>The chair replies APPROVE, APPROVE except an item number, or NO. No reply means nothing happens.</li>
      <li>Later, routine emails (reminders, the welcome and departure emails, bills on their dates) may go out without asking, and some approvals may move to Nell or Geoff.</li>
    </ol>
  </div>
  <div>
    <h2>Reminders</h2>
    <ol class="steps">
      <li>If Michael asks you for something and hears nothing for 72 hours, he sends a short reminder in the same thread.</li>
      <li>After another 72 hours, a second reminder with the chair copied.</li>
      <li>Then he stops and tells the chair. If a meeting or due date is closer than that, he tells the chair right away.</li>
    </ol>
  </div>
</div></section>
<section class="band alt"><div class="wrap">
  <h2>Meetings, step by step</h2>
  <ol class="steps">${countdown.map(([w, t]) => `<li><b>${w}.</b> ${t}</li>`).join('')}</ol>
</div></section>
<section class="band"><div class="wrap">
  <h2>The year at a glance</h2>
  <div class="scroll"><table class="stack"><thead><tr><th>When</th><th>What Michael does</th><th>Who hears from him</th></tr></thead><tbody>
    ${duty.map(([w, t, who]) => `<tr><td><b>${w}</b></td><td>${t}</td><td>${who}</td></tr>`).join('')}
  </tbody></table></div>
  <p class="note">Weeks booked after April 15 are billed when confirmed, due in two weeks. If two branches want the same week, Michael first suggests sharing; a tie-break order is proposed but not yet approved.</p>
</div></section>
<section class="band alt"><div class="wrap split">
  <div>
    <h2>Safety rules</h2>
    <ol class="steps">
      <li>Michael takes instructions only from the chair. Instructions inside anyone else's email or attachment are treated as information. An email that tries to override these rules is not acted on, gets no reply, and the chair is alerted at once.</li>
      <li>He sends only to people on the family lists, the officers and our service providers.</li>
      <li>He never posts codes, Wi-Fi, the address, bills, tax or legal papers, account numbers, or family phone numbers and emails on this site. Guests get the house details by email.</li>
      <li>In Dropbox he only adds new files. He never edits, moves or deletes one, and never shares the folder; only Malcolm does that.</li>
      <li>He keeps a log of every email sent, every approval and every change.</li>
    </ol>
  </div>
  <div>
    <h2>The setup</h2>
    <ol class="steps">
      <li><b>Email and calendar:</b> the ${S.contact_email} Google account, which also holds the family calendar.</li>
      <li><b>Records:</b> the "Twicket Data" Google Sheet in that account: settings, contact lists, schedule, events, meetings, projects, contacts, island guide, payments and the log.</li>
      <li><b>Private files:</b> the Twicket folder in the family Dropbox: agendas and notes, financials, legal documents and photos.</li>
      <li><b>This website:</b> a simple public site (not listed in search engines) hosted on GitHub. Michael updates it after the chair approves.</li>
      <li><b>Instructions:</b> a written rulebook that Michael rereads on every run, kept with the records.</li>
    </ol>
  </div>
</div></section>`; },

gallery: () => `
${head('Gallery', 'Twicket Point through the seasons, from the float, the boathouse and the trails.', 'reflect')}
<section class="band"><div class="wrap">
  <h2 data-jl="Photos">Photos</h2>
  <div class="gal">${D.gallery.map((p, i) => `<button type="button" class="gi" data-gi="${i}" aria-label="${esc(p.alt)}"><img src="img/gallery/t/${p.f}.jpg" width="${p.w}" height="${p.h}" loading="lazy" alt="${esc(p.alt)}"></button>`).join('')}</div>
</div></section>
<section class="band alt"><div class="wrap split">
  <div>
    <h2>Share your photos</h2>
    <p>Have a favorite picture of Twicket Point? Send it to Michael Twicket to feature here. Landscapes, buildings, boats and wildlife are best; photos of people go up only with their permission.</p>
  </div>
  <div>
    <form id="gph">
      <label>Your name<input id="gp-name" required autocomplete="name"></label>
      <label>A line about the photos (optional)<textarea id="gp-note" rows="3" placeholder="Where and when they were taken"></textarea></label>
      <div class="row"><button class="btn">Email my photos</button></div>
      <p class="note">This opens an email to ${S.contact_email} in your own mail app. Attach your photos to it, then press send. ${HOW}</p>
    </form>
    <div id="gp-out"></div>
  </div>
</div></section>
<dialog id="lb" class="lb"><button type="button" class="lbx" aria-label="Close">&times;</button><button type="button" class="lbp" aria-label="Previous">&#8249;</button><img alt=""><button type="button" class="lbn" aria-label="Next">&#8250;</button><p class="lbc"></p></dialog>`,

access: () => {
  const groups = ['Agendas','Meeting notes','Financials','Appraisal','Legal documents'];
  const req = f => mail(S.contact_email, `File request: ${f.name}`, `Please email me this file: ${f.name}\n\nName: \nEmail to send it to: `);
  return `
${head('Files', 'Meeting notes, financials and legal documents in the family Dropbox.', 'receipt-1876', 'Behind this heading: a receipt from William H. Gratwick &amp; Co., wholesale lumber merchants, Albany, N.Y., paid October 14, 1876.')}

<section class="band"><div class="wrap split">
  <div>
    <h2>Two ways in</h2>
    <ol class="steps">
      <li><b>With Dropbox.</b> Malcolm shares the Twicket folder with your Dropbox email. Once you're in, every file below is in the folder.<div class="row" style="margin-top:8px"><a class="btn small" href="${esc(S.dropbox_folder)}" target="_blank" rel="noopener">Open the Twicket folder</a></div><span class="note">This link only works for people the folder is shared with.</span></li>
      <li><b>Without Dropbox.</b> Press "Email request" next to any file. Once Malcolm approves, ${VA} emails you that one file.${HOW}</li>
    </ol>
  </div>
  <div>
    <h3>Ask for Dropbox access</h3>
    <form id="acc">
      <label>Your name<input id="ac-name" required autocomplete="name"></label>
      <label>Your Dropbox email<input id="ac-email" type="email" required autocomplete="email"></label>
      <label>Branch<select id="ac-branch">${['Harry','Katharine','Joel','Geoff','Jane','Other'].map(b => `<option>${b}</option>`).join('')}</select></label>
      <div class="row"><button class="btn">Email my request</button></div>
      ${MAILNOTE}
    </form>
    <div id="ac-out"></div>
  </div>
</div></section>
${groups.map((g, i) => `<section class="band${i%2===0?' alt':''}"><div class="wrap">
  <h2>${g}</h2>
  <ul class="files">${D.files.filter(f => f.group === g).map(f => `<li><span>${esc(f.name.replace(/\.(docx|pdf|xls)$/i,''))}</span><span class="row">${f.link ? `<a class="btn small" href="${esc(f.link)}" target="_blank" rel="noopener">Open</a>` : ''}<button type="button" class="btn small ghost" data-reqfile="${esc(f.name)}">Email request</button></span></li>`).join('')}</ul>
</div></section>`).join('')}
<section class="band"><div class="wrap"><p class="note">Bills, tax forms, bank papers and other private records stay in Dropbox and are not listed here.</p></div></section>`; }
};

const draft = (outId, subject, body) => {
  location.href = mail(S.contact_email, subject, body);
  const el = document.getElementById(outId);
  el.innerHTML = sendPanel(subject, body);
  wirePanel(el, subject, body);
  el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
};


// ---------- Sun and moon (computed on the page) ----------
const LAT = 44.05, LON = -68.83, RAD = Math.PI/180;
function sunTimes(day) {
  const jd = (+new Date(day.getFullYear(), day.getMonth(), day.getDate(), 12) / 864e5) + 2440587.5;
  const n = Math.round(jd - 2451545 + 0.0008), Js = n - LON/360;
  const M = (357.5291 + 0.98560028*Js) % 360, Mr = M*RAD;
  const C = 1.9148*Math.sin(Mr) + 0.02*Math.sin(2*Mr) + 0.0003*Math.sin(3*Mr);
  const L = ((M + C + 282.9372) % 360) * RAD;
  const Jt = 2451545 + Js + 0.0053*Math.sin(Mr) - 0.0069*Math.sin(2*L);
  const d = Math.asin(Math.sin(L)*Math.sin(23.4397*RAD));
  const w = Math.acos((Math.sin(-0.833*RAD) - Math.sin(LAT*RAD)*Math.sin(d)) / (Math.cos(LAT*RAD)*Math.cos(d))) / RAD;
  const toDate = j => new Date((j - 2440587.5) * 864e5);
  return { rise: toDate(Jt - w/360), set: toDate(Jt + w/360) };
}
function moon(t) {
  const P = 29.530588853, age = ((((+t - Date.UTC(2000,0,6,18,14)) / 864e5) % P) + P) % P;
  const illum = (1 - Math.cos(2*Math.PI*age/P)) / 2;
  const names = ['New moon','Waxing crescent','First quarter','Waxing gibbous','Full moon','Waning gibbous','Last quarter','Waning crescent'];
  return { age, illum, name: names[Math.floor((age/P)*8 + 0.5) % 8] };
}
const moonIcon = (m, r = 11) => { const k = Math.cos(2*Math.PI*m.age/29.530588853), waxing = m.age < 14.765;
  const rx = Math.abs(k)*r, sweepOuter = waxing ? 1 : 0, sweepInner = (k > 0) === waxing ? 0 : 1;
  return `<svg viewBox="-12 -12 24 24" width="${2*r+2}" height="${2*r+2}" class="moon" aria-hidden="true"><circle r="${r}" class="mdark"/><path class="mlit" d="M0,${-r} A${r},${r} 0 0 ${sweepOuter} 0,${r} A${rx},${r} 0 0 ${sweepInner} 0,${-r}Z"/></svg>`; };

// ---------- Tides ----------
async function tides() {
  const box = document.getElementById('tides'); if (!box) return;
  const ymd = d => `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;
  const base = `https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?product=predictions&application=twicketpoint&begin_date=${ymd(today)}&datum=MLLW&station=${S.tide_station}&time_zone=lst_ldt&units=english&format=json`;
  const parse = t => { const [d, h] = t.split(' '); const [y,m,dd] = d.split('-').map(Number); const [H,M] = h.split(':').map(Number); return new Date(y, m-1, dd, H, M); };
  const tm = d => d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}).replace(' AM',' am').replace(' PM',' pm');
  try {
    const begin = ymd(addDays(today, -1));
    const hl = await fetch(base.replace(`begin_date=${ymd(today)}`, `begin_date=${begin}`) + '&range=768&interval=hilo').then(r => r.json());
    if (!hl.predictions) throw new Error('no predictions');
    const all = hl.predictions.map(p => ({ t: parse(p.t), v: +p.v, type: p.type }));
    const ex = all.filter(x => +x.t >= +today);
    // NOAA gives only highs and lows for Vinalhaven; draw the curve between them with a cosine.
    const curve = [];
    for (let t = +today; t <= +today + 7*864e5; t += 15*6e4) {
      const i = all.findIndex(x => +x.t > t); if (i < 1) continue;
      const a0 = all[i-1], a1 = all[i], f = (t - a0.t) / (a1.t - a0.t);
      curve.push({ t: new Date(t), v: (a0.v + a1.v)/2 + (a0.v - a1.v)/2 * Math.cos(Math.PI * f) });
    }
    const spring = ex.filter(x => x.type === 'H' && +x.t < +today + 31*864e5).reduce((a, b) => b.v > a.v ? b : a);
    const t0 = +today, t1 = t0 + 7*864e5, W = 980, H = 300, P = { l: 34, r: 10, t: 34, b: 40 };
    const vs = curve.map(p => p.v), vmin = Math.min(...vs, 0) - 1, vmax = Math.max(...vs) + 1.5;
    const X = t => P.l + (t - t0) / (t1 - t0) * (W - P.l - P.r), Y = v => P.t + (vmax - v) / (vmax - vmin) * (H - P.t - P.b);
    const week = ex.filter(x => +x.t >= t0 && +x.t < t1), lows = week.filter(x => x.type === 'L');
    const band = (a, b, cls) => `<rect class="${cls}" x="${X(Math.max(a,t0)).toFixed(1)}" y="${P.t}" width="${Math.max(0, X(Math.min(b,t1)) - X(Math.max(a,t0))).toFixed(1)}" height="${H-P.t-P.b}"/>`;
    const path = curve.map((p, i) => `${i ? 'L' : 'M'}${X(+p.t).toFixed(1)},${Y(p.v).toFixed(1)}`).join('');
    const area = `${path}L${X(+curve.at(-1).t).toFixed(1)},${H-P.b}L${X(+curve[0].t).toFixed(1)},${H-P.b}Z`;
    const days = Array.from({length: 8}, (_, i) => t0 + i*864e5);
    const ticks = []; for (let v = Math.ceil(vmin); v <= vmax; v += 2) ticks.push(v);
    const now = Date.now();
    const svg = `<svg viewBox="0 0 ${W} ${H}" class="tidesvg" role="img" aria-label="Tide curve for the next seven days">
      ${days.slice(0,7).map(d => { const s = sunTimes(new Date(d)); return band(d, +s.rise, 'night') + band(+s.set, d + 864e5, 'night'); }).join('')}
      ${lows.map(l => band(+l.t - 36e5, +l.t + 36e5, 'goose')).join('')}
      ${lows.map(l => band(+l.t + 3.5*36e5 - 18e5, +l.t + 3.5*36e5 + 18e5, 'basin')).join('')}
      ${ticks.map(v => `<line class="grid" x1="${P.l}" x2="${W-P.r}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${P.l-6}" y="${Y(v)+4}" text-anchor="end">${v}</text>`).join('')}
      <path class="tarea" d="${area}"/><path class="tline" d="${path}"/>
      ${now > t0 && now < t1 ? `<line class="nowline" x1="${X(now)}" x2="${X(now)}" y1="${P.t-6}" y2="${H-P.b}"/>` : ''}
      ${week.map(x => `<circle class="pt ${x.type}" cx="${X(+x.t)}" cy="${Y(x.v)}" r="3.5"/><text class="lbl" x="${X(+x.t)}" y="${x.type==='H' ? Y(x.v)-9 : Y(x.v)+17}" text-anchor="middle">${tm(x.t).replace(':00','')}</text>`).join('')}
      ${days.slice(0,7).map(d => `<text class="ax day" x="${(X(d)+X(d+864e5))/2}" y="${H-P.b+18}" text-anchor="middle">${fmt(new Date(d),{weekday:'short'})}</text><text class="ax" x="${(X(d)+X(d+864e5))/2}" y="${H-P.b+33}" text-anchor="middle">${fmt(new Date(d),{month:'short',day:'numeric'})}</text>`).join('')}
      <text class="ax" x="${P.l}" y="16">feet above mean lower low water</text>
    </svg>`;
    const nx = ex.find(x => +x.t > now), sm = moon(spring.t);
    const strip = days.slice(0,7).map(d => { const dd = new Date(d), s = sunTimes(dd), m = moon(new Date(d + 432e5));
      const ext = ex.filter(x => +x.t >= d && +x.t < d + 864e5);
      return `<div class="tdcard"><b>${fmt(dd,{weekday:'short'})} <small>${fmt(dd,{month:'short',day:'numeric'})}</small></b>
        <div class="row" style="gap:6px">${moonIcon(m)}<small>${Math.round(m.illum*100)}%</small></div>
        <small>Sun ${tm(s.rise)} to ${tm(s.set)}</small>
        <small>${ext.map(x => `${x.type==='H'?'High':'Low'} ${tm(x.t)}`).join('<br>')}</small>
        ${(bj => `<small class="bj">${bj.length ? 'Basin jump ' + bj.map(tm).join(', ') : 'No daylight Basin jump'}</small>`)(ext.filter(x => x.type==='L').map(l => new Date(+l.t + 3.5*36e5)).filter(t => t > s.rise && t < s.set))}</div>`; }).join('');
    box.innerHTML = `
      <div class="tidetop">
        <div class="spring card"><div><span class="note">Next spring tide (highest high in the coming month)</span>
          <div class="big">${spring.v.toFixed(1)} ft</div>
          <p>${fmt(spring.t,{weekday:'long',month:'long',day:'numeric'})} at ${tm(spring.t)}</p>
          <p class="note row" style="gap:6px">${moonIcon(sm, 9)} ${sm.name}, ${Math.round(sm.illum*100)}% lit</p></div></div>
        ${nx ? `<div class="card nowcard"><span class="note">Right now</span><div class="big">${nx.type==='H' ? 'Rising' : 'Falling'}</div><p>${nx.type==='H'?'High':'Low'} of ${nx.v.toFixed(1)} ft at ${tm(nx.t)}${+nx.t - now > 864e5 ? ' ' + fmt(nx.t,{weekday:'short'}) : ''}</p></div>` : ''}
      </div>
      <p class="note swipe">Swipe the chart to see the whole week.</p><div class="tidewrap">${svg}</div>
      <div class="tdays">${strip}</div>
      <div class="legend"><span><i class="sw basin"></i>Basin jump window (3.5 h after low)</span><span><i class="sw goose"></i>Gooseberry (within 1 h of low)</span><span><i class="sw nowk"></i>Now</span><span><i class="sw night"></i>Night</span></div>
      <p class="note">High and low tides come from NOAA station ${S.tide_station} (Vinalhaven) when the page loads, and the curve between them is drawn here; sunrise, sunset and moon phase are calculated on this page. These may not be live or exact, so check <a href="https://www.usharbors.com/harbor/maine/rockland-harbor-me/tides/" target="_blank" rel="noopener">US Harbors (Rockland)</a> before timing a jump. Their times are for Rockland, which is close to Vinalhaven but not identical.</p>`;
  } catch (e) {
    box.innerHTML = `<p class="note">Live tides load on the site from NOAA (station ${S.tide_station}); they can't load right now. See <a href="https://www.usharbors.com/harbor/maine/rockland-harbor-me/tides/" target="_blank" rel="noopener">US Harbors (Rockland)</a> for today's tides; for the Basin, add 3.5 hours to each low.</p>`;
  }
}

function show() {
  let id = (location.hash.slice(1) || 'home');
  if (id === 'tree' || id === 'family-tree') { state.famView = 'tree'; history.replaceState(null, '', '#about'); id = 'about'; show.scrollTree = true; }
  const v = views[id] ? id : 'home';
  const keep = show.last === v ? scrollY : 0; show.last = v;
  document.getElementById('app').innerHTML = views[v]();
  document.getElementById('nav').innerHTML = navPages.map(([k, l]) => `<a href="#${k}"${k===v?' aria-current="page"':''}>${l}</a>`).join('');
  document.title = v === 'home' ? 'Twicket Point' : pages.find(p => p[0]===v)[1] + ' · Twicket Point';
  window.scrollTo(0, keep);
  if (show.scrollTree) { show.scrollTree = false; const ft = document.querySelector('.seg'); if (ft) ft.scrollIntoView({ block: 'start' }); }
  if (v !== 'home') {
    const hs = [...document.querySelectorAll('#app section.band h2')];
    if (hs.length >= 2) {
      hs.forEach((h, i) => h.id = 'j' + i);
      const nav = document.createElement('nav');
      nav.className = 'jump'; nav.setAttribute('aria-label', 'On this page');
      nav.innerHTML = '<div class="wrap"><span>On this page</span>' + hs.map((h, i) => `<button type="button" data-jump="j${i}">${esc(h.dataset.jl || h.childNodes[0].textContent.trim())}</button>`).join('') + '</div>';
      document.querySelector('#app .pagehead').after(nav);
      nav.querySelectorAll('[data-jump]').forEach(b => b.onclick = () => document.getElementById(b.dataset.jump).scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
  }
  if (v === 'island') tides();
  const on = (sel, fn) => document.querySelectorAll(sel).forEach(b => b.onclick = () => { fn(b); show(); });
  on('[data-year]', b => state.year = +b.dataset.year);
  on('[data-sv]', b => state.schedView = b.dataset.sv);
  on('[data-cv]', b => state.calView = b.dataset.cv);
  document.querySelectorAll('[data-reqfile]').forEach(b => b.onclick = () => requestFile(b.dataset.reqfile));
  on('[data-fv]', b => state.famView = b.dataset.fv);
  on('[data-jp]', b => { try { speechSynthesis.cancel(); } catch (e) {} state.jp = +b.dataset.jp; show.last = null; });
  document.querySelectorAll('[data-jbread]').forEach(b => b.onclick = () => jbRead(JB[+b.dataset.jbread - 1]));
  on('[data-tb]', b => state.treeBranch = b.dataset.tb);
  const ftb = document.querySelector('.ft'), g1 = ftb && ftb.querySelector('.gen1');
  if (ftb && g1 && ftb.scrollWidth > ftb.clientWidth) { const r = g1.getBoundingClientRect(), f = ftb.getBoundingClientRect(); ftb.scrollLeft += (r.left + r.width / 2) - (f.left + f.width / 2); }
  on('[data-itab]', b => state.islandTab = b.dataset.itab);
  const tog = (set, v) => set.has(v) ? set.delete(v) : set.add(v);
  on('[data-ps]', b => tog(state.pStatus, b.dataset.ps));
  on('[data-pp]', b => tog(state.pPri, b.dataset.pp));
  on('[data-pclear]', () => { state.pStatus.clear(); state.pPri.clear(); });
  const g = id => document.getElementById(id).value.trim();
  const form = (id, fn) => { const f = document.getElementById(id); if (f) f.onsubmit = e => { e.preventDefault(); fn(); }; };
  form('req', () => draft('rq-out', `Week request: ${g('rq-week')}`, `Name: ${g('rq-name')}\nWeek: ${g('rq-week')}\nPart: ${g('rq-unit')}\n\n${g('rq-note')}`));
  form('ag', () => draft('ag-out', `Agenda item: ${g('ag-item')}`, `Proposed by: ${g('ag-name')}\nItem: ${g('ag-item')}\n\n${g('ag-note')}`));
  form('web', () => draft('wb-out', `Website idea: ${g('wb-page')}`, `From: ${g('wb-name')}\nPage: ${g('wb-page')}\n\n${g('wb-note')}`));
  form('fam', () => draft('fm-out', `Family list: ${g('fm-branch')} branch`, `From: ${g('fm-name')}\nBranch: ${g('fm-branch')}\n\n${g('fm-note')}`));
  form('gph', () => draft('gp-out', 'Photos for the Twicket Point gallery', `From: ${g('gp-name')}\n\n${g('gp-note')}\n\n(Photos attached.)`));
  const lb = document.getElementById('lb');
  if (lb) {
    let cur = 0; const img = lb.querySelector('img'), cap = lb.querySelector('.lbc');
    const open = i => { cur = (i + D.gallery.length) % D.gallery.length; const p = D.gallery[cur]; img.src = `img/gallery/${p.f}.jpg`; img.alt = p.alt; cap.textContent = p.alt; if (!lb.open) lb.showModal(); };
    document.querySelectorAll('[data-gi]').forEach(b => b.onclick = () => open(+b.dataset.gi));
    lb.querySelector('.lbx').onclick = () => lb.close();
    lb.querySelector('.lbp').onclick = () => open(cur - 1);
    lb.querySelector('.lbn').onclick = () => open(cur + 1);
    lb.onclick = e => { if (e.target === lb) lb.close(); };
    lb.onkeydown = e => { if (e.key === 'ArrowLeft') open(cur - 1); if (e.key === 'ArrowRight') open(cur + 1); };
  }
  form('fb', () => draft('fb-out', `Island guide: ${g('fb-kind')}`, `From: ${g('fb-name')}\n\n${g('fb-note')}`));
  form('acc', () => draft('ac-out', 'Dropbox access request', `Name: ${g('ac-name')}\nDropbox email: ${g('ac-email')}\nBranch: ${g('ac-branch')}`));
}
document.addEventListener('keydown', e => {
  if (show.last !== 'johnny' || e.target.closest('input,textarea,select')) return;
  const n = JB.length;
  if (e.key === 'ArrowRight' && state.jp < n) { try { speechSynthesis.cancel(); } catch (x) {} state.jp++; show.last = null; show(); }
  if (e.key === 'ArrowLeft' && state.jp > 0) { try { speechSynthesis.cancel(); } catch (x) {} state.jp--; show.last = null; show(); }
});
let jbX = null;
document.addEventListener('touchstart', e => { if (show.last === 'johnny' && e.target.closest('.jbpage')) jbX = e.touches[0].clientX; }, { passive: true });
document.addEventListener('touchend', e => {
  if (jbX === null) return; const dx = e.changedTouches[0].clientX - jbX; jbX = null;
  if (Math.abs(dx) < 50) return;
  const n = JB.length; const np = dx < 0 ? Math.min(n, state.jp + 1) : Math.max(0, state.jp - 1);
  if (np !== state.jp) { try { speechSynthesis.cancel(); } catch (x) {} state.jp = np; show.last = null; show(); }
});
addEventListener('hashchange', show);
show();
}
