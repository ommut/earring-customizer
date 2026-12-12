// "おすすめ / 人気" section for the customizer pages.
// - おすすめ: Hiromi's presets (Firebase presets/<type>), set from stats.html
// - 人気: weekly when the last 7 days have more than 20 picks, otherwise monthly, otherwise all time
// Tapping applies the combination to the photo; it is NOT counted in the ranking, only in stats/taps.
// Switch: Firebase settings/newRanking === false brings back the old ranking (PICKS_ON = false).
(function(){
  window.PICKS_ON = true;            // old ranking renderers return early while this is true
  const WEEK_MIN = 20, TOP = 5;
  const T = {
    ja:{osusume:'おすすめ', week:'今週の人気', month:'今月の人気', all:'これまでの人気',
        hint:'タップすると写真に反映されます。そこから1色だけ変えてもOK', noData:'まだデータがありません', S:'小', L:'大'},
    en:{osusume:'Picks', week:'Popular this week', month:'Popular this month', all:'Popular overall',
        hint:'Tap to try it on the photo, then change any colour you like', noData:'No data yet', S:'S', L:'L'}
  };
  const lang = (document.documentElement.lang || 'ja').startsWith('en') ? 'en' : 'ja';
  const L = T[lang];
  const type = /index-ring/.test(location.pathname) ? 'ring' : 'earring';   // note: "earring" also contains "ring"
  const dailyPath = type === 'ring' ? 'ringPairsDaily' : 'pairsDaily';
  const allPath = type === 'ring' ? 'ringPairs' : 'pairs';
  const jstDay = (back) => new Date(Date.now() + 9*3600e3 - (back||0)*864e5).toISOString().slice(0,10);

  const css = `
.pk-tabs{display:flex;gap:6px;margin:4px 0 8px}
.pk-tabs button{flex:1;padding:8px 6px;border-radius:999px;border:1px solid var(--line);background:transparent;color:var(--txt2);font:inherit;font-size:.78rem;cursor:pointer}
.pk-tabs button.on{background:var(--acc);border-color:var(--acc);color:var(--acc-txt);font-weight:600}
.pk-hint{font-size:.7rem;color:var(--txt3);text-align:center;margin-bottom:6px}
.pk-row{display:flex;align-items:center;gap:10px;width:100%;padding:9px 6px;border:0;border-bottom:1px solid var(--line);background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;border-radius:8px}
.pk-row:active{background:rgba(255,255,255,.06)}
.pk-n{width:22px;text-align:center;color:var(--acc);font-size:.85rem;flex-shrink:0}
.pk-balls{display:flex;align-items:center;gap:3px;flex-shrink:0}
.pk-balls .gap{width:8px}
.pk-b{display:inline-block;border-radius:50%;background-size:115%;background-position:center;box-shadow:inset -2px -3px 5px rgba(0,0,0,.25)}
.pk-b.s{width:16px;height:16px}.pk-b.l{width:24px;height:24px}
.pk-t{flex:1;min-width:0}
.pk-nm{font-size:.74rem;color:var(--txt2)}
.pk-note{font-size:.72rem;color:var(--txt);margin-bottom:1px}
.pk-go{color:var(--txt3);font-size:1rem}
.pk-empty{text-align:center;color:var(--txt3);font-size:.78rem;padding:16px}`;

  let presets = [], ninki = [], ninkiLabel = L.all, tab = null;

  const tex = id => (typeof C !== 'undefined' && C && C.textures) ? C.textures.find(t => t.id === id) : null;
  const name = id => (tex(id) || {}).name || '?';
  const ball = (id, size) => { const t = tex(id); return '<span class="pk-b '+size+'" style="background-image:url('+(t ? t.image : '')+')"></span>'; };

  function rowHtml(item, i, kind){
    let balls, names;
    if (type === 'ring') {
      balls = ball(item.S,'s') + ball(item.L,'l');
      names = L.S+' '+name(item.S)+' ／ '+L.L+' '+name(item.L);
    } else if (item.A) {   // full earring design: small A/B, big C/D
      balls = ball(item.A,'s') + ball(item.C,'l') + '<span class="gap"></span>' + ball(item.B,'s') + ball(item.D,'l');
      names = name(item.A)+'+'+name(item.C)+' ／ '+name(item.B)+'+'+name(item.D);
    } else {               // earring pair from the ranking (same on both ears)
      balls = ball(item.S,'s') + ball(item.L,'l');
      names = L.S+' '+name(item.S)+' ／ '+L.L+' '+name(item.L);
    }
    const note = kind === 'osusume' && item.note ? '<div class="pk-note">'+String(item.note).replace(/</g,'&lt;')+'</div>' : '';
    const num = kind === 'ninki' ? '<span class="pk-n">'+(i+1)+'</span>' : '';
    return '<button class="pk-row" data-k="'+kind+'" data-i="'+i+'">'+num+'<span class="pk-balls">'+balls+'</span><span class="pk-t">'+note+'<div class="pk-nm">'+names+'</div></span><span class="pk-go">›</span></button>';
  }

  function render(){
    const box = document.getElementById('rCnt'); if (!box) return;
    const sec = document.getElementById('rSec'); if (sec) sec.classList.remove('hidden');
    const tabs = [];
    if (presets.length) tabs.push(['osusume', L.osusume]);
    tabs.push(['ninki', ninkiLabel]);
    if (!tab || !tabs.some(t => t[0] === tab)) tab = tabs[0][0];
    const list = tab === 'osusume' ? presets : ninki;
    box.innerHTML =
      (tabs.length > 1 ? '<div class="pk-tabs">'+tabs.map(t => '<button data-t="'+t[0]+'"'+(t[0]===tab?' class="on"':'')+'>'+t[1]+'</button>').join('')+'</div>' : '') +
      '<div class="pk-hint">'+L.hint+'</div>' +
      (list.length ? list.map((it,i) => rowHtml(it,i,tab)).join('') : '<div class="pk-empty">'+L.noData+'</div>');
  }

  function scrollToPreview(){
    const el = document.querySelector('.prev-sec') || document.querySelector('.prev') || document.querySelector('canvas');
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top >= 0 && r.top < window.innerHeight * 0.5) return;   // already in view (e.g. the laptop layout)
    window.scrollTo({top: r.top + window.scrollY - 12, behavior: 'smooth'});
  }

  function apply(item){
    if (type === 'ring') {
      const s = tex(item.S), l = tex(item.L); if (!s || !l) return;
      applyTexture('S', s, true); applyTexture('L', l, true);
      try { tracked.add(s.id+'_'+l.id); } catch(e){}   // keeps this pair out of the ranking even after later changes
    } else {
      const ids = item.A ? {A:item.A,B:item.B,C:item.C,D:item.D} : {A:item.S,B:item.S,C:item.L,D:item.L};
      try { tracked.add(ids.A+'_'+ids.C); tracked.add(ids.B+'_'+ids.D); } catch(e){}   // these ear pairs never count from this tap
      window.noCount = true;                   // aT() reads this when called, so nothing is counted
      try { ['A','B','C','D'].forEach(p => { const t = tex(ids[p]); if (!t) return; sp(p); aT(t.id, t.image, t.name); }); }
      finally { window.noCount = false; }
      sp('A');
    }
    scrollToPreview();
  }

  function countTap(kind){
    try { db.ref('stats/taps/'+type+'/'+kind+'/'+jstDay(0)).transaction(c => (c||0)+1).catch(()=>{}); } catch(e){}
  }

  document.addEventListener('click', e => {
    if (!window.PICKS_ON) return;
    const t = e.target.closest('.pk-tabs button');
    if (t) { tab = t.dataset.t; render(); return; }
    const r = e.target.closest('.pk-row');
    if (r) { const list = r.dataset.k === 'osusume' ? presets : ninki; const it = list[+r.dataset.i]; if (it) { apply(it); countTap(r.dataset.k); } }
  });

  const read = p => db.ref(p).once('value').then(s => s.val()).catch(() => null);

  function load(){
    read('settings/newRanking').then(on => {
      if (on === false) {                      // switched back to the old ranking from stats.html
        window.PICKS_ON = false;
        if (typeof lR === 'function') lR();
        if (typeof loadRanking === 'function') loadRanking();
        return;
      }
      const style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);
      Promise.all([
        read('presets/'+type),
        db.ref(dailyPath).orderByKey().startAt(jstDay(29)).once('value').then(s => s.val() || {}).catch(() => ({})),
        read(allPath)
      ]).then(([pr, daily, all]) => {
        presets = (Array.isArray(pr) ? pr : Object.values(pr || {})).filter(x => x && (type === 'ring' ? (x.S && x.L) : (x.A && x.B && x.C && x.D)));
        const sum = days => { const o = {}; Object.entries(daily).forEach(([d, v]) => { if (d >= jstDay(days-1)) Object.entries(v || {}).forEach(([k, n]) => { o[k] = (o[k]||0) + (Number(n)||0); }); }); return o; };
        const week = sum(7), month = sum(30), total = o => Object.values(o).reduce((a,b) => a+b, 0);
        let src, label;
        if (total(week) > WEEK_MIN) { src = week; label = L.week; }
        else if (total(month) > 0) { src = month; label = L.month; }
        else { src = {}; Object.values(all || {}).forEach(v => { if (v && v.smallId) src[v.smallId+'_'+v.bigId] = Number(v.count)||0; }); label = L.all; }
        ninki = Object.entries(src).sort((a,b) => b[1]-a[1]).slice(0, TOP).map(([k]) => { const [S, Lg] = k.split('_'); return {S, L: Lg}; });
        ninkiLabel = label;
        render();
      });
    });
  }

  // wait until the page has loaded its config and opened the database
  let tries = 0;
  const wait = setInterval(() => {
    const ready = typeof db !== 'undefined' && db && typeof C !== 'undefined' && C && C.textures;
    if (ready || ++tries > 150) { clearInterval(wait); if (ready) load(); else window.PICKS_ON = false; }
  }, 100);
})();
