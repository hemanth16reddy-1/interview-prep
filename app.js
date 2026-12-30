/* Top Floor. Content lives in content.js, everything you type stays in this browser. */
const T = window.TOPICS, GUIDE = window.GUIDE, SEED = window.SEED;
const $ = (s, r = document) => r.querySelector(s);
const main = $('main');
const LV = { b: ['Lobby', 'basic'], i: ['Middle floors', 'intermediate'], h: ['Top floor', 'hard'] };
const ROUTES = [
  ['Fraud or risk analytics', ['fraud', 'sql', 'stats', 'cases', 'leading']],
  ['BI and reporting', ['bi', 'sql', 'modelling', 'cases', 'leading']],
  ['Data or analytics engineering', ['sql', 'tuning', 'spark', 'modelling', 'pipelines', 'python']],
  ['Head of analytics or director', ['leading', 'cases', 'stats', 'ai', 'bi']],
  ['Banking, treasury and liquidity', ['banking', 'pipelines', 'sql', 'leading']],
  ['Data strategy and AI', ['ai', 'pipelines', 'cases', 'leading']],
];

/* saved state */
let S = { r: {}, a: {} };
try { S = Object.assign(S, JSON.parse(localStorage.getItem('topfloor') || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem('topfloor', JSON.stringify(S)); } catch (e) {} };

const topics = () => S.mine ? [...T, S.mine] : T;
const topic = id => topics().find(t => t.id === id);
const byId = {};
const index = () => topics().forEach(t => t.q.forEach(q => byId[q.id] = { q, t }));
index();
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const plain = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent; };
const lit = t => t.q.filter(q => S.r[q.id] === 'g').length;
const state = { g: 'got it', n: 'nearly', m: 'missed' };

