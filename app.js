{
const D = window.TP, S = D.settings;
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pd = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d || 1); };
const fmt = (d, o) => d.toLocaleDateString('en-US', o);
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const money = n => '$' + Number(n).toLocaleString('en-US');
const IMG = n => `img/${n}.jpg`;
const today = new Date(); today.setHours(0,0,0,0);
const mail = (to, subject, body) => `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

const pages = [
  ['home','Home'],['schedule','Summer schedule'],['calendar','Calendar'],['visit','Visitor guide'],
  ['island','Island guide'],['projects','Projects'],['contacts','Contacts'],['about','Family and bylaws'],['access','Files access']
];

const head = (title, sub, img) => `<section class="pagehead" style="background-image:url(${IMG(img)})"><div class="wrap"><h1>${title}</h1><p>${sub}</p></div></section>`;

// Season weeks
const weeks = Array.from({length: S.season_weeks}, (_, i) => addDays(pd(S.season_first_saturday), 7*i));
const units = { twicket: 'Twicket and Rockhouse', grannys: "Granny's and the Motel" };
const cell = (w, u) => {
  const key = fmt(w, {year:'numeric'}) + '-' + String(w.getMonth()+1).padStart(2,'0') + '-' + String(w.getDate()).padStart(2,'0');
  const b = D.schedule.find(r => r.week === key && (r.unit === u || r.unit === 'whole'));
  return b ? `<td class="booked">${esc(b.who)}</td>` : `<td class="open">Open</td>`;
};
const range = w => `${fmt(w,{month:'short',day:'numeric'})} to ${fmt(addDays(w,7),{month:'short',day:'numeric'})}`;

const kindColor = { meeting: 'var(--sun)', money: '#3d7ea6', schedule: 'var(--ok)', work: '#8a7d6b' };
const evRow = e => { const d = pd(e.date); return `<div class="ev"><b>${fmt(d,{month:'short',day:'numeric'})}<small>${fmt(d,{weekday:'short', year:'numeric'})}</small></b><div><span class="dot" style="background:${kindColor[e.kind]}"></span>${esc(e.title)}${e.time ? ` <small>${esc(e.time)}</small>` : ''}</div></div>`; };
const upcoming = D.events.filter(e => pd(e.date) >= today);

const views = {
home: () => `
<section class="hero" style="background-image:url(${IMG('hero')})"><div class="wrap">
  <h1>Twicket Point</h1>
  <p>Our family's place on Barton's Island, Vinalhaven, since Mitchell and Barbara Gratwick. Five branches, one point, every summer.</p>
</div></section>
<section class="band"><div class="wrap split">
  <div>
    <h2>Coming up</h2>
    <div class="cal">${upcoming.slice(0,4).map(evRow).join('')}</div>
    <p><a href="#calendar">Full calendar</a></p>
  </div>
  <div class="grid">
    <div class="card"><h3>Book a week</h3><p>Saturday to Saturday, ${range(weeks[0]).split(' to ')[0]} to ${fmt(addDays(weeks.at(-1),7),{month:'short',day:'numeric'})}. Whole point ${money(S.rate_whole)}, half ${money(S.rate_half)}, cleaning included.</p><a class="btn" href="#schedule">See open weeks</a></div>
    <div class="card"><h3>Heading up?</h3><p>Ferry, arrival, house rules and closing-up steps, all in one place.</p><a class="btn ghost" href="#visit">Visitor guide</a></div>
  </div>
</div></section>
<section class="band alt"><div class="wrap split">
  <img class="photo" src="${IMG('boathouse')}" alt="Sunset reflected in the boathouse windows">
  <div>
    <h2>Run by the family, for the family</h2>
    <p>Five branch managers look after Twicket Point. Requests, bills, reminders and meeting notes go through our virtual administrator, Mitchell Twicket, at <a href="mailto:${S.contact_email}">${S.contact_email}</a>.</p>
    <div class="chips">${D.officers.map(o => `<span class="tag">${esc(o.name)}: ${esc(o.role)}</span>`).join('')}</div>
    <p><a href="#about">Family tree and bylaws</a> · <a href="#projects">This year's projects</a></p>
  </div>
