(function () {
  const { rect: R, poly, line, text: T } = A;
  const L = G.L, Q = G.world;
  G.scenes.street = {
    name: L('大西路 · 冬日街头', 'Daxi Road · winter street'),
    floorY: 470, minX: 28, maxX: 932,
    exits: { left: { to: 'bedroom', x: 160 }, right: { to: 'market', x: 65 } },
    onEnter(g) {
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
        id: 'home', name: L('回到房间', 'Return to the room'), x: 22, y: 207, w: 105, h: 187, walkX: 95, sfx: 'door',
        use: g => g.goto('bedroom', 160),
      },
      {
        id: 'post', name: L('邮亭阿姨', 'Postal clerk'), x: 221, y: 242, w: 69, h: 198, walkX: 220, sfx: 'talk',
        use(g) {
          if (g.flag('quest_letter')) return g.say([L('阿姨：“地址对不上，也别在外头冻着。先找个能歇脚的地方。”', 'Clerk: "Even if the address is wrong, do not freeze out here. Find somewhere to rest."')]);
          if (!g.flag('letterStarted')) {
            g.set('letterStarted');
            return g.say([
              L('我借了纸笔，想给家里写信。写到收信地址时，手忽然停了。', 'I borrow paper and a pen to write home. At the address, my hand stops.'),
              L('阿姨：“这个小区？我没听说过。你看看旁边的街道图，再回来，咱们一起找。”', 'Clerk: "That apartment complex? I have not heard of it. Check the street map beside us, then come back. We can look together."'),
            ]);
          }
          if (!g.flag('addressChecked')) return g.say([L('阿姨指了指邮亭右边，玻璃后的街道图。', 'She points to the street map behind glass, just right of the booth.')]);
          g.say([
            L('阿姨沿着图上的路找了一遍，摇了摇头：“你说的那片，现在还是空地呢。”', 'She traces the streets and shakes her head. "The place you mean is still an empty lot."'),
            L('我把信折好。家里的地址还记得，可这封信已经无处可寄。', 'I fold the letter. I still remember my address, but there is nowhere to send it.'),
          ], () => Q.complete(g, 'letter'));
        },
      },
      {
        id: 'map', name: L('旧街道图', 'Street map'), x: 352, y: 184, w: 100, h: 111, walkX: 380, sfx: 'paper',
        use(g) {
          g.set('addressChecked');
          g.say([
            L('纸地图上没有我记得的小区。那一片只画着空地和几间平房。', 'The apartment complex I remember is absent from the paper map. Only open ground and a few low houses.'),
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
      Q.phoneHotspot('street', 820),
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
            L('菜行楼上是一间舞厅。窗户里转着彩灯，隐约传来慢四的音乐。', 'Above the market is a dance hall. Colored lights turn behind its windows; a slow foxtrot drifts down.'),
            L('我顺着窄楼梯走上去，掀开厚厚的棉门帘。', 'I climb the narrow stairs and push aside the heavy padded curtain.'),
          ], () => {
            g.player.target = null; g.player.action = null; g.keys = {};
            g.cinematic = { stage: 'dance', time: 0, speaking: false };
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
      R(c, '#3b3e39', 33, 241, 80, 163); R(c, '#72796a', 40, 247, 66, 157);
      T(c, '#d3c8aa', '单元门', 73, 236, 16, 'center');
      R(c, '#48634e', 188, 181, 143, 222);
      poly(c, '#354b3c', [176, 183, 199, 157, 323, 157, 342, 183]);
      R(c, '#d3c9a9', 196, 187, 126, 28); T(c, '#38513d', '中国邮电', 258, 207, 19, 'center');
      R(c, '#233f35', 202, 221, 110, 108);
      R(c, '#9d977d', 200, 329, 112, 13);
      R(c, '#436d4b', 307, 337, 32, 69); R(c, '#182f27', 312, 346, 21, 5);
      R(c, '#625e4f', 349, 180, 106, 117); R(c, '#d4c8a9', 355, 187, 94, 103);
      for (let i = 0; i < 5; i++) line(c, '#928b72', 3, [361, 202 + i * 18, 444, 199 + i * 17]);
      line(c, '#b1755c', 4, [384, 190, 406, 282]);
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
      A.snowGround(c);
      A.bicycle(c, 360, 427);
      A.npc(c, 263, 439, { coat: '#385b47', hat: '#34503c' });
      A.npc(c, 529, 439, { coat: '#686551', hat: '#555b59', scale: 0.8 });
      A.npc(c, 187, 383, { coat: '#777264', scarf: '#9e6257', scale: 0.53 });
      if (g.state.flags.phoneLocation === 'street') A.npc(c, 820, 450, { coat: '#4b3830', phone: true, scarf: '#9a8457' });
      A.routeLabels(c, g, L('房间', 'Room'), L('大西菜行', 'Daxi Market'));
    },
    front(c, g) {
      if (!g.cinematic) A.snowfall(c, g.time, 30, 0.55);
    },
    update(g, dt) {
      const shot = g.cinematic;
      if (!shot || shot.stage !== 'dance') return;
      shot.time += dt;
      if (shot.time < 1.5 || shot.speaking) return;
      shot.speaking = true;
      g.say([
        L('灯光一圈一圈扫过舞池。一对对舞伴慢慢地转，没有人注意到我。', 'Light sweeps the floor in circles. Couples turn slowly. Nobody notices me.'),
        L('我在墙边的椅子上坐下。心里想着一个人，却连邀请谁跳一支舞的勇气都没有。', 'I sit on a chair by the wall. Someone is in my thoughts, yet I lack the courage to ask anyone to dance.'),
        L('舞池那一头，也有一个人默默地坐着，像我一样。', 'Across the floor, someone else sits silently, just like me.'),
        L('我站起来，他也站起来。', 'I stand. So does he.'),
        L('……是一整面墙的镜子。', '...It is a mirrored wall.'),
      ], () => { g.cinematic = null; g.set('danceSeen'); g.moment(g, 'dance'); });
    },
    over(c, g) {
      const shot = g.cinematic;
      if (!shot || shot.stage !== 'dance') return;
      c.save(); c.globalAlpha = Math.min(1, shot.time / 1.2);
      R(c, '#140f18', 0, 0, 960, 540);
      R(c, '#2a2026', 0, 410, 960, 130);
      // mirrored wall on the right
      R(c, '#4a3c30', 640, 60, 300, 360); R(c, '#1d1a26', 652, 72, 276, 336);
      for (let k = 0; k < 14; k++) {
        const a = g.time * 0.7 + k * 0.45;
        c.save(); c.globalAlpha = 0.18;
        A.circ(c, ['#d07080', '#7090d0', '#d0c070', '#80d090'][k % 4], 480 + Math.cos(a) * 420, 230 + Math.sin(a * 1.3) * 160, 26);
        c.restore();
      }
      for (let k = 0; k < 3; k++) {
        const x = 300 + k * 110 + Math.sin(g.time * 0.8 + k) * 12;
        A.npc(c, x - 12, 440, { coat: '#3b3340', scale: 0.7 });
        A.npc(c, x + 12, 440, { coat: '#4a3a44', girl: true, facing: -1, scale: 0.66 });
      }
      R(c, '#3a2e26', 120, 380, 60, 8); R(c, '#3a2e26', 124, 388, 6, 34); R(c, '#3a2e26', 170, 388, 6, 34);
      A.player(c, 150, 440, 1, 0, false);
      c.save(); c.globalAlpha *= 0.55; A.player(c, 790, 440, -1, 0, false); c.restore();
      R(c, 'rgba(160,170,190,0.08)', 652, 72, 276, 336);
      c.restore();
    },
  };
})();
