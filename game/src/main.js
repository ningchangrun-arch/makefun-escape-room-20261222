// main.js — game state and interaction for The Sunlit Conservatory.
// Search the room, collect clues into the inventory, and open the door's
// three locks: a brass key, a 4-digit keypad, and a three-stop dial.

import { drawScene } from './scene.js';
import { sfx } from './audio.js';

const KEYPAD_CODE = '4179';        // clock stopped at 4:17, painting of nine suns
const DIAL_SEQUENCE = [7, 3, 11];  // watering chart: Monstera 7, Fern 3, Orchid 11

const ITEMS = {
  key:   { ico: '🗝️', name: 'Brass key',      sub: 'for Lock 1' },
  note:  { ico: '🕓', name: 'Clock note',     sub: 'stopped at 4:17' },
  suns:  { ico: '🌻', name: 'Painting card',  sub: '“Nine Suns”' },
  chart: { ico: '💧', name: 'Watering chart', sub: '7 · 3 · 11' },
};

const state = {
  locks: { key: false, keypad: false, dial: false },
  items: new Set(),
  selected: null,
  foundKey: false,
  won: false,
  moves: 0,
  hints: 0,
  seconds: 0,
  timerOn: true,
  keypadEntry: '',
  dialValue: 0,
  dialStep: 0,
  panel: null,
};

const $ = (id) => document.getElementById(id);
const canvas = $('scene');
const ctx = canvas.getContext('2d');

function locksOpen() {
  return Object.values(state.locks).filter(Boolean).length;
}

function say(text) {
  $('message').textContent = text;
}

function objective(html) {
  $('objective').innerHTML = html;
}

function sparkle(x, y, glyph = '✨') {
  const el = document.createElement('div');
  el.className = 'sparkle';
  el.textContent = glyph;
  el.style.left = `${x}px`;
  el.style.top = `${y + 46}px`;
  $('stage').appendChild(el);
  setTimeout(() => el.remove(), 1150);
}

function render() {
  drawScene(ctx, state);
  const n = locksOpen();
  $('lockcount').textContent = `${n}/3 locks open`;
  const pills = [
    ['pill1', state.locks.key, 'LOCK 1 · KEY'],
    ['pill2', state.locks.keypad, 'LOCK 2 · KEYPAD'],
    ['pill3', state.locks.dial, 'LOCK 3 · DIAL'],
  ];
  pills.forEach(([id, open, label]) => {
    const pill = $(id);
    pill.className = `lockpill${open ? ' open' : ''}`;
    pill.textContent = `${open ? '🔓' : '🔒'} ${label}${open ? ' ✓' : ''}`;
  });
  $('lockchips').style.display = state.won ? 'none' : '';
  document.querySelectorAll('.lockchip').forEach((chip) => {
    const open = state.locks[chip.dataset.lock];
    chip.classList.toggle('open', open);
    chip.querySelector('.state').textContent = open ? '🔓' : '🔒';
    chip.querySelector('.mini').textContent = open ? 'OPEN ✓' : chip.dataset.hint;
  });
  renderInventory();
  const m = Math.floor(state.seconds / 60);
  const s = String(state.seconds % 60).padStart(2, '0');
  $('clockbox').textContent = `⏱ ${m}:${s}`;
}

function renderInventory() {
  const slots = $('slots');
  slots.innerHTML = '';
  Object.entries(ITEMS).forEach(([id, item]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const held = state.items.has(id);
    btn.className = `slot${held ? ' filled' : ''}${state.selected === id ? ' selected' : ''}`;
    btn.innerHTML = held
      ? `<span class="ico">${item.ico}</span><span>${item.name}<span class="sub">${item.sub}</span></span>`
      : `<span class="ico">·</span><span>empty slot<span class="sub">keep searching</span></span>`;
    btn.addEventListener('click', () => {
      if (!held) return;
      state.selected = state.selected === id ? null : id;
      sfx.click();
      if (state.selected === 'key' && !state.locks.key) {
        say('Brass key selected — now click LOCK 1 on the door.');
      } else if (state.selected) {
        say(`${item.name}: ${item.sub}.`);
      }
      render();
    });
    slots.appendChild(btn);
  });
}

