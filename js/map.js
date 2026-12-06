// 席の図（SVG）を描く

import { S, tableByName } from './state.js';
import { $ } from './util.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs, text) {
  const e = document.createElementNS(SVG_NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (text != null) e.textContent = text;
  return e;
}

/** 1つのテーブルの図を作る。highlightSeat の席を強調表示 */
export function tableSVG(t, highlightSeat) {
  const occupant = {};
  S.people.forEach(p => { if (p.seat) occupant[p.seat] = p.name; });

  const seatPos = [];
  let W, H, cx, cy, tableShape;

  if (t.shape === 'round') {
    const R = Math.max(54, Math.ceil(t.n * 36 / (2 * Math.PI)));
    const c = R + 20;
    W = H = 2 * c;
    cx = cy = c;
    tableShape = svgEl('circle', { cx: c, cy: c, r: R - 24 });
    for (let i = 0; i < t.n; i++) {
      const angle = -Math.PI / 2 + 2 * Math.PI * i / t.n;
      seatPos.push([c + R * Math.cos(angle), c + R * Math.sin(angle)]);
    }
  } else {
    const top = Math.ceil(t.n / 2);
    const bottom = t.n - top;
    const w = Math.max(top, bottom, 1) * 36 - 6;
    W = w + 24;
    H = 130;
    cx = 12 + w / 2;
    cy = 65;
    tableShape = svgEl('rect', { x: 12, y: 42, width: w, height: 46, rx: 6 });
    for (let i = 0; i < top; i++) seatPos.push([27 + i * 36, 21]);
    for (let i = 0; i < bottom; i++) seatPos.push([27 + i * 36, 109]);
  }

  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'img' });
  tableShape.setAttribute('style', 'fill:var(--bg);stroke:var(--line)');
  svg.appendChild(tableShape);

  const title = svgEl('text', { x: cx, y: cy, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, t.name);
  title.setAttribute('style', 'fill:var(--sub);font-size:16px;font-weight:700');
  svg.appendChild(title);

  seatPos.forEach(([x, y], k) => {
    const label = t.name + '-' + (k + 1);
    const isHighlight = label === highlightSeat;
    const who = occupant[label];

    const box = svgEl('rect', { x: x - 15, y: y - 15, width: 30, height: 30, rx: 7 });
    box.setAttribute('style',
      isHighlight ? 'fill:var(--acc);stroke:var(--acc)'
      : who       ? 'fill:var(--line);stroke:var(--line)'
      :             'fill:var(--card);stroke:var(--line)');

    const shown = isHighlight ? String(k + 1) : (who ? who.slice(0, 2) : String(k + 1));
    const text = svgEl('text', { x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, shown);
    text.setAttribute('style', 'font-size:12px;font-weight:700;fill:' + (isHighlight ? '#fff' : 'var(--ink)'));

    svg.appendChild(box);
    svg.appendChild(text);
  });
  return svg;
}

/** 全テーブルの図を「席の図」欄に描く */
export function renderMap() {
  const box = $('map');
  box.innerHTML = '';
  S.tables.forEach(t => box.appendChild(tableSVG(t, '')));
}

/** 結果画面用：指定の席を強調した1テーブル分の図 */
export function renderResultMap(seatLabel, tableName) {
  const box = $('rmap');
  box.innerHTML = '';
  const t = tableByName(tableName);
  if (t) box.appendChild(tableSVG(t, seatLabel));
}
