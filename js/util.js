// 小さな便利関数

/** id から要素を取る */
export const $ = id => document.getElementById(id);

/** 12345 → '¥12,345' */
export const yen = n => '\u00a5' + Number(n).toLocaleString('ja-JP');

/** 要素を作る。el('button', '戻す', 'small') */
export function el(tag, text, className) {
  const e = document.createElement(tag);
  if (text != null) e.textContent = text;
  if (className) e.className = className;
  return e;
}
