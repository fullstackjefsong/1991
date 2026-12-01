(function () {
  const { rect: R, poly, circ, line, text: T } = A;
  const L = G.L, Q = G.world;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // After her answer: no more names. Lines surface one by one inside a slow whiteout.
  const AFTERGLOW = [
    L('光，从她身后慢慢漫过来。漫过操场，漫过校门，漫过整个冬天。', 'Light spreads from behind her. Over the playground, the gate, the whole winter.'),
    L('我一直以为，自己在找回家的路。', 'All this time, I thought I was looking for the way home.'),
    L('原来我找的，从来不是一个地方。', 'But what I was looking for was never a place.'),
    L('是几十年里，在人群中一次次下意识的回头。', 'It was decades of turning in crowds, never knowing who I hoped to see.'),
    L('是每一个黄昏，心里那一小块说不出名字的空。', 'It was every dusk, a small hollow in my chest that had no name.'),
    L('是没写完的信，没说出口的话，和一条总也走不到头的路。', 'Unfinished letters. Unspoken words. A road that never seemed to end.'),
    L('她望着我。她的眼里，有和我一样漫长的等待。', 'She looks at me. In her eyes is the same long waiting.'),
    L('我们在各自的岁月里慢慢老去，又在这里，重新年轻。', 'We each grew old slowly, in separate years. And here, we are young again.'),
    L('我找到了。', 'I have found it.'),
  ];
  const FIRST = 3, GAP = 5, FADE = 1.4, WHITE = 16, LAST_HOLD = 7;
  const LINE_AT = i => FIRST + i * GAP;
  const ease = x => x * x * (3 - 2 * x);

  function meet(g) {
    g.say([
      L('这一次，我没有转身走开。', 'This time, I do not turn away.'),
      L('如果整个世界都不认识我，至少，我可以先告诉一个人自己的名字。', 'If nobody in this world knows me, I can begin by telling one person my name.'),
    ], () => {
      g.player.target = null; g.player.action = null; g.keys = {};
      g.cinematic = { time: 0, stage: 'opening', speaking: false };
      AU.setMood('meeting');
    });
  }

  G.scenes.school = {
    name: L('大西四小学 · 操场', 'Daxi Fourth School · playground'),
    floorY: 470, minX: 28, maxX: 932,
    exits: { left: { to: 'street', x: 650 } },
    onEnter(g) {
      if (g.flag('schoolVisited')) return;
      g.set('schoolVisited');
      g.say([
        L('校门后面是安静的操场。砖楼、旧篮板、冬天光秃秃的树。像来过，又像从来没来过。', 'Beyond the gate, a quiet playground. Brick buildings, old backboards, bare winter trees. Familiar, and somehow not.'),
        L('操场那头，有个与我年纪相仿的女孩。她像是在等什么。我不由自主地想往那边走。', 'Across the playground stands a girl about my age. She seems to be waiting. Without knowing why, I want to walk toward her.'),
        gg => gg.set('girlSeen'),
      ]);
    },
    hotspots: [
      {
        id: 'gate', name: L('走回大西路', 'Return to Daxi Road'), x: 0, y: 210, w: 92, h: 291, walkX: 28, sfx: 'metal',
        use: g => g.goto('street', 650),
      },
      {
        id: 'caretaker', name: L('值班师傅', 'School caretaker'), x: 148, y: 243, w: 66, h: 205, walkX: 177, sfx: 'talk',
        use(g) {
          if (g.flag('quest_register')) return g.say([
            L('师傅：“想起来就说一声。不着急，操场上走走也行。”', 'Caretaker: "Tell me if you remember. No hurry. Take a walk around the playground."'),
          ]);
          g.set('registerStarted');
          const lines = [
            L('师傅问我找谁。我张了张嘴，竟然说不出自己的名字。', 'He asks who I am looking for. I open my mouth. Somehow, I cannot even say my own name.'),
            L('师傅：“长椅上有本登记簿。看看年份、熟人，也许能想起来。”', 'Caretaker: "There is a register on the bench. Look at the dates and names. Something might come back."'),
          ];
          if (g.flag('registerRead')) {
            lines.push(L('我告诉他，簿里没有属于我的那一页。他轻轻叹了口气。', 'I tell him there is no page in it that belongs to me. He sighs softly.'));
            g.say(lines, () => Q.complete(g, 'register'));
          } else g.say(lines);
        },
      },
      {
        id: 'register', name: L('长椅上的登记簿', 'Register on the bench'), x: 289, y: 343, w: 116, h: 76, walkX: 337, sfx: 'paper',
        use(g) {
          g.set('registerRead');
          g.say([
            L('登记簿的最后一页写着1991年。纸上的墨迹很新，后面的年份还是空白。', 'The last written page says 1991. The ink is fresh. The years beyond it are still blank.'),
            L('我一页页翻过去，想找到一段属于自己的日常。可那些记忆里的年份，还没有发生。', 'I turn the pages, searching for a piece of my own everyday life. The years I remember have not happened yet.'),
            g.flag('registerStarted')
              ? L('不是漏掉了我的名字。是属于我的那一页，还根本不存在。', 'My name was not left out. The page that belongs to me does not exist yet.')
              : L('也许该问问校门边的值班师傅。', 'Perhaps I should ask the caretaker by the gate.'),
          ], () => { if (g.flag('registerStarted')) Q.complete(g, 'register'); });
        },
      },
      {
        id: 'notice', name: L('操场公告栏', 'Playground noticeboard'), x: 438, y: 249, w: 112, h: 111, walkX: 490, sfx: 'paper',
        use(g) {
          g.say([
            L('“1991—1992学年度”。旁边贴着值日安排和冬季锻炼的通知。', '"School year 1991–1992." Beside it, a duty roster and a winter exercise notice.'),
            L('操场上的脚印重重叠叠。这里的每个人，都有一条今天要走的路。', 'Footprints overlap across the playground. Everyone here has somewhere to go today.'),
          ]);
        },
      },
      {
        id: 'girl', name: L('操场那头的她', 'The girl across the playground'), x: 737, y: 245, w: 69, h: 215, walkX: 700, sfx: 'cloth',
        use(g) {
          if (g.flag('courage')) return meet(g);
          const first = !g.flag('hesitated');
          g.set('hesitated'); g.set('girlSeen');
          g.say(first ? [
            L('走近了一点，脚步却自己停了。我该说什么？连自己的名字，都像隔着一层雾。', 'A little closer, my feet stop on their own. What could I say? Even my own name feels hidden behind mist.'),
            L('她朝这边看了一眼。我慌忙移开视线，假装在看篮板。', 'She glances my way. I look away too quickly, pretending to study the backboard.'),
            L('先去找找回家的办法吧。也许找到熟悉的人，我就不会这么无措了。', 'I should find a way home first. Perhaps finding someone familiar will make me feel less lost.'),
          ] : [
            L('我又绕到了这里。明明想开口，却还是低下了头。', 'I find myself here again. I want to speak, yet I lower my eyes.'),
            L(`还有些回家的线索没有问完。笔记里记着：已经走过 ${Q.count(g)} 条路，至少再试试别的。`, `There are still ways home I have not tried. My notes record ${Q.count(g)} finished leads. I should try the others.`),
          ]);
        },
      },
      {
        id: 'hoop', name: L('旧篮球架', 'Old basketball hoop'), x: 835, y: 161, w: 93, h: 244, walkX: 882, sfx: 'metal',
        use(g) {
          g.say([L('篮板边缘掉了漆。风吹过，没有人投球，篮网却轻轻动了一下。', 'Paint peels from the backboard. No one shoots. The net stirs in the wind.')]);
        },
      },
    ],
    update(g, dt) {
      const shot = g.cinematic;
      if (!shot) return;
      shot.time += dt;
      if (shot.stage === 'opening' && shot.time >= 3 && !shot.speaking) {
        shot.speaking = true;
        g.say([
          L('她抬起头。光从她身后的门缝里漫出来。那些忘记的、走失的，忽然都有了方向。', 'She lifts her head. Light spills from the doorway behind her. Everything forgotten, everything lost, suddenly has a direction.'),
          L('一个名字，终于越过漫长的寂静，回到了我嘴边。', 'At last, a name crosses the long silence and returns to my lips.'),
          L('我叫木于丁，你叫什么名字？', 'My name is Mu Yuding. What is your name?'),
          L('我叫于欠。', 'My name is Yu Qian.'),
        ], () => {
          g.set('met'); shot.stage = 'answered'; shot.time = 0;
          AU.play('meeting');
        });
      }
      if (shot.stage !== 'answered') return;
      const last = AFTERGLOW.length - 1;
      if (!shot.dissolving && shot.time >= LINE_AT(last)) { shot.dissolving = true; AU.play('reveal'); AU.dissolve(10); }
      if (shot.time >= LINE_AT(last) + LAST_HOLD && !shot.ending) { shot.ending = true; g.end(true); }
    },
    afterglow: AFTERGLOW,
    draw(c, g) {
      A.winterSky(c, g.time);
      R(c, '#947460', 110, 125, 566, 260); R(c, '#765a4b', 101, 114, 584, 13);
      R(c, '#b19b7c', 116, 196, 553, 6); R(c, '#b19b7c', 116, 280, 553, 6);
      for (let row = 0; row < 3; row++) for (let col = 0; col < 9; col++) {
        const x = 128 + col * 59, y = 143 + row * 84;
        R(c, '#4e6264', x, y, 34, 41); R(c, '#c0bba2', x + 15, y, 3, 41); R(c, '#c0bba2', x, y + 20, 34, 2);
      }
      T(c, '#dbc9a0', '好 好 学 习  ·  天 天 向 上', 389, 107, 24, 'center');
      R(c, '#9e8468', 0, 242, 22, 158); R(c, '#9e8468', 88, 242, 22, 158);
      R(c, '#4a5b51', 5, 215, 94, 29); T(c, '#e1d3b0', '校门', 52, 237, 20, 'center');
      R(c, '#5b5146', 692, 214, 137, 176); R(c, '#a4a188', 704, 224, 112, 165);
      for (const x of [715, 793]) line(c, '#616256', 3, [x, 237, x, 387]);
      line(c, '#666354', 3, [756, 0, 756, 256]);
      poly(c, '#a34939', [756, 57, 811, 77, 756, 96]);
      line(c, '#726858', 8, [917, 393, 917, 137, 891, 104]);
      line(c, '#726858', 5, [917, 194, 874, 160, 853, 115]);
      A.snowGround(c);
      for (let k = 0; k < 3; k++) line(c, '#d2c8b0', 2, [110 + k * 22, 498, 836 - k * 28, 415 + k * 10]);
      R(c, '#71624b', 286, 390, 125, 12); R(c, '#71624b', 291, 359, 115, 10);
      R(c, '#504e42', 296, 403, 8, 24); R(c, '#504e42', 394, 403, 8, 24);
      poly(c, '#d4c6a4', [320, 381, 367, 378, 374, 389, 320, 392]);
      line(c, '#796650', 1, [345, 381, 348, 390]);
      R(c, '#455f56', 437, 247, 113, 114); R(c, '#ccc4a6', 445, 255, 97, 98);
      T(c, '#8a4734', '1991 — 1992', 494, 276, 12, 'center');
      for (let y = 288; y < 344; y += 12) R(c, '#9f9b84', 458, y, 70, 2);
      line(c, '#5e6a62', 6, [876, 403, 876, 193]);
      R(c, '#b7b49c', 844, 163, 76, 52); R(c, '#d8d1b3', 867, 184, 28, 21);
      line(c, '#975b3e', 3, [871, 215, 902, 215]);
      for (let k = 0; k < 4; k++) line(c, '#a7a48b', 1, [874 + k * 8, 216, 879 + k * 4, 235]);
      A.npc(c, 184, 445, { coat: '#646953', hat: '#5d6353' });
      A.npc(c, 590, 393, { coat: '#637a76', scarf: '#a44c3c', scale: 0.51 });
      A.npc(c, 619, 390, { coat: '#8b7664', scarf: '#a44c3c', scale: 0.48 });
      if (g.cinematic) {
        const a = reducedMotion.matches || g.cinematic.stage === 'answered' ? 0.7 : Math.min(0.7, g.cinematic.time / 6);
        const glow = c.createRadialGradient(765, 303, 10, 765, 303, 295);
        glow.addColorStop(0, `rgba(255,239,183,${a})`); glow.addColorStop(1, 'rgba(255,239,183,0)');
        c.fillStyle = glow; c.fillRect(400, 0, 560, 509);
        R(c, `rgba(255,245,204,${a})`, 735, 222, 42, 170);
      }
      A.npc(c, 771, 454, { coat: '#987d83', scarf: '#dfcba9', girl: true, facing: -1, scale: 0.91 });
      if (!g.cinematic) A.routeLabels(c, g, L('大西路', 'Daxi Road'), L('操场深处', 'Across the playground'));
    },
    front(c, g) {
      const shot = g.cinematic;
      if (!shot) return;
      const w = G.scenes.school.glare(g);
      R(c, `rgba(12,10,9,${0.8 * (1 - w)})`, 0, 48, 960, 21);
      R(c, `rgba(12,10,9,${0.8 * (1 - w)})`, 0, 501, 960, 39);
      if (!w) return;
      // A bloom swells from where she stands, then the whole world dissolves into white.
      const bloom = c.createRadialGradient(765, 303, 0, 765, 303, 80 + w * 1300);
      bloom.addColorStop(0, `rgba(255,253,244,${Math.min(1, w * 1.6)})`);
      bloom.addColorStop(1, 'rgba(255,248,230,0)');
      c.fillStyle = bloom; c.fillRect(0, 0, 960, 540);
    },
    glare: g => (g.cinematic && g.cinematic.stage === 'answered' ? ease(Math.min(1, g.cinematic.time / WHITE)) : 0),
    over(c, g) {
      const shot = g.cinematic, w = G.scenes.school.glare(g);
      if (!w) return;
      R(c, `rgba(252,248,238,${Math.pow(w, 1.6)})`, 0, 0, 960, 540);
      AFTERGLOW.forEach((line, i) => {
        const age = shot.time - LINE_AT(i), last = i === AFTERGLOW.length - 1;
        const span = last ? GAP + LAST_HOLD : GAP;
        if (age < 0 || age > span) return;
        const a = Math.min(1, age / FADE, last ? 1 : (span - age) / FADE);
        c.save();
        c.globalAlpha = a;
        if (w < 1) {
          const band = c.createLinearGradient(0, 240, 0, 310);
          band.addColorStop(0, 'rgba(252,248,238,0)');
          band.addColorStop(0.5, `rgba(252,248,238,${0.75 * (1 - w)})`);
          band.addColorStop(1, 'rgba(252,248,238,0)');
          c.fillStyle = band; c.fillRect(0, 240, 960, 70);
        }
        c.shadowColor = 'rgba(255,251,240,0.95)'; c.shadowBlur = 14;
        const size = last ? 40 : G.lang === 'zh' ? 25 : 22;
        T(c, last ? '#4a3a26' : '#5d4a32', G.t(line), 480, last ? 285 : 280 + (reducedMotion.matches ? 0 : (1 - a) * 6), size, 'center');
        c.restore();
      });
    },
  };
})();
