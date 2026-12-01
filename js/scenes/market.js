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
    exits: { left: { to: 'street', x: 895 } },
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
      A.npc(c, 882, 400, { coat: '#7c7965', hat: '#655f50', scale: 0.6 });
      if (g.state.flags.phoneLocation === 'market') A.npc(c, 828, 451, { coat: '#4b3830', scarf: '#9a8457', phone: true });
      R(c, 'rgba(57,46,26,0.12)', 0, 0, 960, 540);
      A.routeLabels(c, g, L('大西路', 'Daxi Road'), null);
    },
  };
})();
