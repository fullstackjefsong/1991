(function () {
  const { rect: R, poly, line, text: T } = A;
  const L = G.L, Q = G.world;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let idle = 0, steam = 0, amb = null;
  const say = (text, sec = 7) => { amb = { text, t: sec, total: sec }; };
  // Lived-in moments that drift past while the player lingers on the street.
  function ambient(g, dt) {
    if (amb) amb.t -= dt;
    if (steam > 0) steam -= dt;
    if ((g.queue && g.queue.length) || g.notebook || g.card || g.cinematic) return;
    idle += dt;
    if (idle > 16 && !g.flag('ambientCarpet')) {
      g.set('ambientCarpet'); idle = 0; AU.play('thump');
      say(L('院子里，有人在拍打一床地毯。一下，又一下。', 'In the courtyard, someone is beating a carpet. Again, and again.'));
    } else if (idle > 10 && g.flag('ambientCarpet') && !g.flag('ambientSteam') && Q.count(g) >= 2) {
      g.set('ambientSteam'); idle = 0; steam = 9;
      say(L('楼上一扇窗推开了。白汽涌出来，带着一点白菜炖肉的香味。', 'A window opens upstairs. Steam escapes, smelling faintly of cabbage and pork.'), 8);
    }
  }
  function cabbagePile(c, x, y, n) {
    for (let k = 0; k < n; k++) A.ell(c, k % 2 ? '#c8cfa2' : '#a9b783', x + k * 7, y - (k % 2) * 3, 5, 4);
  }
  G.scenes.street = {
    name: L('大西路 · 冬日街头', 'Daxi Road · winter street'),
    floorY: 470, minX: 28, maxX: 932,
    exits: { left: { to: 'stairwell', x: 110 }, right: { to: 'market', x: 65 } },
    onEnter(g) {
      idle = 0; amb = null;
      if (g.flag('streetVisited')) return;
      g.set('streetVisited');
      g.say([
        L('楼门在身后合上。二八自行车、绿邮筒、煤球堆。街上有人笑着打招呼，却不是冲我。', 'The door closes behind me. Roadster bicycles, a green postbox, piles of coal. Neighbors greet each other. Not me.'),
        L('往东是大西菜行，路边是大西四小学。先找个人问问，也许还有办法回家。', 'Daxi Market lies east. Daxi Fourth School is along this road. I should ask around. Perhaps there is still a way home.'),
        L('走到街道边缘可前往相邻区域；点门、校门或人物，也可以按 E。N 查看线索与支线。', 'Walk to an edge to continue next door. Click doors, the school gate, or people; or press E nearby. N opens your notes and quests.'),
      ]);
    },
    hotspots: [
      {
        id: 'home', name: L('单元门 · 回楼里', 'Entrance · back inside'), x: 22, y: 207, w: 105, h: 187, walkX: 95, sfx: 'door',
        use: g => g.goto('stairwell', 110),
      },
      {
        id: 'balconies', name: L('楼上的阳台', 'Balconies above'), x: 0, y: 104, w: 170, h: 100, walkX: 90, sfx: 'cloth',
        use(g) {
          g.say([
            L('我抬头看。家家阳台上都码着大白菜，有的还盖着旧棉被，怕冻坏了。', 'I look up. Every balcony is stacked with cabbage. Some piles are wrapped in old quilts against the frost.'),
            L('一整栋楼，像是一起屏住了呼吸，等着过冬。', 'The whole building seems to be holding its breath, waiting out the winter together.'),
            gg => Q.cabbage(gg, 'balconies'),
          ]);
        },
      },
      {
        id: 'sled', name: L('靠在墙边的小爬犁', 'Small wooden sled by the wall'), x: 128, y: 340, w: 46, h: 70, walkX: 150, sfx: 'cloth',
        use(g) {
          g.say([
            L('单元门边靠着一个孩子用的木头小爬犁。', 'A child\'s small wooden sled leans beside the entrance.'),
            L('雪还不够厚。', 'The snow is not deep enough yet.'),
            L('有人在等。', 'Someone is waiting.'),
          ]);
        },
      },
      {
        id: 'longDistance', name: L('长途电话窗口', 'Long-distance telephone window'), x: 292, y: 218, w: 46, h: 112, walkX: 300, sfx: 'paper',
        use(g) {
          g.say([
            L('邮电亭的玻璃上用红漆写着：国内长途 · 国际长途。窗里放着一部黑色的拨盘电话。', 'Red paint on the booth\'s glass: DOMESTIC LONG-DISTANCE · INTERNATIONAL LONG-DISTANCE. A black rotary phone sits inside.'),
            L('阿姨递来一张挂号单：“往哪儿打？区号、号码写清楚，得排一会儿。”', 'The clerk slides over a booking slip. "Where to? Write the area code and number clearly. There is a wait."'),
            L('我握着笔，一个字也写不下去。我记得那些号码，却说不清它们是从哪一年开始属于我的。', 'I hold the pen and write nothing. I remember the numbers, but cannot say in what year they first became mine.'),
            ...(g.flag('quest_call') ? [L('大哥大里那句“空号”，好像还在耳朵里。', 'The brick phone\'s "not in service" still echoes in my ear.')] : []),
            L('长途能打到很远的地方。可再远，也只远到今天为止。', 'Long distance reaches very far. But only as far as today.'),
            L('连将来，也从这里打不出去。', 'Not even the future can be reached from here.'),
          ]);
        },
      },
      {
        id: 'post', name: L('邮亭阿姨', 'Postal clerk'), x: 221, y: 242, w: 69, h: 198, walkX: 220, sfx: 'talk',
        use(g) {
          if (g.flag('quest_letter')) return g.say([L('阿姨：“地址对不上，也别在外头冻着。先找个能歇脚的地方。”', 'Clerk: "Even if the address is wrong, do not freeze out here. Find somewhere to rest."')]);
          if (!g.flag('letterStarted')) {
            g.set('letterStarted');
            return g.say([
              L('我借了纸笔，想给家里写信。阿姨递来一个牛皮纸信封，角上印着“中国人民邮政”。', 'I borrow paper and a pen to write home. The clerk hands me a kraft envelope printed in the corner: 中国人民邮政, Chinese People\'s Post.'),
              L('左上角六个红方格。阿姨把笔往前推了推：“邮政编码先填上，一格一个数。”', 'Six red boxes at the upper left. She nudges the pen toward me. "The postal code first. One digit in each box."'),
              L('我差一点就要问，为什么不能只留一个电话号码。话到嘴边，又咽了回去。', 'I almost ask why I cannot just leave a telephone number. The words reach my lips, then stop.'),
              L('写到收信地址时，手忽然停了。', 'At the address, my hand stops.'),
              L('阿姨：“这个小区？我没听说过。你看看旁边墙上的街区图，再回来，咱们一起找。”', 'Clerk: "That apartment complex? I have not heard of it. Check the district map on the wall beside us, then come back. We can look together."'),
            ]);
          }
          if (!g.flag('addressChecked')) return g.say([L('阿姨指了指邮亭右边墙上，玻璃框里的街区图。', 'She points to the district map behind glass on the wall, just right of the booth.')]);
          g.say([
            L('阿姨沿着图上的路找了一遍，摇了摇头：“你说的那片，现在还是空地呢。”', 'She traces the streets and shakes her head. "The place you mean is still an empty lot."'),
            L('我把信折好。家里的地址还记得，可这封信已经无处可寄。', 'I fold the letter. I still remember my address, but there is nowhere to send it.'),
          ], () => Q.complete(g, 'letter'));
        },
      },
      {
        id: 'map', name: L('玻璃框里的街区图', 'District map behind glass'), x: 352, y: 184, w: 100, h: 111, walkX: 380, sfx: 'glass',
        use(g) {
          g.set('addressChecked');
          g.say([
            L('墙上嵌着一个玻璃框，里面是油漆手绘的“沈河区街道示意图”。几条新路，是用纸条贴上去改的。', 'A glass case set into the wall holds a hand-painted Shenhe District street plan. A few new roads have been added on pasted strips of paper.'),
            L('我记得的那个小区，在图上只是一块空白，旁边写着“规划用地”。四周只有几间平房。', 'Where my apartment complex should be, there is only a blank patch labeled "planned land", surrounded by a few low houses.'),
            g.flag('letterStarted')
              ? L('回去问问邮亭阿姨，也许不是同一个地方。', 'I should ask the clerk again. Perhaps I have the wrong place.')
              : L('邮亭的阿姨也许能帮我确认。', 'Perhaps the postal clerk can help me check.'),
          ]);
        },
      },
      {
        id: 'papers', name: L('卖报大爷', 'Newspaper seller'), x: 493, y: 266, w: 60, h: 176, walkX: 490, sfx: 'talk',
        use(g) {
          g.say([
            L('大爷递来一张报纸。报头上，清清楚楚地印着：1991年12月。', 'He offers me a newspaper. The masthead clearly reads December 1991.'),
            L('大爷：“找电话？带大哥大的那位倒是个热心人。”', 'Seller: "Need a telephone? The fellow with the brick phone is a helpful sort."'),
            g.state.flags.phoneLocation === 'street'
              ? L('他朝东边抬抬下巴：“就在那边，穿皮夹克的。”', 'He nods east. "Over there, in the leather jacket."')
              : L('“刚看见他进大西菜行了，去里头问问。”', '"Just saw him go into Daxi Market. Try inside."'),
            gg => gg.addClue('newspaper', L('当天的报纸也印着1991年12月。不是只有房间里的挂历。', 'The current newspaper also says December 1991. Not just the calendar in the room.')),
          ]);
        },
      },
      {
        id: 'schoolGate', name: L('走进大西四小学', 'Enter Daxi Fourth School'), x: 580, y: 192, w: 140, h: 214, walkX: 650, sfx: 'metal',
        use: g => g.goto('school', 90),
      },
      {
        id: 'bike', name: L('路边的二八自行车', 'Roadster bicycle at the curb'), x: 330, y: 372, w: 130, h: 84, walkX: 400, sfx: 'metal',
        use(g) {
          g.say([
            L('一辆永久二八车，车把上缠着布条。车座底下，用螺丝拧着一块小铁牌。', 'A Forever roadster, its handlebars wrapped in cloth. A small metal plate is bolted beneath the saddle.'),
            L('上面压着“沈阳”和一串编号。是自行车牌照——要去派出所登记，每年还得交钱。', 'Stamped with 沈阳, Shenyang, and a number. A bicycle license plate: registered at the police station, renewed with a fee each year.'),
            L('我已经很多年没想起过这种东西了。', 'I have not thought of these in years.'),
          ]);
        },
      },
      Q.phoneHotspot('street', 820),
      {
        id: 'truck', name: L('拉白菜的卡车', 'Cabbage truck'), x: 740, y: 318, w: 150, h: 92, walkX: 780, sfx: 'cloth',
        use(g) {
          g.say([
            L('一辆解放卡车停在菜行门口，车斗里的大白菜堆得冒了尖。几个人正往下扔，下面的人一颗颗接住。', 'A Jiefang truck is parked outside the market, its bed heaped high with cabbage. People toss them down; others catch them one by one.'),
            L('排在前头的人一买就是几百斤，用小推车、自行车一趟趟往家运。', 'People at the front buy hundreds of jin at a time, ferrying it home by handcart and bicycle, trip after trip.'),
            L('一个人买几百斤，在这里好像再正常不过。', 'Here, buying hundreds of jin of cabbage seems perfectly normal.'),
            gg => Q.cabbage(gg, 'truck'),
          ]);
        },
      },
      {
        id: 'snowfall', name: L('飘落的雪', 'Falling snow'), x: 190, y: 30, w: 150, h: 120, walkX: 300, sfx: 'cloth',
        use(g) {
          g.say([
            L('我摘下手套，伸出手。一片雪落在掌心，还没看清它的样子，就化了。', 'I pull off a glove and hold out my hand. A snowflake lands in my palm and melts before I can see its shape.'),
            ...G.verses.snow.lines,
            gg => gg.addVerse(gg, 'snow'),
          ]);
        },
      },
      {
        id: 'dance', name: L('菜行楼上的舞厅', 'Dance hall above the market'), x: 760, y: 138, w: 176, h: 98, walkX: 860, sfx: 'door',
        use(g) {
          if (g.flag('danceSeen')) return g.say([L('楼上的彩灯还在转。慢四的旋律从窗缝里漏下来，我没有再上去。', 'The colored lights still turn upstairs. A slow foxtrot leaks through the window. I do not go up again.')]);
          g.say([
            L('菜行楼上的窗户透着暗红的光。慢四的拍子隔着玻璃，一下，一下。', 'Dim red light seeps from the windows above the market. Through the glass, the slow ballroom beat arrives one pulse at a time.'),
            L('窄楼梯尽头贴着“凭票入场”。我手伸进口袋，又停住：那五块钱，得留着。', 'At the top of the narrow stairs: "Admission by ticket." My hand goes to my pocket, then stops. I need to keep that five yuan.'),
            L('门口一个围毛线围巾的阿姨塞给我一张纸票：“同伴没来，票别糟践了。”我掀开厚棉门帘。', 'A woman in a knitted scarf presses a paper ticket into my hand. "My friend did not come. Do not let it go to waste." I lift the heavy padded curtain.'),
          ], () => {
            g.player.target = null; g.player.action = null; g.keys = {};
            g.cinematic = { stage: 'dance', time: 0, speaking: false, beat: 'edge' };
          });
        },
      },
      {
        id: 'marketWay', name: L('前往大西菜行', 'Continue to Daxi Market'), x: 897, y: 350, w: 63, h: 153, walkX: 932, sfx: null,
        use: g => g.goto('market', 65),
      },
    ],
    draw(c, g) {
      A.winterSky(c, g.time);
      R(c, '#8c8170', 0, 104, 170, 300);
      for (let y = 124; y < 379; y += 48) for (let x = 20; x < 160; x += 53) {
        R(c, '#424e50', x, y, 28, 33); R(c, '#bcb49a', x + 12, y, 3, 33);
      }
      // balconies stacked with winter cabbage, some under old quilts
      for (const y of [124, 172]) for (let x = 20; x < 160; x += 53) {
        R(c, '#6f6858', x - 6, y + 33, 40, 4);
        line(c, '#5d574a', 1.5, [x - 5, y + 21, x + 33, y + 21]);
        for (let k = 0; k < 5; k++) line(c, '#5d574a', 1, [x - 4 + k * 9, y + 21, x - 4 + k * 9, y + 33]);
        cabbagePile(c, x - 1, y + 30, 5);
        if ((x + y) % 3 === 0) poly(c, '#8d5a5a', [x - 4, y + 32, x + 32, y + 32, x + 30, y + 22, x - 2, y + 24]);
      }
      if (steam > 0) {
        for (let k = 0; k < 5; k++) {
          const p = ((9 - steam) * 0.35 + k / 5) % 1;
          c.save(); c.globalAlpha = Math.min(1, steam / 2) * (1 - p) * 0.45;
          A.ell(c, '#f1ede2', 87 + p * 30, 186 - p * 70, 8 + p * 22, 6 + p * 14); c.restore();
        }
      }
      R(c, '#3b3e39', 33, 241, 80, 163); R(c, '#72796a', 40, 247, 66, 157);
      T(c, '#d3c8aa', '单元门', 73, 236, 16, 'center');
      // child's wooden sled leaning by the entrance
      line(c, '#7a5636', 4, [138, 404, 160, 344]); line(c, '#7a5636', 4, [156, 408, 176, 350]);
      for (let k = 0; k < 4; k++) line(c, '#9a7048', 5, [141 + k * 5, 396 - k * 14, 160 + k * 5, 400 - k * 14]);
      R(c, '#48634e', 188, 181, 143, 222);
      poly(c, '#354b3c', [176, 183, 199, 157, 323, 157, 342, 183]);
      R(c, '#d3c9a9', 196, 187, 126, 28); T(c, '#38513d', '中国人民邮政', 259, 207, 16, 'center');
      R(c, '#233f35', 202, 221, 110, 108);
      R(c, '#e3dbc2', 202, 221, 110, 15); T(c, '#a8352a', '国内长途 · 国际长途', 257, 233, 10, 'center');
      R(c, '#1d1d1b', 293, 302, 18, 10); A.circ(c, '#3a3a36', 302, 307, 4); line(c, '#1d1d1b', 3, [291, 300, 313, 300]);
      R(c, '#9d977d', 200, 329, 112, 13);
      R(c, '#d7c7a4', 207, 316, 44, 13);
      c.save(); c.strokeStyle = '#9b493c'; c.lineWidth = 0.6;
      for (let k = 0; k < 6; k++) c.strokeRect(210 + k * 5, 318, 4, 4);
      c.restore();
      // district map behind glass, set into a wall, corrected with pasted paper
      R(c, '#8d8473', 341, 166, 122, 231);
      for (let y = 176; y < 397; y += 12) line(c, '#7e7666', 1, [341, y, 463, y]);
      R(c, '#3d3a32', 349, 178, 106, 121); R(c, '#cec5a1', 355, 186, 94, 105);
      R(c, '#8a3a2c', 355, 186, 94, 13); T(c, '#efe3c4', '沈河区街道示意图', 402, 196, 8, 'center');
      for (let i = 0; i < 4; i++) line(c, '#7d7a68', 3, [359, 212 + i * 20, 445, 210 + i * 20]);
      for (let i = 0; i < 3; i++) line(c, '#7d7a68', 3, [375 + i * 26, 202, 372 + i * 26, 288]);
      line(c, '#7a9aa6', 3, [356, 270, 400, 262, 447, 270]);
      poly(c, '#ebe4cd', [411, 216, 436, 214, 437, 228, 412, 230]); line(c, '#b1755c', 2, [413, 222, 435, 221]);
      poly(c, '#e7e0c8', [361, 240, 380, 241, 379, 252, 360, 251]);
      c.save(); c.setLineDash([3, 3]); c.strokeStyle = '#8a3a2c'; c.lineWidth = 1; c.strokeRect(418, 238, 24, 18); c.restore();
      poly(c, 'rgba(255,255,255,0.13)', [355, 186, 385, 186, 449, 260, 449, 291]);
      R(c, '#9c8061', 473, 363, 88, 48); R(c, '#ddd2b5', 477, 349, 80, 21);
      T(c, '#6d6654', '沈阳日报', 516, 363, 12, 'center');
      R(c, '#9c826a', 571, 202, 18, 210); R(c, '#9c826a', 715, 202, 18, 210);
      R(c, '#5e6057', 579, 167, 148, 32); T(c, '#dfd4b6', '大西四小学', 653, 190, 23, 'center');
      R(c, '#787c70', 590, 221, 125, 178);
      for (let i = 0; i < 9; i++) line(c, '#3c514b', 3, [592 + i * 15, 222, 592 + i * 15, 399]);
      R(c, '#8e8978', 737, 238, 223, 170); R(c, '#bfbaa5', 737, 240, 223, 11);
      R(c, '#6d675b', 768, 150, 160, 88); R(c, '#5a5449', 762, 144, 172, 8);
      for (let k = 0; k < 4; k++) {
        const hue = ['#c86a7a', '#6a8ac8', '#c8b06a', '#7ac88e'][(k + Math.floor(g.time * 1.5)) % 4];
        R(c, '#2b2730', 780 + k * 37, 186, 26, 36);
        c.save(); c.globalAlpha = 0.45; R(c, hue, 780 + k * 37, 186, 26, 36); c.restore();
      }
      c.save(); c.globalAlpha = 0.75 + 0.2 * Math.sin(g.time * 3);
      T(c, '#e9a3a8', '红 星 舞 厅', 848, 176, 16, 'center'); c.restore();
      T(c, '#d2c3a6', '大西菜行 →', 842, 284, 23, 'center');
      // postbox mounted on the wall and canvas mail sack, both marked 中国人民邮政
      R(c, '#436d4b', 402, 300, 34, 64); R(c, '#182f27', 407, 305, 24, 4);
      R(c, '#e1d8bb', 412, 313, 14, 48);
      Array.from('中国人民邮政').forEach((ch, i) => T(c, '#3c5a44', ch, 419, 321 + i * 7.6, 8, 'center'));
      A.snowGround(c);
      poly(c, '#5d7356', [182, 442, 226, 442, 228, 404, 214, 390, 186, 397]);
      T(c, '#d9d2b4', '中国人民', 205, 418, 9, 'center');
      T(c, '#d9d2b4', '邮政', 205, 431, 9, 'center');
      // Jiefang truck heaped with winter cabbage
      R(c, '#4e6a4f', 744, 352, 106, 34); R(c, '#3f5841', 744, 384, 106, 6);
      for (let r = 0; r < 3; r++) for (let k = 0; k < 8 - r * 2; k++) {
        A.ell(c, (k + r) % 2 ? '#c9d1a4' : '#9fb27a', 752 + r * 13 + k * 12.5, 348 - r * 9, 8, 7);
      }
      poly(c, '#55735a', [852, 332, 884, 332, 892, 360, 892, 390, 852, 390]);
      R(c, '#9fb0ae', 858, 338, 22, 18);
      for (const x of [772, 872]) { A.circ(c, '#2a2a28', x, 398, 13); A.circ(c, '#77776e', x, 398, 5); }
      A.bicycle(c, 360, 427);
      R(c, '#c8b36a', 377, 380, 13, 8); R(c, '#6b5e3a', 379, 383, 9, 1); R(c, '#6b5e3a', 379, 385, 6, 1);
      A.npc(c, 263, 439, { coat: '#385b47', hat: '#34503c' });
      A.npc(c, 529, 439, { coat: '#686551', hat: '#555b59', scale: 0.8 });
      A.npc(c, 187, 383, { coat: '#777264', scarf: '#9e6257', scale: 0.53 });
      if (g.state.flags.phoneLocation === 'street') A.npc(c, 820, 450, { coat: '#4b3830', phone: true, scarf: '#9a8457' });
      A.routeLabels(c, g, L('楼道', 'Stairwell'), L('大西菜行', 'Daxi Market'));
    },
    front(c, g) {
      if (!g.cinematic) A.snowfall(c, g.time, 30, 0.55);
      if (!g.cinematic) A.ambient(c, g, amb);
    },
    update(g, dt) {
      ambient(g, dt);
      const shot = g.cinematic;
      if (!shot || shot.stage !== 'dance') return;
      shot.time += dt;
      if (shot.time < 1.5 || shot.speaking) return;
      shot.speaking = true;
      g.say([
        L('双卡录音机的转轮亮着。呢子大衣搭在椅背上，暖气片旁搁着茶杯。有人踩错一步，两个人低声笑了。', 'The reels of a twin-cassette player turn in the light. Wool coats hang over chair backs; tea cups stand by the radiator. Someone misses a step, and two people laugh softly.'),
        L('男人欠一欠身，伸出手。女人把手交过去。他们都知道下一步该怎么做。', 'A man bows a little and offers his hand. A woman places hers in it. Everyone knows what happens next.'),
        L('我却把那张纸票攥出了汗。像个趁大人不注意，偷偷掀开门帘的小孩。', 'The paper ticket is damp in my fist. I feel like a child lifting the curtain while the grown-ups are not looking.'),
        L('可我明明已经是大人了。没有人拦我，也没有人看我。我还是觉得，随时会有人问：你怎么进来的？', 'But I am a grown man. Nobody stops me. Nobody even looks. Still I expect someone to ask: how did you get in here?'),
        L('我在墙边坐下。这里的一切都熟悉，却没有一样属于我。想邀请一个人，竟连该向谁伸手都不知道。', 'I sit against the wall. Everything is familiar, but none of it belongs to me. I want to ask someone to dance and cannot even think whom to reach for.'),
        () => { shot.beat = 'noticed'; },
        L('隔着缓缓转动的人群，那一头也坐着一个男人。同样的衣服，同样缩着的肩。他也像在等谁发现自己走错了地方。', 'Through the slowly turning couples, a man sits on the far side. The same clothes, the same hunched shoulders. He too seems to be waiting for someone to notice he is in the wrong place.'),
        () => { shot.beat = 'standing'; },
        L('我想走过去。刚站起来，他也站了起来。连手里那张揉皱的纸票，都在同一个位置。', 'I want to go to him. As I stand, so does he. Even the crumpled ticket is in exactly the same place in his hand.'),
        () => { shot.beat = 'mirror'; },
        L('一束暗红的光掠过去，照出玻璃上的接缝。……原来是镜子。', 'A dim red light passes over a seam in the glass. ...A mirror.'),
        L('别人都在拍子里。只有我，像是晚来了许多年，又早到了许多年。', 'Everyone else is keeping time. Only I seem to have arrived years too late, and years too early.'),
      ], () => { g.cinematic = null; g.set('danceSeen'); g.moment(g, 'dance'); });
    },
    over(c, g) {
      const shot = g.cinematic;
      if (!shot || shot.stage !== 'dance') return;
      c.save(); c.globalAlpha = Math.min(1, shot.time / 1.2);
      const time = reducedMotion.matches ? 0 : shot.time;
      R(c, '#282326', 0, 0, 960, 540);
      R(c, '#665d50', 24, 58, 912, 252);
      R(c, '#384b46', 24, 248, 912, 100);
      R(c, '#252d29', 24, 343, 912, 8);
      poly(c, '#51443a', [24, 351, 936, 351, 960, 540, 0, 540]);
      for (let k = 0; k < 10; k++) line(c, '#615043', 1, [k * 110 - 70, 540, 100 + k * 78, 351]);
      for (const y of [373, 407, 456, 520]) line(c, '#3e362e', 1, [0, y, 960, y]);
      R(c, '#812f2e', 36, 76, 80, 264);
      for (let k = 0; k < 6; k++) line(c, '#542c2b', 5, [42 + k * 13, 80, 45 + k * 12, 340]);
      R(c, '#c5b794', 43, 101, 66, 29); T(c, '#503e32', '凭票入场', 76, 121, 13, 'center');
      R(c, '#b8aa87', 154, 87, 132, 47); T(c, '#743a30', '红 星 舞 厅', 220, 118, 22, 'center');
      line(c, '#242722', 2, [100, 58, 380, 83, 660, 58, 915, 76]);
      for (let k = 0; k < 9; k++) {
        const x = 120 + k * 96, y = 67 + Math.sin(k * 0.8) * 12;
        R(c, '#36332b', x - 3, y - 5, 6, 8);
        A.ell(c, ['#a45748', '#a88d4c', '#58796b'][k % 3], x, y + 6, 5, 8);
      }
      R(c, '#53452f', 316, 243, 145, 12);
      for (const x of [324, 448]) R(c, '#3c352b', x, 255, 7, 85);
      R(c, '#242725', 336, 205, 103, 38);
      for (let k = 0; k < 2; k++) {
        R(c, '#494c43', 344 + k * 44, 217, 37, 19);
        for (const x of [353, 371]) A.circ(c, '#948a68', x + k * 44, 227, 4);
      }
      R(c, '#9d4f38', 345, 210, 26, 3);
      for (const x of [294, 474]) {
        R(c, '#292b28', x, 202, 32, 90);
        for (const y of [223, 263]) A.circ(c, '#171b19', x + 16, y, 12);
      }
      line(c, '#605b4b', 5, [488, 306, 622, 306]);
      for (let k = 0; k < 13; k++) R(c, '#88816c', 493 + k * 9, 280, 5, 57);
      R(c, '#544532', 532, 275, 62, 5);
      for (const x of [546, 574]) {
        R(c, '#c8c0a3', x, 261, 13, 14); line(c, '#839082', 2, [x, 262, x + 13, 262]);
        c.strokeStyle = '#c8c0a3'; c.lineWidth = 2; c.strokeRect(x + 12, 264, 5, 7);
      }
      R(c, '#423a30', 652, 88, 272, 334); R(c, '#292c2c', 660, 96, 256, 318);
      if (shot.beat === 'mirror') {
        line(c, '#75756a', 1, [790, 97, 790, 412]);
        poly(c, 'rgba(190,186,159,0.07)', [662, 99, 686, 99, 916, 356, 916, 395]);
      }
      for (const x of [122, 184, 770]) {
        R(c, '#59432e', x, 331, 42, 53); R(c, '#72533a', x - 2, 382, 47, 7);
        for (const dx of [3, 35]) line(c, '#4a392a', 5, [x + dx, 389, x + dx, 436]);
      }
      poly(c, '#423e37', [184, 337, 217, 335, 225, 399, 177, 402]);
      line(c, '#7b6d59', 6, [189, 338, 199, 361, 212, 337]);
      // The seated silhouette and its reflection share the same pose and standing cue.
      const figure = (x, facing) => {
        c.save(); c.translate(x, 442); c.scale(facing * 0.68, 0.68);
        if (shot.beat === 'standing' || shot.beat === 'mirror') A.player(c, 0, 0, 1, 0, false);
        else {
          line(c, '#3a5b80', 17, [0, -76, 35, -72, 34, -9]);
          poly(c, '#e9e6dc', [27, -13, 54, -13, 57, -3, 27, -3]);
          c.save(); c.beginPath(); c.rect(-40, -180, 85, 104); c.clip();
          c.translate(0, -10); c.scale(1, 0.75);
          A.player(c, 0, 0, 1, 0, false); c.restore();
        }
        R(c, '#c3ae7e', 10, shot.beat === 'standing' || shot.beat === 'mirror' ? -99 : -80, 17, 7);
        c.restore();
      };
      if (shot.beat !== 'edge') {
        c.save(); c.globalAlpha *= shot.beat === 'mirror' ? 0.6 : 0.38;
        figure(790, -1); c.restore();
      }
      for (let k = 0; k < 3; k++) {
        const turn = Math.sin(time * 0.6 + k * 2), x = 325 + k * 115 + turn * 13, y = 410 + k % 2 * 24;
        A.npc(c, x - 13, y, { coat: ['#55564d', '#474c52', '#675847'][k], scale: 0.63 });
        A.npc(c, x + 16, y, { coat: ['#75535b', '#645968', '#5a6b63'][k], girl: true, facing: -1, scale: 0.6 });
        line(c, '#b99678', 3, [x - 3, y - 74, x + 9, y - 86, x + 17, y - 75]);
      }
      figure(143, 1);
      c.save(); c.globalAlpha *= 0.09;
      A.ell(c, '#ad4c44', 440 + Math.sin(time * 0.18) * 240, 280, 240, 170);
      c.restore();
      R(c, 'rgba(171,160,133,0.05)', 120, 150, 800, 170);
      c.restore();
    },
  };
})();