</div></section>`,

schedule: () => `
${head(`Summer ${S.season_year}`, 'Saturday to Saturday. Book the whole point or one half.', 'boats')}
<section class="band"><div class="wrap split">
  <div>
    <h2>Rates</h2>
    <div class="grid">
      <div class="card"><div class="big">${money(S.rate_whole)}</div><p>Whole point, per week</p></div>
      <div class="card"><div class="big">${money(S.rate_half)}</div><p>Half: Twicket and Rockhouse, or Granny's and the Motel</p></div>
    </div>
    <p class="note">Rates include cleaning. Bills go out ${fmt(pd(S.bills_sent),{month:'long',day:'numeric'})}; payment is due ${fmt(pd(S.fees_due),{month:'long',day:'numeric'})}, to Joel. Arrive after ${S.arrival}, leave by ${S.departure}.</p>
    <h3>How weeks are assigned</h3>
    <ol class="steps">
      <li>Requests open ${fmt(pd(S.requests_open),{month:'long',day:'numeric'})}: reply to Mitchell's email, write to Nell, or use the form below.</li>
      <li>If two branches want the same half for the same week, we first suggest sharing it.</li>
      <li>If sharing doesn't work, this year's branch order breaks the tie: ${S.rotation_2027.join(', ')}. The order shifts by one each year.</li>
      <li>From ${fmt(pd(S.renters_from),{month:'long',day:'numeric'})}, open weeks go first come, first served, to family and friends alike.</li>
    </ol>
  </div>
  <div>
    <h2>Weeks</h2>
    <p class="note">Prototype: bookings shown are samples.</p>
    <div class="scroll"><table class="weeks"><thead><tr><th>Week</th><th>${units.twicket}</th><th>${units.grannys}</th></tr></thead><tbody>
      ${weeks.map(w => `<tr><td>${range(w)}</td>${cell(w,'twicket')}${cell(w,'grannys')}</tr>`).join('')}
    </tbody></table></div>
  </div>
</div></section>
<section class="band alt"><div class="wrap">
  <h2>Request a week</h2>
  <form id="req">
    <label>Your name<input id="rq-name" required autocomplete="name"></label>
    <label>Your email<input id="rq-email" type="email" required autocomplete="email"></label>
    <label>Week<select id="rq-week">${weeks.map(w => `<option>${range(w)}</option>`).join('')}</select></label>
    <label>Which part<select id="rq-unit"><option>Whole point</option><option>${units.twicket}</option><option>${units.grannys}</option></select></label>
    <label>Anything Nell should know<textarea id="rq-note" rows="3"></textarea></label>
    <div class="row"><button class="btn">Prepare request</button></div>
  </form>
  <div id="rq-out"></div>
</div></section>`,

calendar: () => `
${head('Calendar', 'Meetings, bills, deadlines and the season, in one list.', 'rays')}
<section class="band"><div class="wrap split">
  <div class="cal">${D.events.map(evRow).join('')}</div>
  <div class="card">
    <h3>Key</h3>
    ${[['meeting','Meetings'],['money','Bills and payments'],['schedule','Summer schedule'],['work','Opening, closing and upkeep']].map(([k,l]) => `<p><span class="dot" style="background:${kindColor[k]}"></span>${l}</p>`).join('')}
    <p class="note">Meeting invitations come by email with the agenda and financials attached a week ahead. Dates marked "to confirm" are set at the meeting before.</p>
  </div>