/* sky */
function sky(v) { document.documentElement.dataset.sky = v; S.sky = v; save(); const b = $('.sun'); if (b) b.setAttribute('aria-label', v === 'night' ? 'Switch to day' : 'Switch to night'); }
sky(S.sky || (matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day'));

const wins = (t, here) => `<span class="wins">${t.q.map(q => `<a class="win ${S.r[q.id] || ''}${q.id === here ? ' here' : ''}" href="#/q/${t.id}/${q.id}" tabindex="-1" aria-hidden="true" title="${esc(plain(q.q))}"></a>`).join('')}</span>`;

function building(t) {
  const n = lit(t), full = n === t.q.length;
  return `<div class="bld c-${t.color}${t.q.length > 24 ? ' tall' : ''}">${full ? '<i class="flag"></i>' : ''}<div class="roof"></div><div class="body">${wins(t)}
    <a class="sign" href="#/t/${t.id}" aria-label="${t.name}, ${n} of ${t.q.length} lit">${t.sign}</a></div></div>`;
}
/* change topic from any topic or question page */
const switcher = id => `<label class="swap"><span>Topic</span><select id="swap">${topics().map(t => `<option value="${t.id}" ${t.id === id ? 'selected' : ''}>${t.name}</option>`).join('')}</select></label>`;
const onSwap = go => { const s = $('#swap'); if (s) s.onchange = () => { location.hash = go(topic(s.value)); }; };
const nextUp = t => (t.q.find(q => !S.r[q.id]) || t.q.find(q => S.r[q.id] !== 'g') || t.q[0]);

function home() {
  const all = T.flatMap(t => t.q), n = all.filter(q => S.r[q.id] === 'g').length;
  const last = S.last && byId[S.last];
  const line = n === 0 ? `${all.length} interview questions, easy at the bottom, hard at the top. Get one right and its window lights up.`
    : n === all.length ? 'Every window is lit. Go and get the job.'
    : `${n} of ${all.length} windows lit. Keep climbing.`;
  main.innerHTML = `<div class="sky"><div class="wrap">
    <div class="hero"><div><h1 tabindex="-1">Start in the lobby. Finish on the top floor.</h1><p>${line}</p>
</div>
      <button class="sun"></button></div>
    <nav class="pick" aria-labelledby="pk"><h2 id="pk">Pick a topic</h2><div class="jump">${topics().map(t => `<a class="c-${t.color}" href="#/t/${t.id}">${t.name}</a>`).join('')}${S.mine ? '' : '<a class="c-ink" href="#/t/stories">My stories, locked</a>'}</div>
      <div class="row">${last ? `<a class="btn main" href="#/q/${last.t.id}/${last.q.id}">Carry on with ${last.t.name}</a>` : '<a class="btn main" href="#/mix">Mix several topics</a>'}<a class="btn dark" href="#/cheat">My interview is today</a></div></nav>
    <div class="city">${T.map(building).join('')}${S.mine ? building(S.mine) : `<div class="bld c-ink"><div class="roof"></div><div class="body"><span class="wins">${'<i class="win"></i>'.repeat(9)}</span><a class="sign" href="#/t/stories" aria-label="My stories, locked">LOCKED</a></div></div>`}</div>
  </div><div class="street"></div></div>
  <div class="keybar"><div class="wrap key"><span><i class="win g"></i>Got it</span><span><i class="win n"></i>Nearly</span><span><i class="win m"></i>Missed</span><span><i class="win"></i>Not tried</span></div></div>
  <div class="wrap">
    <section class="blk"><h2>Which interview is it?</h2><p class="sub">Pick the closest one. You get 10 questions from the right topics, easy ones first.</p>
      <ul class="routes">${ROUTES.map((r, i) => `<li><b>${r[0]}</b><span class="stops">${r[1].map(x => topic(x).name).join(', ')}</span><button class="btn main small" data-route="${i}">Mock interview</button></li>`).join('')}</ul></section>
    <section class="blk"><h2>All topics</h2><p class="sub">Each one opens with a short lesson, then the questions.</p>
      <ul class="routes">${topics().map(t => `<li><b><a href="#/t/${t.id}">${t.name}</a></b><span class="stops">${t.blurb}</span><span class="tag">${lit(t)} of ${t.q.length} lit</span></li>`).join('')}</ul></section>
    <section class="blk"><h2>Find a question</h2><div style="margin-top:14px"><label class="vh" for="find">Search questions</label><input type="search" id="find" placeholder="Try skew, retention, conflict"></div><ul class="qlist" id="found"></ul></section>
  </div>`;
  sky(S.sky);
  $('.sun').onclick = () => sky(S.sky === 'night' ? 'day' : 'night');
  main.querySelectorAll('[data-route]').forEach(b => b.onclick = () => startMix(ROUTES[b.dataset.route][1], 'mix', 10, false));
  $('#find').oninput = e => {
    const w = e.target.value.trim().toLowerCase();
    const hit = w.length < 2 ? [] : topics().flatMap(t => t.q.filter(q => (plain(q.q) + ' ' + (q.k || []).join(' ') + ' ' + t.name).toLowerCase().includes(w)).map(q => [t, q])).slice(0, 15);
    $('#found').innerHTML = hit.map(([t, q]) => qrow(t, q, t.name)).join('') || (w.length > 1 ? '<li class="sub">Nothing matches. Try a shorter word.</li>' : '');
  };
}
const qrow = (t, q, tag) => `<li><a href="#/q/${t.id}/${q.id}"><i class="win ${S.r[q.id] || ''}"></i><span>${q.q}</span><em class="tag" style="font-style:normal">${tag || (S.r[q.id] ? state[S.r[q.id]] : q.t ? 'runs here' : '')}</em></a></li>`;

function topicPage(id) {
  if (id === 'stories' && !S.mine) return lockPage();
  const t = topic(id); if (!t) return home();
  const next = nextUp(t);
  main.innerHTML = `<div class="head c-${t.color}"><div class="wrap"><div><h1 tabindex="-1">${t.name}</h1><p>${t.blurb}</p></div><div class="row">${switcher(t.id)}<a class="btn" href="#/q/${t.id}/${next.id}">${lit(t) ? 'Continue questions' : 'Go to questions'}</a></div></div></div>
  <div class="wrap cols" style="padding-top:36px"><div>
    <article class="prose"><h2>The short lesson</h2>${t.lesson}</article>
    ${['b', 'i', 'h'].map(l => { const qs = t.q.filter(q => q.l === l); return qs.length ? `<div class="floor"><h3>${LV[l][0]}</h3><p class="sub">${qs.length} ${LV[l][1]} questions</p><ul class="qlist">${qs.map(q => qrow(t, q)).join('')}</ul></div>` : ''; }).join('')}
    <article class="prose floor"><h2>Cheat sheet</h2>${t.cheat}</article>
  </div><aside class="aside c-${t.color}"><h2>${lit(t)} of ${t.q.length} windows lit</h2><div class="body">${wins(t)}</div>
    ${t.links.length ? `<div class="links"><b>Go deeper</b>${t.links.map(l => `<a href="${l[1]}" target="_blank" rel="noopener">${l[0]}</a>`).join('')}</div>` : ''}
    ${id === 'stories' ? '<p style="margin-top:18px"><button class="btn small" id="relock">Lock this again</button></p>' : ''}</aside></div>`;
  onSwap(x => '#/t/' + x.id);
  const rl = $('#relock'); if (rl) rl.onclick = () => { delete S.mine; save(); location.hash = '#/'; };
}

/* question */
const schema = () => SEED.match(/CREATE TABLE (\w+) \(([^)]*)\)/g).map(x => x.match(/CREATE TABLE (\w+) \(([^)]*)\)/)).map(m => `<h4>${m[1]}</h4><p style="font-size:16px">${m[2].split(', ').map(c => c.split(' ')[0]).join(', ')}</p>`).join('');
const arrow = d => `<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="${d === 'up' ? 'M10 3 19 16H1Z' : 'M10 17 1 4h18Z'}"/></svg>`;

