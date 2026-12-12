// Laptop / desktop layout (900px and wider): photo on the left, kept on screen while scrolling;
// slots, colours, buttons and おすすめ／人気 on the right. Phones are not touched.
(function(){
  if (!window.matchMedia('(min-width: 900px)').matches) return;
  const box = document.querySelector('.container'); if (!box) return;
  const q = s => box.querySelector(s);
  const earring = !!q('.prev-sec');
  // left: view tabs + preview; right: everything you choose with
  const left = earring ? [q('.vtabs'), q('.prev-sec')] : [q('.vtabs'), q('.prev'), q('.tap-hint')];
  const right = [q('.sel-sum'), q('.prev-sec > .tsec') || q('.tsec'), q('#rSec'), q('#vCnt')];
  if (left.some(x => !x) || right.slice(0, 2).some(x => !x)) return;   // unexpected page: leave as is

  const css = document.createElement('style');
  css.textContent = `
.container.wide{max-width:1180px}
.wide-cols{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:32px;align-items:start}
.wide-l{position:sticky;top:12px}
.wide-l .vtabs{position:static}   /* the whole left column already stays on screen */
.wide-l canvas{max-height:calc(100vh - 140px)!important;width:auto!important;height:auto!important;max-width:100%!important;display:block;margin:0 auto}   /* tall photos fit the screen */
.wide-r>*:first-child{margin-top:0}`;
  document.head.appendChild(css);

  const cols = document.createElement('div'); cols.className = 'wide-cols';
  const l = document.createElement('div'); l.className = 'wide-l';
  const r = document.createElement('div'); r.className = 'wide-r';
  q('.sel-sum').before(cols);
  cols.append(l, r);
  left.forEach(x => l.appendChild(x));      // moving keeps every listener and id
  right.forEach(x => { if (x) r.appendChild(x); });
  box.classList.add('wide');
  window.dispatchEvent(new Event('resize'));  // let canvases and the colour strip re-measure
})();
