// 拾遗: lines of verse, gathered as the player finds them.
// Entries with `time` are the 五个一瞬间 moments and appear on a timestamp card.
(function () {
  const L = G.L;
  const V = {
    epigraph: { lines: [
      L('记忆就像是落叶，一夜的雨过后，撒得满地都是。', 'Memories are like fallen leaves: after a night of rain, they lie scattered everywhere.'),
    ] },
    wake: { time: '2:01 AM', lines: [
      L('没有恶梦，却莫名的突然醒来，', 'No nightmare, yet I wake suddenly, for no reason,'),
      L('一时间不明白为何会在黑暗中。', 'and for a moment cannot understand why I am in the dark.'),
    ] },
    mirror: { lines: [
      L('也许某一天，我从昏迷中苏醒，看到身边是陌生的人，陌生的世界，', 'Perhaps one day I will wake from a stupor among strangers, in a stranger world,'),
      L('镜子中，是陌生的自己。', 'and in the mirror, a stranger who is me.'),
    ] },
    album: { time: '11:05 PM', lines: [
      L('翻起父母结婚时的相册，突然想到：', 'Leafing through a wedding album, it suddenly occurs to me:'),
      L('如果没有他们的结合，怎会有这样的我。', 'without their union, how could there be a me like this?'),
      L('我是多偶然。', 'How accidental I am.'),
    ] },
    drawer: { lines: [
      L('柜子里的爱情，抽屉里的忧伤，', 'Love kept in the cupboard, sorrow kept in the drawer,'),
      L('每一件都是那么难舍。', 'each one so hard to let go.'),
    ] },
    water: { lines: [
      L('阳光透过窗上的一杯清水，在雪白的墙上投射出波浪。', 'Sunlight through a glass of water on the sill casts waves across the white wall.'),
      L('真的孤独是我自己的选择，思念却是不曾邀请的来访。', 'True loneliness was my own choice. Longing is a visitor I never invited.'),
    ] },
    snow: { lines: [
      L('冬天握在手里，捧在胸前，都留不住，', 'Winter, held in the hand, cupped to the chest, cannot be kept;'),
      L('就这么悄然溜走了。', 'it simply slips away.'),
    ] },
    dance: { time: '8:35 PM', lines: [
      L('懦弱得不敢去邀请她跳一支舞，独自坐在舞场外。', 'Too timid to ask her to dance, I sit alone at the edge of the floor.'),
      L('透过舞动的人群，屋子的那一端，有一个人像我一样默默地坐着。', 'Past the dancers, across the room, someone sits as silently as I do.'),
      L('刚刚站起，却发现只不过是镜子中的自己。', 'I stand, and find it is only myself in the mirror.'),
    ] },
    queue: { time: '1:55 PM', lines: [
      L('站在长长的队里，心情恶劣到极点。', 'Standing in a long queue, in the foulest of moods.'),
      L('一个小女孩对着我微笑，只是一秒钟，', 'A little girl smiles at me. Only for a second,'),
      L('那笑容却印在了心底。', 'yet the smile stays printed on my heart.'),
    ] },
    fish: { lines: [
      L('时间是水中顺流而游的鱼，', 'Time is a fish swimming with the current;'),
      L('游过去了，就再也回不来了。', 'once it has swum past, it never comes back.'),
    ] },
    record: { lines: [
      L('我的思想已经后退到一个与现实脱轨的年代。', 'My mind has slipped back to an age derailed from the present.'),
    ] },
    kids: { lines: [
      L('“生生死死，我们都是木头人，谁也不动一下！”', '"Living or dying, we are all wooden people. Nobody move!"'),
    ] },
    beach: { time: '8:11 AM', lines: [
      L('早晨，雪停了。', 'Morning. The snow has stopped.'),
      L('无法说服自己不去躺在那片无人踩过的积雪，', 'I cannot talk myself out of lying down in the untouched snow,'),
      L('闭上眼睛，幻想自己在一片银色的沙滩上。', 'eyes closed, imagining myself on a silver beach.'),
    ] },
    fort: { lines: [
      L('青春是沙滩上堆砌的城堡，', 'Youth is a castle heaped up on the sand;'),
      L('岁月是周期反复、源源不断的潮起潮落。', 'the years are tides, rising and falling without end.'),
    ] },
    concept: { lines: [
      L('过去的自己只是一个概念，在自己的眼中不断的变化。', 'The self I used to be is only an idea, changing every time I look.'),
    ] },
    nobody: { lines: [
      L('如果我根本不存在，只是你的一个念头，', 'What if I never existed, and was only a passing thought of yours?'),
      L('当你忘却我的时候，我就会消失得无影无踪。', 'When you forget me, I will vanish without a trace.'),
    ] },
    waiting: { lines: [
      L('直到现在还是时常地幻想，在一个无名的人群中，你认出了我。', 'Even now I often imagine it: in a nameless crowd, you recognize me.'),
      L('我还需要等多久？我还可以等多久？', 'How much longer must I wait? How much longer can I?'),
    ] },
    blackdot: { lines: [
      L('灰色的天，白色的地，', 'Grey sky, white ground;'),
      L('我是一个黑点。', 'I am a single dark speck.'),
    ] },
    skyline: { lines: [
      L('一个陌生又熟悉的城市背影，', 'The silhouette of a city, strange yet familiar,'),
      L('在夕阳中形成。', 'takes shape in the setting sun.'),
    ] },
  };

  G.verses = V;
  // Joined text for the notebook; the timestamp leads for the five moments.
  G.verseText = id => {
    const v = V[id], zh = v.lines.map(l => l.zh).join(''), en = v.lines.map(l => l.en).join(' ');
    return v.time ? L(v.time + '　' + zh, v.time + ' · ' + en) : L(zh, en);
  };
  G.addVerse = (g, id) => {
    if (!V[id]) throw new Error('Unknown verse: ' + id);
    if (!g.state.verses) g.state.verses = [];
    if (g.state.verses.includes(id)) return;
    g.state.verses.push(id);
    g.toast = { text: L('拾遗 · 一行诗记进了笔记  [N]', 'A line of verse kept in the notebook  [N]'), t: 2.5 };
    AU.play('paper');
    g.save();
  };
  // A 五个一瞬间 moment: timestamp card, then the lines are kept.
  G.moment = (g, id, done) => g.showCard([L(V[id].time, V[id].time), ...V[id].lines], () => {
    G.addVerse(g, id);
    if (done) done();
  });

  const thoughts = {
    mirror: { scene: 'bedroom', when: g => g.player.x > 540 && !g.flag('identityRemembered'),
      text: L('镜子中的人，是我吗？', 'The person in the mirror. Is that me?') },
    still: { scene: 'stairwell',
      text: L('一切都似乎停止了。', 'Everything seems to have stopped.') },
    journey: { scene: 'street',
      text: L('我的每一步都是旅途，我的每一秒都是漂泊中的回忆。', 'Every step I take is a journey. Every second is a memory adrift.') },
    lights: { scene: 'market',
      text: L('远处的灯火中，人影晃动，笑语不断。', 'In the distant lights, figures move. Laughter goes on.') },
    shores: { scene: 'tower', when: g => g.player.x > 740,
      text: L('世界在缩小，你和我却总是在两岸遥望。', 'The world grows smaller, yet you and I still gaze from opposite shores.') },
    hesitation: { scene: 'school', when: g => !g.flag('courage'),
      text: L('是什么让我举棋不定，停驻在这路边的肃静中？', 'What holds me undecided, standing in the stillness beside this road?') },
    acceptance: { scene: 'school', when: g => g.flag('courage'),
      text: L('接纳这所有的一切。', 'Accept all of this.') },
    towerVista: { scene: 'observation', manual: true, text: G.verseText('skyline') },
  };
  const H = G.thoughts = {
    entries: thoughts, active: null, scene: null, walked: 0, rest: 3,
    reset() { H.active = null; H.scene = null; H.walked = 0; H.rest = 3; },
    enter(g) { H.reset(); H.scene = g.state.scene; },
    show(g, id) {
      const entry = thoughts[id];
      if (!entry) throw new Error('Unknown thought: ' + id);
      if (H.scene !== g.state.scene) H.enter(g);
      if (g.flag('thought_' + id)) return;
      H.active = {
        id, text: entry.text, elapsed: 0,
        duration: Math.max(8, entry.text.zh.length / 6, entry.text.en.length / 14) + 2,
      };
    },
    update(g, dt, paused) {
      if (H.scene !== g.state.scene) H.enter(g);
      if (paused) return;
      if (H.active) {
        H.active.elapsed += dt;
        if (H.active.elapsed >= H.active.duration) {
          g.set('thought_' + H.active.id);
          H.active = null; H.rest = 8;
        }
        return;
      }
      H.rest = Math.max(0, H.rest - dt);
      if (g.player.walking) H.walked += dt;
      if (H.rest > 0 || H.walked < 1.2) return;
      const id = Object.keys(thoughts).find(key => {
        const entry = thoughts[key];
        return !entry.manual && entry.scene === g.state.scene && !g.flag('thought_' + key) &&
          (!entry.when || entry.when(g));
      });
      if (id) H.show(g, id);
    },
  };
})();
