// 「設定」タブ

import { S, save, seatsOf } from './state.js';
import { $, el, yen } from './util.js';
import { clearSelection } from './pay.js';

let editingTables = [];   // 画面で編集中のテーブル一覧（「設定を保存」で S に反映）

export function renderSet() {
  $('fee').value = S.fee;
  $('names').value = S.people.map(p => p.name).join('\n');
  editingTables = S.tables.map(t => ({ name: t.name, shape: t.shape, n: t.n }));
  renderTableEditor();
}

function renderTableEditor() {
  const box = $('tset');
  box.innerHTML = '';
  editingTables.forEach(t => {
    const row = el('div', null, 'row');
    row.style.alignItems = 'center';
    row.style.marginBottom = '8px';

    const name = el('div', 'テーブル ' + t.name);
    name.style.flex = '0 0 86px';

    const shape = document.createElement('select');
    [['square', '四角'], ['round', '丸']].forEach(([value, label]) => {
      const op = el('option', label);
      op.value = value;
      shape.appendChild(op);
    });
    shape.value = t.shape;
    shape.onchange = () => { t.shape = shape.value; };

    const count = document.createElement('input');
    count.type = 'number';
    count.min = 1;
    count.max = 20;
    count.value = t.n;
    count.inputMode = 'numeric';
    count.oninput = () => { t.n = Math.max(1, Math.min(20, parseInt(count.value, 10) || 1)); };

    row.appendChild(name);
    row.appendChild(shape);
    row.appendChild(count);
    row.appendChild(el('div', '席', 'sub'));
    box.appendChild(row);
  });
}

/** 改行区切りのテキストを、空行・重複を除いた配列にする */
function readLines(id) {
  const lines = $(id).value.split('\n').map(s => s.trim()).filter(Boolean);
  return lines.filter((x, i) => lines.indexOf(x) === i);
}

function showMessage(text, ok) {
  const m = $('smsg');
  m.className = ok ? 'msg ok' : 'msg';
  m.textContent = text;
}

function saveSettings() {
  const fee = parseInt($('fee').value, 10);
  const names = readLines('names');
  const tables = editingTables.map(t => ({ name: t.name, shape: t.shape, n: t.n }));
  const seats = seatsOf(tables);

  if (!(fee > 0)) return showMessage('会費を入力してください。', false);
  if (!seats.length) return showMessage('席を1つ以上入力してください。', false);

  // 名簿を更新（同じ名前の人は、席や支払い状況を引き継ぐ）
  const people = names.map(name => {
    const existing = S.people.find(p => p.name === name);
    return existing || { id: S.nid++, name, seat: '', paid: false };
  });
  // 存在しなくなった席に座っていた人は席を空にする
  people.forEach(p => { if (p.seat && !seats.includes(p.seat)) p.seat = ''; });

  S.people = people;
  S.fee = fee;
  S.tables = tables;
  S.seats = seats;
  save();
  showMessage(`保存しました。会費 ${yen(fee)}・${people.length}人・席 ${seats.length}つ`, true);
}

let resetArmed = false;
const RESET_LABEL = '今回の席・集金を全消去';

/** 1回目でボタンを警告表示に、4秒以内にもう一度押すと実行 */
function resetAll() {
  const btn = $('reset');
  if (!resetArmed) {
    resetArmed = true;
    btn.textContent = 'もう一度押すと全消去';
    setTimeout(() => { resetArmed = false; btn.textContent = RESET_LABEL; }, 4000);
    return;
  }
  S.people.forEach(p => { p.seat = ''; p.paid = false; });
  S.pays = [];
  clearSelection();
  save();
  resetArmed = false;
  btn.textContent = RESET_LABEL;
  showMessage('席と集金の記録を消しました。名簿は残っています。', true);
}

/** ボタンの動作を登録（起動時に1回） */
export function initSettings() {
  $('addt').onclick = () => {
    if (editingTables.length >= 26) return;
    editingTables.push({ name: String.fromCharCode(65 + editingTables.length), shape: 'square', n: 6 });
    renderTableEditor();
  };
  $('delt').onclick = () => {
    if (editingTables.length > 1) {
      editingTables.pop();
      renderTableEditor();
    }
  };
  $('save').onclick = saveSettings;
  $('reset').onclick = resetAll;
}