function gainItem(id, message) {
  if (!state.items.has(id)) {
    state.items.add(id);
    sfx.pickup();
  }
  say(message);
  render();
}

/* ---------------- close-up panels ---------------- */

function openPanel(name, html, bind) {
  state.panel = name;
  $('panelbody').innerHTML = html;
  $('panelwrap').classList.add('show');
  if (bind) bind();
}

function closePanel() {
  state.panel = null;
  $('panelwrap').classList.remove('show');
}

$('panelclose').addEventListener('click', () => { sfx.click(); closePanel(); });
$('panelwrap').addEventListener('click', (e) => {
  if (e.target === $('panelwrap')) closePanel();
});

function examinePot() {
  if (!state.foundKey) {
    state.foundKey = true;
    openPanel('pot', `
      <h2>🪴 The monstera pot</h2>
      <p>You part the big leaves and dig two fingers into the warm soil.
      Something brass glints back at you…</p>
      <div class="clue">🗝️ Found: a brass key, buried in the pot!</div>
      <button class="bigbtn gold" id="take">Take the brass key</button>`, () => {
      $('take').addEventListener('click', () => {
        closePanel();
        gainItem('key', 'Brass key in your inventory — select it, then click LOCK 1.');
        objective('<b>Lock 1:</b> select the <b>brass key</b> below, then click <b>LOCK 1</b> on the door.');
        sparkle(150, 250, '🗝️');
      });
    });
  } else {
    openPanel('pot', `
      <h2>🪴 The monstera pot</h2>
      <p>Just soil, roots and one very unbothered monstera. The key is already yours.</p>
      <button class="bigbtn" id="ok">Back to the room</button>`, () => {
      $('ok').addEventListener('click', closePanel);
    });
  }
}

function examinePainting() {
  openPanel('painting', `
    <h2>🌻 “Nine Suns”</h2>
    <p>A cheerful painting of sunflowers over a green field. You count them
    twice, slowly, the way you count anything in an escape room.</p>
    <div class="clue">🌻 Exactly nine sunflowers. The plaque agrees: “NINE SUNS”.</div>
    <button class="bigbtn gold" id="note">Note it down</button>`, () => {
    $('note').addEventListener('click', () => {
      closePanel();
      gainItem('suns', 'Noted: nine suns. A number, hiding in plain sight…');
      sparkle(664, 80, '🌻');
    });
  });
}

function examineClock() {
  openPanel('clock', `
    <h2>🕓 The stopped clock</h2>
    <p>The pendulum is still and the second hand trembles at 42. Whoever
    locked this room stopped the clock on purpose — or it stopped for them.</p>
    <div class="clue">🕓 The hands read 4:17. Four… one… seven…</div>
    <button class="bigbtn gold" id="note">Note it down</button>`, () => {
    $('note').addEventListener('click', () => {
      closePanel();
      gainItem('note', 'Noted: the clock stopped at 4:17.');
      sparkle(802, 60, '🕓');
    });
  });
}

function examineChart() {
  openPanel('chart', `
    <h2>💧 The watering chart</h2>
    <p>Pinned above the desk in a gardener's careful hand. Three plants,
    three numbers — and the door has a dial that wants exactly three stops.</p>
    <div class="clue">🪴 Monstera 7 &nbsp;·&nbsp; 🌿 Fern 3 &nbsp;·&nbsp; 🌸 Orchid 11</div>
    <button class="bigbtn gold" id="take">Take the chart</button>`, () => {
    $('take').addEventListener('click', () => {
      closePanel();
      gainItem('chart', 'Watering chart taken: 7, 3, 11. That smells like a dial code.');
      sparkle(450, 200, '💧');
    });
  });
}

