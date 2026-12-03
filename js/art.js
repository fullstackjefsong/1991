// Flat-polygon drawing helpers, post effects and the player figure.
(function () {
  const A = (window.A = {});

  A.rect = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  A.poly = (c, col, p) => {
    c.fillStyle = col; c.beginPath(); c.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.closePath(); c.fill();
  };
  A.circ = (c, col, x, y, r) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
  A.ell = (c, col, x, y, rx, ry) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
  A.line = (c, col, w, pts) => {
    c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.stroke();
  };
  A.text = (c, col, str, x, y, size, align = 'left', font = A.FONT) => {
    c.fillStyle = col; c.font = `${size}px ${font}`; c.textAlign = align; c.textBaseline = 'alphabetic';
    c.fillText(str, x, y);
  };
  A.FONT = '"Noto Serif SC","Songti SC","SimSun","STSong",Georgia,serif';

  // Film grain + vignette for the faded, nostalgic look.
  let grain = null, vignette = null;
  function makeGrain() {
    const g = document.createElement('canvas'); g.width = g.height = 160;
    const gc = g.getContext('2d'), img = gc.createImageData(160, 160);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
    }
    gc.putImageData(img, 0, 0); return g;
  }
  A.post = (c, W, H) => {
    if (!grain) grain = makeGrain();
    c.save();
    c.globalAlpha = 0.07;
    c.translate(-Math.random() * 160, -Math.random() * 160);
    c.fillStyle = c.createPattern(grain, 'repeat');
    c.fillRect(0, 0, W + 160, H + 160);
    c.restore();
    if (!vignette) {
      vignette = c.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
      vignette.addColorStop(0, 'rgba(0,0,0,0)');
      vignette.addColorStop(1, 'rgba(10,5,0,0.55)');
    }
    c.fillStyle = vignette; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(120,90,50,0.06)'; c.fillRect(0, 0, W, H);
  };

  // The protagonist: modern hoodie, jeans, sneakers — visibly out of place in 1991.
  A.player = (c, x, y, facing, ph, walking) => {
    c.save(); c.translate(x, y);
    A.ell(c, 'rgba(0,0,0,0.28)', 0, 0, 34, 7);
    c.scale(facing, 1);
    const sw = walking ? Math.sin(ph) : 0;
    const leg = (s, i, col) => {
      const lift = walking ? Math.max(0, Math.cos(ph + i * Math.PI)) * 10 : 0;
      const fx = s * 26, fy = -lift - 4, kx = s * 12 + 5, ky = -50 - lift * 0.5;
      A.line(c, col, 15, [0, -96, kx, ky, fx, fy]);
      A.poly(c, '#e9e6dc', [fx - 8, fy - 4, fx + 15, fy - 4, fx + 16, fy + 4, fx - 8, fy + 4]);
    };
    const arm = (s, col) => {
      A.line(c, col, 12, [2, -160, -s * 14 + 4, -125, -s * 20 + 8, -96]);
      A.circ(c, '#d9a982', -s * 20 + 8, -93, 6);
    };
    leg(-sw, 1, '#2c4563');
    arm(-sw, '#1f5f5c');
    leg(sw, 0, '#3a5b80');
    A.poly(c, '#2a7a74', [-20, -170, 18, -170, 24, -100, 16, -92, -18, -92, -24, -100]);
    A.poly(c, '#1f5f5c', [-24, -176, -8, -182, 6, -172, -14, -158]);
    A.poly(c, '#e2c35a', [-2, -150, 18, -150, 18, -146, -2, -146]);
    A.poly(c, '#d9a982', [-4, -168, 6, -168, 6, -176, -4, -176]);
    A.poly(c, '#d9a982', [-12, -200, 10, -202, 15, -190, 18, -183, 13, -179, 11, -172, -6, -170, -13, -180]);
    A.poly(c, '#22180f', [-16, -204, -2, -212, 14, -206, 13, -197, 0, -198, -6, -190, -10, -186, -16, -184]);
    A.circ(c, '#22180f', 9, -190, 1.6);
    arm(sw, '#2a7a74');
    c.restore();
  };

  A.npc = (c, x, y, style = {}) => {
    const coat = style.coat || '#5a6460', skin = '#cfaa88';
    c.save(); c.translate(x, y); c.scale((style.facing || 1) * (style.scale || 0.88), style.scale || 0.88);
    A.ell(c, 'rgba(20,18,16,0.22)', 0, 0, 28, 6);
    A.poly(c, '#3c3e3f', [-19, -86, -2, -86, -4, -7, -21, -7]);
    A.poly(c, '#44484a', [2, -86, 19, -86, 22, -7, 5, -7]);
    A.rect(c, '#252827', -25, -9, 23, 9); A.rect(c, '#252827', 3, -9, 25, 9);
    A.poly(c, coat, [-21, -167, 16, -167, 30, -85, -28, -85]);
    A.line(c, coat, 14, [-17, -155, -31, -122, -27, -98]);
    A.line(c, coat, 14, [17, -155, 31, -128, style.phone ? 30 : 25, style.phone ? -170 : -99]);
    A.circ(c, skin, -27, -95, 6); A.circ(c, skin, style.phone ? 30 : 25, style.phone ? -170 : -96, 6);
    if (style.apron) A.poly(c, '#b8b8a2', [-12, -153, 10, -153, 20, -86, -20, -86]);
    A.rect(c, skin, -5, -179, 11, 16);
    A.poly(c, skin, [-14, -201, 9, -204, 17, -188, 12, -174, -5, -171, -16, -183]);
    A.poly(c, '#302d2a', [-17, -199, -7, -212, 10, -207, 16, -196, -6, -198, -12, -184, -17, -186]);
    if (style.girl) {
      A.poly(c, '#30272a', [-17, -202, -22, -176, -16, -157, -6, -174, -10, -198]);
      A.poly(c, '#30272a', [10, -202, 20, -181, 17, -161, 8, -176, 9, -195]);
    }
    if (style.hat) {
      A.poly(c, style.hat, [-20, -197, -14, -213, 11, -214, 21, -197]);
      A.rect(c, style.hat, -23, -201, 45, 7);
    }
    if (style.scarf) {
      A.poly(c, style.scarf, [-15, -177, 14, -177, 13, -163, -14, -164]);
      A.poly(c, style.scarf, [-3, -167, 8, -166, 17, -127, 5, -124]);
    }
    A.circ(c, '#3d312a', 8, -189, 1.4);
    if (style.phone) {
      A.rect(c, '#23262a', 25, -198, 14, 33);
      A.line(c, '#23262a', 3, [29, -198, 29, -222]);
      A.rect(c, '#697067', 28, -192, 8, 6);
      for (let i = 0; i < 3; i++) A.rect(c, '#999585', 29, -181 + i * 4, 6, 2);
    }
    c.restore();
  };

  // Deterministic falling snow; n flakes, drifting slowly.
  A.snowfall = (c, t, n = 40, alpha = 0.7) => {
    c.save(); c.fillStyle = `rgba(246,242,232,${alpha})`;
    for (let i = 0; i < n; i++) {
      const s = (i * 7919) % 997 / 997, r = 1 + (i % 3) * 0.7;
      const y = ((s * 600 + t * (22 + (i % 5) * 6)) % 600) - 30;
      const x = (i * 131.7 + Math.sin(t * 0.6 + i) * 14) % 980 - 10;
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  };

  A.winterSky = (c, t) => {
    const sky = c.createLinearGradient(0, 0, 0, 400);
    sky.addColorStop(0, '#888e99'); sky.addColorStop(1, '#d7c6a9');
    c.fillStyle = sky; c.fillRect(0, 0, 960, 540);
    A.circ(c, '#d8d0b6', 770, 111, 28);
    A.poly(c, '#7b8080', [0, 200, 80, 200, 80, 177, 180, 177, 180, 210, 300, 210, 300, 166, 398, 166, 398, 215, 605, 215, 605, 187, 730, 187, 730, 209, 960, 209, 960, 400, 0, 400]);
    A.rect(c, '#666d6e', 438, 119, 17, 107);
    for (let i = 0; i < 7; i++) {
      const p = (t * 0.04 + i / 7) % 1;
      c.save(); c.globalAlpha = (1 - p) * 0.2;
      A.ell(c, '#e1dcd0', 448 + p * 150, 117 - p * 80, 12 + p * 40, 8 + p * 15); c.restore();
    }
  };
  A.snowGround = c => {
    A.rect(c, '#aaa391', 0, 397, 960, 143);
    A.poly(c, '#dfdbca', [0, 390, 160, 394, 280, 389, 410, 402, 590, 391, 755, 395, 960, 389, 960, 411, 0, 411]);
    A.poly(c, '#8a8b82', [0, 467, 310, 459, 520, 469, 740, 461, 960, 470, 960, 540, 0, 540]);
    for (let i = 0; i < 18; i++) A.line(c, '#bcb7a4', 2, [i * 59, 485 + i % 3 * 15, i * 59 + 18, 482 + i % 3 * 15]);
  };
  A.bicycle = (c, x, y) => {
    A.circ(c, '#373f3d', x, y, 27); A.circ(c, '#373f3d', x + 94, y, 27);
    A.circ(c, '#b0b0a1', x, y, 23); A.circ(c, '#b0b0a1', x + 94, y, 23);
    A.line(c, '#273e3c', 4, [x, y, x + 28, y - 45, x + 53, y, x, y, x + 70, y - 45, x + 94, y, x + 53, y, x + 70, y - 45]);
    A.line(c, '#273e3c', 4, [x + 28, y - 45, x + 28, y - 52, x + 16, y - 52]);
    A.line(c, '#273e3c', 4, [x + 70, y - 45, x + 65, y - 61, x + 80, y - 61]);
  };
  A.routeLabels = (c, g, left, right) => {
    A.rect(c, 'rgba(20,19,17,0.6)', 0, 509, 960, 31);
    if (left) A.text(c, '#e6d6b7', '← ' + g.t(left), 18, 530, 16);
    if (right) A.text(c, '#e6d6b7', g.t(right) + ' →', 942, 530, 16, 'right');
  };
  // A quiet ambient caption above the route bar: { text, t } fades out as t runs down.
  A.ambient = (c, g, amb) => {
    if (!amb || amb.t <= 0) return;
    if (g.thoughts && g.thoughts.active) return;
    c.save(); c.globalAlpha = Math.min(1, amb.t / 1.5, (amb.total - amb.t) / 1.2);
    A.text(c, 'rgba(20,18,16,0.55)', g.t(amb.text), 481, 497, 16, 'center');
    A.text(c, '#efe4c8', g.t(amb.text), 480, 496, 16, 'center');
    c.restore();
  };
})();
