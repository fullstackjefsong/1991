(function () {
  const { rect: R, poly, circ, line, text: T } = A;
  const L = G.L, Q = G.world;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // After her answer: no more names. Lines surface one by one inside a slow whiteout.
  const AFTERGLOW = [
    L('光，从她身后慢慢漫过来。漫过操场，漫过校门，漫过整个冬天。', 'Light spreads from behind her. Over the playground, the gate, the whole winter.'),
    L('我一直以为，自己在找回家的路。', 'All this time, I thought I was looking for the way home.'),
    L('原来我找的，从来不是一个地方。', 'But what I was looking for was never a place.'),
    L('是一段还来不及懂得，就已经失去的年少。', 'It was a youth lost before I could understand it.'),
    L('就让我用无声的声音，歌唱你的名字。', 'Let me sing your name in a voice without sound.'),
    L('那时的雪，那时的你，那时还不知道告别的我。', 'The snow of then, you as you were then, and the boy who did not yet know goodbye.'),
    L('光越来越亮，她的身影也越来越淡。', 'The light grows brighter. Her figure grows fainter.'),
    L('我是风，你是柳絮。', 'I am the wind; you are the willow catkins.'),
    L('有些冬天，只能这样再看一眼。', 'Some winters can only be seen again like this, once.'),
  ];
  const FIRST = 3, GAP = 5, FADE = 1.4, WHITE = 16, LAST_HOLD = 7;
  const LINE_AT = i => FIRST + i * GAP;
  const ease = x => x * x * (3 - 2 * x);
  const BEACH = 8;
  let kidsPlay = 0, speakerAt = 24, amb = null;
  const meeting = g => g.cinematic && (g.cinematic.stage === 'opening' || g.cinematic.stage === 'answered');

  function meet(g) {
    g.say([
      L('雪又下起来了。我穿过操场，走向她。', 'It has started snowing again. I cross the playground toward her.'),
      ...G.verses.blackdot.lines,
      gg => gg.addVerse(gg, 'blackdot'),
      L('这一次，我没有转身走开。', 'This time, I do not turn away.'),
      L('如果整个世界都不认识我，至少，我想在雪停之前，问一问她的名字。', 'If nobody in this world knows me, I still want to ask her name before the snow stops.'),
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
      speakerAt = 24; amb = null;
      if (g.flag('schoolVisited')) return;
      g.set('schoolVisited');
      g.say([
        L('校门后面是安静的操场。砖楼、旧篮板、冬天光秃秃的树。像来过，又像从来没来过。', 'Beyond the gate, a quiet playground. Brick buildings, old backboards, bare winter trees. Familiar, and somehow not.'),
        L('操场那头，有个与我年纪相仿的女孩。她站在冬天的光里，像一张没洗出来的旧照片。我不由自主地想往那边走。', 'Across the playground stands a girl about my age. In the winter light, she looks like an old photograph never developed. Without knowing why, I want to walk toward her.'),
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
            g.flag('identityRemembered')
              ? L('师傅：“想起来了就好。天冷，别在风口站着。”', 'Caretaker: "Good that you remember now. It is cold. Stay out of the wind."')
              : L('师傅：“想起来就说一声。不着急，操场上走走也行。”', 'Caretaker: "Tell me if you remember. No hurry. Take a walk around the playground."'),
          ]);
          g.set('registerStarted');
          const lines = [
            g.flag('identityRemembered')
              ? L('师傅问我找谁。我报上自己的名字，却解释不清想找哪一年的人。', 'He asks who I am looking for. I can give him my name now, but cannot explain which year the people I seek belong to.')
              : L('师傅问我找谁。我张了张嘴，竟然说不出自己的名字。', 'He asks who I am looking for. I open my mouth. Somehow, I cannot even say my own name.'),
            L('师傅：“长椅上有本登记簿。看看年份、熟人，也许能想起来。”', 'Caretaker: "There is a register on the bench. Look at the dates and names. Something might come back."'),
          ];
          if (g.flag('registerRead')) {
            lines.push(L('我告诉他，簿里没有属于我的那一页。他轻轻叹了口气。', 'I tell him there is no page in it that belongs to me. He sighs softly.'));
            g.say(lines, () => Q.complete(g, 'register'));
          } else g.say(lines);
        },
      },
      {
        id: 'register', name: L('长椅上的登记簿', 'Register on the bench'), x: 289, y: 343, w: 85, h: 76, walkX: 337, sfx: 'paper',
        use(g) {
          g.set('registerRead');
          g.say([
            L('登记簿的最后一页写着1991年。纸上的墨迹很新，后面的年份还是空白。', 'The last written page says 1991. The ink is fresh. The years beyond it are still blank.'),
            L('我一页页翻过去，想找到一段属于自己的日常。可那些记忆里的年份，还没有发生。', 'I turn the pages, searching for a piece of my own everyday life. The years I remember have not happened yet.'),
            g.flag('registerStarted')
              ? L('不是漏掉了我的名字。是属于我的那一页，还根本不存在。', 'My name was not left out. The page that belongs to me does not exist yet.')
              : L('也许该问问校门边的值班师傅。', 'Perhaps I should ask the caretaker by the gate.'),
            ...(g.flag('registerStarted') ? [...G.verses.concept.lines, gg => gg.addVerse(gg, 'concept')] : []),
          ], () => { if (g.flag('registerStarted')) Q.complete(g, 'register'); });
        },
      },
      {
        id: 'schoolbook', name: L('包着旧挂历的课本', 'Textbook in an old calendar cover'), x: 376, y: 373, w: 35, h: 27, walkX: 393, sfx: 'paper',
        use(g) {
          g.say([
            L('长椅上还有一本课本，用旧挂历的背面包了书皮。四个角折得很齐，封面一笔一画写着“语文”。', 'A textbook lies on the bench, covered with the reverse of an old calendar page. Four neatly folded corners; "Chinese" written carefully on the front.'),
            L('翘起的折边里，藏着半片去年的山水。外面是新学期，里面还是旧日子。', 'Under a lifted fold, half of last year\'s landscape is hidden. A new school term outside; old days underneath.'),
            L('我把那一角压平。这个动作，也像是手比我先记起来的。', 'I smooth the corner down. Another small gesture my hands remember before I do.'),
          ]);
        },
      },
      {
        id: 'bell', name: L('墙上的铜手摇铃', 'Brass hand bell on the wall'), x: 220, y: 222, w: 28, h: 56, walkX: 234, sfx: 'bell',
        use(g) {
          g.say([
            L('传达室门边的钉子上，挂着一只铜手摇铃。木柄磨得发亮，铃口有一圈黑印。', 'A brass hand bell hangs from a nail by the gatehouse door. Its wooden handle is worn smooth; there is a dark ring around its mouth.'),
            L('上课铃还没响。', 'The bell for class has not rung yet.'),
            L('我差点以为它一响，我就该跑回哪间教室去。', 'For a moment I half expect it to ring, and to have to run back to some classroom.'),
          ]);
        },
      },
      {
        id: 'speaker', name: L('旗杆上的大喇叭', 'Loudspeakers on the flagpole'), x: 728, y: 96, w: 58, h: 52, walkX: 740, sfx: 'speaker',
        use(g) {
          g.say([
            L('旗杆上绑着两只铁皮大喇叭，一只朝着操场，一只朝着教学楼。', 'Two tin horn speakers are strapped to the flagpole, one facing the playground, one facing the classrooms.'),
            L('喇叭里沙沙响了一阵，漏出几小节进行曲，又断了。', 'They crackle for a while, let a few bars of a march leak out, then fall silent.'),
            L('早操、眼保健操、放学，一天的时间，都是从这里喊出来的。', 'Morning exercises, eye exercises, the end of the day: every hour here is announced from up there.'),
          ]);
        },
      },
      {
        id: 'notice', name: L('操场边的黑板报', 'Chalk blackboard by the playground'), x: 438, y: 249, w: 112, h: 111, walkX: 490, sfx: 'paper',
        use(g) {
          g.say([
            L('一块黑板，用粉笔一笔一笔写着大字：“讲卫生 爱劳动”。边上画着粉笔花边。', 'A blackboard, hand-lettered stroke by stroke in chalk: "Keep clean · Love labor." A chalk border runs around the edge.'),
            L('下面一行小字：“1991—1992学年度 值日安排”，还有冬季锻炼的通知。没有一个字是印的。', 'Below, in smaller chalk: "School year 1991–1992 · duty roster", and a winter exercise notice. Not one word is printed.'),
            L('操场上的脚印重重叠叠。这里的每个人，都有一条今天要走的路。', 'Footprints overlap across the playground. Everyone here has somewhere to go today.'),
          ]);
        },
      },
      {
        id: 'girl', name: L('操场那头的她', 'The girl across the playground'), x: 737, y: 245, w: 69, h: 215, walkX: 700, sfx: 'cloth',
        use(g) {
          if (g.flag('courage') && (Q.ready(g) || g.flag('met') || g.flag('finished'))) return meet(g);
          const first = !g.flag('hesitated');
          g.set('hesitated'); g.set('girlSeen');
          g.say(first ? [
            g.flag('identityRemembered')
              ? L('名字已经记起，脚步却还是停了。像有一场没赴完的约，把一句问候留在别处。', 'I remember my name, yet my feet stop. An unfinished meeting seems to have left my greeting somewhere else.')
              : L('走近了一点，脚步却自己停了。我该说什么？连自己的名字，都像隔着一层雾。', 'A little closer, my feet stop on their own. What could I say? Even my own name feels hidden behind mist.'),
            L('她朝这边看了一眼。我慌忙移开视线，假装在看篮板。', 'She glances my way. I look away too quickly, pretending to study the backboard.'),
            !g.flag('quest_tower')
              ? L('彩电塔下，好像也曾这样等过一个人。菜行右边那条路……我得去走一趟。', 'Beneath the TV Tower, I seem to have waited for someone like this. The road to the right of the market... I need to follow it.')
              : L('先去找找回家的办法吧。也许找到熟悉的人，我就不会这么无措了。', 'I should find a way home first. Perhaps finding someone familiar will make me feel less lost.'),
          ] : [
            L('我又绕到了这里。明明想开口，却还是低下了头。', 'I find myself here again. I want to speak, yet I lower my eyes.'),
            ...G.verses.waiting.lines,
            gg => gg.addVerse(gg, 'waiting'),
            !g.flag('quest_tower')
              ? Q.towerHint(g)
              : L(`别的线索完成了 ${Q.outdoorCount(g)}/${Q.outdoorRequired} 条。笔记里还有没走完的路。`, `Other leads: ${Q.outdoorCount(g)}/${Q.outdoorRequired}. The notebook still holds unfinished roads.`),
          ]);
        },
      },
      {
        id: 'kids', name: L('玩木头人的孩子', 'Children playing statues'), x: 560, y: 320, w: 82, h: 85, walkX: 600, sfx: 'talk',
        use(g) {
          g.say([
            L('两个孩子在玩“一二三，木头人”。我一迈步，他们就僵住；我一停下，他们又跑起来。', 'Two children are playing "one, two, three, statues". When I move, they freeze; when I stop, they run again.'),
            L('扎小辫的那个冲同伴喊，声音在空操场上回荡：', 'The one with pigtails shouts to her friend, her voice echoing across the empty playground:'),
            ...G.verses.kids.lines,
            L('他们笑着定住了。好像整个操场，连同这个冬天，都跟着一动不动。', 'They freeze, laughing. As though the whole playground, the whole winter, holds still with them.'),
            gg => gg.addVerse(gg, 'kids'),
          ]);
        },
      },
      {
        id: 'snowbed', name: L('没人踩过的积雪', 'Untouched snow'), x: 92, y: 446, w: 54, h: 54, walkX: 120, sfx: 'cloth',
        use(g) {
          if (g.flag('beachSeen')) return g.say([L('雪地上留着一个人形的印子。是我刚才躺过的地方。', 'A body-shaped hollow in the snow. Where I lay down a little while ago.')]);
          g.say([
            L('墙角有一片积雪，平平整整，一个脚印也没有。', 'In the corner by the wall lies a patch of snow, smooth and unmarked.'),
            L('我没能说服自己走开。我躺了下去，闭上了眼睛。', 'I cannot talk myself into walking past. I lie down and close my eyes.'),
          ], () => {
            g.player.target = null; g.player.action = null; g.keys = {};
            g.cinematic = { stage: 'beach', time: 0 };
          });
        },
      },
      {
        id: 'fort', name: L('雪堆的城堡', 'Snow fort'), x: 638, y: 400, w: 58, h: 44, walkX: 655, sfx: 'cloth',
        use(g) {
          g.say([
            L('孩子们用雪砌了一座小城堡，城墙上插着一根冰棍棍当旗杆。', 'The children have built a little snow castle, with a popsicle stick for a flagpole.'),
            L('太阳一出来，它就会一点一点塌下去。他们好像一点也不在乎。', 'When the sun comes out it will slump, bit by bit. They do not seem to mind at all.'),
            ...G.verses.fort.lines,
            gg => gg.addVerse(gg, 'fort'),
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
      if (!g.player.walking) kidsPlay += dt;
      if (amb) amb.t -= dt;
      // Now and then the horn speakers leak a few bars, until she becomes the only thing on his mind.
      if (!g.cinematic && !g.flag('courage') && !(g.queue && g.queue.length) && (speakerAt -= dt) <= 0) {
        speakerAt = 55; AU.play('speaker');
        if (!g.flag('ambientSpeaker')) {
          g.set('ambientSpeaker');
          amb = { text: L('旗杆上的大喇叭沙沙响起，漏出几小节进行曲，又断了。', 'The horn speakers on the flagpole crackle, leak a few bars of a march, then cut out.'), t: 7, total: 7 };
        }
      }
      const shot = g.cinematic;
      if (!shot) return;
      shot.time += dt;
      if (shot.stage === 'beach') {
        if (shot.time >= BEACH && !shot.done) {
          shot.done = true; g.cinematic = null; g.set('beachSeen'); g.moment(g, 'beach');
        }
        return;
      }
      if (shot.stage === 'opening' && shot.time >= 3 && !shot.speaking) {
        shot.speaking = true;
        g.say([
          L('她抬起头。光从她身后的门缝里漫出来。她离我很近，却像隔着许多年的玻璃。', 'She lifts her head. Light spills from the doorway behind her. She is close, yet seems to stand behind many years of glass.'),
          L('我已经想起自己是谁。可走到她面前，才发现最想不起的，是那时候的自己。', 'I remember who I am now. Yet before her, what I cannot recall is who I was then.'),
          L('她看着我，好像也努力想起什么，又像只是被一个陌生人叫住。', 'She looks at me as though trying to remember something, or as though she has only been stopped by a stranger.'),
          L('她停了一下。嘴边呼出的白气，很快就散了。', 'She pauses. Her breath turns white, then is gone.'),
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
      poly(c, '#d9cfb4', [378, 382, 402, 380, 409, 391, 383, 395]);
      line(c, '#a9987a', 1, [380, 384, 403, 383, 407, 390]);
      T(c, '#665d50', '语文', 392, 390, 6, 'center');
      R(c, '#455f56', 437, 247, 113, 114); R(c, '#26392f', 445, 255, 97, 98);
      c.save(); c.strokeStyle = 'rgba(232,230,218,0.6)'; c.lineWidth = 1; c.setLineDash([2, 3]); c.strokeRect(449, 259, 89, 90); c.restore();
      T(c, '#ece9dc', '讲卫生  爱劳动', 494, 282, 13, 'center');
      T(c, '#d9c6a0', '1991 — 1992', 494, 300, 9, 'center');
      for (let y = 312; y < 344; y += 9) R(c, 'rgba(225,222,206,0.45)', 458, y, 66 - (y % 2) * 14, 1.5);
      // brass hand bell on a nail
      line(c, '#4a3e2e', 2, [234, 226, 234, 236]);
      R(c, '#6b4a2e', 231, 236, 6, 14);
      poly(c, '#b8903e', [226, 266, 242, 266, 239, 250, 229, 250]);
      A.ell(c, '#8a6a2c', 234, 266, 8, 2.5);
      // horn loudspeakers strapped to the flagpole
      for (const s of [-1, 1]) poly(c, '#7d8078', [756, 118, 756 + s * 6, 112, 756 + s * 26, 102, 756 + s * 26, 134, 756 + s * 6, 124]);
      R(c, '#5c5e58', 752, 110, 8, 16);
      line(c, '#5e6a62', 6, [876, 403, 876, 193]);
      R(c, '#b7b49c', 844, 163, 76, 52); R(c, '#d8d1b3', 867, 184, 28, 21);
      line(c, '#975b3e', 3, [871, 215, 902, 215]);
      for (let k = 0; k < 4; k++) line(c, '#a7a48b', 1, [874 + k * 8, 216, 879 + k * 4, 235]);
      A.npc(c, 184, 445, { coat: '#646953', hat: '#5d6353' });
      const run = reducedMotion.matches ? 0 : Math.sin(kidsPlay * 1.4) * 22;
      A.npc(c, 590 + run, 393, { coat: '#637a76', scarf: '#a44c3c', scale: 0.51, facing: Math.cos(kidsPlay * 1.4) < 0 ? -1 : 1 });
      A.npc(c, 619 - run * 0.7, 390, { coat: '#8b7664', scarf: '#a44c3c', girl: true, scale: 0.48, facing: -1 });
      A.ell(c, '#f3f0e6', 120, 480, 28, 8);
      if (g.flag('beachSeen')) A.ell(c, '#ddd8c8', 120, 480, 18, 4);
      // snow fort
      for (let k = 0; k < 4; k++) R(c, '#eeeadf', 642 + k * 13, 418, 11, 20);
      for (let k = 0; k < 3; k++) R(c, '#e2ddcf', 648 + k * 13, 406, 9, 12);
      line(c, '#9c7a4a', 2, [668, 406, 668, 390]); poly(c, '#b8392f', [668, 390, 678, 394, 668, 398]);
      if (meeting(g)) {
        const a = reducedMotion.matches || g.cinematic.stage === 'answered' ? 0.7 : Math.min(0.7, g.cinematic.time / 6);
        const glow = c.createRadialGradient(765, 303, 10, 765, 303, 295);
        glow.addColorStop(0, `rgba(255,239,183,${a})`); glow.addColorStop(1, 'rgba(255,239,183,0)');
        c.fillStyle = glow; c.fillRect(400, 0, 560, 509);
        R(c, `rgba(255,245,204,${a})`, 735, 222, 42, 170);
      }
      A.npc(c, 771, 454, { coat: '#987d83', scarf: '#dfcba9', girl: true, facing: -1, scale: 0.91 });
      if (!g.cinematic) A.routeLabels(c, g, L('大西路', 'Daxi Road'), null);
    },
    front(c, g) {
      const shot = g.cinematic;
      if (!shot) A.ambient(c, g, amb);
      if (!meeting(g)) return;
      A.snowfall(c, g.time, 45 + Math.round(G.scenes.school.glare(g) * 60), 0.7);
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
      if (shot && shot.stage === 'beach') {
        // Eyes closed in the snow: a silver beach surfaces, then fades back.
        const a = Math.max(0, Math.min(1, shot.time / 1.8, (BEACH - shot.time) / 1.8));
        c.save(); c.globalAlpha = a;
        const sky = c.createLinearGradient(0, 0, 0, 300);
        sky.addColorStop(0, '#9aa4ae'); sky.addColorStop(1, '#e6e8e6');
        c.fillStyle = sky; c.fillRect(0, 0, 960, 300);
        R(c, '#8796a2', 0, 260, 960, 70);
        for (let k = 0; k < 6; k++) {
          const y = 272 + k * 10, s = reducedMotion.matches ? 0 : Math.sin(g.time * 0.8 + k) * 30;
          line(c, 'rgba(236,240,242,0.55)', 1.5, [80 + s + k * 40, y, 400 + s + k * 30, y]);
          line(c, 'rgba(236,240,242,0.4)', 1.5, [520 - s, y + 4, 880 - s - k * 20, y + 4]);
        }
        const sand = c.createLinearGradient(0, 320, 0, 540);
        sand.addColorStop(0, '#d4d6d2'); sand.addColorStop(1, '#b6b9b8');
        c.fillStyle = sand; c.fillRect(0, 320, 960, 220);
        line(c, 'rgba(248,250,250,0.8)', 2, [0, 324, 240, 330, 520, 322, 960, 328]);
        c.restore();
        return;
      }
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