</div></section>`,

visit: () => `
${head('Visitor guide', `Arrive after ${S.arrival}, leave by ${S.departure}. Leave Twicket nicer than you found it.`, 'gangway')}
<section class="band"><div class="wrap split">
  <div>
    <h2>Before you go</h2>
    <ol class="steps">
      <li>Book the ferry from Rockland: about five round trips a day on the Maine State Ferry Service (maine.gov/mdot/ferry). Candi Barton can make reservations for you for a fee: 207-863-2001.</li>
      <li>Look for Mitchell's welcome email on the Thursday before you arrive: directions, the gate code, Wi-Fi and who is before and after you.</li>
      <li>Coordinate early arrival with the people leaving that morning, so Donna has time to clean.</li>
      <li>Bring food for the week; Carver's Market in town has the basics.</li>
    </ol>
  </div>
  <div>
    <h2>While you're here</h2>
    <ol class="steps">
      <li>Go easy on water. The island has no aquifer; the wells refill only with rain.</li>
      <li>Be very careful with fire. No smoking on the point; if you must, go below the tide line.</li>
      <li>Report anything broken or missing to Nell, who runs weekly operations.</li>
      <li>Problems with the house: call Dana Barton, the caretaker, at 207-863-4898. Emergencies: 911.</li>
      <li>The day sailboat is for everyone once you've been checked out by Chris or Geoff.</li>
    </ol>
  </div>
</div></section>
<section class="band alt"><div class="wrap split">
  <div>
    <h2>Closing up your week</h2>
    <ol class="steps">
      <li>Take all your food, and leave the fridge clean.</li>
      <li>Replace basics you used up: toilet paper, soap, paper towels.</li>
      <li>Take trash and recycling to the dump.</li>
      <li>Work through the cleaning checklist. <span class="note">A full checklist from Nell and Geoff is on its way.</span></li>
      <li>Out by ${S.departure} on Saturday.</li>
    </ol>
  </div>
  <img class="photo" src="${IMG('dock')}" alt="The dock and float on a clear morning">
</div></section>`,

island: () => `
${head('Island guide', 'Swims timed to the tide, trails, boats, food and shops on Vinalhaven and North Haven.', 'island')}
<section class="band"><div class="wrap split">
  <div>
    <h2>Tides this week</h2>
    <p>Basin falls: jump about <b>3.5 hours after dead low</b>. Gooseberry Island: within an hour of low.</p>
    <div id="tides" class="tide"><p class="note">Loading NOAA predictions for Vinalhaven (station ${S.tide_station})…</p></div>
  </div>
  <img class="photo" src="${IMG('trail')}" alt="Boardwalk trail through the spruce">
</div></section>
${['Swim and walk','Out on the water','Food','Shops and town'].map((c,i) => `
<section class="band${i%2===0?' alt':''}"><div class="wrap">
  <h2>${c}</h2>
  <div class="grid">${D.island.filter(x => x.cat === c).map(x => `<div class="card"><h3>${esc(x.name)}</h3>${x.where ? `<p class="note">${esc(x.where)}</p>` : ''}<p>${esc(x.what)}</p></div>`).join('')}</div>
</div></section>`).join('')}
<section class="band"><div class="wrap"><p class="note">Hours were last confirmed in summer ${Math.max(...D.island.map(x=>x.checked))}. Mitchell rechecks every listing each June 15.</p></div></section>`,

projects: () => {
  const cur = D.projects.filter(p => p.status !== 'Completed' && p.status !== 'Dropped');
  const done = D.projects.filter(p => p.status === 'Completed');
  return `
${head('Projects', 'What we are working on, and what has been done.', 'dories')}
<section class="band"><div class="wrap">
  <div class="row" style="gap:28px;margin-bottom:12px">
    <div><div class="big">${cur.filter(p=>p.status==='In progress').length}</div><p>In progress</p></div>
    <div><div class="big">${cur.filter(p=>p.status==='Planned').length}</div><p>Planned</p></div>
    <div><div class="big">${done.length}</div><p>Completed</p></div>
  </div>
  <div class="scroll"><table class="stack"><thead><tr><th>Project</th><th>Area</th><th>Who</th><th>Status</th><th>Notes</th></tr></thead><tbody>
    ${cur.map(p => `<tr><td><b>${esc(p.name)}</b></td><td>${esc(p.area)}</td><td>${esc(p.owner)}</td><td><span class="tag${p.status==='In progress'?' sun':''}">${esc(p.status)}</span></td><td>${esc(p.notes)}</td></tr>`).join('')}
  </tbody></table></div>
  <p class="note">Geoff keeps this list current; send him updates or reply to Mitchell's project emails.</p>