function examineDesk() {
  openPanel('desk', `
    <h2>🪑 The gardener's desk</h2>
    <p>A notebook of planting dates, a cold mug of tea, and a green watering
    can. Above the desk, a chart is pinned where the light hits it.</p>
    <div class="clue">📌 The chart reads: Monstera 7 · Fern 3 · Orchid 11</div>
    <button class="bigbtn gold" id="take">Take the watering chart</button>`, () => {
    $('take').addEventListener('click', () => {
      closePanel();
      gainItem('chart', 'Watering chart taken: 7, 3, 11. That smells like a dial code.');
    });
  });
}

function examineShelf() {
  openPanel('shelf', `
    <h2>📚 The bookshelf</h2>
    <p><i>Pruning for Beginners</i>, <i>The Patient Gardener</i>, three seed
    catalogues and a novel with a pressed fern as a bookmark. No keys, no
    codes — but the room feels loved.</p>
    <button class="bigbtn" id="ok">Back to the room</button>`, () => {
    $('ok').addEventListener('click', closePanel);
  });
}

function examineOrchid() {
  openPanel('orchid', `
    <h2>🌸 The orchid</h2>
    <p>Four pink blooms, perfectly kept. A tiny label in the pot says
    “11 — do not overwater”. Eleven what? The chart above the desk knows.</p>
    <button class="bigbtn" id="ok">Back to the room</button>`, () => {
    $('ok').addEventListener('click', closePanel);
  });
}

/* ---------------- the three locks ---------------- */

function unlock(which, message, x, y) {
  state.locks[which] = true;
  state.selected = null;
  sfx.unlock();
  say(message);
  sparkle(x, y, '🔓');
  render();
  if (locksOpen() === 3) {
    objective('<b>All 3 locks open!</b> Click the door handle and step into the sun. ☀');
    say('Click — click — clunk. All three locks are open! Try the door!');
  }
}

function tryKeyLock() {
  if (state.locks.key) { say('Lock 1 is already open. One down, and it stays down.'); return; }
  if (state.selected === 'key' || state.items.has('key')) {
    unlock('key', '🗝️ The brass key turns with a happy clunk. Lock 1 open — 1/3!', 1100, 120);
    objective('<b>1/3 open.</b> Lock 2 wants 4 digits. Something in this room is counting…');
  } else {
    sfx.denied();
    say('Lock 1 is a plain old keyhole. It wants a brass key — search the plants.');
  }
}

function openKeypad() {
  if (state.locks.keypad) { say('Lock 2 is open; the keypad glows a satisfied green.'); return; }
  const digits = () => [0, 1, 2, 3]
    .map((i) => `<div class="digit">${state.keypadEntry[i] ?? '·'}</div>`).join('');
  openPanel('keypad', `
    <h2>🔢 Lock 2 — the keypad</h2>
    <p>Four digits. The room has been showing you numbers all along —
    a stopped clock, a painting with a name…</p>
    <div id="keydisplay">${digits()}</div>
    <div id="keypad">
      ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '⌫']
        .map((k) => `<button type="button" data-key="${k}">${k}</button>`).join('')}
    </div>`, () => {
    document.querySelectorAll('#keypad button').forEach((btn) => {
      btn.addEventListener('click', () => pressKey(btn.dataset.key));
    });
  });
}

