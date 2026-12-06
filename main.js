// 入口。各タブの準備とタブ切り替えだけを担当

import { initState } from './state.js';
import { $ } from './util.js';
import { renderDraw, initDraw } from './draw.js';
import { renderPay, initPay } from './pay.js';
import { renderSet, initSettings } from './settings.js';

const TABS = {
  in:  { render: renderDraw },
  pay: { render: renderPay },
  set: { render: renderSet },
};

function showTab(name) {
  document.querySelectorAll('nav button').forEach(b => {
    b.setAttribute('aria-selected', b.dataset.t === name);
  });
  Object.keys(TABS).forEach(t => $('p-' + t).classList.toggle('hid', t !== name));
  TABS[name].render();
}

initState();
initDraw();
initPay();
initSettings();

document.querySelectorAll('nav button').forEach(b => {
  b.onclick = () => showTab(b.dataset.t);
});

renderDraw();
