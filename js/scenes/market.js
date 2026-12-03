(function () {
  const { rect: R, poly, circ, ell, line, text: T } = A;
  const L = G.L, Q = G.world;

  function stall(c, x, title, color) {
    R(c, '#7b7770', x, 175, 183, 15);
    poly(c, color, [x - 6, 189, x + 191, 189, x + 178, 232, x + 7, 232]);
    R(c, '#d7cbaa', x + 24, 152, 135, 32); T(c, '#5b503f', title, x + 91, 175, 23, 'center');
    R(c, '#77644c', x, 362, 185, 71); R(c, '#a08d6b', x - 5, 349, 195, 17);
    for (let k = 0; k < 5; k++) line(c, '#6d6658', 2, [x + 5 + k * 40, 232, x + 5 + k * 40, 349]);
  }

  G.scenes.market = {
    name: L('大西菜行 · 暖棚里的冬天', 'Daxi Market · winter under one roof'),
    floorY: 470, minX: 28, maxX: 932,
    exits: { left: { to: 'street', x: 895 }, right: { to: 'tower', x: 90 } },
    onEnter(g) {
      if (g.flag('marketVisited')) return;
      g.set('marketVisited');
      g.say([
        L('进了封闭的菜行，冷风一下子小了。秤砣碰着铁盘，网兜擦着棉袄，人声贴得很近。', 'Inside the covered market, the wind drops away. Scale weights clink; mesh bags brush padded coats. Voices crowd close.'),
        L('熟悉得像一段记忆。可没有人叫我的名字。', 'As familiar as a memory. Yet nobody calls my name.'),
      ]);
    },
    hotspots: [
      {
        id: 'towerRoad', name: L('去彩电塔、青年公园', 'Toward the TV Tower and Youth Park'), x: 822, y: 150, w: 138, h: 40, walkX: 932, sfx: null,
        use: g => g.goto('tower', 90),
      },
      {
        id: 'exit', name: L('回到大西路', 'Back to Daxi Road'), x: 0, y: 240, w: 70, h: 261, walkX: 28, sfx: null,
        use: g => g.goto('street', 895),
      },
      {
        id: 'regular', name: L('提网兜的阿姨', 'Woman with a mesh shopping bag'), x: 264, y: 250, w: 66, h: 203, walkX: 267, sfx: 'talk',
        use(g) {
          if (g.flag('quest_neighbors')) return g.say([L('阿姨：“往后常来，这一片熟人多。慢慢就认识了。”', 'Woman: "Come by again. Lots of neighbors here. You will get to know people."')]);
          if (!g.flag('neighborsStarted')) {
            g.set('neighborsStarted');
            return g.say([
              L('我问起记忆里常来这里买菜的几个人。阿姨一个名字也没听过。', 'I ask after the people I remember shopping here. She has never heard any of their names.'),
              L('阿姨：“卖豆腐的在这儿好多年了。问问他，兴许他认得。”', 'Woman: "The tofu seller has been here for years. Ask him. Perhaps he knows."'),
            ]);
          }
          if (!g.flag('askedTofu')) return g.say([L('阿姨指着右边冒热气的豆腐摊：“就是那位，围着白围裙的。”', 'She points right, toward the steaming tofu stall. "That man, in the white apron."')]);
          g.say([
            L('我把豆腐大叔的话告诉她。她替我想了很久，还是摇头。', 'I tell her what the tofu seller said. She thinks for a long time, then shakes her head.'),
            L('阿姨：“别急，找人总要慢慢来。”她把网兜拢在手里，给我让出一点暖和的位置。', 'Woman: "Do not rush. Finding people takes time." She gathers her bag and makes space for me out of the draft.'),
            L('他们都这么热心。可我的那些熟人，在这里像是从没有存在过。', 'They are so kind. But the people I know seem never to have existed here.'),
          ], () => Q.complete(g, 'neighbors'));
        },
      },
      {
        id: 'tofu', name: L('卖豆腐的大叔', 'Tofu seller'), x: 453, y: 238, w: 70, h: 113, walkX: 470, sfx: 'talk',
        use(g) {
          if (!g.flag('neighborsStarted')) return g.say([
            L('大叔：“热豆腐，刚出锅的。天冷，靠摊边暖和暖和。”', 'Seller: "Fresh hot tofu. Cold out there. Warm yourself by the stall."'),
            L('旁边提网兜的阿姨朝我笑了笑。', 'The woman with the mesh bag beside me gives me a little smile.'),
          ]);
          g.set('askedTofu');
          g.say([
            L('我把那些名字又说了一遍，连熟悉的店铺也说了。他认真听完，一个也不认得。', 'I repeat the names, even the shops I remember. He listens carefully. Not one sounds familiar.'),
            L('大叔：“我天天在这儿。你说的那几家店，这条街上还真没有。”', 'Seller: "I am here every day. Those shops you mentioned are not on this street."'),
            L('回去跟阿姨说一声吧。别让她还替我惦记着。', 'I should tell the woman. She must still be thinking about it.'),
          ]);
        },
      },
      {
        id: 'grocer', name: L('卖菜师傅', 'Vegetable seller'), x: 650, y: 240, w: 60, h: 110, walkX: 658, sfx: 'talk',
        use(g) {
          g.say([
            L('师傅：“大白菜得挑瓷实的。搁楼道里，能吃一冬天。”', 'Seller: "Choose a firm cabbage. Store it in the stairwell. It will last the winter."'),
            L('我下意识找付款码，只看见一个装零钱的饼干铁盒。', 'I instinctively look for a payment QR code. There is only a biscuit tin full of change.'),
            L('师傅：“这菜行八六年盖上棚，冬天可比从前强多了。”', 'Seller: "They roofed over this market in eighty-six. Winters are much easier now."'),
          ]);
        },
      },
      Q.phoneHotspot('market', 828),
      {
        id: 'granny', name: L('推小车的老奶奶', 'Grandmother with a handcart'), x: 862, y: 290, w: 52, h: 118, walkX: 885, sfx: 'talk',
        use(g) {
          g.say([
            L('老奶奶的小推车上捆着三颗大白菜，她挑得很仔细，一颗一颗掂量。', 'A grandmother has three cabbages tied to her little handcart. She chose each one carefully, weighing it in her hands.'),
            L('奶奶：“买晚了就挑不到好菜心。我家今年买了三百斤，阳台都码满了。”', 'Grandmother: "Come late and you won\'t get good hearts. We bought three hundred jin this year. The balcony is full."'),
            L('三百斤。在我记得的冬天，白菜是一颗一颗买的。', 'Three hundred jin. In the winters I remember, cabbage was bought one head at a time.'),
            gg => Q.cabbage(gg, 'granny'),
          ]);
        },
      },
      {
        id: 'queue', name: L('买冬储菜的长队', 'Queue for winter cabbage'), x: 712, y: 330, w: 84, h: 125, walkX: 745, sfx: 'cloth',
        use(g) {
          if (g.flag('queueSmile')) return g.say([L('队伍慢慢往前挪。那个扎红头绳的小女孩，已经不在队里了。', 'The queue inches forward. The little girl with the red hair-tie is no longer in it.')]);
          g.say([
            L('我排进买冬储菜的长队。门帘缝里钻进冷风，前面的人一动不动。', 'I join the long queue for winter cabbage. Cold air slips through the door curtain. Nobody ahead of me moves.'),
            L('什么都不对。我不该在这里。心里烦得想大喊一声。', 'Nothing is right. I should not be here. I want to shout.'),
            L('前面一个扎着红头绳的小女孩回过头，冲我笑了一下。', 'A little girl ahead of me, red ribbon in her hair, turns around and smiles at me.'),
            L('只有一秒钟。她又转回去，拉住了妈妈的衣角。', 'Just for a second. Then she turns back and takes hold of her mother\'s coat.'),
          ], () => { g.set('queueSmile'); g.moment(g, 'queue'); });
        },
      },
      {
        id: 'fish', name: L('铝盆里的活鱼', 'Live fish in a basin'), x: 566, y: 418, w: 78, h: 44, walkX: 605, sfx: 'ceramic',
        use(g) {
          g.say([
            L('一只大铝盆里养着活鲫鱼，水面冒着白气。鱼贴着盆边，一圈一圈地游。', 'Live crucian carp in a big aluminium basin, steam rising from the water. They circle the rim, round and round.'),
            ...G.verses.fish.lines,
            gg => gg.addVerse(gg, 'fish'),
          ]);
        },
      },
      {
        id: 'record', name: L('地摊上的旧唱片', 'Old record on a junk blanket'), x: 76, y: 426, w: 76, h: 42, walkX: 112, sfx: 'paper',
        use(g) {
          g.say([
            L('门口铺着一块旧床单：缺了针的座钟、几本小人书，还有一张封套磨白了的旧唱片。', 'An old bedsheet by the entrance: a clock missing a hand, a few picture-story books, and a record in a sleeve worn white.'),
            L('摊主：“喜欢就拿去吧。现在都听磁带了，这玩意儿没人要。”', 'Vendor: "Take it if you like. Everyone plays cassettes now. Nobody wants these."'),
            L('我把它拿在手里。可这条街上，大概找不到一台能放它的留声机。', 'I hold it. There is probably no phonograph anywhere on this street to play it.'),
            ...G.verses.record.lines,
            gg => gg.addVerse(gg, 'record'),
          ]);
        },
      },
      {
        id: 'scale', name: L('杆秤与算盘', 'Steelyard and abacus'), x: 121, y: 309, w: 92, h: 56, walkX: 150, sfx: 'metal',
        use(g) {
          g.say([
            L('杆秤的星点磨得发亮。算盘拨得很快，账目记在一张旧纸上。', 'The marks on the steelyard are polished bright. Abacus beads fly; sums go onto a scrap of paper.'),
            L('每件东西都在正常地运转。只有我，不属于这里的日常。', 'Everything here works as it should. Only I do not belong to its everyday life.'),
          ]);
        },
      },
    ],
    draw(c, g) {
      R(c, '#5d6969', 0, 0, 960, 540);
      R(c, '#9a9c8b', 0, 96, 960, 310);
      poly(c, '#c2bfa8', [0, 0, 960, 0, 960, 88, 0, 88]);
      for (let x = -100; x < 1100; x += 150) {
        line(c, '#4e605c', 8, [480, 10, x, 148]);
        line(c, '#5e7069', 5, [x, 78, x + 100, 147]);
      }
      R(c, '#a9b5b2', 0, 81, 960, 30);
      for (let x = 25; x < 960; x += 70) R(c, '#656f68', x, 81, 5, 30);
      R(c, '#963f32', 250, 116, 460, 28);
      T(c, '#e8d4a9', '大 西 菜 行  ·  便 民 利 民', 480, 137, 21, 'center');
      R(c, '#c1c4b8', 0, 219, 72, 203);
      T(c, '#ede7cb', '出', 33, 259, 25, 'center'); T(c, '#ede7cb', '口', 33, 291, 25, 'center');
      R(c, '#908c79', 0, 405, 960, 135);
      for (let x = 0; x < 1000; x += 80) line(c, '#7b7b6c', 1, [x, 405, x - 80, 540]);
      stall(c, 104, '粮 油', '#817f60');
      stall(c, 394, '热 豆 腐', '#9d8d69');
      stall(c, 609, '冬 储 菜', '#6e8370');
      A.npc(c, 177, 402, { coat: '#6f6a58', apron: true, scale: 0.72 });
      A.npc(c, 486, 405, { coat: '#697064', apron: true, hat: '#c4bfa7', scale: 0.79 });
      A.npc(c, 681, 406, { coat: '#6c6958', apron: true, scale: 0.77 });
      for (const x of [104, 394, 609]) {
        R(c, '#77644c', x, 362, 185, 71); R(c, '#a08d6b', x - 5, 349, 195, 17);
      }
      for (let k = 0; k < 5; k++) R(c, '#e6d9b2', 408 + k * 31, 325, 26, 22);
      for (let k = 0; k < 8; k++) ell(c, k % 2 ? '#a4b779' : '#879b67', 625 + k * 20, 337 - k % 3 * 9, 14, 11);
      line(c, '#4a524b', 2, [146, 275, 146, 330, 130, 339, 176, 339, 161, 330, 146, 330]);
      R(c, '#473e2b', 180, 341, 29, 11);
      for (let k = 0; k < 7; k++) circ(c, '#a6956b', 182 + k * 3.5, 346, 1.5);
      for (let k = 0; k < 6; k++) {
        const p = (g.time * 0.14 + k / 6) % 1;
        c.save(); c.globalAlpha = (1 - p) * 0.23;
        ell(c, '#e7e1cc', 470 + Math.sin(p * 4) * 15, 322 - p * 90, 8 + p * 15, 8 + p * 20); c.restore();
      }
      A.npc(c, 298, 451, { coat: '#765f6b', hat: '#826b72', scarf: '#b7a08a' });
      line(c, '#b7a58d', 2, [318, 364, 335, 409, 311, 414, 318, 364]);
      for (let k = 0; k < 4; k++) line(c, '#a29379', 1, [313, 390 + k * 6, 330, 387 + k * 6]);
      A.npc(c, 886, 402, { coat: '#6e5a55', hat: '#8a6e5e', scarf: '#a07a64', scale: 0.6 });
      R(c, '#5a5248', 900, 380, 28, 4); A.circ(c, '#2e2c28', 904, 388, 4); A.circ(c, '#2e2c28', 924, 388, 4);
      for (let k = 0; k < 3; k++) ell(c, k % 2 ? '#c9d1a4' : '#9fb27a', 906 + k * 8, 374 - (k % 2) * 6, 7, 6);
      A.npc(c, 724, 440, { coat: '#5f5a50', hat: '#4f5048', scale: 0.62 });
      A.npc(c, 752, 440, { coat: '#7a5a52', scarf: '#8f7a62', scale: 0.6 });
      if (!g.flag('queueSmile')) {
        A.npc(c, 778, 446, { coat: '#8a6f6a', scarf: '#dfcba9', girl: true, facing: -1, scale: 0.42 });
        A.circ(c, '#b8392f', 772, 362, 2.5);
      }
      // aluminium basin of live fish
      A.ell(c, '#8d9393', 605, 446, 36, 13); A.ell(c, '#4d6870', 605, 444, 31, 9);
      for (let k = 0; k < 3; k++) {
        const a = g.time * 0.9 + k * 2.1;
        A.ell(c, '#a7a17e', 605 + Math.cos(a) * 20, 444 + Math.sin(a) * 5, 6, 2.2);
      }
      // junk blanket: clock, picture books, an old record
      poly(c, '#7d6e8a', [74, 468, 150, 468, 144, 440, 82, 440]);
      circ(c, '#1d1b1b', 98, 452, 10); circ(c, '#a64a3a', 98, 452, 3);
      R(c, '#b8a27a', 114, 444, 14, 10); R(c, '#c8b890', 118, 452, 14, 10);
      R(c, '#6d5a42', 134, 440, 10, 16); circ(c, '#ddd2b5', 139, 446, 3.5);
      if (g.state.flags.phoneLocation === 'market') A.npc(c, 828, 451, { coat: '#4b3830', scarf: '#9a8457', phone: true });
      R(c, 'rgba(57,46,26,0.12)', 0, 0, 960, 540);
      R(c, '#5e7065', 822, 158, 138, 29);
      T(c, '#e3d8b8', '彩电塔 · 青年公园 →', 891, 178, 13, 'center');
      A.routeLabels(c, g, L('大西路', 'Daxi Road'), L('彩电塔 · 青年公园', 'TV Tower · Youth Park'));
    },
  };
})();