function pressKey(k) {
  if (k === 'C') state.keypadEntry = '';
  else if (k === '⌫') state.keypadEntry = state.keypadEntry.slice(0, -1);
  else if (state.keypadEntry.length < 4) state.keypadEntry += k;
  sfx.key();
  const display = $('keydisplay');
  if (display) {
    display.innerHTML = [0, 1, 2, 3]
      .map((i) => `<div class="digit">${state.keypadEntry[i] ?? '·'}</div>`).join('');
  }
  if (state.keypadEntry.length === 4) {
    if (state.keypadEntry === KEYPAD_CODE) {
      state.keypadEntry = '';
      closePanel();
      unlock('keypad', '🔢 4-1-7-9. The clock and the nine suns! Lock 2 open!', 1100, 200);
      objective(`<b>${locksOpen()}/3 open.</b> The dial wants three stops — check the watering chart.`);
    } else {
      sfx.denied();
      const panel = $('panel');
      panel.classList.remove('shake');
      void panel.offsetWidth;
      panel.classList.add('shake');
      say('Buzz. Wrong code — the keypad clears itself.');
      state.keypadEntry = '';
      setTimeout(() => {
        const d = $('keydisplay');
        if (d) d.innerHTML = [0, 1, 2, 3].map(() => '<div class="digit">·</div>').join('');
      }, 350);
    }
  }
}

function openDial() {
  if (state.locks.dial) { say('Lock 3 is open; the dial rests, its work done.'); return; }
  const ticks = Array.from({ length: 12 }, (_, n) => {
    const a = (n / 12) * Math.PI * 2 - Math.PI / 2;
    const x = 88 + Math.cos(a) * 68;
    const y = 88 + Math.sin(a) * 68;
    return `<span class="tick" style="left:${x}px;top:${y}px;transform:translate(-50%,-50%)">${n}</span>`;
  }).join('');
  const steps = DIAL_SEQUENCE.map((_, i) =>
    `<div class="step${i < state.dialStep ? ' done' : ''}">${i < state.dialStep ? `${DIAL_SEQUENCE[i]} ✓` : '?'}</div>`,
  ).join('');
  openPanel('dial', `
    <h2>🎛️ Lock 3 — the dial</h2>
    <p>Turn the dial to a number, press <b>SET</b>, repeat three times.
    A gardener's chart somewhere lists three numbers in order…</p>
    <div id="dialseq">${steps}</div>
    <div id="dialrow">
      <button class="bigbtn" id="dialminus" type="button">◀ −1</button>
      <div id="dial" title="Click to turn">
        ${ticks}
        <div class="needle" id="needle"></div>
        <div class="hub" id="dialhub">${state.dialValue}</div>
      </div>
      <button class="bigbtn" id="dialplus" type="button">+1 ▶</button>
    </div>
    <div class="dialbtns">
      <button class="bigbtn gold" id="dialset" type="button">SET this number</button>
    </div>`, () => {
    const paintDial = () => {
      $('needle').style.transform = `rotate(${state.dialValue * 30}deg)`;
      $('dialhub').textContent = state.dialValue;
    };
    const turn = (d) => {
      state.dialValue = (state.dialValue + d + 12) % 12;
      sfx.dialTick();
      paintDial();
    };
    paintDial();
    $('dialplus').addEventListener('click', () => turn(1));
    $('dialminus').addEventListener('click', () => turn(-1));
    $('dial').addEventListener('click', () => turn(1));
    $('dialset').addEventListener('click', () => {
      if (state.dialValue === DIAL_SEQUENCE[state.dialStep]) {
        state.dialStep += 1;
        sfx.pickup();
        if (state.dialStep === DIAL_SEQUENCE.length) {
          closePanel();
          unlock('dial', '🎛️ 7 – 3 – 11, just like the watering chart. Lock 3 open!', 1100, 280);
        } else {
          say(`Clunk. Stop ${state.dialStep} of 3 set — keep going.`);
          openDial();
        }
      } else {
        sfx.denied();
        state.dialStep = 0;
        say('Grind… wrong stop. The dial resets to the beginning.');
        const panel = $('panel');
        panel.classList.remove('shake');
        void panel.offsetWidth;
        panel.classList.add('shake');
        setTimeout(openDial, 380);
      }
    });
  });
}

