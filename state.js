// アプリ全体で共有するデータ（状態）と、その保存・読み込み

const STORAGE_KEY = 'seatkitchen-v2';

export const S = {
  fee: 5500,     // 会費（1人）
  people: [],    // { id, name, seat, paid }
  seats: [],     // 席の一覧 例: ['A-1', 'A-2', ...]
  tables: [],    // { name, shape: 'square' | 'round', n: 席数 }
  pays: [],      // 受け取りの記録
  nid: 1,        // 次に使う人のID
};

export function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(S)); } catch (e) {}
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (saved && typeof saved === 'object') Object.assign(S, saved);
    }
  } catch (e) {}
}

/** テーブル定義から席ラベル('A-1'など)の一覧を作る */
export function seatsOf(tables) {
  const seats = [];
  tables.forEach(t => {
    for (let i = 1; i <= t.n; i++) seats.push(t.name + '-' + i);
  });
  return seats;
}

/** 起動時に1回呼ぶ */
export function initState() {
  load();
  if (!S.tables || !S.tables.length) {
    S.tables = ['A', 'B', 'C'].map(name => ({ name, shape: 'square', n: 6 }));
  }
  S.seats = seatsOf(S.tables);
}

export function addPerson(name) {
  S.people.push({ id: S.nid++, name, seat: '', paid: false });
}

export function findPerson(id) {
  return S.people.find(p => p.id === id);
}

/** まだ誰も座っていない席 */
export function remainingSeats() {
  const used = {};
  S.people.forEach(p => { if (p.seat) used[p.seat] = true; });
  return S.seats.filter(s => !used[s]);
}

/** 'A-3' → 'A'（席が未定なら '席未定'） */
export function tableOf(seat) {
  if (!seat) return '席未定';
  return seat.indexOf('-') > 0 ? seat.split('-')[0] : seat;
}

export function tableByName(name) {
  return S.tables.find(t => t.name === name);
}
