// 「集金」タブ

import { S, save, findPerson, tableOf } from './state.js';
import { $, el, yen } from './util.js';

// この画面だけで使う状態
let entered = '';      // テンキーで入力中の金額（文字列）
let selected = {};     // 選択中の人 { id: true }
let tableFilter = 'all';

/** 「今回の席・集金を全消去」から呼ばれる */
export function clearSelection() { selected = {}; }

function selectedIds() {
  return S.people.filter(p => selected[p.id] && !p.paid).map(p => p.id);
}

export function renderPay() {
  renderStats();
  renderChips();
  renderPeopleList();
  renderAmount();
  renderRecords();
}

function renderStats() {
  const total = S.people.length;
  const done = S.people.filter(p => p.paid).length;
  let got = 0, change = 0;
  S.pays.forEach(r => { got += r.total; change += r.change; });

  const box = $('pst');
  box.innerHTML = '';
  [
    [`${done} / ${total} 人`, '払い済み'],
    [`${total - done} 人`, '未払い'],
    [yen(got), '受け取った合計'],
    [yen(got - change), '手元に残るはずの額'],
  ].forEach(([value, label]) => {
    const d = el('div', null, 'stat');
    d.appendChild(el('b', value));
    d.appendChild(el('span', label));
    box.appendChild(d);
  });

  const unpaid = S.people.filter(p => !p.paid).map(p => p.name);
  $('unp').textContent = unpaid.length ? '未払い: ' + unpaid.join('、') : '全員払い済みです';
}

/** テーブルごとの絞り込みボタン */
function renderChips() {
  const tabs = ['all'];
  S.people.forEach(p => {
    if (p.paid) return;
    const t = tableOf(p.seat);
    if (!tabs.includes(t)) tabs.push(t);
  });
  if (!tabs.includes(tableFilter)) tableFilter = 'all';

  const box = $('chips');
  box.innerHTML = '';
  tabs.forEach(t => {
    const b = el('button', t === 'all' ? '全員' : t, 'chip');
    b.setAttribute('aria-pressed', tableFilter === t);
    b.onclick = () => { tableFilter = t; renderPay(); };
    box.appendChild(b);
  });
}

function renderPeopleList() {
  const grid = $('plist');
  grid.innerHTML = '';
  S.people
    .filter(p => tableFilter === 'all' || (!p.paid && tableOf(p.seat) === tableFilter))
    .forEach(p => {
      const b = el('button', null, 'pp' + (p.paid ? ' done' : ''));
      b.appendChild(el('span', p.name));
      b.appendChild(el('small', p.paid ? '済' : (p.seat || '')));
      b.setAttribute('aria-pressed', !!selected[p.id] && !p.paid);
      if (!p.paid) {
        b.onclick = () => { selected[p.id] = !selected[p.id]; renderPay(); };
      }
      grid.appendChild(b);
    });
}

/** 受け取り金額・お釣り・クイック入力ボタン・記録ボタン */
function renderAmount() {
  const ids = selectedIds();
  const need = ids.length * S.fee;
  const value = entered ? parseInt(entered, 10) : 0;

  $('need').textContent = ids.length
    ? `${ids.length}人 × ${yen(S.fee)} = ${yen(need)}`
    : '払った人を選んでください';
  $('amt').textContent = yen(value);
  $('chg').textContent = (!ids.length || !entered) ? ''
    : (value >= need ? 'お釣り ' + yen(value - need) : '不足 ' + yen(need - value));
  $('chg').style.color = value < need ? 'var(--acc)' : 'var(--ok)';

  // 「ちょうど / 千円単位 / 万円単位」のクイック入力
  const quick = $('quick');
  quick.innerHTML = '';
  if (need) {
    const opts = [need, Math.ceil(need / 1000) * 1000, Math.ceil(need / 10000) * 10000, Math.ceil(need / 10000) * 10000 + 10000];
    opts.filter((x, i) => opts.indexOf(x) === i).forEach(x => {
      const b = el('button', yen(x), 'q');
      b.onclick = () => { entered = String(x); renderPay(); };
      quick.appendChild(b);
    });
  }
  $('rec').disabled = !ids.length || !entered || value < need;
}

function renderRecords() {
  const table = $('recs');
  table.innerHTML = '';
  S.pays.slice().reverse().forEach(r => {
    const tr = el('tr');
    tr.appendChild(el('td', r.names.join('、')));
    tr.appendChild(el('td', yen(r.total) + (r.change ? ` (釣${yen(r.change)})` : ''), 'n'));

    const td = el('td');
    const cancel = el('button', '取消', 'small tiny');
    cancel.onclick = () => cancelRecord(r);
    td.appendChild(cancel);
    tr.appendChild(td);
    table.appendChild(tr);
  });
}

function cancelRecord(record) {
  record.ids.forEach(id => {
    const p = findPerson(id);
    if (p) p.paid = false;
  });
  S.pays = S.pays.filter(x => x !== record);
  save();
  renderPay();
}

function recordPayment() {
  const ids = selectedIds();
  const value = parseInt(entered, 10);
  const need = ids.length * S.fee;
  if (!ids.length || value < need) return;

  const names = [];
  ids.forEach(id => {
    const p = findPerson(id);
    p.paid = true;
    names.push(p.name);
    delete selected[id];
  });
  S.pays.push({ ids, names, total: value, need, change: value - need, t: Date.now() });
  save();

  $('pmsg').className = 'msg ok';
  $('pmsg').textContent = `${names.join('、')} を記録しました。お釣り ${yen(value - need)}`;
  entered = '';
  renderPay();
}

function copyUnpaidList() {
  const unpaid = S.people.filter(p => !p.paid).map(p => p.name);
  const text = `未払い(${unpaid.length}人): ${unpaid.join('、') || 'なし'}`;
  const show = ok => {
    $('cmsg').className = 'msg' + (ok ? ' ok' : '');
    $('cmsg').textContent = ok ? 'コピーしました' : 'コピーできませんでした。';
  };
  try {
    navigator.clipboard.writeText(text).then(() => show(true), () => show(false));
  } catch (e) {
    show(false);
  }
}

/** ボタンの動作を登録（起動時に1回） */
export function initPay() {
  // テンキー
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', '\u232b'].forEach(k => {
    const b = el('button', k);
    b.onclick = () => {
      if (k === '\u232b') {
        entered = entered.slice(0, -1);
      } else {
        entered = (entered + k).replace(/^0+/, '');
        if (entered.length > 7) entered = entered.slice(0, 7);
      }
      renderPay();
    };
    $('pad').appendChild(b);
  });

  $('selall').onclick = () => {
    S.people.forEach(p => {
      if (!p.paid && (tableFilter === 'all' || tableOf(p.seat) === tableFilter)) selected[p.id] = true;
    });
    renderPay();
  };
  $('rec').onclick = recordPayment;
  $('copy').onclick = copyUnpaidList;
}