function tryDoor() {
  if (state.won) return;
  if (locksOpen() < 3) {
    sfx.denied();
    say(`The handle rattles. ${3 - locksOpen()} lock${locksOpen() === 2 ? '' : 's'} still hold${locksOpen() === 2 ? 's' : ''} — check the red chips on the door.`);
    return;
  }
  state.won = true;
  state.timerOn = false;
  sfx.win();
  objective('<b>You escaped!</b> ☀ The garden was waiting all along.');
  say('The door swings wide. Sunlight, birdsong, freedom!');
  render();
  const m = Math.floor(state.seconds / 60);
  const s = String(state.seconds % 60).padStart(2, '0');
  openPanel('win', `
    <h2>☀ You escaped the conservatory!</h2>
    <p>Key, keypad and dial — every clue was hiding in plain sight:
    a key in the soil, a clock at 4:17, nine suns, and a watering chart.</p>
    <div id="winstats">
      <div class="stat"><b>${m}:${s}</b><span>TIME</span></div>
      <div class="stat"><b>${state.moves}</b><span>SEARCHES</span></div>
      <div class="stat"><b>${state.hints}</b><span>HINTS USED</span></div>
      <div class="stat"><b>3/3</b><span>LOCKS OPEN</span></div>
    </div>
    <button class="bigbtn gold" id="again">↺ Play again</button>
    <button class="bigbtn" id="admire">Admire the garden</button>`, () => {
    $('again').addEventListener('click', () => location.reload());
    $('admire').addEventListener('click', closePanel);
  });
  [1040, 1120, 1200].forEach((x, i) => setTimeout(() => sparkle(x, 90 + i * 60, '☀️'), i * 160));
}

/* ---------------- room hotspots and lock chips ---------------- */

const HOTSPOTS = [
  { id: 'pot',     x: 66,  y: 140, w: 168, h: 228, tag: '1 · Monstera pot',    act: examinePot },
  { id: 'desk',    x: 288, y: 258, w: 304, h: 104, tag: '2 · Gardener’s desk', act: examineDesk },
  { id: 'chart',   x: 382, y: 174, w: 136, h: 74,  tag: '3 · Watering chart',  act: examineChart },
  { id: 'paint',   x: 582, y: 24,  w: 164, h: 164, tag: '4 · “Nine Suns”',     act: examinePainting },
  { id: 'clock',   x: 748, y: 32,  w: 108, h: 108, tag: '5 · Stopped clock',   act: examineClock },
  { id: 'orchid',  x: 740, y: 168, w: 122, h: 196, tag: '6 · Orchid',          act: examineOrchid },
  { id: 'shelf',   x: 852, y: 42,  w: 150, h: 292, tag: '7 · Bookshelf',       act: examineShelf },
  { id: 'door',    x: 1016, y: 8,  w: 218, h: 360, tag: '8 · The teal door',   act: tryDoor },
];

HOTSPOTS.forEach((spot) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'hotspot';
  btn.style.left = `${spot.x}px`;
  btn.style.top = `${spot.y}px`;
  btn.style.width = `${spot.w}px`;
  btn.style.height = `${spot.h}px`;
  btn.innerHTML = `<span class="tag">${spot.tag}</span>`;
  btn.setAttribute('aria-label', spot.tag);
  btn.addEventListener('click', () => {
    state.moves += 1;
    sfx.click();
    spot.act();
    render();
  });
  $('hotspots').appendChild(btn);
});

const CHIPS = [
  { lock: 'key',    top: 112, label: 'LOCK 1 · KEY',    hint: 'USE KEY', act: tryKeyLock },
  { lock: 'keypad', top: 190, label: 'LOCK 2 · KEYPAD', hint: '4-DIGIT', act: openKeypad },
  { lock: 'dial',   top: 268, label: 'LOCK 3 · DIAL',   hint: '3 STOPS',   act: openDial },
];