function questionPage(t, q, ctx) {
  const list = ctx ? ctx.list : t.q.map(x => `#/q/${t.id}/${x.id}`), i = ctx ? ctx.i : t.q.indexOf(q);
  const up = list[i + 1], dn = list[i - 1];
  if (!ctx) { S.last = q.id; save(); }
  /* a mock interview keeps its own answers and marks, so your windows are never lost */
  const A = ctx ? S.mix.a : S.a, R = ctx ? S.mix.r : S.r;
  const code = q.t, val = A[q.id] ?? (q.t === 'py' ? q.start : '');
  main.innerHTML = `<div class="qbar c-${t.color}"><div class="wrap">${ctx ? `<a class="t" href="#/mix">Mock interview, ${t.name}</a>` : `${switcher(t.id)}<a class="t" href="#/t/${t.id}">Lesson</a>`}
    <div class="lift"><a href="${dn || '#'}" aria-disabled="${!dn}" aria-label="Previous question">${arrow('down')}</a><output aria-label="Question ${i + 1} of ${list.length}">${i + 1} of ${list.length}</output><a href="${up || '#'}" aria-disabled="${!up}" aria-label="Next question">${arrow('up')}</a></div></div></div>
  <div class="wrap qa c-${t.color}"><div>
    <p class="lvl">${LV[q.l][0]}, ${LV[q.l][1]}</p><h1 tabindex="-1">${q.q}</h1>${q.n ? `<p class="note">${q.n}</p>` : ''}
    <div class="hints"><ol id="hl" hidden></ol><button class="btn small" id="hint">Give me a hint</button></div>
    <div class="box"><label for="ta">${code === 'sql' ? 'Your SQL' : code ? 'Your Python' : 'Your answer'}</label>
      <textarea id="ta" class="${code ? 'code' : ''}" ${code ? 'spellcheck="false" autocapitalize="off" autocomplete="off"' : ''} placeholder="${code === 'sql' ? 'SELECT ...' : code ? '' : 'Say it aloud first, then type the main points.'}">${esc(val)}</textarea>
      <div class="row"><button class="btn main" id="go">${code ? 'Run my code' : 'Check my answer'}</button><button class="btn" id="show">Show answer</button></div></div>
    <div class="out" id="out" aria-live="polite"></div>
    ${code === 'sql' ? `<details class="db"><summary>Tables you can use</summary><p class="sub">Type SELECT * FROM any table to look inside. This page runs SQLite, so dates are text such as '2026-11-30'.</p>${schema()}</details>` : ''}
  </div><div><div class="ans" id="ans"><div class="shut"><p>The answer is behind the shutter.</p><button class="btn main" id="show2">Open it</button></div>
    <div class="in" inert><div id="kw"></div><h2>Model answer</h2><div class="prose">${q.a}</div>
      <div class="rate"><p>How did you do?</p><div class="row"><button class="btn b-g" data-r="g">Got it</button><button class="btn b-n" data-r="n">Nearly</button><button class="btn b-m" data-r="m">Missed it</button></div>
      <div class="row" style="margin-top:14px" id="nx"></div></div></div></div></div></div>`;
  onSwap(x => `#/q/${x.id}/${nextUp(x).id}`);
  const ta = $('#ta'), out = $('#out'), ans = $('#ans');
  let h = 0;
  $('#hint').onclick = e => {
    const ol = $('#hl'); ol.hidden = false; ol.insertAdjacentHTML('beforeend', `<li>${q.h[h++]}</li>`);
    if (h >= q.h.length) e.target.remove(); else e.target.textContent = 'Another hint';
  };
  ta.oninput = () => { A[q.id] = ta.value; save(); };
  if (code) {
    let esc1 = false;
    ta.onkeydown = e => {
      if (e.key === 'Escape') { esc1 = true; return; }
      if (e.key === 'Tab' && !e.shiftKey && !esc1) { e.preventDefault(); ta.setRangeText('    ', ta.selectionStart, ta.selectionEnd, 'end'); ta.oninput(); }
      esc1 = false;
    };
  }
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); $('#go').click(); } });
  const mark = () => main.querySelectorAll('[data-r]').forEach(b => b.setAttribute('aria-pressed', R[q.id] === b.dataset.r));
  const open = typed => {
    ans.classList.add('open'); $('.in', ans).inert = false;
    if (q.k && q.k.length) {
      const said = q.k.map(k => typed && spoke(ta.value, k)), n = said.filter(Boolean).length;
      $('#kw').innerHTML = `<p class="kwh">${typed ? `You used ${n} of ${q.k.length} key words.` : 'Key words to say'}</p><ul class="kw">${q.k.map((k, j) => `<li class="${said[j] ? 'y' : ''}">${esc(k)}${typed ? `<span class="vh">${said[j] ? ', used' : ', not used'}</span>` : ''}</li>`).join('')}</ul>`;
    }
    if (innerWidth < 900) ans.scrollIntoView({ block: 'start' });
  };
  const rate = v => {
    R[q.id] = v; S.r[q.id] = v; save(); mark();
    $('#nx').innerHTML = up ? `<a class="btn dark" href="${up}">Next question</a>` : `<a class="btn dark" href="${ctx ? '#/mix/done' : '#/t/' + t.id}">${ctx ? 'See my score' : 'Back to ' + t.name}</a>`;
  };
  main.querySelectorAll('[data-r]').forEach(b => b.onclick = () => rate(b.dataset.r));
  if (R[q.id]) mark();
  $('#show').onclick = $('#show2').onclick = () => open(false);
  $('#go').onclick = async () => {
    if (!ta.value.trim()) { out.innerHTML = '<p class="msg no">Type something first, or press Show answer.</p>'; return; }
    if (!code) { out.innerHTML = ''; return open(true); }
    const btn = $('#go'); btn.disabled = true;
    out.innerHTML = `<p class="sub">${code === 'py' && !py.ready ? 'Starting Python. The first run takes a few seconds.' : 'Running'}</p>`;
    const res = code === 'sql' ? await sql.run({ seed: SEED, sql: ta.value, sol: q.sol, ord: q.ord }, 8000) : await py.run({ code: ta.value, tests: q.test, pd: q.pd }, 90000);
    if (!btn.isConnected) return;
    btn.disabled = false;
    if (code === 'sql') showSql(out, res); else showPy(out, res);
    if (res.pass) { open(false); rate('g'); }
  };
}
/* loose match, so "partitioned" counts for "partition" */
function spoke(text, k) {
  const norm = s => s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(' ').filter(Boolean);
  const said = norm(text), need = norm(k).filter(w => !['the', 'a', 'an', 'of', 'and', 'or', 'to', 'in', 'on', 'for', 'is', 'not', 'per', 'every', 'it'].includes(w));
  return need.length > 0 && need.every(w => { const s = w.length > 5 ? w.slice(0, 5) : w.replace(/s$/, ''); return said.some(x => w.length <= 3 ? x === w : x.startsWith(s)); });
}
function grid(r) {
  if (!r || !r.columns.length) return '<p>No rows.</p>';
  const more = r.values.length > 50 ? `<p class="sub">First 50 of ${r.values.length} rows.</p>` : '';
  return `<div class="tw" tabindex="0"><table><thead><tr>${r.columns.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${r.values.slice(0, 50).map(v => `<tr>${v.map(c => `<td>${c === null ? '<em>NULL</em>' : esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${more}`;
}
function showSql(out, r) {
  out.innerHTML = r.error ? `<p class="msg no">${esc(r.error)}</p>` : `<p class="msg ${r.pass ? 'ok' : 'no'}">${esc(r.msg)}</p>${grid(r.res)}`;
}
function showPy(out, r) {
  out.innerHTML = r.error ? `<p class="msg no">${/^(Python could|Stopped,)/.test(r.error) ? esc(r.error) + '</p>' : `Your code stopped with an error.</p><pre><code>${esc(r.error)}</code></pre>`}`
    : `<p class="msg ${r.pass ? 'ok' : 'no'}">${r.pass ? 'All checks pass. Window lit.' : `${r.tests.filter(x => x.ok).length} of ${r.tests.length} checks pass.`}</p><ul class="tests">${r.tests.map(x => `<li class="${x.ok ? 'pass' : 'fail'}"><b>${x.ok ? 'Pass' : 'Fail'}</b><span><code>${esc(x.t)}</code>${x.ok ? '' : `<br>Got <code>${esc(x.got)}</code>`}</span></li>`).join('')}</ul>${r.out ? `<p style="margin-top:12px"><b>Printed</b></p><pre><code>${esc(r.out)}</code></pre>` : ''}`;
}
/* code runs in a worker, so an endless loop can be stopped */
function runner(file, type, name) {
  let w = null, wait = null;
  const o = {
    ready: false, run(msg, ms) {
      return new Promise(done => {
        if (!w) { w = new Worker(file, { type }); }
        const stop = r => { clearTimeout(wait); w && (w.onmessage = w.onerror = null); done(r); };
        const kill = r => { stop(r); w.terminate(); w = null; o.ready = false; };
        const arm = t => { clearTimeout(wait); wait = setTimeout(() => kill({ error: 'Stopped, because it ran too long. Look for an endless loop.' }), t); };
        arm(ms);
        w.onmessage = e => { if (e.data.ready) { o.ready = true; arm(10000); } else stop(e.data); };
        w.onerror = () => kill({ error: `${name} couldn't start. Check your internet connection and run it again.` });
        w.postMessage(msg);
      });
    }
  };
  return o;
}
const sql = runner('sqlworker.js', 'classic', 'The database'), py = runner('pyworker.js', 'module', 'Python');

/* mock interview */
const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
function startMix(ids, level, n, fresh) {
  const share = { mix: { b: .2, i: .45, h: .35 }, mid: { i: .6, h: .4 }, top: { h: 1 } }[level];
  const pools = ids.map(id => topic(id)).filter(Boolean), used = new Set(), pick = [];
  const take = (l, k) => {
    let qs = pools.map(t => shuf(t.q.filter(q => (!l || q.l === l) && share[q.l] && !used.has(q.id) && !(fresh && S.r[q.id] === 'g'))));
    qs = shuf(qs); for (let r = 0; k > 0 && qs.some(p => p.length > r); r++) for (const p of qs) if (k > 0 && p[r]) { used.add(p[r].id); pick.push(p[r]); k--; }
  };
  Object.entries(share).forEach(([l, s]) => take(l, Math.round(n * s)));
  if (pick.length < n) take(null, n - pick.length);
  if (!pick.length) return false;
  const o = { b: 0, i: 1, h: 2 };
  S.mix = { ids: pick.slice(0, n).sort((a, b) => o[a.l] - o[b.l]).map(q => q.id), r: {}, a: {} };
  save(); location.hash = '#/mix/1'; return true;
}
function mixPage() {
  const chip = (n, v, l, c, type) => `<label><input type="${type}" name="${n}" value="${v}" ${c ? 'checked' : ''}><span>${l}</span></label>`;
  main.innerHTML = `<div class="wrap pg" style="padding-top:36px"><h2 tabindex="-1" style="font-size:36px">Mock interview</h2><p class="sub">Questions from several topics, easy ones first, like the real thing. Say each answer aloud before you type. Aim for two minutes each.</p>
  ${S.mix ? `<p style="margin-top:18px"><a class="btn" href="#/mix/${Math.max(1, S.mix.ids.findIndex(i => !S.mix.r[i]) + 1)}">Go back to the one in progress</a></p>` : ''}
  <form class="form"><fieldset><legend>Topics</legend><div class="chips">${topics().map(t => chip('t', t.id, t.name, ['sql', 'cases', 'leading', 'fraud', 'bi'].includes(t.id), 'checkbox')).join('')}</div></fieldset>
  <fieldset><legend>How hard</legend><div class="chips">${chip('l', 'mix', 'Easy to hard', 1, 'radio')}${chip('l', 'mid', 'Middle and top floors', 0, 'radio')}${chip('l', 'top', 'Top floor only', 0, 'radio')}</div></fieldset>
  <fieldset><legend>How many</legend><div class="chips">${[5, 10, 20].map(n => chip('n', n, n, n === 10, 'radio')).join('')}</div></fieldset>
  <fieldset><legend>Repeats</legend><div class="chips">${chip('f', '1', "Skip the ones I've already got", 0, 'checkbox')}</div></fieldset>
  <div class="row"><button class="btn main">Start the interview</button></div><p class="msg no" id="mm" role="alert"></p></form></div>`;
  $('form').onsubmit = e => {
    e.preventDefault(); const f = new FormData(e.target), t = f.getAll('t');
    if (!t.length) { $('#mm').textContent = 'Pick at least one topic.'; return; }
    if (!startMix(t, f.get('l'), +f.get('n'), f.has('f'))) $('#mm').textContent = "You've lit every window in those topics. Add a topic or allow repeats.";
  };
}
function donePage() {
  if (!S.mix) return mixPage();
  const qs = S.mix.ids.map(i => byId[i]).filter(Boolean), g = qs.filter(x => S.mix.r[x.q.id] === 'g').length;
  const fix = qs.filter(x => S.mix.r[x.q.id] !== 'g');
  main.innerHTML = `<div class="wrap pg" style="padding-top:44px"><p class="score">${g} of ${qs.length}</p><h2 tabindex="-1" style="margin-top:12px">${g === qs.length ? 'Clean sweep. Pick a harder set next.' : g / qs.length >= .6 ? 'Good. Fix these and go again.' : 'Now you know what to revise.'}</h2>
  <div class="row" style="margin-top:18px"><a class="btn main" href="#/mix">New mock interview</a><a class="btn" href="#/cheat">Open the cheat book</a></div>
  ${fix.length ? `<div class="floor"><h3>Go over these</h3><ul class="qlist">${fix.map(x => qrow(x.t, x.q, x.t.name)).join('')}</ul></div>` : ''}</div>`;
}

function cheatPage(at) {
  const ts = S.mine ? [S.mine, ...T] : T;
  main.innerHTML = `<div class="wrap pg" style="padding-top:36px"><h2 tabindex="-1" style="font-size:36px">Cheat book</h2><p class="sub">Everything on one page, for the last hour before you go in. Skip what the job doesn't need.</p>
  <div class="row noprint" style="margin-top:16px"><button class="btn small" id="pr">Print or save as PDF</button></div>
  <nav class="jump" aria-label="Topics">${ts.map(t => `<a class="c-${t.color}" href="#/cheat/${t.id}">${t.name}</a>`).join('')}</nav>
  ${ts.map(t => `<section class="sheet c-${t.color}" id="s-${t.id}"><a class="plate" href="#/t/${t.id}">${t.sign}</a><div class="prose">${t.cheat}</div></section>`).join('')}</div>`;
  $('#pr').onclick = () => print();
  if (at) { const s = $('#s-' + at); if (s) s.scrollIntoView(); return true; }
}
function guidePage() {
  main.innerHTML = `<div class="head c-cobalt"><div class="wrap"><div><h1 tabindex="-1">Prep guide</h1><p>${GUIDE.blurb}</p></div></div></div>
  <div class="wrap cols" style="padding-top:30px"><article class="prose">${GUIDE.lesson}</article>
  <aside class="aside"><h2>Lessons</h2><div class="links" style="margin:0">${topics().map(t => `<a href="#/t/${t.id}">${t.name}</a>`).join('')}</div></aside></div>`;
}

/* locked stories: encrypted in the repo, opened only in this browser */
function lockPage() {
  main.innerHTML = `<div class="head c-ink"><div class="wrap"><div><h1 tabindex="-1">Private floor</h1><p>These notes are encrypted. The passcode opens them on this device.</p></div></div></div>
  <div class="wrap" style="padding-top:34px"><form id="lk"><label for="pw" style="font-weight:700;display:block;margin-bottom:6px">Passcode</label><div class="row"><input type="password" id="pw" autocomplete="current-password" autocapitalize="off"><button class="btn main">Unlock</button></div><p class="msg no" id="le" role="alert" style="margin-top:12px"></p></form></div>`;
  $('#lk').onsubmit = async e => {
    e.preventDefault(); const le = $('#le'), b = $('#lk button'); le.textContent = ''; b.disabled = true; b.textContent = 'Unlocking';
    try {
      const r = await fetch('stories.json'); if (!r.ok) throw 0;
      const d = await r.json(), B = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
      const pw = $('#pw').value.trim().toLowerCase().split(/[\s-]+/).join(' ');
      try {
        const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
        const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: B(d.salt), iterations: d.n, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
        S.mine = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: B(d.iv) }, key, B(d.ct))));
        save(); index(); topicPage('stories'); return;
      } catch (x) { le.textContent = "That passcode doesn't open it. Check the spelling of each word."; }
    } catch (x) { le.textContent = "The private file didn't load. Check your connection and try again."; }
    b.disabled = false; b.textContent = 'Unlock';
  };
}

