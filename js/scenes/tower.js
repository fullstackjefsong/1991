(function () {
  const { rect: R, poly, ell, line, text: T } = A;
  const L = G.L, Q = G.world;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const searches = ['towerFoot', 'towerBench', 'towerCanal'];
  let ambientAt = 18, ambient = null;

  function searched(g, id) {
    g.set(id);
    if (!g.flag('towerSearched') && searches.every(key => g.flag(key))) {
      g.set('towerSearched');
      g.addClue('towerEmpty', L('塔脚、长椅、河边，我都走到了。没有人等我。售票窗还亮着灯，也许再高一点，就能认出那条一起走过的路。', 'The tower foot, the bench, the canal: I walked to each. Nobody was waiting. The ticket window is still lit. Perhaps from higher up I can recognize the path we walked together.'));
    }
  }

  function tree(c, x, y, scale) {
    c.save(); c.translate(x, y); c.scale(scale, scale);
    line(c, '#4d504a', 7, [0, 0, -4, -110, 3, -211]);
    line(c, '#4d504a', 3, [-3, -87, -42, -144, -54, -194]);
    line(c, '#4d504a', 3, [-2, -126, 35, -164, 49, -208]);
    line(c, '#4d504a', 2, [-36, -136, -65, -151, -77, -181]);
    line(c, '#4d504a', 2, [25, -155, 25, -195]);
    c.restore();
  }

  G.scenes.tower = {
    name: L('彩电塔 · 青年公园', 'TV Tower · Youth Park'),
    floorY: 470, minX: 28, maxX: 932,
    exits: { left: { to: 'market', x: 890 } },
    onEnter(g) {
      ambientAt = 18; ambient = null;
      if (g.flag('towerVisited')) return;
      g.say([
        L('出了菜行，走过几条街，南运河的冷气先迎过来。彩电塔在光秃的树梢上，像一艘没来得及飞走的船。', 'Beyond the market and several streets, the South Canal sends its cold ahead of it. Above the bare trees, the TV Tower looks like a ship that never quite departed.'),
        L('脚步自己认得路。我像是曾在塔下等过一个人，然后沿着青年公园的水边，慢慢地走。', 'My feet seem to know the way. I once waited beneath this tower for someone. Then we walked slowly beside the water at Youth Park.'),
        L('想不起是哪一年，也想不起她的脸。只记得走路时，总要给身边留出半步。', 'I cannot remember the year, or her face. Only the habit of leaving half a step of room beside me.'),
        L('塔脚、那张长椅、河边的小路……我想都去看看。', 'The foot of the tower, that bench, the canal path... I want to look at each.'),
      ], () => {
        g.set('towerVisited');
        g.addClue('towerPull', L('菜行以外，彩电塔下，一段说不清的同行记忆牵着我。去塔脚、长椅、河边找找。', 'Beyond the market, a half-remembered walk draws me to the TV Tower. Search its foot, the bench and the canal.'));
      });
    },
    hotspots: [
      {
        id: 'marketRoad', name: L('走回大西菜行', 'Back toward Daxi Market'), x: 0, y: 240, w: 70, h: 260, walkX: 28, sfx: null,
        use: g => g.goto('market', 890),
      },
      {
        id: 'bench', name: L('塔下的空长椅', 'Empty bench beneath the tower'), x: 270, y: 374, w: 103, h: 65, walkX: 320, sfx: 'cloth',
        use(g) {
          g.say([
            L('木长椅上积着薄雪。我用袖口擦开一小块，又下意识擦开旁边的一块。', 'A dusting of snow on the wooden bench. I clear a place with my sleeve, then, without thinking, clear another beside it.'),
            L('长椅后拴着两只收上岸的游船，翻过来的船底朝着天。夏天的事，都安安静静地扣在了下面。', 'Two boats are stored behind it, their upturned hulls facing the sky. All the business of summer lies quietly underneath.'),
            L('好像有人说过，走累了就在这儿坐一会儿。可是这句话后面，没有声音，也没有脸。', 'Someone once said we could sit here when we got tired. Beyond that sentence there is no voice, and no face.'),
            L('我没有坐。那两个刚擦出来的位置，一起空着。', 'I do not sit down. Both places I cleared remain empty.'),
          ], () => searched(g, 'towerBench'));
        },
      },
      {
        id: 'canal', name: L('青年公园外的河边小路', 'Canal path beside Youth Park'), x: 762, y: 305, w: 158, h: 112, walkX: 839, sfx: 'cloth',
        use(g) {
          g.say([
            L('隔着栏杆，南运河结着一层灰白的冰。青年公园门内的树一排排站着，枝条细得像旧照片上的划痕。', 'Beyond the railing, grey-white ice covers the South Canal. Inside the Youth Park gate, rows of bare branches look like scratches on an old photograph.'),
            L('岸边晾着一副旧冰鞋，鞋带打了死结。还没到热闹的时候，扫雪的人把“冰薄勿近”的木牌扶正。', 'Old skates hang by the bank, their laces knotted tight. It is not skating time yet. A sweeper straightens a wooden THIN ICE sign.'),
            L('记忆里，我们沿着水走了很远。谁也没说要去哪儿，天黑了，也没有急着回家。', 'In the memory, we walked a long way beside the water. Neither of us named a destination. Even after dark, there was no hurry to go home.'),
            L('我回头。身边只有自己一路踩来的脚印。', 'I turn. Only my own footprints have followed me here.'),
          ], () => searched(g, 'towerCanal'));
        },
      },
      {
        id: 'fare', name: L('手写售票告示', 'Handwritten ticket notice'), x: 558, y: 228, w: 59, h: 88, walkX: 579, sfx: 'paper',
        use: g => g.say([
          L('玻璃后压着手写告示：“登塔参观 贰元。请备零钱。凭票乘梯。”下面另贴着一张纸：“暂缺找零。”', 'A handwritten notice behind glass: "Tower admission: TWO YUAN. Small notes please. Ticket required for the lift." A second slip says: "No change at present."'),
          L('一张纸，就把今天的规矩写完了。', 'One sheet of paper holds all the rules for today.'),
        ]),
      },
      {
        id: 'tickets', name: L('彩电塔售票窗', 'Tower ticket window'), x: 623, y: 235, w: 97, h: 145, walkX: 661, sfx: 'talk',
        use(g) {
          if (g.flag('towerTicket')) return g.say([L('阿姨：“票收好，下楼再上也给看。别弄丢了。”', 'Clerk: "Keep your ticket. You can show it again if you come back up. Do not lose it."')]);
          if (!g.flag('towerAskedPayment')) return g.say([
            L('“能手机付吗？”话没过脑子就问出了口。手伸进口袋，才想起那里没有手机。', '"Can I pay with my phone?" The words escape before I think. My hand reaches into my pocket. There is no phone there.'),
            L('阿姨隔着玻璃看我：“买票得拿钱呀。两块，最好给零钱。”', 'She looks through the glass. "You need money for a ticket. Two yuan. Small notes, if you have them."'),
            g.flag('cashTaken')
              ? g.flag('towerChange')
                ? L('指尖碰到刚换开的纸币。抽屉里拿出的五块钱，现在变成了五张一元。', 'My fingers touch the notes I just changed. The five yuan from the drawer is now five one-yuan notes.')
                : L('指尖碰到一张软软的纸。抽屉里和钥匙放在一起的那五块钱，原来一直在。', 'My fingers touch soft paper. The five yuan beside the key in the drawer has been here all along.')
              : L('我想起房间里的小抽屉。钥匙旁边，似乎还压着一张折好的纸币。', 'I remember the little drawer in the bedroom. Beside the key, there was a folded banknote.'),
            L('窗上写着暂缺找零。烤地瓜的师傅正把一把零钱摊在膝上数。', 'The window says there is no change. The sweet-potato seller is counting small notes on his knee.'),
          ], () => g.set('towerAskedPayment'));
          if (!g.flag('cashTaken')) return g.say([Q.towerHint(g)]);
          if (!g.flag('towerChange')) return g.say([
            L('我递过去五元纸币。阿姨翻了翻木头抽屉：“真找不开。去地瓜摊换换？不买东西也能问问。”', 'I offer the five-yuan note. She checks her wooden drawer. "I really cannot change it. Ask at the sweet-potato stall. You need not buy anything."'),
          ]);
          g.say([
            L('我数出两张一元纸币，从玻璃下的小口递进去。阿姨撕下一张纸票，盖了红章。', 'I count out two one-yuan notes and slide them under the glass. She tears off a paper ticket and stamps it red.'),
            L('五块钱，换成了三块零钱，和一张能到很高的地方去的票。', 'Five yuan has become three yuan in change, and a ticket to somewhere very high.'),
          ], () => {
            g.set('towerTicket');
            g.addClue('towerTicket', L('彩电塔纸票已经买好，还剩三元。票可重复使用，去塔座的检票口乘梯。', 'Tower ticket bought; three yuan remains. Keep the reusable ticket and use the lift entrance at the base.'));
          });
        },
      },
      {
        id: 'potatoes', name: L('烤地瓜摊 · 换零钱', 'Sweet-potato stall · change money'), x: 122, y: 297, w: 113, h: 137, walkX: 192, sfx: 'talk',
        use(g) {
          if (g.flag('towerChange') || g.flag('towerTicket')) return g.say([
            L('师傅把一只地瓜翻过来：“上面看完了，下来暖和暖和。”炉边搭着一双小棉手套，细绳把它们连在一起。', 'He turns a sweet potato over. "Come warm yourself after you have had a look up there." Little cotton mittens hang by the stove, joined by a string.'),
            L('小时候怕丢的东西，总有人替我们拴在一起。', 'When we were small, someone always tied together the things we might lose.'),
          ]);
          g.say([
            L('铁桶炉口冒着甜热气，煤烟里混进一点烤焦的糖味。师傅用旧棉袄袖子护着手，翻动地瓜。', 'Sweet warmth rises from an iron-drum stove, a little burnt sugar in the coal smoke. The seller protects his hand with an old padded sleeve to turn the potatoes.'),
            ...(g.flag('cashTaken') ? [
              L('我问能不能把五块换开。他把卷着的钱一张张抹平：“一、二、三、四、五。拿住，风大。”', 'I ask for change for five yuan. He smooths the rolled notes flat. "One, two, three, four, five. Hold them tight. Wind is up."'),
              L('我说谢谢。他已经转过身去，把快掉下来的小手套往炉边挪了挪。', 'I thank him. He has already turned to move a slipping little mitten closer to the stove.'),
            ] : [
              L('师傅：“要换零钱就拿来，不用买。塔上风景好，看完早点回家。”', 'Seller: "Bring your note if you need change. No need to buy. Nice view up there. Go home before it gets late."'),
            ]),
          ], () => {
            if (g.flag('cashTaken')) {
              g.set('towerChange');
              g.addClue('towerChange', L('地瓜摊把五元换成五张一元，没有收钱。拿两张去彩电塔售票窗。', 'The seller changed five yuan into five one-yuan notes without charging. Take two to the tower ticket window.'));
            }
          });
        },
      },
      {
        id: 'lift', name: L('检票口 · 登塔电梯', 'Ticket check · tower lift'), x: 490, y: 300, w: 53, h: 100, walkX: 513, sfx: 'door',
        use(g) {
          if (!g.flag('towerSearched')) return g.say([
            L('我望着电梯，却还没走进去。既然是来赴一场想不起的约，总得先把塔脚、长椅、河边都找一遍。', 'I look at the lift, but stop. If I came for a meeting I cannot remember, I should first search the tower foot, the bench and the canal.'),
          ]);
          if (!g.flag('towerTicket')) return g.say([
            L('检票员拦住我，指了指售票窗：“先买票，票拿手里。”', 'The attendant stops me and points to the ticket window. "Buy a ticket first. Have it ready."'),
            Q.towerHint(g),
          ]);
          g.say([L('纸票在手心里暖了一点。我递给检票员看，走进了电梯。', 'The paper ticket has warmed a little in my palm. I show it and step into the lift.')], () => g.goto('observation', 165));
        },
      },
      {
        id: 'foot', name: L('绕到塔脚', 'Walk around the tower foot'), x: 414, y: 85, w: 153, h: 310, walkX: 441, sfx: 'cloth',
        use(g) {
          g.say([
            L('我绕过塔座。水泥墙还是新的，背风处留着一小排自行车，车座上各落了一层薄雪。', 'I circle the base. The concrete is still new. Bicycles shelter from the wind, a thin layer of snow on every saddle.'),
            L('墙上写着：一九八九年九月建成。塔高三百零五点五米。才两年，仿佛整座城已经把将来举起来了。', 'The plaque says: completed September 1989. Height 305.5 metres. Only two years old, and the city seems to have lifted its future into the sky.'),
            L('我停在一个本该有人回头的地方。等了一会儿，只有衣角被风掀动。', 'I stop where someone ought to turn and look back. I wait. Only the hem of my clothes stirs in the wind.'),
          ], () => searched(g, 'towerFoot'));
        },
      },
      {
        id: 'bus', name: L('青年大街上的绿公共汽车', 'Green city bus on Qingnian Street'), x: 63, y: 230, w: 59, h: 64, walkX: 99, sfx: 'metal',
        use: g => g.say([
          L('绿公共汽车缓缓靠站。售票员半个身子探出门，招呼后面的人往里走，胸前的小票夹被风吹开。', 'A green city bus pulls in. The conductor leans out, calling for passengers to move inside. The little ticket wallet at her chest flaps in the wind.'),
          L('车窗被呵气蒙白。一只戴毛手套的手擦出一小块透明，又很快模糊了。', 'Breath clouds the windows. A wool-mittened hand wipes a small clear patch. Soon it clouds again.'),
          L('有人只是坐车回家。那一小块玻璃后面，就是他再平常不过的今天。', 'Someone is only riding home. Behind that small patch of glass is an entirely ordinary day.'),
        ]),
      },
    ],
    update(g, dt) {
      if (ambient) ambient.t -= dt;
      if (g.cinematic || g.queue.length || (ambientAt -= dt) > 0) return;
      ambientAt = 45;
      ambient = { text: L('风把地瓜的甜味带到河边，又带走了。', 'The wind carries the sweetness of roast potatoes to the canal, then away.'), t: 8, total: 8 };
    },
    draw(c, g) {
      A.winterSky(c, g.time);
      for (let k = 0; k < 10; k++) {
        R(c, '#888477', k * 100, 261 - k % 3 * 14, 89, 84);
        for (let j = 0; j < 5; j++) R(c, '#626c65', k * 100 + j * 17 + 5, 277 - k % 3 * 14, 8, 12);
      }
      R(c, '#b7bab0', 0, 323, 960, 62);
      line(c, '#d6d5c7', 2, [0, 348, 220, 345, 369, 356, 582, 348, 960, 358]);
      line(c, '#969e99', 1, [741, 354, 798, 358, 835, 352, 901, 357]);
      for (let x = 20; x < 960; x += 38) line(c, '#646e65', 3, [x, 330, x, 387]);
      line(c, '#7b8174', 4, [0, 332, 960, 332]);
      // The saucer is new; the roofs beneath it are still the old city.
      poly(c, '#b9b8a6', [479, 127, 501, 127, 517, 361, 459, 361]);
      poly(c, '#a3a99f', [479, 127, 487, 127, 482, 361, 459, 361]);
      line(c, '#b5b4a9', 7, [490, 48, 490, 107]);
      line(c, '#b1b1a3', 2, [490, 10, 490, 49]);
      R(c, '#baada0', 482, 47, 16, 29);
      ell(c, '#aaa995', 490, 124, 76, 19);
      poly(c, '#bfbca6', [414, 117, 438, 98, 538, 98, 566, 117, 549, 144, 433, 144]);
      poly(c, '#596d6e', [424, 117, 556, 117, 547, 134, 434, 134]);
      for (let x = 435; x < 548; x += 14) line(c, '#a8b8b2', 2, [x, 116, x - 1, 134]);
      line(c, '#d6d0b2', 3, [421, 112, 557, 112]);
      poly(c, '#8a8b7b', [455, 315, 525, 315, 549, 391, 430, 391]);
      R(c, '#5d615b', 490, 308, 49, 88); R(c, '#929889', 496, 315, 34, 79);
      line(c, '#4c5550', 2, [513, 316, 513, 394]);
      A.snowGround(c);
      R(c, '#647a6d', 59, 244, 79, 45); R(c, '#b8c5bd', 64, 249, 66, 20);
      for (let x = 76; x < 131; x += 17) R(c, '#71837b', x, 250, 3, 19);
      A.circ(c, '#3c4440', 74, 289, 8); A.circ(c, '#3c4440', 122, 289, 8);
      poly(c, '#827b69', [266, 366, 307, 345, 358, 345, 384, 367]);
      poly(c, '#7b8b81', [300, 372, 350, 354, 386, 354, 413, 372]);
      for (let x = 282; x < 371; x += 81) line(c, '#535f56', 5, [x, 396, x, 437]);
      R(c, '#8b7660', 273, 386, 99, 13); R(c, '#d1cbb7', 273, 384, 99, 3);
      R(c, '#8b7660', 269, 413, 108, 6);
      R(c, '#9b8b70', 554, 225, 176, 173); R(c, '#6d6655', 549, 216, 185, 13);
      R(c, '#465c59', 622, 251, 94, 98); R(c, '#afa48a', 623, 343, 93, 7);
      A.npc(c, 669, 362, { coat: '#6c7161', scarf: '#b3a17e', scale: 0.44 });
      R(c, '#9b8b70', 621, 352, 96, 46); R(c, '#dad0ae', 560, 232, 55, 81);
      T(c, '#574b37', '登塔 贰元', 587, 253, 10, 'center');
      T(c, '#574b37', '请备零钱', 587, 273, 10, 'center');
      T(c, '#963f32', '暂缺找零', 587, 299, 10, 'center');
      T(c, '#e1d4b2', '彩 电 塔 售 票 处', 642, 241, 15, 'center');
      A.npc(c, 153, 430, { coat: '#675f4b', hat: '#5e5a4a', scarf: '#9d8b6a', scale: 0.62 });
      ell(c, '#5f5848', 210, 424, 22, 7); R(c, '#625a49', 188, 372, 44, 51);
      ell(c, '#3c3b32', 210, 373, 23, 8);
      for (let k = 0; k < 5; k++) ell(c, '#a78b59', 194 + k * 8, 370 + k % 2 * 4, 8, 4);
      line(c, '#a59679', 1, [168, 353, 187, 366, 181, 386]);
      R(c, '#8d6054', 171, 350, 7, 12); R(c, '#8d6054', 180, 364, 7, 12);
      tree(c, 790, 393, 0.93); tree(c, 914, 395, 0.78);
      R(c, '#526858', 805, 247, 129, 25); T(c, '#d6ceb2', '青 年 公 园', 868, 265, 17, 'center');
      R(c, '#d4cbb2', 813, 350, 56, 23); T(c, '#625c49', '冰薄勿近', 841, 366, 11, 'center');
      line(c, '#665d4c', 3, [842, 372, 844, 394]);
      line(c, '#8d8064', 1, [886, 316, 898, 331, 908, 315]);
      R(c, '#575c54', 889, 330, 9, 15); R(c, '#575c54', 900, 325, 9, 15);
      line(c, '#b4b6a8', 2, [888, 346, 899, 346]); line(c, '#b4b6a8', 2, [900, 341, 911, 341]);
      A.snowfall(c, g.time, 35, 0.45);
      A.ambient(c, g, ambient);
      A.routeLabels(c, g, L('大西菜行', 'Daxi Market'), null);
    },
  };

  G.scenes.observation = {
    name: L('彩电塔 · 云下的沈阳', 'TV Tower · Shenyang beneath the clouds'),
    floorY: 470, minX: 28, maxX: 932,
    exits: { left: { to: 'tower', x: 513 } },
    onEnter(g) {
      if (!g.flag('towerReached')) {
        g.cinematic = { stage: 'towerLift', time: 0 };
        AU.play('door');
      }
    },
    hotspots: [
      {
        id: 'down', name: L('乘电梯回塔下', 'Take the lift down'), x: 0, y: 240, w: 92, h: 260, walkX: 40, sfx: 'door',
        use: g => g.goto('tower', 513),
      },
      {
        id: 'view', name: L('观景窗 · 找一找那条路', 'Viewing window · look for the path'), x: 365, y: 120, w: 315, h: 245, walkX: 520, sfx: 'glass',
        use(g) {
          if (g.flag('quest_tower')) return g.say([
            L('票还在口袋里。下面的城没有变，只是这一次，我知道该往哪儿走了。', 'The ticket is still in my pocket. The city below has not changed. This time I know which way to walk.'),
          ]);
          g.say([
            L('我把手放在冰凉的窗框上。第一次，整座沈阳像一张慢慢铺开的旧地图。', 'I rest my hand on the cold window frame. For the first time, all of Shenyang opens like an old map.'),
            L('没有我记得的那些玻璃高楼。只有一片接一片的低屋顶，厂房、烟囱，和拐了弯便藏进煤烟的街道。', 'None of the glass towers I remember. Only low roofs, factory sheds, chimneys, and streets that turn and disappear into coal haze.'),
            L('旁边一个孩子踮着脚，问父亲哪一扇窗是自己家。父亲指了很久，最后说：“看见那片烟没有？就那边。”', 'A child near the window asks which one is home. His father points for a long time. At last: "See that patch of smoke? Over there."'),
            L('他们把脸贴在玻璃上，像真能从这里看见家里烧开的那壶水。', 'They press their faces to the glass, as though they could see the kettle boiling at home.'),
            L('两年前才建好的塔，把这座老城托得这么高。下面的人还在买菜、赶车，以为将来只会一天比一天好。', 'This two-year-old tower has lifted the old city so high. Below, people buy vegetables and catch buses, trusting that tomorrow will be better than today.'),
            L('我想从满城窗户里，找到她。可刚才绕过的长椅只剩一个小点，连我擦掉的那两块雪，也看不见了。', 'I try to find her among all those windows. The bench is only a speck. Even the two places I cleared of snow are gone.'),
            L('想起的不是脸。是并肩走路时，袖口偶尔碰在一起，谁也没有躲开。', 'What returns is not a face. It is our sleeves brushing as we walked, and neither of us moving away.'),
            L('原来我一直记得怎么和她一起走，只是忘记了该怎样走到她面前。', 'I still know how to walk beside her. I have only forgotten how to walk up to her.'),
            L('塔下没有等到的人，不一定已经走远。也许我该回去，向那个操场上的身影，说一句话。', 'The person I did not find below may not be far away. Perhaps I should go back, and say one thing to the figure in the playground.'),
          ], () => Q.complete(g, 'tower'));
        },
      },
      {
        id: 'restaurant', name: L('旋转餐厅门前的空椅子', 'Empty chairs outside the revolving restaurant'), x: 753, y: 358, w: 131, h: 80, walkX: 803, sfx: 'cloth',
        use: g => g.say([
          L('旋转餐厅门前放着两把空椅子。棉门帘后面，杯碟很轻地碰了一下。', 'Two empty chairs outside the revolving restaurant. Behind the padded curtain, crockery clinks softly.'),
          L('一座城在慢慢转，有人只顾着看对面的人。我好像懂得这种浪费，又羡慕得说不出话。', 'A whole city turns slowly past, while someone watches only the person across the table. I understand that extravagance. I envy it beyond words.'),
        ]),
      },
    ],
    update(g, dt) {
      const shot = g.cinematic;
      if (!shot || shot.stage !== 'towerLift') return;
      shot.time += dt;
      if (shot.time < 5) return;
      g.cinematic = null;
      // Commit arrival, not the quest: the player still has to walk to the window.
      g.set('towerReached');
      g.say([
        L('电梯门打开，人声忽然轻了。观光厅的玻璃外面，是整座冬天的沈阳。', 'The lift doors open. Voices grow quiet. Beyond the glass is the whole winter city.'),
        L('我向观景窗走过去。脚下这么高，身边那半步，却还是空的。', 'I walk toward the viewing window. So much space below me. Still half a step empty beside me.'),
      ]);
    },
    draw(c, g) {
      const sky = c.createLinearGradient(0, 0, 0, 350);
      sky.addColorStop(0, '#929b9b'); sky.addColorStop(1, '#d3c9ae');
      c.fillStyle = sky; c.fillRect(0, 0, 960, 540);
      A.circ(c, '#dad1b4', 794, 146, 23);
      R(c, '#aeb4ac', 0, 177, 960, 183);
      for (let row = 0; row < 7; row++) for (let k = 0; k < 32; k++) {
        const step = 32 + row * 4, w = step - 10;
        const x = k * step - row % 2 * 23, y = 188 + row * 23, h = 8 + row + k % 3 * 3;
        R(c, row < 3 ? '#969c91' : '#7b8176', x, y, w, h);
        poly(c, row < 3 ? '#838d83' : '#656f67', [x - 2, y, x + w / 2, y - 3 - row / 2, x + w + 2, y, x - 2, y]);
        for (let j = 0; j < 3; j++) R(c, (k + j) % 7 === 0 ? '#d3b77b' : '#626f68', x + 4 + j * (w - 5) / 3, y + 4, 2 + row / 3, 2 + row / 3);
      }
      for (let k = 0; k < 4; k++) {
        const x = 136 + k * 223;
        R(c, '#6f7a73', x, 179 - k % 2 * 17, 7, 58);
        ell(c, 'rgba(207,206,188,0.65)', x + 23, 169 - k % 2 * 17, 42, 13);
        poly(c, '#767f72', [x - 31, 246, x - 31, 227, x + 21, 217, x + 21, 227, x + 70, 217, x + 70, 246]);
      }
      poly(c, '#bbc1b3', [47, 340, 250, 285, 402, 295, 626, 347, 626, 359, 398, 308, 250, 298, 77, 359]);
      R(c, '#d2cbb5', 0, 0, 960, 98); R(c, '#7b8072', 0, 98, 960, 12);
      R(c, '#a7ad9c', 0, 351, 960, 60); R(c, '#d4ccb5', 0, 351, 960, 10);
      for (const x of [72, 299, 690, 921]) {
        R(c, '#a2a796', x, 107, 12, 244); R(c, '#d5d0ba', x, 107, 3, 244);
      }
      R(c, '#7c796a', 0, 411, 960, 129);
      for (let x = -160; x < 1100; x += 100) line(c, '#97917a', 1, [480 + (x - 480) * 0.7, 411, x, 540]);
      for (const y of [435, 474, 525]) line(c, '#97917a', 1, [0, y, 960, y]);
      R(c, '#617066', 365, 369, 297, 22); T(c, '#ddd4b5', '请勿倚靠玻璃', 513, 385, 13, 'center');
      R(c, '#6f6052', 774, 377, 31, 33); R(c, '#6f6052', 836, 377, 31, 33);
      for (const x of [774, 836]) { R(c, '#7e6a51', x - 2, 409, 38, 7); line(c, '#4c5148', 3, [x + 2, 416, x, 438]); line(c, '#4c5148', 3, [x + 30, 416, x + 32, 438]); }
      A.npc(c, 231, 410, { coat: '#656d5c', hat: '#696751', scale: 0.56 });
      A.npc(c, 269, 414, { coat: '#94735c', scarf: '#c4ae88', scale: 0.34 });
      A.routeLabels(c, g, L('乘梯下楼', 'Lift down'), null);
    },
    front(c, g) {
      const shot = g.cinematic;
      if (!shot || shot.stage !== 'towerLift') return;
      R(c, '#272d2c', 0, 0, 960, 540);
      R(c, '#858d80', 230, 82, 500, 399);
      line(c, '#4c5650', 3, [480, 83, 480, 481]);
      R(c, '#333e36', 412, 103, 136, 35);
      T(c, '#c7ae70', reducedMotion.matches ? '↑' : String(Math.floor(Math.min(1, shot.time / 5) * 196)).padStart(3, '0') + ' m', 480, 128, 22, 'center');
      T(c, '#d8d0b4', g.t(L('电梯轻轻一沉。地面的声音留在了下面。', 'The lift settles, then rises. The sounds of the street stay below.')), 480, 509, 18, 'center');
    },
  };
})();
