(function () {
  const { rect: R, poly, circ, ell, line, text: T } = A;
  const L = G.L, Q = G.world;

  function cabbage(c, x, y, s = 1) {
    ell(c, '#dfe2c6', x, y, 15 * s, 12 * s);
    ell(c, '#9fb27a', x - 4 * s, y - 2 * s, 11 * s, 10 * s);
    ell(c, '#c9d1a4', x + 5 * s, y + 1 * s, 8 * s, 9 * s);
  }

  G.scenes.stairwell = {
    name: L('楼道 · 单元门里', 'Stairwell · inside the entrance'),
    floorY: 470, minX: 40, maxX: 920,
    exits: { left: { to: 'street', x: 120 }, right: { to: 'bedroom', x: 160 } },
    onEnter(g) {
      if (g.flag('stairsVisited')) return;
      g.set('stairsVisited');
      g.say([
        L('楼道里很暗。煤烟、白菜，还有潮湿的水泥味，一下子涌了上来。', 'The stairwell is dim. Coal smoke, cabbage, damp concrete: the smell rises all at once.'),
        L('这个味道，我闭上眼睛都认得。可我不记得自己住过这栋楼。', 'I would know this smell with my eyes closed. Yet I do not remember ever living in this building.'),
      ]);
    },
    hotspots: [
      {
        id: 'out', name: L('单元门 · 去大西路', 'Entrance door · to Daxi Road'), x: 18, y: 140, w: 118, h: 272, walkX: 60, sfx: 'door',
        use: g => g.goto('street', 120),
      },
      {
        id: 'coal', name: L('门后的蜂窝煤', 'Coal briquettes behind the door'), x: 138, y: 350, w: 44, h: 66, walkX: 160, sfx: 'cloth',
        use(g) {
          g.say([
            L('门后码着一摞蜂窝煤。墙角被煤灰染黑了，鞋底踩上去沙沙响。', 'Honeycomb coal briquettes are stacked behind the door. The corner is black with coal dust; it grits under my shoes.'),
            L('谁家出门，都会带一点煤灰进来。整栋楼的冬天，就是这样一点点攒出来的。', 'Everyone who comes in tracks a little coal dust with them. The whole building\'s winter piles up like this, a bit at a time.'),
          ]);
        },
      },
      {
        id: 'bikes', name: L('门洞里的自行车', 'Bicycles in the entrance hall'), x: 185, y: 340, w: 215, h: 85, walkX: 290, sfx: 'metal',
        use(g) {
          g.say([
            L('两辆二八自行车挤在门洞里，车把上还挂着棉手套。晚上怕丢，都推进楼里来。', 'Two roadster bicycles are squeezed into the entrance hall, padded gloves still hanging from the handlebars. Nobody leaves a bike outside overnight.'),
            L('后座上用麻绳绑着一块木板。前两天，大概刚驮过冬储菜。', 'A board is tied to one rack with twine. It probably carried winter cabbage home a few days ago.'),
          ]);
        },
      },
      {
        id: 'pipes', name: L('墙上的暖气管', 'Exposed heating pipes'), x: 280, y: 220, w: 72, h: 44, walkX: 316, sfx: 'metal',
        use(g) {
          g.say([
            L('暖气管子就这么明着走在墙上，接头处缠着旧棉絮和布条。', 'The heating pipes run bare along the wall. The joints are wrapped in old cotton batting and strips of cloth.'),
            L('我把手贴上去。烫的。整栋楼的暖和，都是从这根管子里流过来的。', 'I lay my hand on one. Hot. The whole building\'s warmth flows through this pipe.'),
          ]);
        },
      },
      {
        id: 'notices', name: L('墙上的手写通知', 'Handwritten notices'), x: 378, y: 118, w: 152, h: 102, walkX: 455, sfx: 'paper',
        use(g) {
          g.say([
            L('墙上直接糊着几张通知，用的是浆糊，字全是手写的。', 'Several notices are pasted straight onto the wall. All of them are handwritten.'),
            L('“各户注意：本月水费每户八角，请于二十五日前交到三楼老张家。”', '"Attention all households: water this month is eighty fen each. Pay at Old Zhang\'s, third floor, by the 25th."'),
            L('另一张写着“明日停水”。日期被返潮的墙洇开了，看不清是哪一天。', 'Another reads "Water off tomorrow." Damp from the wall has blurred the date.'),
            L('没有一张是打印的。连通知上，都留着某个人的笔迹。', 'Nothing is printed. Even the notices carry someone\'s handwriting.'),
          ]);
        },
      },
      {
        id: 'cabbage', name: L('墙角的一捆大白菜', 'Cabbages against the wall'), x: 415, y: 285, w: 120, h: 128, walkX: 470, sfx: 'cloth',
        use(g) {
          g.say([
            L('一捆大白菜靠在墙角，外面几层老帮子已经冻得发干。', 'A bundle of cabbages leans in the corner, the outer leaves dried stiff by the cold.'),
            L('墙上有人用粉笔写了个姓：“李”。这样，谁也不会拿错。', 'Someone has chalked a surname on the wall above it: 李, Li. That way nobody takes the wrong ones.'),
            gg => Q.cabbage(gg, 'stairwell'),
          ]);
        },
      },
      {
        id: 'fu', name: L('邻居家的门', 'A neighbor\'s door'), x: 548, y: 175, w: 80, h: 237, walkX: 588, sfx: 'paper',
        use(g) {
          g.say([
            L('邻居家门上贴着一个倒着的“福”字。红纸已经褪成了浅粉。', 'A 福, "good fortune", is pasted upside down on the neighbor\'s door. The red paper has faded to pale pink.'),
            L('是去年春节贴的。福到了——一直到了今天，也没人揭下来。', 'Left from last Spring Festival. Fortune has arrived, and nobody has taken it down since.'),
            L('门里传来炒菜声，收音机在说评书。门外的我，谁也不认识。', 'Behind the door: a wok sizzling, a radio storyteller. Out here, I know no one.'),
          ]);
        },
      },
      {
        id: 'understairs', name: L('楼梯底下', 'Under the stairs'), x: 700, y: 322, w: 220, h: 90, walkX: 800, sfx: 'cloth',
        use(g) {
          g.say([
            L('楼梯底下塞得满满的：一麻袋土豆，一垛白菜，上面盖着一床旧棉被。', 'The space under the stairs is packed: a sack of potatoes, a stack of cabbages, an old quilt thrown over the top.'),
            L('怕冻，也怕人顺手拿走。这一家的冬天，都靠这些了。', 'Covered against the frost, and against wandering hands. A family\'s whole winter is under here.'),
            gg => Q.cabbage(gg, 'stairwell'),
          ]);
        },
      },
      {
        id: 'up', name: L('上楼 · 回到房间', 'Upstairs · back to the room'), x: 640, y: 40, w: 320, h: 270, walkX: 905, sfx: 'door',
        use: g => g.goto('bedroom', 160),
      },
    ],
    draw(c, g) {
      R(c, '#bdb59e', 0, 0, 960, 262);
      R(c, '#a9a18b', 0, 0, 960, 18);
      // green oil paint on the lower wall, scuffed
      R(c, '#4c6e5a', 0, 262, 960, 150); R(c, '#3a5747', 0, 258, 960, 5);
      for (const [x, y, w] of [[92, 330, 30], [360, 300, 22], [610, 372, 40], [250, 380, 18]]) R(c, 'rgba(160,170,140,0.25)', x, y, w, 6);
      // floor with coal dust in the corners
      R(c, '#76716a', 0, 410, 960, 130);
      for (let x = 0; x < 1000; x += 90) line(c, '#6a665e', 1, [x, 410, x - 60, 540]);
      c.save(); c.globalAlpha = 0.5;
      ell(c, '#2a2724', 150, 418, 70, 9); ell(c, '#2a2724', 640, 414, 40, 6); ell(c, '#2a2724', 940, 416, 40, 7);
      c.restore();
      // exposed heating pipes
      line(c, '#8d8577', 7, [0, 232, 620, 232, 620, 20]);
      line(c, '#7f786b', 6, [0, 248, 636, 248, 636, 20]);
      for (const x of [80, 220, 480]) R(c, '#5e584e', x, 226, 5, 28);
      R(c, '#d6ccb4', 296, 224, 26, 32); line(c, '#b07a5a', 2, [298, 230, 320, 236]); line(c, '#b07a5a', 2, [298, 246, 320, 242]);
      // entrance door, one leaf ajar onto the snow
      R(c, '#38342d', 18, 138, 118, 276);
      R(c, '#e7e4da', 74, 150, 10, 262);
      R(c, '#6a5944', 26, 148, 48, 264); R(c, '#5e4f3c', 84, 148, 46, 264);
      R(c, '#a8b2b1', 33, 164, 34, 62); R(c, '#9aa5a5', 90, 164, 34, 62);
      line(c, '#6a5944', 2, [50, 164, 50, 226]); line(c, '#5e4f3c', 2, [107, 164, 107, 226]);
      poly(c, '#e4e1d6', [26, 412, 132, 412, 150, 422, 10, 422]);
      // honeycomb coal
      for (let row = 0; row < 4; row++) for (let k = 0; k < 2; k++) {
        const x = 146 + k * 17, y = 400 - row * 13;
        R(c, '#2c2926', x, y, 15, 12);
        for (let h = 0; h < 3; h++) circ(c, '#4a4540', x + 4 + h * 3.5, y + 6, 1);
      }
      A.bicycle(c, 205, 392);
      A.bicycle(c, 290, 398);
      R(c, '#8a6a46', 322, 346, 44, 6); line(c, '#b59b6a', 1, [330, 346, 334, 352]);
      R(c, '#6b4b3a', 225, 344, 10, 12); R(c, '#6b4b3a', 314, 350, 10, 12);
      // handwritten notices, pasted straight onto the wall
      poly(c, '#d9d0b4', [384, 128, 446, 124, 448, 200, 386, 204]);
      T(c, '#5a4a3a', '通 知', 416, 146, 13, 'center');
      for (let k = 0; k < 5; k++) line(c, '#8a7c66', 1, [393, 158 + k * 8, 436 - (k % 2) * 8, 157 + k * 8]);
      poly(c, '#cfc7ab', [454, 138, 522, 140, 520, 214, 452, 210]);
      T(c, '#6a4a3a', '停 水', 487, 157, 12, 'center');
      for (let k = 0; k < 4; k++) line(c, '#968a72', 1, [462, 170 + k * 9, 508, 171 + k * 9]);
      c.save(); c.globalAlpha = 0.35; ell(c, '#8f8466', 496, 200, 20, 9); c.restore();
      poly(c, '#d4cbb0', [404, 206, 430, 207, 428, 222, 410, 218]);
      // chalked surname above a bundle of cabbages
      c.save(); c.globalAlpha = 0.82; T(c, '#eceadf', '李', 474, 312, 30, 'center');
      line(c, '#eceadf', 2, [474, 320, 474, 338, 466, 330]); line(c, '#eceadf', 2, [474, 338, 482, 330]); c.restore();
      for (const [x, y] of [[436, 398], [466, 400], [496, 398], [450, 376], [482, 376], [466, 354]]) cabbage(c, x, y);
      line(c, '#a8915e', 2, [426, 388, 510, 388]);
      // neighbor's door with last Spring Festival's upside-down 福
      R(c, '#3a2a1f', 544, 172, 88, 242); R(c, '#6f4b34', 550, 178, 76, 236);
      R(c, '#b9786a', 534, 180, 9, 150); R(c, '#b9786a', 633, 180, 9, 150);
      circ(c, '#c9a85a', 614, 300, 4);
      c.save(); c.translate(588, 246);
      c.rotate(Math.PI / 4); R(c, '#c56a5b', -22, -22, 44, 44);
      c.rotate(Math.PI * 3 / 4); T(c, '#3e2016', '福', 0, 11, 30, 'center');
      c.restore();
      // staircase rising to the right
      poly(c, '#8f8979', [650, 412, 960, 412, 960, 92]);
      for (let k = 0; k < 11; k++) {
        const x = 650 + k * 28, y = 412 - k * 29;
        poly(c, '#a49e8d', [x, y, x + 28, y, x + 28, y - 29, x + 30, y - 29]);
        line(c, '#6f6a5e', 2, [x, y, x + 28, y]);
      }
      line(c, '#3f3a33', 4, [648, 330, 940, 34]);
      for (let k = 0; k < 10; k++) line(c, '#3f3a33', 2, [660 + k * 28, 318 - k * 28.5, 660 + k * 28, 388 - k * 29]);
      // under the stairs: potatoes, cabbages, an old quilt
      poly(c, '#8a7552', [742, 412, 790, 412, 796, 372, 776, 360, 748, 370]);
      for (let k = 0; k < 4; k++) circ(c, '#a48a5c', 754 + k * 10, 410, 4);
      for (const [x, y] of [[820, 400], [850, 400], [880, 400], [836, 380], [866, 380]]) cabbage(c, x, y, 0.95);
      poly(c, '#8d5a5a', [806, 372, 900, 366, 912, 392, 892, 398, 812, 394]);
      for (let k = 0; k < 4; k++) circ(c, '#c9a3a0', 824 + k * 22, 382, 3);
      // bare stairwell bulb
      line(c, '#2b2723', 2, [560, 0, 560, 64]); circ(c, '#e8dcb0', 560, 72, 7);
      A.routeLabels(c, g, L('大西路', 'Daxi Road'), L('上楼回房间', 'Upstairs to the room'));
    },
    light(c) {
      const gr = c.createRadialGradient(560, 90, 20, 480, 260, 680);
      gr.addColorStop(0, 'rgba(255,215,140,0.12)'); gr.addColorStop(1, 'rgba(10,8,6,0.5)');
      c.fillStyle = gr; c.fillRect(0, 0, 960, 540);
      c.save(); c.globalCompositeOperation = 'lighter';
      const door = c.createRadialGradient(79, 300, 10, 79, 320, 260);
      door.addColorStop(0, 'rgba(150,170,190,0.22)'); door.addColorStop(1, 'rgba(150,170,190,0)');
      c.fillStyle = door; c.fillRect(0, 60, 360, 480);
      c.restore();
    },
  };
})();