function route() {
  const p = location.hash.slice(2).split('/'); let kept = false, x;
  if (p[0] === 't') topicPage(p[1]);
  else if (p[0] === 'q' && (x = byId[p[2]]) && topic(x.t.id)) questionPage(x.t, x.q);
  else if (p[0] === 'q' && p[1] === 'stories') lockPage();
  else if (p[0] === 'mix' && p[1] === 'done') donePage();
  else if (p[0] === 'mix' && p[1] && S.mix && (x = byId[S.mix.ids[p[1] - 1]])) questionPage(x.t, x.q, { list: S.mix.ids.map((_, i) => '#/mix/' + (i + 1)), i: p[1] - 1 });
  else if (p[0] === 'mix') mixPage();
  else if (p[0] === 'cheat') kept = cheatPage(p[1]);
  else if (p[0] === 'guide') guidePage();
  else home();
  document.querySelectorAll('.bar nav a').forEach(a => { a.getAttribute('href') === '#/' + (p[0] || '') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  const h = $('[tabindex="-1"]:is(h1,h2)', main); document.title = (h && p[0] ? h.textContent.slice(0, 60) + ', ' : '') + 'Top Floor';
  if (!kept) scrollTo(0, 0);
  if (h && route.once && !kept) h.focus({ preventScroll: true });
  route.once = true;
}
addEventListener('hashchange', route);
route();

/* two presses to clear, no popup */
$('#wipe').onclick = e => {
  if (e.target.dataset.sure) { const sk = S.sky; S = { r: {}, a: {}, sky: sk }; save(); e.target.textContent = 'Cleared'; delete e.target.dataset.sure; route(); }
  else { e.target.dataset.sure = 1; e.target.textContent = 'Press again to clear every mark and answer'; setTimeout(() => { if (e.target.dataset.sure) { delete e.target.dataset.sure; e.target.textContent = 'Clear my progress'; } }, 5000); }
};