CHIPS.forEach((chip) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'lockchip';
  btn.dataset.lock = chip.lock;
  btn.dataset.hint = chip.hint;
  btn.style.left = '1027px';
  btn.style.top = `${chip.top}px`;
  btn.style.width = '198px';
  btn.innerHTML = `<span class="state">🔒</span> ${chip.label} <span class="mini">${chip.hint}</span>`;
  btn.addEventListener('click', () => {
    state.moves += 1;
    chip.act();
    render();
  });
  $('lockchips').appendChild(btn);
});

/* ---------------- hints, restart, keyboard, scaling ---------------- */

const HINTS = [
  '💡 Hint: something brass glints in the monstera’s soil, far left.',
  '💡 Hint: Lock 2’s digits are a stopped clock plus a counted painting.',
  '💡 Hint: the watering chart above the desk lists the dial’s three stops, in order.',
  '💡 Hint: 4:17 and nine suns make 4179. The dial wants 7, then 3, then 11.',
];

$('hintbtn').addEventListener('click', () => {
  const hint = HINTS[Math.min(state.hints, HINTS.length - 1)];
  state.hints += 1;
  sfx.click();
  say(hint);
});

$('restartbtn').addEventListener('click', () => location.reload());

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closePanel(); return; }
  if (state.panel === 'keypad' && /^[0-9]$/.test(e.key)) { pressKey(e.key); return; }
  if (state.panel === 'keypad' && e.key === 'Backspace') { pressKey('⌫'); return; }
  if (state.panel === 'dial' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
    const btn = $(e.key === 'ArrowRight' ? 'dialplus' : 'dialminus');
    if (btn) btn.click();
    return;
  }
  const n = Number(e.key);
  if (!state.panel && n >= 1 && n <= HOTSPOTS.length) {
    state.moves += 1;
    HOTSPOTS[n - 1].act();
    render();
  }
});

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 480);
  $('stage').style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

setInterval(() => {
  if (state.timerOn && !state.won) {
    state.seconds += 1;
    render();
  }
}, 1000);

/* ---------------- deterministic screenshot states (?shot=…) ---------------- */

function applyShot(name) {
  state.timerOn = false;
  if (name === 'room') {
    state.foundKey = true;
    state.locks.key = true;
    ['key', 'note', 'suns', 'chart'].forEach((i) => state.items.add(i));
    state.seconds = 167;
    state.moves = 9;
    objective('<b>1/3 locks open.</b> The clock, the painting and the chart are hiding the rest.');
    say('Lock 1 open! Two to go — every clue is in plain sight.');
  } else if (name === 'keypad') {
    state.foundKey = true;
    state.locks.key = true;
    ['key', 'note', 'suns'].forEach((i) => state.items.add(i));
    state.seconds = 214;
    state.moves = 12;
    state.keypadEntry = '41';
    objective('<b>1/3 locks open.</b> Four digits: a stopped clock, a counted painting…');
    say('4… 1… the clock said 4:17, and the painting?');
    render();
    openKeypad();
    state.keypadEntry = '41';
    const d = $('keydisplay');
    if (d) d.innerHTML = [0, 1, 2, 3].map((i) => `<div class="digit">${'41'[i] ?? '·'}</div>`).join('');
    return;
  } else if (name === 'dial') {
    state.foundKey = true;
    state.locks.key = true;
    state.locks.keypad = true;
    ['key', 'note', 'suns', 'chart'].forEach((i) => state.items.add(i));
    state.seconds = 301;
    state.moves = 18;
    state.dialStep = 1;
    state.dialValue = 3;
    objective('<b>2/3 locks open.</b> One dial, three stops, one watering chart.');
    say('7 set. Now the fern’s number…');
    render();
    openDial();
    return;
  } else if (name === 'win') {
    state.foundKey = true;
    state.locks = { key: true, keypad: true, dial: true };
    ['key', 'note', 'suns', 'chart'].forEach((i) => state.items.add(i));
    state.seconds = 372;
    state.moves = 23;
    state.hints = 1;
    render();
    tryDoor();
    return;
  }
  render();
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(shot);
else render();