</div></section>
<section class="band alt"><div class="wrap">
  <h2>Completed</h2>
  <div class="grid">${done.map(p => `<div class="card"><span class="tag ok">Completed ${esc(p.done)}</span><h3 style="margin-top:8px">${esc(p.name)}</h3><p>${esc(p.notes || 'Notes from Geoff to come.')}</p><p class="note">${esc(p.owner)}</p></div>`).join('')}</div>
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
  <div class="grid">${D.officers.map(o => `<div class="card"><h3>${esc(o.name)}</h3><p>${esc(o.role)}</p><p class="note">${esc(o.branch)} branch</p></div>`).join('')}</div>
  <p>Anything else: write to Mitchell at <a href="mailto:${S.contact_email}">${S.contact_email}</a>.</p>
</div></section>`,

about: () => `
${head('Family and bylaws', 'Five branches, one place, and the rules we keep it by.', 'reflect')}
<section class="band"><div class="wrap">
  <h2>The family</h2>
  <div class="tree">
    <div class="row" style="justify-content:center;gap:28px">
      <div class="person"><div class="face">MG</div><b>Mitchell Gratwick</b></div>
      <div class="person"><div class="face">BG</div><b>Barbara Burnett Gratwick</b></div>
    </div>
    <div class="kids">${[['Harry','Philip'],['Katharine','Malcolm'],['Joel','Joel'],['Geoff','Geoff'],['Jane','Nell']].map(([n,m]) => `<div class="person"><div class="face">${n[0]}</div><b>${n}</b><span class="note">Branch manager: ${m}</span></div>`).join('')}</div>
    <p class="note">Portraits to come.</p>
  </div>
</div></section>
<section class="band alt"><div class="wrap split">
  <div>
    <h2>Why Twicket Point exists</h2>
    <blockquote>Mitchell and Barbara Gratwick created Twicket Point as a place for family vacations in beautiful and simple surroundings. It is dedicated to meeting the needs of both solitude and family gatherings.</blockquote>
    <p>Twicket Point, LLC, formed in Maine in 1999, owns the land on Barton's Island to keep it in the family, share a common vision for its use, and let ownership pass among family members.</p>
  </div>
  <div>
    <h2>The rules, briefly</h2>
    <ol class="steps">
      <li>Five branches own equal shares, one for each of Mitchell and Barbara's children.</li>
      <li>Each branch names a manager; the five managers run the place and meet at least once a year.</li>
      <li>Most decisions need three managers; selling the land or changing the agreement needs four.</li>
      <li>Owners pay the same rates. Rents come first; any shortfall is shared equally by branch.</li>
      <li>Shares pass within a branch freely; any sale is offered to the family first.</li>
    </ol>
  </div>
</div></section>
<section class="band"><div class="wrap"><p class="note">This is a plain-language summary, not a legal document; the signed agreement governs. Owners and family can read the full operating agreement and amendments in the Twicket Dropbox folder. <a href="#access">Request access</a>.</p></div></section>`,

access: () => `
${head('Files access', 'Meeting notes, financials and legal documents live in the family Dropbox.', 'skiff')}
<section class="band"><div class="wrap split">
  <div>
    <h2>Ask for access</h2>
    <p>Malcolm shares the Twicket folder by email address. Send a request and Mitchell will pass it on and let you know when you're in.</p>
    <form id="acc">
      <label>Your name<input id="ac-name" required autocomplete="name"></label>
      <label>Email to share with<input id="ac-email" type="email" required autocomplete="email"></label>
      <label>Branch<select id="ac-branch">${['Harry','Katharine','Joel','Geoff','Jane','Other'].map(b => `<option>${b}</option>`).join('')}</select></label>
      <div class="row"><button class="btn">Prepare request</button></div>
    </form>
    <div id="ac-out"></div>
  </div>
  <div class="card"><h3>What's in the folder</h3><p>Meeting agendas and notes, cash statements, the operating agreement and amendments, tax forms, bills and project files. Cleaned meeting notes and summaries also appear on this site.</p></div>
