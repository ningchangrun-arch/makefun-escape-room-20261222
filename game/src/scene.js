// scene.js — paints the whole conservatory in one frame on a 1280x370 canvas.
// Everything is drawn with plain canvas shapes: arched glass, garden outside,
// plants, desk, bookshelf, the clue painting and clock, and the three-lock door.

const W = 1280;
const H = 370;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function leaf(ctx, x, y, len, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -len * 0.34, len, 0);
  ctx.quadraticCurveTo(len * 0.45, len * 0.34, 0, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,70,40,.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(len - 3, 0);
  ctx.stroke();
  ctx.restore();
}

function plant(ctx, cx, baseY, scale, palette) {
  // terracotta pot
  ctx.fillStyle = '#c96f3f';
  ctx.beginPath();
  ctx.moveTo(cx - 34 * scale, baseY - 44 * scale);
  ctx.lineTo(cx + 34 * scale, baseY - 44 * scale);
  ctx.lineTo(cx + 26 * scale, baseY);
  ctx.lineTo(cx - 26 * scale, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a8562c';
  rr(ctx, cx - 38 * scale, baseY - 56 * scale, 76 * scale, 14 * scale, 4);
  ctx.fill();
  ctx.fillStyle = '#5d3d1e';
  ctx.beginPath();
  ctx.ellipse(cx, baseY - 50 * scale, 30 * scale, 6 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  // stems and leaves fanning out
  const fans = [-2.45, -2.05, -1.72, -1.4, -1.08, -0.72, -0.38];
  fans.forEach((angle, i) => {
    const len = (74 + (i % 3) * 20) * scale;
    const tipX = cx + Math.cos(angle) * len * 0.72;
    const tipY = baseY - 52 * scale + Math.sin(angle) * len * 0.72;
    ctx.strokeStyle = '#2e7d46';
    ctx.lineWidth = 3 * scale;
    ctx.beginPath();
    ctx.moveTo(cx, baseY - 52 * scale);
    ctx.quadraticCurveTo(cx + Math.cos(angle) * len * 0.3,
      baseY - 52 * scale + Math.sin(angle) * len * 0.45, tipX, tipY);
    ctx.stroke();
    leaf(ctx, tipX, tipY, 40 * scale, angle + 0.25, palette[i % palette.length]);
    leaf(ctx, tipX, tipY, 30 * scale, angle - 0.55, palette[(i + 1) % palette.length]);
  });
}

function archedWindow(ctx, x, y, w, h) {
  const archR = w / 2;
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + archR);
    ctx.arc(x + archR, y + archR, archR, Math.PI, 0);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  };
  // sky and garden seen through the glass
  ctx.save();
  path();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#8fd4f2');
  sky.addColorStop(0.55, '#cdeffd');
  sky.addColorStop(1, '#eaffd9');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(x + w * 0.74, y + 44, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,240,170,.65)';
  ctx.beginPath();
  ctx.arc(x + w * 0.74, y + 44, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  [[0.26, 40, 17], [0.42, 34, 13], [0.58, 74, 12]].forEach(([fx, cy, r]) => {
    ctx.beginPath();
    ctx.ellipse(x + w * fx, y + cy, r * 1.7, r * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = '#7cc46a';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.2, y + h + 26, w * 0.75, 74, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#57a64b';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.88, y + h + 34, w * 0.7, 82, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  // flower dots in the garden
  const dots = ['#ff7d9c', '#ffd94d', '#ffffff', '#ff9d5c', '#c39bff'];
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = dots[i % dots.length];
    ctx.beginPath();
    ctx.arc(x + 12 + ((i * 37) % (w - 24)), y + h - 14 - ((i * 23) % 52), 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // frame and glazing bars
  path();
  ctx.strokeStyle = '#f7f2df';
  ctx.lineWidth = 9;
  ctx.stroke();
  path();
  ctx.strokeStyle = '#b7a97e';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(247,242,223,.95)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + archR, y + 4);
  ctx.lineTo(x + archR, y + h);
  ctx.moveTo(x + 3, y + h * 0.52);
  ctx.lineTo(x + w - 3, y + h * 0.52);
  ctx.stroke();
  // sill with tiny pots
  ctx.fillStyle = '#efe3c2';
  rr(ctx, x - 6, y + h, w + 12, 10, 3);
  ctx.fill();
}

function sunflower(ctx, x, y, r) {
  ctx.fillStyle = '#f7b733';
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95,
      r * 0.52, r * 0.24, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.58, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a2e';
  ctx.beginPath();
  ctx.arc(x - r * 0.16, y - r * 0.14, r * 0.2, 0, Math.PI * 2);
  ctx.fill();
}

function painting(ctx) {
  // gilt frame, nine sunflowers: half of the keypad clue, hidden in plain sight
  ctx.fillStyle = '#b8862b';
  rr(ctx, 588, 30, 152, 132, 6);
  ctx.fill();
  ctx.fillStyle = '#8a5f16';
  rr(ctx, 596, 38, 136, 116, 4);
  ctx.fill();
  const grad = ctx.createLinearGradient(0, 42, 0, 150);
  grad.addColorStop(0, '#bfe8ff');
  grad.addColorStop(1, '#e9f9c9');
  ctx.fillStyle = grad;
  ctx.fillRect(600, 42, 128, 108);
  ctx.strokeStyle = '#3d8b4f';
  ctx.lineWidth = 3;
  const heads = [
    [624, 68], [664, 60], [704, 68],
    [624, 102], [664, 94], [704, 102],
    [624, 134], [664, 128], [704, 134],
  ];
  heads.forEach(([x, y]) => {
    ctx.beginPath();
    ctx.moveTo(x, 150);
    ctx.quadraticCurveTo(x + 4, (y + 150) / 2, x, y + 8);
    ctx.stroke();
  });
  heads.forEach(([x, y]) => sunflower(ctx, x, y, 15));
  // brass plaque under the painting
  ctx.fillStyle = '#f2d492';
  rr(ctx, 632, 166, 64, 17, 4);
  ctx.fill();
  ctx.strokeStyle = '#a97e2f';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#5d430f';
  ctx.font = '800 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('NINE SUNS', 664, 179);
}

function wallClock(ctx) {
  // stopped at 4:17 — the other half of the keypad clue
  const cx = 802;
  const cy = 86;
  ctx.fillStyle = '#7a5227';
  ctx.beginPath();
  ctx.arc(cx, cy, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fffdf4';
  ctx.beginPath();
  ctx.arc(cx, cy, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#17352b';
  ctx.font = '900 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let n = 1; n <= 12; n++) {
    const a = (n / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(String(n), cx + Math.cos(a) * 30, cy + Math.sin(a) * 30);
  }
  const hand = (angle, len, width, colour) => {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
    ctx.stroke();
  };
  hand(((4 + 17 / 60) / 12) * Math.PI * 2 - Math.PI / 2, 20, 6, '#17352b'); // hour: 4
  hand((17 / 60) * Math.PI * 2 - Math.PI / 2, 30, 4, '#17352b');           // minute: 17
  hand((42 / 60) * Math.PI * 2 - Math.PI / 2, 33, 2, '#d64541');           // second, stopped
  ctx.fillStyle = '#b8862b';
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.textBaseline = 'alphabetic';
}

function bookshelf(ctx) {
  const x = 858;
  const y = 48;
  const w = 138;
  const h = 282;
  ctx.fillStyle = '#6e4a24';
  rr(ctx, x, y, w, h, 5);
  ctx.fill();
  ctx.fillStyle = '#54371a';
  ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
  const spineColours = ['#c0392b', '#2471a3', '#1e8449', '#b7950b', '#7d3c98',
    '#ca6f1e', '#117a65', '#922b21', '#2e86c1', '#229954'];
  for (let shelf = 0; shelf < 4; shelf++) {
    const shelfY = y + 16 + shelf * 68;
    let bx = x + 14;
    for (let i = 0; i < 7 && bx < x + w - 24; i++) {
      const bw = 12 + ((shelf * 7 + i * 5) % 9);
      const bh = 44 + ((shelf * 3 + i * 7) % 12);
      ctx.fillStyle = spineColours[(shelf * 7 + i) % spineColours.length];
      rr(ctx, bx, shelfY + 54 - bh, bw, bh, 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      ctx.fillRect(bx + 2, shelfY + 60 - bh, bw - 4, 3);
      bx += bw + 3;
    }
    ctx.fillStyle = '#7a5227';
    ctx.fillRect(x + 8, shelfY + 54, w - 16, 7);
  }
  // little trailing plant on top
  plant(ctx, x + w - 26, y + 4, 0.42, ['#2e9e57', '#57c46a', '#1e7d46']);
}

function desk(ctx) {
  const x = 292;
  const topY = 272;
  ctx.fillStyle = '#8a5a2e';
  rr(ctx, x, topY, 296, 16, 4);
  ctx.fill();
  ctx.fillStyle = '#6e4520';
  ctx.fillRect(x + 14, topY + 16, 14, 72);
  ctx.fillRect(x + 268, topY + 16, 14, 72);
  ctx.fillRect(x + 196, topY + 16, 78, 34); // drawer block
  ctx.fillStyle = '#f2b33d';
  ctx.beginPath();
  ctx.arc(x + 235, topY + 33, 5, 0, Math.PI * 2);
  ctx.fill();
  // watering chart pinned above the desk — the dial clue
  ctx.fillStyle = '#fffdf4';
  rr(ctx, 386, 178, 128, 66, 4);
  ctx.fill();
  ctx.strokeStyle = '#c9b98a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#d64541';
  ctx.beginPath();
  ctx.arc(450, 184, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#17352b';
  ctx.font = '900 14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('💧 WATERING', 450, 202);
  ctx.font = '800 13px "Trebuchet MS", sans-serif';
  ctx.fillText('Monstera 7 · Fern 3', 450, 221);
  ctx.fillText('Orchid 11', 450, 237);
  // open notebook, mug, watering can on the desk
  ctx.fillStyle = '#fffdf4';
  rr(ctx, 330, topY - 12, 74, 13, 3);
  ctx.fill();
  ctx.strokeStyle = '#b9c9bf';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(338, topY - 8 + i * 4);
    ctx.lineTo(396, topY - 8 + i * 4);
    ctx.stroke();
  }
  ctx.fillStyle = '#2471a3';
  rr(ctx, 428, topY - 22, 24, 22, 4);
  ctx.fill();
  ctx.strokeStyle = '#2471a3';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(456, topY - 11, 8, -1.2, 1.2);
  ctx.stroke();
  ctx.fillStyle = '#1f9d63';
  ctx.beginPath();
  ctx.ellipse(528, topY - 14, 26, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1f9d63';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(506, topY - 18);
  ctx.lineTo(482, topY - 34);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(528, topY - 30, 15, Math.PI, 0);
  ctx.stroke();
  // stool
  ctx.fillStyle = '#a8562c';
  rr(ctx, 392, 322, 66, 12, 5);
  ctx.fill();
  ctx.fillStyle = '#6e4520';
  ctx.fillRect(402, 334, 9, 30);
  ctx.fillRect(439, 334, 9, 30);
}

function door(ctx, state) {
  const x = 1024;
  const y = 14;
  const w = 202;
  const h = 356;
  // frame
  ctx.fillStyle = '#efe3c2';
  rr(ctx, x - 10, y - 6, w + 20, h + 10, 8);
  ctx.fill();
  if (state.won) {
    // open doorway: garden and sunlight beyond
    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, '#aee6ff');
    grad.addColorStop(0.6, '#eaffd9');
    grad.addColorStop(1, '#8fd07a');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.arc(x + w * 0.68, y + 66, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#57a64b';
    ctx.beginPath();
    ctx.ellipse(x + 30, y + h + 30, 130, 90, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7cc46a';
    ctx.beginPath();
    ctx.ellipse(x + w - 16, y + h + 44, 120, 96, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    // the swung-open door leaf, foreshortened on the left jamb
    ctx.fillStyle = '#0f6b5c';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 44, y + 26);
    ctx.lineTo(x + 44, y + h - 26);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0a4a3f';
    ctx.lineWidth = 3;
    ctx.stroke();
    return;
  }
  // closed teal door with raised panels and a round window
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#12836f');
  grad.addColorStop(0.5, '#0f6b5c');
  grad.addColorStop(1, '#0a4a3f');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,.28)';
  ctx.lineWidth = 3;
  [[x + 22, y + 96, w - 44, 74], [x + 22, y + 188, w - 44, 66], [x + 22, y + 272, w - 44, 66]]
    .forEach(([px, py, pw, ph]) => {
      rr(ctx, px, py, pw, ph, 8);
      ctx.stroke();
    });
  // round window with daylight
  ctx.fillStyle = '#cdeffd';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 52, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f2b33d';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(247,242,223,.9)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + w / 2 - 34, y + 52);
  ctx.lineTo(x + w / 2 + 34, y + 52);
  ctx.moveTo(x + w / 2, y + 18);
  ctx.lineTo(x + w / 2, y + 86);
  ctx.stroke();
  // handle
  ctx.fillStyle = '#f2b33d';
  ctx.beginPath();
  ctx.arc(x + w - 26, y + 196, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x + w - 26, y + 192, 20, 8);
}

export function drawScene(ctx, state) {
  ctx.clearRect(0, 0, W, H);
  // wall
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, '#fdf3d8');
  wall.addColorStop(0.72, '#f7e8bd');
  wall.addColorStop(1, '#efd9a0');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, H);
  // three arched windows
  archedWindow(ctx, 36, 22, 138, 224);
  archedWindow(ctx, 196, 22, 138, 224);
  archedWindow(ctx, 356, 22, 138, 224);
  // sunbeams slanting across the room
  ctx.fillStyle = 'rgba(255,236,160,.30)';
  [[60, 246, 430, 370], [220, 246, 620, 370], [380, 246, 810, 370]].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 + 120, y1);
    ctx.lineTo(x2 + 120, y2);
    ctx.lineTo(x2, y2);
    ctx.closePath();
    ctx.fill();
  });
  // floor: warm tiles in perspective
  ctx.fillStyle = '#d99a5b';
  ctx.fillRect(0, 300, W, 70);
  ctx.strokeStyle = 'rgba(122,82,39,.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 128, 300);
    ctx.lineTo(i * 128 - 40, 370);
    ctx.stroke();
  }
  [318, 340].forEach((fy) => {
    ctx.beginPath();
    ctx.moveTo(0, fy);
    ctx.lineTo(W, fy);
    ctx.stroke();
  });
  ctx.fillStyle = '#c9853f';
  ctx.fillRect(0, 296, W, 6); // skirting line
  // rug
  ctx.fillStyle = '#b84a39';
  ctx.beginPath();
  ctx.ellipse(560, 342, 268, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d97b4f';
  ctx.beginPath();
  ctx.ellipse(560, 342, 226, 23, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2d492';
  ctx.beginPath();
  ctx.ellipse(560, 342, 150, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  painting(ctx);
  wallClock(ctx);
  bookshelf(ctx);
  desk(ctx);

  // hanging planters from the top
  [560, 770].forEach((hx, idx) => {
    ctx.strokeStyle = '#8a5a2e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(hx, 0);
    ctx.lineTo(hx, 30);
    ctx.stroke();
    plant(ctx, hx, 62, 0.5, idx ? ['#57c46a', '#2e9e57'] : ['#2e9e57', '#7cc46a']);
  });

  // monstera in the big pot (brass key hides in its soil)
  plant(ctx, 150, 366, 1.25, ['#1e7d46', '#2e9e57', '#57c46a']);
  if (!state.foundKey) {
    // a glint of brass in the soil
    ctx.fillStyle = '#f7c948';
    ctx.beginPath();
    ctx.arc(176, 296, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b8862b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(182, 301);
    ctx.lineTo(196, 313);
    ctx.moveTo(190, 306);
    ctx.lineTo(198, 302);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.95)';
    ctx.font = '900 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦', 176, 284);
  }
  // fern and orchid on the floor / side table
  plant(ctx, 668, 368, 0.95, ['#57c46a', '#2e9e57', '#1e7d46']);
  ctx.fillStyle = '#6e4520';
  ctx.fillRect(758, 300, 10, 66);
  ctx.fillRect(832, 300, 10, 66);
  ctx.fillStyle = '#8a5a2e';
  rr(ctx, 748, 292, 104, 10, 4);
  ctx.fill();
  plant(ctx, 800, 292, 0.62, ['#2e9e57', '#57c46a']);
  // orchid blooms
  [[772, 196], [792, 182], [814, 190], [828, 208]].forEach(([x, y]) => {
    ctx.fillStyle = '#e77fb1';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * 7, y + Math.sin(a) * 7, 7, 4.4, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(x, y, 3.4, 0, Math.PI * 2);
    ctx.fill();
  });

  door(ctx, state);

  if (state.won) {
    // sunlight spilling across the floor from the open door
    ctx.fillStyle = 'rgba(255,240,170,.45)';
    ctx.beginPath();
    ctx.moveTo(1024, 330);
    ctx.lineTo(1226, 330);
    ctx.lineTo(1150, 370);
    ctx.lineTo(880, 370);
    ctx.closePath();
    ctx.fill();
  }
}
