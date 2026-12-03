// Chapter 1: 陌生的房间 — a Shenyang apartment bedroom, December 1991.
(function () {
  const { rect: R, poly, circ, ell, line, text: T } = A;
  const L = G.L;
  const W = 960;

  const clue = (id, zh, en) => g => g.addClue(id, L(zh, en));
  const clues = {
    poster: L('墙上是1990年北京亚运会的海报，纸角已经微微泛黄。', 'A Beijing 1990 Asian Games poster, its corners slightly yellowed.'),
    tv: L('换遍三个台：新闻联播、正大综艺、雪山飞狐。没有一个属于我熟悉的现在。', 'Three channels: Xinwen Lianbo, Zhengda Variety Show, and Flying Fox of Snowy Mountain. Nothing from my present.'),
    calendar: L('挂历翻在十二月。年份被撕了，只剩“农历辛未年”。', 'The calendar is on December. The year is torn off; only "lunar year Xinwei" remains.'),
    reveal: L('推断：这些物件像是来自1991年12月。可这不可能。我想不起自己是谁，还不能把一个房间当成答案。', 'Deduction: these objects seem to belong to December 1991. But that cannot be. I cannot remember who I am; one room is not enough to prove where I am.'),
    phone: L('口袋、床边、抽屉：没有我的手机，屋里也没有任何一部手机。', 'Pockets, bedside, drawers: my cellphone is gone. There is no cellphone anywhere in the room.'),
    computer: L('唯一的“电脑”是中华学习机：没有电源适配器，按键也没有反应。', 'The only "computer" is a Zhonghua Learning Computer: no power adapter, no response from the keys.'),
  };
  const channels = [
    { title: L('新闻联播', 'Xinwen Lianbo'), lines: [
      L('蓝色的演播室，两位播音员。是《新闻联播》。', 'A blue studio, two presenters. Xinwen Lianbo, the evening news.'),
      L('没有滚动推送，没有二维码。连画面的颜色都像隔着一层旧玻璃。', 'No live notifications, no QR codes. Even the colors look trapped behind old glass.'),
    ] },
    { title: L('正大综艺', 'Zhengda Variety Show'), lines: [
      L('画面一晃，变成了《正大综艺》。远方的风景，一个慢慢转动的地球。', 'The picture jumps to Zhengda Variety Show: distant landscapes, a slowly turning globe.'),
      L('小时候，世界好像就藏在这样一台小电视里。', 'As a child, the whole world seemed to live inside a little television like this.'),
    ] },
    { title: L('雪山飞狐', 'Flying Fox of Snowy Mountain'), lines: [
      L('雪山，披风，刀光……是孟飞那版《雪山飞狐》。', 'Snowy mountains, a cloak, a flash of steel... the Meng Fei version of Flying Fox of Snowy Mountain.'),
      L('我记得这一版是1991年的。可画面不像回顾节目，也没有怀旧的解说。', 'I remember this version is from 1991. But this is no retrospective, with no nostalgic commentary.'),
    ] },
  ];
  const channelIndex = g => g.state.flags.tvChannel || 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Epigraph in the dark, then: dark → hazy glimpse → dark (2:01 AM) → clearer glimpse.
  const EPI = 5.5, HAZE = EPI + 1.6, DARK2 = HAZE + 2.8, FOCUS = DARK2 + 3, WAKE_END = FOCUS + 5.4;
  const fadeIn = (t, a, b) => Math.max(0, Math.min(1, (t - a) / 0.9, (b - t) / 0.9));
  function wakingView(g) {
    const shot = g.cinematic;
    if (!shot || shot.stage !== 'waking') return null;
    const t = shot.time;
    if (t < EPI) return { blur: 0, darkness: 1, caption: { lines: G.verses ? G.verses.epigraph.lines : [], alpha: fadeIn(t, 0.6, EPI - 0.5) } };
    if (t < HAZE) return { blur: 0, darkness: 1 };
    if (t < DARK2) {
      const open = Math.min(1, (t - HAZE) / 0.7, (DARK2 - t) / 0.6);
      return { blur: 14, darkness: 1 - 0.65 * open };
    }
    if (t < FOCUS) {
      const v = G.verses && G.verses.wake;
      return { blur: 0, darkness: 1, caption: v ? { stamp: true, lines: [L(v.time, v.time), ...v.lines], alpha: fadeIn(t, DARK2 + 0.2, FOCUS - 0.1) } : null };
    }
    const focus = Math.min(1, (t - FOCUS) / 5.4);
    const open = Math.min(1, (t - FOCUS) / 0.9);
    return {
      blur: reducedMotion.matches ? (t < WAKE_END - 1.5 ? 4 : 0) : 5 * (1 - focus),
      darkness: 1 - open * (0.85 + 0.15 * focus),
    };
  }
  function lightLevel(g) {
    if (!g.flag('light')) return 0;
    if (reducedMotion.matches) return 1;
    const phase = ((g.time % 17) - 6.5) / 0.6;
    return 0.96 + 0.025 * Math.sin(g.time * 2.1) - 0.3 * Math.exp(-phase * phase);
  }

  function drawCoat(c) {
    line(c, '#5d4b37', 3, [173, 151, 173, 163]);
    poly(c, '#575d63', [159, 168, 169, 162, 178, 162, 191, 170, 201, 214, 188, 218, 183, 197, 187, 278, 155, 278, 159, 197, 152, 220, 141, 215]);
    line(c, '#89908c', 1, [173, 174, 173, 275]);
    R(c, '#41484f', 158, 238, 12, 14); R(c, '#41484f', 176, 238, 9, 14);
  }

  function drawComputer(c) {
    R(c, '#6d4a2d', 218, 400, 112, 22);
    poly(c, '#c1b695', [222, 389, 319, 389, 327, 410, 218, 410]);
    R(c, '#ddd0ae', 225, 391, 92, 6);
    T(c, '#685746', '中华学习机', 271, 396, 7, 'center');
    for (let row = 0; row < 2; row++) for (let k = 0; k < 13; k++) R(c, '#675e4f', 227 + k * 6.5, 399 + row * 4, 4.5, 2.5);
    line(c, '#302d27', 2, [325, 404, 340, 413, 352, 411]);
  }

  function drawDoor(c) {
    R(c, '#4e271b', 26, 104, 120, 298);
    R(c, '#86432f', 34, 112, 104, 290);
    R(c, '#7a3b29', 46, 128, 80, 110); R(c, '#7a3b29', 46, 256, 80, 128);
    R(c, '#934c36', 50, 132, 72, 102); R(c, '#934c36', 50, 260, 72, 120);
    circ(c, '#c8b27a', 124, 252, 5);
    R(c, '#9a9a92', 118, 236, 10, 6); // lock
    // mesh shopping bag (网兜) on a hook
    line(c, '#555', 2, [100, 150, 100, 160]);
    line(c, '#c95a3e', 1.5, [100, 160, 86, 205, 114, 205, 100, 160]);
    for (let i = 0; i < 4; i++) line(c, '#c95a3e', 1, [90 + i * 2, 175 + i * 8, 110 - i * 2, 175 + i * 8]);
  }

  function drawPoster(c) {
    R(c, '#ebe3cc', 215, 105, 120, 130);
    R(c, '#c0392b', 215, 105, 120, 24);
    T(c, '#f5e6b8', '北京 1990', 275, 123, 15, 'center');
    ell(c, '#f3f0e6', 275, 192, 26, 30);
    circ(c, '#f3f0e6', 275, 152, 19);
    circ(c, '#1d1d1d', 260, 136, 7); circ(c, '#1d1d1d', 290, 136, 7);
    ell(c, '#1d1d1d', 268, 152, 5, 6); ell(c, '#1d1d1d', 282, 152, 5, 6);
    circ(c, '#1d1d1d', 275, 160, 3);
    line(c, '#1d1d1d', 10, [254, 178, 262, 196]);
    line(c, '#1d1d1d', 10, [296, 178, 300, 160]);
    circ(c, '#d8a93a', 302, 152, 9); // gold medal held up
    line(c, '#1d1d1d', 11, [264, 216, 262, 226]); line(c, '#1d1d1d', 11, [286, 216, 288, 226]);
    T(c, '#b03328', '第十一届亚运会', 275, 230, 11, 'center');
    R(c, 'rgba(230,225,200,0.7)', 210, 101, 14, 8); R(c, 'rgba(230,225,200,0.7)', 326, 101, 14, 8);
  }

  function drawAward(c) {
    R(c, '#c23b2e', 345, 120, 66, 48);
    R(c, '#f2e5c6', 349, 124, 58, 40);
    T(c, '#c23b2e', '奖  状', 378, 141, 12, 'center');
    R(c, '#bfae8c', 356, 148, 44, 2); R(c, '#bfae8c', 356, 155, 34, 2);
  }

  function drawBed(c) {
    R(c, '#3a1c14', 180, 380, 215, 40);
    R(c, '#6b3a22', 168, 292, 16, 130); R(c, '#6b3a22', 391, 318, 14, 104);
    R(c, '#d48a86', 182, 334, 210, 48);
    for (let i = 0; i < 7; i++) {
      const x = 196 + i * 30, y = 350 + (i % 2) * 14;
      circ(c, '#b9484f', x, y, 7); circ(c, '#e7b2a8', x, y, 3);
      ell(c, '#6f8f5c', x + 9, y + 5, 5, 2.5);
    }
    R(c, '#ece3cf', 188, 318, 56, 22);
    R(c, '#d9b85c', 192, 322, 48, 14); // 枕巾
    T(c, '#a5442e', '友谊', 216, 334, 10, 'center');
    poly(c, '#a8343a', [318, 306, 388, 306, 392, 336, 314, 336]);
    R(c, '#5c8a5a', 314, 318, 78, 4);
    R(c, '#3a1c14', 182, 380, 210, 4);
  }

  function drawWindow(c, g) {
    const t = g.time;
    R(c, '#d8d1bd', 424, 90, 182, 180);
    const sky = c.createLinearGradient(0, 98, 0, 262);
    sky.addColorStop(0, '#a3aab0'); sky.addColorStop(1, '#cdd0c8');
    c.fillStyle = sky; c.fillRect(434, 100, 162, 160);
    // distant apartment blocks & chimneys
    poly(c, '#8a8f8f', [434, 200, 470, 200, 470, 180, 520, 180, 520, 205, 560, 205, 560, 190, 596, 190, 596, 260, 434, 260]);
    poly(c, '#7b8080', [434, 230, 500, 230, 500, 215, 596, 215, 596, 260, 434, 260]);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) R(c, '#9da2a0', 440 + k * 17, 220 + r * 12, 8, 6);
    R(c, '#6e6a66', 566, 130, 10, 62);
    for (let i = 0; i < 6; i++) {
      const p = (t * 0.12 + i / 6) % 1;
      c.globalAlpha = 0.45 * (1 - p);
      circ(c, '#e8e6e0', 571 - p * 70, 126 - p * 34, 6 + p * 16);
    }
    c.globalAlpha = 1;
    // frost (冰花) creeping up each pane
    for (const [x, y] of [[434, 180], [515, 180], [434, 262], [515, 262]]) {
      const fr = c.createLinearGradient(0, y - 50, 0, y);
      fr.addColorStop(0, 'rgba(240,244,246,0)'); fr.addColorStop(1, 'rgba(240,244,246,0.85)');
      c.fillStyle = fr; c.fillRect(x, y - 50, 81, 50);
    }
    R(c, '#e6e0cf', 511, 100, 8, 160); R(c, '#e6e0cf', 434, 176, 162, 8);
    // paper strips sealing the gaps for winter (糊窗缝)
    c.fillStyle = 'rgba(239,230,207,0.9)';
    c.fillRect(434, 100, 162, 4); c.fillRect(434, 100, 4, 160); c.fillRect(592, 100, 4, 160);
    R(c, '#cfc5ad', 418, 262, 194, 12);
  }

  function drawSill(c) {
    // thermos (暖壶) and enamel mug (搪瓷缸)
    R(c, '#8f8a80', 446, 200, 22, 8);
    poly(c, '#b8392f', [442, 208, 472, 208, 474, 262, 440, 262]);
    circ(c, '#e7a2a0', 457, 232, 8); circ(c, '#c45a63', 457, 232, 4);
    ell(c, '#77924f', 449, 242, 5, 2); ell(c, '#77924f', 465, 224, 5, 2);
    R(c, '#f0ece2', 478, 244, 20, 18); R(c, '#2f5a8c', 478, 244, 20, 3);
    line(c, '#f0ece2', 3, [498, 248, 504, 252, 498, 258]);
    T(c, '#b33', '奖', 488, 258, 9, 'center');
    // double-cassette recorder (双卡录音机)
    R(c, '#7f7f7a', 528, 234, 70, 30);
    line(c, '#555', 3, [536, 234, 540, 224, 586, 224, 590, 234]);
    circ(c, '#2d2d2b', 540, 250, 9); circ(c, '#2d2d2b', 586, 250, 9);
    R(c, '#3c3c38', 552, 240, 10, 8); R(c, '#3c3c38', 564, 240, 10, 8);
    R(c, '#b8b6ae', 552, 252, 22, 3);
    line(c, '#b59a60', 2, [531, 266, 575, 266]);
    poly(c, '#d7c6a2', [575, 265, 581, 266, 575, 267]);
  }

  function drawRadiator(c) {
    R(c, '#8d8e8a', 448, 296, 140, 6);
    for (let i = 0; i < 10; i++) {
      R(c, '#b9bab4', 452 + i * 13.5, 300, 10, 84);
      R(c, '#9c9d98', 459 + i * 13.5, 300, 3, 84);
    }
    R(c, '#8d8e8a', 448, 380, 140, 6);
    // 秋裤 drying on top
    poly(c, '#c99484', [472, 296, 532, 296, 532, 302, 524, 352, 512, 352, 504, 306, 498, 352, 486, 352, 478, 302]);
  }

  function drawBulb(c, g) {
    line(c, '#2b2723', 2, [660, 0, 660, 92]);
    R(c, '#2b2723', 654, 90, 12, 10);
    circ(c, '#cfc8ae', 660, 108, 9);
    c.save(); c.globalAlpha = lightLevel(g);
    circ(c, '#fff1c2', 660, 108, 9); c.restore();
    line(c, '#e8e1cd', 1.5, [677, 0, 677, 296]);
    R(c, '#c94a3a', 674, 294, 6, 10);
  }

  function drawMirror(c, g) {
    line(c, '#5d4b37', 1, [632, 112, 620, 126]); line(c, '#5d4b37', 1, [632, 112, 644, 126]);
    ell(c, '#b2453a', 632, 156, 17, 28);
    ell(c, '#8f9aa0', 632, 156, 13, 23);
    ell(c, 'rgba(230,236,232,0.35)', 627, 147, 4, 10);
    // the glass of water on the sill and its ripples on the wall
    R(c, 'rgba(214,230,232,0.55)', 509, 246, 12, 17);
    R(c, 'rgba(160,196,206,0.6)', 509, 251, 12, 12);
    const t = g.time;
    for (let k = 0; k < 4; k++) {
      c.save(); c.globalAlpha = 0.16 + 0.08 * Math.sin(t * 1.1 + k);
      const pts = [];
      for (let x = 0; x <= 34; x += 3) pts.push(608 + x, 208 + k * 9 + Math.sin(x * 0.35 + t * 1.6 + k) * 2.2);
      line(c, '#fff8e4', 1.5, pts); c.restore();
    }
  }

  function drawCabinet(c, g) {
    R(c, '#a8733a', 690, 272, 130, 132);
    R(c, '#8e5f2e', 690, 272, 130, 6);
    for (const [x, y, w] of [[696, 282, 56], [758, 282, 56], [696, 314, 118], [696, 346, 118], [696, 378, 118]]) {
      R(c, '#b98244', x, y, w, 26);
      R(c, '#d6b46a', x + w / 2 - 5, y + 11, 10, 4);
    }
    R(c, '#5d3b1c', 694, 404, 8, 12); R(c, '#5d3b1c', 808, 404, 8, 12);
    // TV (牡丹 color set) with crochet cover and rabbit ears
    line(c, '#2b2b2b', 2, [756, 188, 724, 118]); line(c, '#2b2b2b', 2, [756, 188, 792, 122]);
    circ(c, '#2b2b2b', 724, 118, 3); circ(c, '#2b2b2b', 792, 122, 3);
    R(c, '#4a3c2e', 710, 190, 94, 82);
    if (g.flag('tv')) {
      const fl = 0.85 + Math.random() * 0.15;
      c.globalAlpha = fl; R(c, '#7e9fb3', 718, 200, 64, 60); c.globalAlpha = 1;
      const channel = channelIndex(g);
      if (channel === 0) {
        R(c, '#6b7f8e', 718, 244, 64, 16);
        poly(c, '#3f4a52', [736, 244, 744, 214, 752, 244]); circ(c, '#3f4a52', 744, 210, 6);
        poly(c, '#55404a', [756, 244, 764, 218, 772, 244]); circ(c, '#55404a', 764, 214, 6);
      } else if (channel === 1) {
        circ(c, '#477e8c', 750, 227, 20);
        ell(c, '#9db788', 750 + Math.sin(g.time * 0.45) * 8, 226, 7, 16);
        line(c, '#bad0ba', 1, [731, 227, 769, 227]);
        R(c, '#a5976c', 718, 249, 64, 11);
      } else {
        R(c, '#cad5d8', 718, 200, 64, 60);
        poly(c, '#728a9a', [718, 251, 735, 207, 750, 240, 767, 210, 782, 250]);
        poly(c, '#f1ede0', [728, 225, 735, 207, 743, 225, 735, 220]);
        poly(c, '#343c48', [748, 252, 753, 230, 760, 252]); circ(c, '#343c48', 754, 228, 3);
        line(c, '#eee3c5', 1, [759, 240, 771, 228]);
      }
      T(c, '#f4ecd8', channels[channel].title.zh, 750, 257, 8, 'center');
      for (let y = 200; y < 260; y += 3) R(c, 'rgba(0,0,0,0.12)', 718, y, 64, 1);
    } else {
      R(c, '#2e3631', 718, 200, 64, 60);
      poly(c, 'rgba(255,255,255,0.07)', [722, 204, 750, 204, 722, 228]);
    }
    circ(c, '#c9b98e', 792, 214, 4); circ(c, '#c9b98e', 792, 232, 4);
    T(c, '#c9b98e', '牡丹', 792, 260, 8, 'center');
    R(c, '#efe9da', 706, 184, 102, 8);
    for (let i = 0; i < 9; i++) circ(c, '#efe9da', 711 + i * 11.5, 193, 5);
  }

  function drawCalendar(c) {
    line(c, '#7a6a58', 1, [887, 86, 850, 98]); line(c, '#7a6a58', 1, [887, 86, 925, 98]);
    circ(c, '#6b5a48', 887, 86, 2);
    R(c, '#efe8d6', 845, 98, 85, 140);
    R(c, '#bcd3d0', 849, 102, 77, 72);
    poly(c, '#5f8b6a', [849, 160, 860, 122, 872, 150, 884, 112, 900, 150, 912, 128, 926, 160]);
    R(c, '#8fb3b0', 849, 158, 77, 16);
    T(c, '#c0392b', '12', 868, 210, 26, 'center');
    T(c, '#7a2a20', '十二月', 868, 226, 10, 'center');
    for (let r = 0; r < 5; r++) for (let k = 0; k < 4; k++) R(c, '#9a8e78', 886 + k * 10, 186 + r * 9, 5, 3);
    // torn-off year corner
    poly(c, '#d6cbb1', [906, 98, 931, 98, 931, 128, 924, 118, 918, 116, 914, 106]);
  }

  // Small things a family keeps: rolled old calendars, a candy jar of orange peel, a remote still in its film.
  function drawKeepsakes(c) {
    for (let k = 0; k < 4; k++) { R(c, ['#d9cfb4', '#c9b98e', '#e2d8c0', '#bfae88'][k], 598 + k * 6, 300 + k * 3, 7, 100 - k * 3); }
    line(c, '#b8392f', 2, [596, 340, 624, 340]); line(c, '#b8392f', 2, [596, 372, 624, 372]);
    R(c, '#9a6b3a', 632, 356, 52, 7);
    line(c, '#7a5330', 4, [638, 362, 634, 400]); line(c, '#7a5330', 4, [678, 362, 682, 400]);
    R(c, 'rgba(206,224,222,0.55)', 643, 324, 30, 32); R(c, '#c0392b', 641, 318, 34, 7);
    for (let k = 0; k < 4; k++) ell(c, '#d98a3a', 650 + (k % 2) * 13, 348 - Math.floor(k / 2) * 9, 6, 3);
    for (let k = 0; k < 5; k++) ell(c, '#3a332b', 649 + k * 5, 353, 1.5, 2.5);
    R(c, '#2d2d2b', 806, 263, 16, 9);
    for (let k = 0; k < 3; k++) circ(c, '#77736a', 810 + k * 4, 267, 1.2);
    poly(c, 'rgba(240,242,248,0.4)', [805, 262, 823, 262, 823, 266, 805, 270]);
    poly(c, '#b5826e', [832, 296, 864, 296, 866, 303, 830, 303]);
    for (let k = 0; k < 4; k++) circ(c, '#e5c9a8', 838 + k * 7, 299, 1.6);
  }

  function drawSewing(c) {
    R(c, '#946437', 828, 302, 124, 12);
    R(c, '#7d5230', 898, 314, 50, 22);
    R(c, '#c9a35a', 918, 323, 10, 3);
    line(c, '#222', 4, [838, 314, 838, 418]); line(c, '#222', 4, [944, 336, 944, 418]);
    line(c, '#222', 2, [838, 330, 944, 410]); line(c, '#222', 2, [944, 340, 838, 410]);
    poly(c, '#2a2a2a', [862, 404, 922, 404, 926, 412, 858, 412]);
    // 蝴蝶 machine head: black lacquer, gold decals
    R(c, '#1c1b1a', 846, 288, 88, 14);
    R(c, '#1c1b1a', 914, 248, 20, 42);
    R(c, '#1c1b1a', 852, 250, 82, 16);
    R(c, '#1c1b1a', 846, 250, 18, 44);
    line(c, '#bbb', 1.5, [855, 294, 855, 302]);
    T(c, '#c9a248', '蝴蝶', 890, 262, 10, 'center');
    ell(c, '#c9a248', 924, 276, 4, 7);
    circ(c, '#6b6b66', 936, 262, 7);
  }

  G.scenes.bedroom = {
    id: 'bedroom', floorY: 470, minX: 70, maxX: 920, startX: 300,
    name: L('陌生的房间', 'The unfamiliar room'),
    exits: { left: { to: 'stairwell', x: 860, enabled: g => g.flag('doorUnlocked') } },
    lightLevel,
    wakingView,

    onEnter(g) {
      // Preserve older progress while updating the date-related notebook entries.
      if (!channels.every((_, i) => g.flag('tvSeen' + i))) {
        g.state.clues = g.state.clues.filter(entry => entry.id !== 'tv');
      }
      for (const entry of g.state.clues) if (clues[entry.id]) entry.text = clues[entry.id];
      g.save();
      if (!g.flag('revealed')) G.scenes.bedroom.onClue(g, 'calendar');
    },

    intro(g) {
      g.fade.a = 0; g.fadeTo(0);
      g.cinematic = { stage: 'waking', time: 0 };
    },

    update(g, dt) {
      const shot = g.cinematic;
      if (!shot || shot.stage !== 'waking') return;
      shot.time += dt;
      if (shot.time < WAKE_END) return;
      g.cinematic = null; g.keys = {};
      g.say([
        L('……', '...'),
        L('好冷。', 'Cold.'),
        L('有股煤烟味。远处有人在扫雪，扫帚刮着水泥地。', 'The smell of coal smoke. Somewhere outside, someone is sweeping snow — a broom scraping concrete.'),
        L('这是哪儿？', 'Where am I?'),
        L('我叫什么？一个最简单的问题，竟然想不到答案。', 'What is my name? Such a simple question, and no answer comes.'),
        L('一间陌生的屋子。暖气片在轻轻作响，窗户上结满了冰花。', 'An unfamiliar room. The radiator ticks softly. Frost covers the window.'),
        L('我身上还穿着卫衣和球鞋……和这屋里的一切都格格不入。', "I'm still in my hoodie and sneakers... nothing in this room matches me."),
        gg => gg.set('introDone'),
        gg => { gg.addVerse(gg, 'epigraph'); gg.addVerse(gg, 'wake'); },
        clue('wake', '我在一间陌生的屋子里醒来。屋里的一切都很旧……又很眼熟。',
          'I woke up in an unfamiliar room. Everything here is old... and strangely familiar.'),
      ]);
    },

    onClue(g, id) {
      if (g.flag('revealed') || !['poster', 'tv', 'calendar'].includes(id)) return;
      if (!(g.has('poster') && g.has('tv') && g.has('calendar'))) return;
      g.say([
        L('等等。', 'Wait.'),
        L('墙上是1990年亚运会的旧海报，电视里却在播1991年那版《雪山飞狐》。', 'An old poster for the 1990 Games, but the TV is showing the 1991 Flying Fox.'),
        L('挂历翻在十二月，农历是辛未羊年。', 'The calendar is on December, in the lunar year Xinwei, the Goat.'),
        L('这些线索，都指向同一个冬天。', 'All these clues point to the same winter.'),
        L('那么现在是——', 'So it is—'),
      ], () => (AU.play('reveal'), g.showCard([L('线索指向：一九九一年 十二月', 'The clues suggest December 1991'), L('沈阳？', 'Shenyang?')], () => {
        g.say([
          L('……不可能。也许只是有人一直留着这些旧东西。', '...Impossible. Perhaps someone simply kept all these old things.'),
          L('我记得这些节目，记得冬天的气味，却想不起自己叫什么。为什么每一样都熟悉，又都不对？', 'I remember these programs, the smell of winter, but not my own name. Why is everything familiar and everything wrong?'),
          L('一个房间，说明不了什么。我得出去看看，找能推翻这个念头的证据。', 'One room proves nothing. I need to go outside and find something that disproves this.'),
        ], () => {
          g.set('revealed');
          g.addClue('reveal', clues.reveal);
          G.world.complete(g, 'bedroom');
        });
      })));
    },

    hotspots: [
      {
        id: 'string', sfx: null, name: L('拉线开关', 'Light pull-cord'), x: 664, y: 20, w: 26, h: 290, walkX: 670,
        use(g) {
          const on = !g.flag('light');
          g.set('light', on); AU.play('click');
          g.say([
            on
              ? L('“咔哒”。灯泡亮了。昏黄的光偶尔暗下去一点，又慢慢恢复。', '*Click.* The bulb comes on. Its yellow light occasionally dips, then slowly recovers.')
              : L('“咔哒”。灯灭了，只剩窗外冷冷的光。', '*Click.* The bulb goes dark. Only the cold light from the window remains.'),
          ]);
        },
      },
      {
        id: 'mirror', sfx: 'glass', name: L('圆镜', 'Round mirror'), x: 612, y: 120, w: 42, h: 74, walkX: 630,
        use(g) {
          g.say([
            L('墙上挂着一面红塑料框的小圆镜，镜面有些发乌。', 'A small round mirror in a red plastic frame, its glass a little clouded.'),
            L('我凑近了看。镜子里的人也在看我，眼神很陌生。', 'I lean closer. The person in the mirror looks back at me, with a stranger\'s eyes.'),
            ...G.verses.mirror.lines,
            gg => gg.addVerse(gg, 'mirror'),
          ]);
        },
      },
      {
        id: 'glass', sfx: 'glass', name: L('窗台上的一杯清水', 'Glass of water on the sill'), x: 506, y: 234, w: 20, h: 32, walkX: 514,
        use(g) {
          g.say([
            L('窗台上放着一杯清水。冬天稀薄的阳光穿过它，在墙上投出一圈一圈轻轻晃动的水纹。', 'A glass of water on the sill. Thin winter sunlight passes through it and throws trembling ripples onto the wall.'),
            ...G.verses.water.lines,
            gg => gg.addVerse(gg, 'water'),
          ]);
        },
      },
      {
        id: 'thermos', sfx: 'ceramic', name: L('暖壶和搪瓷缸', 'Thermos & enamel mug'), x: 436, y: 196, w: 70, h: 70, walkX: 470,
        use(g) {
          g.say([
            L('红色的铁皮暖壶，印着一朵牡丹。旁边是个搪瓷缸，上面印着个“奖”字。', 'A red tin thermos printed with a peony. Beside it, an enamel mug stamped with the character 奖, "award".'),
            L('缸底的茶叶末还湿着。有人刚在这儿喝过茶。', 'The tea dregs at the bottom are still wet. Someone was drinking here not long ago.'),
            L('旁边还有个铁皮保温杯。杯盖倒过来就是杯子，一家人轮着用它喝热水。', 'Next to it, a tin vacuum flask. Its lid turns over into a cup; the whole family takes turns drinking from it.'),
          ]);
        },
      },
      {
        id: 'cassette', sfx: 'tape', name: L('双卡录音机', 'Double-cassette recorder'), x: 526, y: 220, w: 74, h: 46, walkX: 560,
        use(g) {
          g.say([
            L('双卡录音机。里面有一盘翻录的磁带，标签是手写的：“邓丽君 精选”。', 'A double-cassette recorder. Inside, a dubbed tape with a handwritten label: "Teresa Teng — Best Of".'),
            L('旁边搁着一支六角铅笔。我把松出来的带子，用铅笔一点点卷回轮孔里。手知道怎么做，仿佛昨天才做过。', 'A hexagonal pencil lies beside it. I use it to wind the loose tape back onto the spool. My hands know how, as though I last did this yesterday.'),
            L('我按下播放键。沙沙的底噪里，歌声慢慢浮了上来……', 'I press play. Through the hiss, a song slowly surfaces...'),
          ]);
        },
      },
      {
        id: 'window', sfx: 'glass', name: L('窗户', 'Window'), x: 426, y: 92, w: 178, h: 104, walkX: 498,
        use(g) {
          g.say([
            L('玻璃上结满了冰花。窗缝用纸条糊得严严实实。', 'The glass is thick with frost. Paper strips seal every gap in the frame.'),
            L('外面是一排排灰色的楼房，烟囱冒着煤烟。对面阳台上码着冬储的大白菜。', 'Outside: rows of gray apartment blocks, chimneys pouring coal smoke. Winter cabbages stacked on the balcony opposite.'),
            L('这是北方的冬天……这楼，这烟囱，像是沈阳。', 'A northern winter... these buildings, these chimneys — it looks like Shenyang.'),
            clue('window', '窗外：北方的冬天，烟囱、煤烟、冬储大白菜。像是沈阳。', 'Outside: a northern winter — chimneys, coal smoke, stored cabbages. Looks like Shenyang.'),
          ]);
        },
      },
      {
        id: 'radiator', sfx: 'metal', name: L('暖气片', 'Radiator'), x: 446, y: 290, w: 144, h: 100, walkX: 528,
        use(g) {
          g.say([L('铸铁暖气片，刷着银粉。上面搭着一条秋裤，烤得热乎乎的。', 'A cast-iron radiator, painted silver. Someone\'s long johns are draped over it, toasty warm.')]);
        },
      },
      {
        id: 'poster', sfx: 'paper', name: L('海报', 'Poster'), x: 212, y: 100, w: 126, h: 138, walkX: 275,
        use(g) {
          g.say([
            L('一张北京亚运会的海报。熊猫盼盼举着金牌，咧着嘴笑。', 'A poster for the Beijing Asian Games. Panpan the panda holds up a gold medal, grinning.'),
            L('边角微微泛黄。这场亚运会是在1990年秋天开的。', 'The corners are slightly yellowed. These Games took place in autumn 1990.'),
            gg => gg.addClue('poster', clues.poster),
          ]);
        },
      },
      {
        id: 'award', sfx: 'paper', name: L('奖状', 'Certificate'), x: 343, y: 117, w: 70, h: 54, walkX: 378,
        use(g) {
          g.say([
            L('一张奖状：“____同学 荣获1989—1990学年度 三好学生”。名字被一块胶布盖住了。', 'A certificate: "Student ____, Merit Student, school year 1989–1990." The name is covered by tape.'),
            L('这家里有个上小学的孩子。', 'A primary-school kid lives here.'),
            clue('award', '三好学生奖状：1989—1990学年度。这家有个小学生。', 'Merit Student certificate for 1989–1990. A primary-school kid lives here.'),
          ]);
        },
      },
      {
        id: 'phone', sfx: 'cloth', name: L('外套与口袋', 'Coat & pockets'), x: 148, y: 160, w: 54, h: 122, walkX: 190,
        use(g) {
          g.say([
            L('下意识想掏手机。左边口袋，右边口袋……空的。墙上的外套里也没有。', 'I reach for my phone. Left pocket, right pocket... empty. Nothing in the coat on the wall either.'),
            L('床边、柜面、窗台，我又找了一遍。没有我的手机，也没有任何一部手机。', 'I check the bedside, the cabinet, the sill again. Not my phone, not any cellphone at all.'),
            L('连个能发消息的东西都没有。也许能找台电脑？', 'Nothing I can send a message with. Maybe there is a computer?'),
            gg => gg.addClue('phone', clues.phone),
          ]);
        },
      },
      {
        id: 'computer', sfx: 'examine', name: L('中华学习机', 'Zhonghua Learning Computer'), x: 213, y: 385, w: 122, h: 44, walkX: 350,
        use(g) {
          g.say([
            L('床底下有个纸盒。我把它拉出来：一台泛黄的中华学习机。', 'A cardboard box beneath the bed. Inside: a yellowed Zhonghua Learning Computer.'),
            L('键盘连着一截线，电源适配器却不见了。按了几下开关，什么也没发生。', 'A cable trails from its keyboard, but the power adapter is missing. I press the switch. Nothing.'),
            L('这是屋里唯一像电脑的东西。不能用，更别说上网求助了。', 'The only thing in here resembling a computer. Unusable, let alone able to get me online for help.'),
            gg => gg.addClue('computer', clues.computer),
          ]);
        },
      },
      {
        id: 'bed', sfx: 'cloth', name: L('单人床', 'Bed'), x: 168, y: 292, w: 236, h: 124, walkX: 300,
        use(g) {
          g.say([
            L('我醒来的那张床。大朵牡丹的床单，枕头上铺着印着“友谊”两个字的枕巾。', 'The bed I woke up in. Big peony sheets, and a pillow towel printed with 友谊, "friendship".'),
            L('被子叠成了方块……可我明明是从这儿爬起来的。', 'The quilt is folded into a neat block... yet I just climbed out of here.'),
            L('枕头下面也没有手机。床底倒像是塞着一台旧键盘。', 'No cellphone under the pillow. There seems to be an old keyboard beneath the bed.'),
          ]);
        },
      },
      {
        id: 'door', sfx: g => (!g.flag('key') ? 'locked' : g.flag('revealed') ? 'door' : 'examine'), name: L('门', 'Door'), x: 26, y: 104, w: 120, h: 298, walkX: 110,
        use(g) {
          if (!g.flag('key')) return g.say([
            L('门锁着。门外隐约传来自行车铃声，还有人在喊着什么。', 'Locked. From outside come bicycle bells and someone calling out.'),
            L('得找到钥匙。', 'I need a key.'),
          ]);
          if (!g.flag('revealed')) return g.say([
            L('钥匙在我手里。可在出去之前，我想先弄明白——现在到底是什么时候。', 'I have the key. But before I go out, I want to understand — when is this?'),
          ]);
          if (g.flag('doorUnlocked')) return g.goto('stairwell', 860);
          g.say([L('我深吸一口气，把钥匙插进锁孔。门外的风很冷。', 'I take a deep breath and turn the key. Cold air waits outside.')], () => {
            g.set('doorUnlocked');
            g.goto('stairwell', 860);
          });
        },
      },
      {
        id: 'remote', sfx: 'tape', name: L('裹着塑料膜的遥控器', 'Remote still in plastic film'), x: 800, y: 248, w: 30, h: 28, walkX: 790,
        use(g) {
          g.say([
            L('电视旁边放着一个遥控器，还裹着出厂时的塑料膜，边角都磨毛了。', 'Beside the TV lies a remote, still wrapped in its factory plastic, the film frayed at the corners.'),
            L('家里人舍不得撕，也舍不得用——换台，还是走过去拧旋钮。', 'Nobody here could bear to unwrap it, or to use it. To change channels, they still walk over and turn the dial.'),
          ]);
        },
      },
      {
        id: 'candy', sfx: 'glass', name: L('玻璃糖罐', 'Glass candy jar'), x: 630, y: 312, w: 56, h: 90, walkX: 655,
        use(g) {
          g.say([
            L('小板凳上放着一个红盖的玻璃糖罐。里面没有糖，只有晒干的橘子皮和半罐瓜子。', 'A glass candy jar with a red lid sits on a little stool. There is no candy in it: only dried orange peel and half a jar of sunflower seeds.'),
            L('糖早吃完了，罐子却舍不得空着。橘子皮留着泡水，说是治咳嗽。', 'The candy ran out long ago, but nobody would leave the jar empty. The peel is kept for tea, supposedly good for a cough.'),
          ]);
        },
      },
      {
        id: 'oldCalendars', sfx: 'paper', name: L('墙角一捆旧挂历', 'Bundle of old calendars'), x: 594, y: 296, w: 34, h: 106, walkX: 612,
        use(g) {
          if (!g.flag('oldCalendarsSeen')) {
            g.set('oldCalendarsSeen');
            return g.say([
              L('墙角立着一捆卷起来的旧挂历，用毛线绑着。1988，1989，1990……', 'A bundle of old rolled-up calendars stands in the corner, tied with yarn. 1988, 1989, 1990...'),
              L('一张也舍不得扔。背面雪白，开学的时候拿来包书皮。', 'Not one thrown away. The backs are clean white, saved for covering schoolbooks each new term.'),
            ]);
          }
          g.say([
            L('我把最里面那卷抽出来。背面有一行铅笔写的小字，歪歪扭扭：', 'I pull out the innermost roll. On the back, a line in crooked pencil:'),
            L('“等雪厚了，带妹妹去滑爬犁。”', '"When the snow gets deep, take little sister sledding."'),
            L('我把它卷好，原样插了回去。', 'I roll it up again and put it back exactly where it was.'),
          ]);
        },
      },
      {
        id: 'tv', sfx: null, name: L('电视机 · 拧旋钮换台', 'TV · turn dial to tune'), x: 704, y: 112, w: 106, h: 162, walkX: 735,
        use(g) {
          const wasOn = g.flag('tv');
          const next = wasOn ? (channelIndex(g) + 1) % channels.length : 0;
          g.set('tv', true); g.set('tvChannel', next); g.set('tvSeen' + next);
          AU.play('tv');
          const lines = [
            wasOn
              ? L('我又拧了一格旋钮。沙沙声里，另一个台浮了出来。', 'I turn the dial another notch. A different station surfaces through the static.')
              : L('我拧开牡丹电视的旋钮。雪花散去，第一个台清楚了。', 'I turn the Mudan TV on. The static clears into the first station.'),
            ...channels[next].lines,
            L('再拧一下旋钮，看看别的台。', 'Turn the dial again to try another station.'),
          ];
          if (!g.has('tv') && channels.every((_, i) => g.flag('tvSeen' + i))) {
            lines.push(
              L('三个台来回换，全是记忆里的旧节目。一个当代的节目都没有。', 'Back and forth through three stations: nothing but old programs I remember. Nothing contemporary.'),
              gg => gg.addClue('tv', clues.tv),
            );
          }
          g.say(lines);
        },
      },
      {
        id: 'cabinet', sfx: 'drawer', name: L('五斗柜', 'Chest of drawers'), x: 690, y: 276, w: 130, h: 134, walkX: 780,
        use(g) {
          if (g.has('ration')) return g.say([
            L('我把抽屉一格一格拉开，又一格一格推回去。旧毛线、针线包、一沓叠好的手绢。', 'I open the drawers one by one and close them again. Old yarn, a sewing kit, a stack of folded handkerchiefs.'),
            L('每一样都被人好好收着，像是舍不得。', 'Everything put away with care, as if no one could bear to part with it.'),
            ...G.verses.drawer.lines,
            gg => gg.addVerse(gg, 'drawer'),
          ]);
          g.say([
            L('五斗柜的抽屉里：几张辽宁省粮票，一张两块钱的纸币，还有一个存折。', 'In the drawer: a few Liaoning grain ration coupons, a two-yuan note, and a bankbook.'),
            L('粮票……买粮食还得凭票。', 'Ration coupons... you still need coupons to buy grain.'),
            L('翻到底，也没见到手机或充电器。', 'At the bottom: no cellphone, no charger.'),
            clue('ration', '抽屉里有辽宁省粮票和旧版两元钞票。买粮还要凭票。', 'Liaoning grain coupons and an old two-yuan note. Grain still needs coupons.'),
          ]);
        },
      },
      {
        id: 'calendar', sfx: g => (g.flag('light') ? 'paper' : 'cloth'), name: L('挂历', 'Wall calendar'), x: 840, y: 82, w: 96, h: 160, walkX: 866,
        use(g) {
          if (!g.flag('light')) return g.say([L('太暗了，看不清挂历上的字。', "It's too dark to read the calendar.")]);
          g.say([
            L('一本挂历，翻在十二月那页。上面印着桂林山水。', 'A wall calendar, turned to December. A photo of the Guilin hills.'),
            L('右上角的年份被撕掉了，只剩下一行小字：“农历辛未年”。', 'The year in the corner has been torn away. Only small print remains: "Lunar year Xinwei".'),
            gg => gg.addClue('calendar', clues.calendar),
          ]);
          if (!(g.has('poster') && g.has('tv'))) g.say([L('辛未年……是哪一年来着？还需要更多线索。', 'Xinwei... which year was that? I need more clues.')]);
        },
      },
      {
        id: 'sewing', sfx: g => (g.flag('light') && !g.flag('key') ? 'drawer' : 'examine'), name: L('缝纫机', 'Sewing machine'), x: 828, y: 246, w: 124, h: 172, walkX: 908,
        use(g) {
          if (!g.flag('light')) return g.say([L('黑乎乎的，摸了半天什么也没摸到。', 'Too dark. I fumble around but find nothing.')]);
          if (g.flag('key')) {
            if (g.flag('albumSeen')) return g.say([L('蝴蝶牌缝纫机。抽屉里那本相册，我又轻轻放了回去。', 'The Butterfly sewing machine. I have put the album back in its drawer.')]);
            return g.say([
              L('抽屉最里面，还压着一本红绒面的相册。', 'At the very back of the drawer, a red velvet photo album.'),
              L('第一页是一张结婚照。两个人都很年轻，笑得有点拘谨。不知为什么，我看了很久。', 'The first page is a wedding photo. Two young people, smiling a little stiffly. I do not know why I look for so long.'),
            ], () => { g.set('albumSeen'); g.moment(g, 'album'); });
          }
          g.say([
            L('蝴蝶牌缝纫机，黑漆描金。台面上搭着一块自家缝的碎花布罩，踏板磨得发亮——这台机器天天有人用。', 'A Butterfly sewing machine, black lacquer with gold. A homemade floral cover is folded on the table, and the treadle is worn bright. Someone uses it every day.'),
            L('我拉开台面下的小抽屉——', 'I open the little drawer below—'),
            L('一卷线、一把剪子……还有一把拴着红绳的钥匙，旁边压着一张折好的五元纸币。', 'A spool of thread, scissors... a key on a red string, beside a folded five-yuan note.'),
            L('我把钥匙和钱一起收好。纸币被折得很软，像是在谁手心里攥过很久。', 'I put the key and money away together. The note is soft at the folds, as though someone held it a long time.'),
            gg => { gg.set('key'); gg.set('cashTaken'); gg.addClue('cash', G.world.cashNote); AU.play('key'); gg.toast = { text: L('得到：钥匙、五元纸币', 'Got: key and five yuan'), t: 2.5 }; },
          ]);
        },
      },
    ],

    draw(c, g) {
      R(c, '#d6cbb1', 0, 0, W, 250);
      R(c, '#bdb197', 0, 0, W, 16);
      R(c, '#7c9886', 0, 250, W, 150); // painted lower wall (墙围)
      R(c, '#8e4632', 0, 246, W, 5);
      poly(c, '#7a3a2a', [0, 400, W, 400, W, 540, 0, 540]);
      c.strokeStyle = 'rgba(60,25,15,0.5)'; c.lineWidth = 1.5;
      for (let x = -400; x <= W + 400; x += 70) { c.beginPath(); c.moveTo(480 + (x - 480) * 0.7, 400); c.lineTo(x, 540); c.stroke(); }
      R(c, '#5c2a1e', 0, 396, W, 8);
      drawDoor(c); drawCoat(c); drawPoster(c); drawAward(c); drawBed(c); drawComputer(c);
      drawWindow(c, g); drawSill(c); drawRadiator(c); drawMirror(c, g);
      drawCabinet(c, g); drawCalendar(c); drawSewing(c); drawKeepsakes(c); drawBulb(c, g);
    },

    light(c, g) {
      const level = lightLevel(g);
      let gr;
      if (!g.flag('light')) {
        gr = c.createRadialGradient(515, 180, 40, 515, 260, 640);
        gr.addColorStop(0, 'rgba(40,55,85,0.12)'); gr.addColorStop(1, 'rgba(8,12,28,0.62)');
      } else {
        gr = c.createRadialGradient(660, 108, 10, 600, 260, 720);
        gr.addColorStop(0, `rgba(255,205,130,${0.16 * level})`); gr.addColorStop(0.45, `rgba(70,45,20,${0.05 + (1 - level) * 0.18})`); gr.addColorStop(1, `rgba(20,12,6,${0.45 + (1 - level) * 0.16})`);
      }
      c.fillStyle = gr; c.fillRect(0, 0, W, 540);
      c.save(); c.globalCompositeOperation = 'lighter';
      if (g.flag('light')) {
        const b = c.createRadialGradient(660, 108, 0, 660, 108, 70);
        b.addColorStop(0, `rgba(255,220,150,${0.35 * level})`); b.addColorStop(1, 'rgba(255,220,150,0)');
        c.fillStyle = b; c.fillRect(590, 38, 140, 140);
      }
      if (g.flag('tv')) {
        const tvl = c.createRadialGradient(750, 230, 10, 750, 260, 220);
        tvl.addColorStop(0, `rgba(110,150,200,${0.12 + Math.random() * 0.05})`); tvl.addColorStop(1, 'rgba(110,150,200,0)');
        c.fillStyle = tvl; c.fillRect(530, 40, 440, 440);
      }
      c.restore();
    },
  };
})();