</div></section>`
};

const draft = (outId, to, subject, body) => {
  const href = mail(to, subject, body);
  document.getElementById(outId).innerHTML = `<p>Your email is ready. If the button doesn't open your mail app, copy the text below and send it to <b>${esc(to)}</b>.</p><div class="row"><a class="btn" href="${href}">Open in mail</a><button class="btn ghost" type="button" id="${outId}-copy">Copy text</button></div><div class="out">${esc('Subject: ' + subject + '\n\n' + body)}</div>`;
  document.getElementById(outId + '-copy').onclick = () => navigator.clipboard?.writeText('Subject: ' + subject + '\n\n' + body).catch(() => {});
};

async function tides() {
  const box = document.getElementById('tides'); if (!box) return;
  const ymd = d => `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;
  const url = `https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?product=predictions&application=twicketpoint&begin_date=${ymd(today)}&range=168&datum=MLLW&station=${S.tide_station}&time_zone=lst_ldt&units=english&interval=hilo&format=json`;
  try {
    const r = await fetch(url); const j = await r.json();
    const byDay = {};
    for (const p of j.predictions) { const [d, t] = p.t.split(' '); (byDay[d] ||= []).push({ t, v: +p.v, type: p.type }); }
    const hm = m => { const h = Math.floor(m/60) % 24, mm = m % 60; return `${(h%12)||12}:${String(mm).padStart(2,'0')} ${h<12?'am':'pm'}`; };
    const mins = t => { const [h, m] = t.split(':').map(Number); return h*60 + m; };
    box.innerHTML = Object.entries(byDay).map(([d, list]) => {
      const lows = list.filter(x => x.type === 'L');
      return `<div class="tday"><b>${fmt(pd(d),{weekday:'short',month:'short',day:'numeric'})}</b><div>${list.map(x => `${x.type==='H'?'High':'Low'} ${hm(mins(x.t))} (${x.v.toFixed(1)} ft)`).join(' · ')}<br><small class="note">Basin jump: ${lows.map(l => hm(mins(l.t)+210)).join(' and ')}</small></div></div>`;
    }).join('');
  } catch (e) {
    box.innerHTML = `<p class="note">Live tides load on TwicketPoint.org from NOAA (station ${S.tide_station}); they can't load in this preview. For the Basin, add 3.5 hours to each low tide.</p>`;
  }
}

function show() {
  const id = (location.hash.slice(1) || 'home');
  const v = views[id] ? id : 'home';
  document.getElementById('app').innerHTML = views[v]();
  document.getElementById('nav').innerHTML = pages.map(([k, l]) => `<a href="#${k}"${k===v?' aria-current="page"':''}>${l}</a>`).join('');
  document.title = v === 'home' ? 'Twicket Point' : pages.find(p => p[0]===v)[1] + ' · Twicket Point';
  window.scrollTo(0, 0);
  if (v === 'island') tides();
  const rq = document.getElementById('req');
  if (rq) rq.onsubmit = e => { e.preventDefault(); const g = id => document.getElementById(id).value.trim();
    draft('rq-out', S.contact_email, `Week request: ${g('rq-week')}`, `Name: ${g('rq-name')}\nEmail: ${g('rq-email')}\nWeek: ${g('rq-week')}\nPart: ${g('rq-unit')}\n\n${g('rq-note')}`); };
  const ac = document.getElementById('acc');
  if (ac) ac.onsubmit = e => { e.preventDefault(); const g = id => document.getElementById(id).value.trim();
    draft('ac-out', S.contact_email, 'Dropbox access request', `Name: ${g('ac-name')}\nEmail to share with: ${g('ac-email')}\nBranch: ${g('ac-branch')}`); };
}
addEventListener('hashchange', show);
show();
}
