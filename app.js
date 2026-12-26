
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let toastT;
function toast(msg){ let t = $('#toast'); if(!t){ t = document.createElement('div'); t.id='toast'; t.className='toast'; t.setAttribute('role','status'); document.body.appendChild(t);} t.textContent = msg; t.hidden=false; clearTimeout(toastT); toastT=setTimeout(()=>{t.hidden=true;}, 3500); }
function initTabs(){
  const tabs = $$('[role=tab]');
  function show(tab, focus){
    tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = !on; });
    if (focus) tab.focus();
    if (history.replaceState) history.replaceState(null, '', '#' + tab.getAttribute('aria-controls'));
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t));
    t.addEventListener('keydown', e => {
      let j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
      if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') j = 0;
      if (e.key === 'End') j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); show(tabs[j], true); }
    });
  });
  const h = location.hash.slice(1);
  const start = tabs.find(t => t.getAttribute('aria-controls') === h) || tabs[0];
  if (start) show(start);
}
document.addEventListener('DOMContentLoaded', initTabs);


const clients = [
  {n:'Client A (example)', p:'Skills programme', att:92, pay:'Up to date', goals:[{g:'Attend 90% of sessions', v:92},{g:'Complete module 3 assessment', v:60},{g:'Prepare a CV', v:30}], notes:[{d:'18 Dec', t:'Completed module 2 exercises with good results.'},{d:'11 Dec', t:'Missed one session; caught up online.'}]},
  {n:'Client B (example)', p:'Youth mentoring', att:78, pay:'1 payment due', goals:[{g:'Meet mentor weekly', v:75},{g:'Join a team activity', v:40}], notes:[{d:'17 Dec', t:'Positive mentoring session; discussed school goals.'}]},
  {n:'Client C (example)', p:'Family support', att:85, pay:'Up to date', goals:[{g:'Attend parenting workshop', v:100},{g:'Set up household budget', v:50}], notes:[{d:'15 Dec', t:'Finished the workshop series.'},{d:'02 Dec', t:'Started budget planning with adviser.'}]},
  {n:'Client D (example)', p:'Skills programme', att:64, pay:'Up to date', goals:[{g:'Attend 90% of sessions', v:64},{g:'Complete module 1 assessment', v:20}], notes:[{d:'16 Dec', t:'Attendance dropped this month; follow-up call planned.'}]},
];
let sel = 0;
function renderList(){
  const q = $('#cq').value.trim().toLowerCase();
  $('#clientList').innerHTML = clients.map((c,i)=>({c,i})).filter(({c}) => !q || (c.n + ' ' + c.p).toLowerCase().includes(q)).map(({c,i}) => '<li><button type="button" class="pick" data-cl="' + i + '" aria-current="' + (i===sel) + '"><strong>' + esc(c.n) + '</strong><br><span class="small muted">' + esc(c.p) + ' · attendance ' + c.att + '%</span></button></li>').join('') || '<li class="muted">No clients match.</li>';
}
function renderClient(){
  const c = clients[sel];
  $('#clName').textContent = c.n; $('#clProg').textContent = c.p;
  $('#clStats').innerHTML = '<div class="stat"><span class="n">' + c.att + '%</span><span class="l">Attendance</span></div><div class="stat"><span class="n">' + c.goals.length + '</span><span class="l">Active goals</span></div><div class="stat"><span class="n" style="font-size:1.2rem">' + esc(c.pay) + '</span><span class="l">Payments</span></div>';
  $('#goals').innerHTML = c.goals.map((g,k) => '<div class="goal"><label for="g-' + k + '" style="margin-top:0">' + esc(g.g) + ' — ' + g.v + '%</label><div class="row"><div class="progress" style="flex:1" aria-hidden="true"><span style="width:' + g.v + '%"></span></div><input id="g-' + k + '" type="range" min="0" max="100" step="5" value="' + g.v + '" data-goal="' + k + '" style="width:9rem" aria-valuetext="' + g.v + ' percent"></div></div>').join('');
  $('#notes').innerHTML = c.notes.map(n => '<li><span class="small muted">' + n.d + '</span><br>' + esc(n.t) + '</li>').join('');
  $('#draftOut').innerHTML = '';
}
document.addEventListener('DOMContentLoaded', () => {
  renderList(); renderClient();
  $('#cq').addEventListener('input', renderList);
  $('#clientList').addEventListener('click', e => { const b = e.target.closest('[data-cl]'); if(!b) return; sel = +b.dataset.cl; renderList(); renderClient(); $('[data-cl="' + sel + '"]').focus(); });
  $('#goals').addEventListener('input', e => { const k = e.target.dataset.goal; if (k == null) return; clients[sel].goals[+k].v = +e.target.value; const v = e.target.value; renderClient(); const el = $('#g-' + k); el.focus(); });
  $('#noteForm').addEventListener('submit', e => { e.preventDefault(); const t = $('#noteTxt').value.trim(); if(!t) { $('#noteTxt').focus(); return; } clients[sel].notes.unshift({d:'Today', t}); $('#noteTxt').value=''; renderClient(); toast('Note saved (example data)'); });
  $('#draftBtn').addEventListener('click', () => {
    const c = clients[sel]; const avg = Math.round(c.goals.reduce((s,g)=>s+g.v,0)/c.goals.length);
    const best = c.goals.slice().sort((a,b)=>b.v-a.v)[0]; const low = c.goals.slice().sort((a,b)=>a.v-b.v)[0];
    const att = c.att >= 85 ? 'Attendance is strong' : c.att >= 70 ? 'Attendance is steady' : 'Attendance needs attention';
    const text = c.n.replace(' (example)','') + ' is enrolled in the ' + c.p.toLowerCase() + '. ' + att + ' at ' + c.att + '%. Goals are on average ' + avg + '% complete; the strongest is "' + best.g + '" (' + best.v + '%), while "' + low.g + '" (' + low.v + '%) is the next focus. Latest note: ' + c.notes[0].t + ' Payments: ' + c.pay.toLowerCase() + '.';
    $('#draftOut').innerHTML = '<label for="draftTxt">Draft (edit before saving)</label><textarea id="draftTxt">' + esc(text) + '</textarea><button type="button" class="small" id="useDraft" style="margin-top:.4rem">Add draft to notes</button>';
    $('#useDraft').addEventListener('click', () => { c.notes.unshift({d:'Today', t:$('#draftTxt').value}); renderClient(); toast('Draft added to progress notes'); });
  });
});
