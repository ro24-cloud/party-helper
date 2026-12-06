// 「席くじ」タブ

import { S, save, addPerson, remainingSeats, tableOf } from './state.js';
import { $, el } from './util.js';
import { renderMap, renderResultMap } from './map.js';

export function renderDraw() {
  renderMap();

  // まだ席が決まっていない人のボタン
  const grid = $('unseated');
  grid.innerHTML = '';
  const unseated = S.people.filter(p => !p.seat);
  unseated.forEach(p => {
    const b = el('button', p.name, 'pp');
    b.onclick = () => draw(p);
    grid.appendChild(b);
  });

  if (!S.people.length) {
    grid.appendChild(emptyRosterNotice());
  } else if (!unseated.length) {
    grid.appendChild(el('div', '全員の席が決まりました', 'sub'));
  }
  $('left').textContent = `残り ${remainingSeats().length} 席 / 未決定 ${unseated.length} 人`;

  renderSeatedTable();
}

function emptyRosterNotice() {
  const wrap = el('div', null);
  wrap.style.gridColumn = '1/-1';
  wrap.appendChild(el('div', '名簿がまだ空です。設定で参加者の名前を登録してください。', 'sub'));
  const btn = el('button', '設定を開く', 'small');
  btn.style.marginTop = '8px';
  btn.onclick = () => document.querySelector('nav button[data-t=set]').click();
  wrap.appendChild(btn);
  return wrap;
}

function renderSeatedTable() {
  const table = $('seated');
  table.innerHTML = '';
  S.people.filter(p => p.seat).forEach(p => {
    const tr = el('tr');
    tr.appendChild(el('td', p.name));
    tr.appendChild(el('td', p.seat));

    const td = el('td');
    const back = el('button', '戻す', 'small tiny');
    back.onclick = () => { p.seat = ''; save(); renderDraw(); };
    td.appendChild(back);
    tr.appendChild(td);
    table.appendChild(tr);
  });

  if (!table.firstChild) {
    const tr = el('tr');
    const td = el('td', 'まだ誰も席をひいていません');
    td.style.color = 'var(--sub)';
    tr.appendChild(td);
    table.appendChild(tr);
  }
}

/** くじを引く */
function draw(person) {
  const rest = remainingSeats();
  if (!rest.length) {
    alert('席が残っていません。設定で席を追加してください。');
    return;
  }
  person.seat = rest[Math.floor(Math.random() * rest.length)];
  save();

  $('rn').textContent = person.name + ' さん';
  $('rs').textContent = person.seat;
  renderResultMap(person.seat, tableOf(person.seat));
  $('result').classList.remove('hid');
  renderDraw();
}

/** ボタンの動作を登録（起動時に1回） */
export function initDraw() {
  $('rok').onclick = () => $('result').classList.add('hid');
  $('addb').onclick = () => {
    const name = $('addn').value.trim();
    if (!name) return;
    addPerson(name);
    save();
    $('addn').value = '';
    renderDraw();
  };
}
