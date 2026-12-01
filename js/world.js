(function () {
  const L = G.L;
  const quests = {
    call: {
      title: L('借一通电话', 'Borrow a telephone'),
      hint: L('找带大哥大的商人，试着联系自己和家里。', 'Find the businessman with the brick cellphone. Try your own number and home.'),
      note: L('大哥大接通了交换台，但我的手机号和家里的号码都是空号。两个熟悉的号码，在这里还不存在。', 'The brick phone reaches the network, but both my cellphone and home numbers are out of service. Neither exists here yet.'),
    },
    letter: {
      title: L('一封寄不到的信', 'A letter with nowhere to go'),
      hint: L('问街边邮亭的阿姨，再看旁边墙上玻璃框里的街区图。', 'Ask the postal clerk; check the district map behind glass on the wall beside her, then return.'),
      note: L('邮亭阿姨查过了：我记忆中的小区还没有建。写下了家的地址，却没有地方能收这封信。', 'The postal clerk checked: the apartment complex I remember has not been built. My letter has an address, but no destination.'),
    },
    neighbors: {
      title: L('熟悉的人去了哪里', 'Where are the people I know?'),
      hint: L('问菜行的买菜阿姨，她会让我去找卖豆腐的大叔。', 'Ask the market regular. She will send me to the tofu seller; then go back to her.'),
      note: L('买菜阿姨和豆腐摊主都很热心，可我说的那些熟人，他们一个也不认识。熟悉的街道里，没有谁认得我。', 'The market regular and tofu seller tried to help, but neither knows the people I remember. Nobody on these familiar streets recognizes me.'),
    },
    register: {
      title: L('登记簿里没有我', 'Missing from the register'),
      hint: L('找学校值班师傅，再到操场边的长椅查看登记簿。', 'Ask the school caretaker, then examine the register on the playground bench.'),
      note: L('学校登记簿停在1991年。那些熟悉的年份还没有到来，翻遍了也找不到属于我的那一页。', 'The school register ends in 1991. The years I remember have not happened. There is no page here that belongs to me.'),
    },
  };
  const Q = G.world = {
    quests, required: 3, reflecting: false,
    count: g => Object.keys(quests).filter(id => g.flag('quest_' + id)).length,
    ready: g => Q.count(g) >= Q.required,
    // Winter cabbage is everywhere; noticing it in three different places becomes a notebook entry.
    cabbageSources: ['stairwell', 'balconies', 'truck', 'granny'],
    cabbage(g, id) {
      g.set('cabbage_' + id);
      if (Q.cabbageSources.filter(s => g.flag('cabbage_' + s)).length >= 3) {
        g.addClue('winterStore', L('楼道里、阳台上、街上、菜行里，到处都是成堆的大白菜。每个人都在为一个冬天做准备——一个比我记忆里更长的冬天。', 'In the stairwell, on balconies, on the street, in the market: cabbage piled everywhere. Everyone is preparing for a winter longer than the ones I remember.'));
      }
    },
    init(g, random = Math.random) {
      Q.reflecting = false;
      if (g.state.flags.phoneLocation === undefined) g.set('phoneLocation', random() < 0.5 ? 'street' : 'market');
      if (!['street', 'market'].includes(g.state.flags.phoneLocation)) throw new Error('Invalid saved phone location');
      AU.setMood(g.flag('met') ? 'meeting' : g.flag('courage') ? 'alone' : 'winter');
    },
    onEnter(g) {
      AU.setMood(g.flag('met') ? 'meeting' : g.flag('courage') ? 'alone' : 'winter');
      if (Q.ready(g) && !g.flag('courage') && !g.flag('met')) Q.reflect(g);
    },
    complete(g, id) {
      if (!quests[id]) throw new Error('Unknown quest: ' + id);
      if (g.flag('quest_' + id)) return;
      g.set('quest_' + id);
      g.addClue('quest_' + id, quests[id].note);
      if (Q.ready(g) && !g.flag('courage')) Q.reflect(g);
    },
    reflect(g) {
      if (Q.reflecting || g.flag('courage')) return;
      Q.reflecting = true;
      g.say([
        L('我一直在找一条回去的路。可每一条熟悉的线索，都断在同一个地方。', 'I keep searching for a way back. Every familiar thread breaks at the same place.'),
        L('不是摆设，不是旧节目，也不是谁在跟我开玩笑。这里真的是1991年。', 'Not old props. Not a rerun. Nobody is playing a trick on me. This really is 1991.'),
        L('我认识的人，还没有走到我认识他们的那一天。知道我是谁的人，在这里一个也没有。', 'The people I know have not yet reached the day I meet them. Nobody here knows who I am.'),
        L('我真的，一个人留在过去了。', 'I really am here alone, in the past.'),
        ...G.verses.nobody.lines,
        gg => gg.addVerse(gg, 'nobody'),
        g.flag('girlSeen')
          ? L('可操场上的那个身影……我还没有问过她的名字。', 'But that figure in the playground... I have not even asked her name.')
          : L('不知为什么，我总想去学校的操场。仿佛有什么人，正等在那里。', 'I do not know why I keep thinking of the school playground. As though someone is waiting there.'),
      ], () => {
        g.set('courage');
        g.addClue('alone', L('我独自在1991年。但我还可以向一个人走去。去大西四小学操场，和她说句话。', 'I am alone in 1991. But I can still walk toward someone. Go to the Daxi Fourth School playground and speak to her.'));
        Q.reflecting = false;
        AU.setMood('alone');
      });
    },
    journal(g) {
      const progress = L(`支线 ${Q.count(g)}/${Q.required} · 任意完成三项`, `Side quests ${Q.count(g)}/${Q.required} · complete any three`);
      const goal = g.flag('courage')
        ? L('现在：回到学校操场，向她开口。', 'Now: return to the playground and speak to her.')
        : L('现在：去街上寻找回家的线索。N 随时查看进展。', 'Now: look for a way home. Press N to check your progress.');
      return [{ text: goal }, { text: progress }, ...Object.entries(quests).map(([id, quest]) => ({
        text: g.flag('quest_' + id)
          ? L('已完成 · ' + quest.title.zh, 'Done · ' + quest.title.en)
          : L('待寻找 · ' + quest.title.zh + '：' + quest.hint.zh, 'Open · ' + quest.title.en + ': ' + quest.hint.en),
      }))];
    },
    phoneHotspot(location, x) {
      return {
        id: 'businessman', name: L('拿着大哥大的商人', 'Businessman with a brick phone'),
        x: x - 27, y: 238, w: 60, h: 210, walkX: x - 40, sfx: 'talk',
        visible: g => g.state.flags.phoneLocation === location,
        use(g) {
          if (g.flag('quest_call')) return g.say([
            L('商人：“再试也行。天这么冷，别在外头站太久。”', 'Businessman: "You can try again. It is cold. Do not stay out too long."'),
            L('我把那两个号码又默念了一遍。它们没有变，变的是我所在的时间。', 'I silently repeat both numbers. They have not changed. The time around me has.'),
          ]);
          g.say([
            L('他把砖头一样的大哥大换到另一只手。我鼓起勇气，问能不能借用一下。', 'He shifts the brick-sized phone to his other hand. I ask if I could borrow it.'),
            L('商人：“着急联系家里？打吧，别客气。”', 'Businessman: "Trying to reach home? Go ahead."'),
            L('我先拨自己的手机号码。每个数字都记得清清楚楚。', 'First, my own cellphone number. I remember every digit.'),
            () => AU.play('dial'),
            L('听筒里只有冰冷的提示：“您拨打的号码是空号。”', 'A cold announcement in the receiver: "The number you have dialed is not in service."'),
            () => AU.play('unavailable'),
            L('我又拨了家里的号码。这一次，手指有点发抖。', 'Then my home number. This time my fingers tremble.'),
            () => AU.play('dial'),
            L('还是空号。没有人接，也没有人在另一端等我。', 'Not in service either. Nobody answers. Nobody is waiting at the other end.'),
            () => AU.play('unavailable'),
            L('商人：“是不是记错号了？” 我摇摇头，把电话还给他。', 'Businessman: "Could you have remembered it wrong?" I shake my head and return the phone.'),
          ], () => Q.complete(g, 'call'));
        },
      };
    },
    endLight: true,
    endText: [
      L('一九九一年，十二月。', 'December, 1991.'),
      L('走了几十年，才走到她面前。', 'It took decades to walk this far. To her.'),
      L('原来我要找的，一直在这里等我。', 'What I was searching for had been waiting here all along.'),
      L('当时不能体会到的，是纯洁。', 'What I could not feel then was how pure it was.'),
      L('这一次，不会再错过了。', 'This time, we will not miss each other.'),
      L('终 · 按 R 重新开始', 'End · Press R to begin again'),
    ],
  };
})();
