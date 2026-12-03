(function () {
  const L = G.L;
  const identity = L('我叫木于丁。这里确实是1991年12月。我记得自己长大、离开，记得后来那么多年的日子。那些经历没有消失，是我走回了它们之前。', 'My name is Mu Yuding. This really is December 1991. I remember growing up, leaving, and all the years that followed. Those years have not disappeared. I have walked back to before them.');
  const nextStep = L('我以为自己被留在过去，独自一人。现在我记起了自己，却还欠一个人一句问候。去大西四小学操场，和她说句话。', 'I thought I had been left alone in the past. Now I remember myself, but there is still someone I have not greeted. Go to the Daxi Fourth School playground and speak to her.');
  const towerStep = L('菜行右边的路通向彩电塔、青年公园。我像是曾在塔下等过一个人，又一起沿着水边走。哪一年？和谁？去绕一圈，再登塔看看。', 'The road beyond the market leads to the TV Tower and Youth Park. I seem to remember waiting for someone beneath it, then walking beside the water together. Which year? With whom? Walk around its base, then go up.');
  const cashNote = L('缝纫机抽屉里，红绳钥匙旁有一张折好的五元纸币。我把它和钥匙一起收进口袋。', 'Beside the red-string key in the sewing-machine drawer was a folded five-yuan note. I put both in my pocket.');
  function remember(g) {
    g.set('identityRemembered');
    g.addClue('identity', identity);
    g.set('courage');
    g.addClue('alone', nextStep);
    g.state.clues.find(clue => clue.id === 'alone').text = nextStep;
  }
  const quests = {
    bedroom: {
      title: L('房间指向的冬天', 'The winter inside the room'),
      hint: L('必做：开灯，查看亚运会海报、三个电视频道和十二月挂历，读完推断。', 'Required: turn on the light, examine the Games poster, all three TV channels and the December calendar; finish the deduction.'),
      note: L('房间里的证据都指向1991年12月。可我无法相信，也想不起自己的名字。一切熟悉，却又不属于我。还得出去找证据。', 'The room points to December 1991. I cannot believe it, or remember my own name. Everything is familiar, yet none of it feels mine. I need evidence outside.'),
    },
    tower: {
      title: L('塔下没有等到的人', 'The person missing beneath the tower'),
      hint: L('必做：菜行向右。找塔脚、长椅、河边，再换零钱买票登塔，走到观景窗。', 'Required: right of the market. Search the tower foot, bench and canal; get change, buy a ticket, take the lift and examine the viewing window.'),
      note: L('我绕过塔脚、长椅和结冰的河岸，没有找到记忆里同行的人。登到观光厅，满城窗户里都亮着别人的冬天。我一直留着身边那半步空位，原来不是为了一个人走回去。', 'At the tower foot, bench and frozen canal, I found no one from that half-remembered walk. From the observation hall, every lit window held someone else\'s winter. I kept half a step empty beside me. Perhaps I was never meant to walk back alone.'),
    },
    call: {
      title: L('借一通电话', 'Borrow a telephone'),
      hint: L('找带大哥大的商人，试着联系自己和家里。', 'Find the businessman with the brick cellphone. Try your own number and home.'),
      note: L('我拨完记忆里的十一位手机号，商人却说沈阳本地号六位，外地有七位的。手机和家里的号码都接不通。也许错的不是数字，而是它们所属的年代。', 'I dial my remembered eleven-digit cellphone number. The owner says local Shenyang numbers have six digits; some other cities use seven. Neither my cellphone nor my home number connects. Perhaps the digits belong to a different time.'),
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
    quests, required: 4, outdoorRequired: 2, reflecting: false,
    cashNote,
    count: g => Object.keys(quests).filter(id => g.flag('quest_' + id)).length,
    outdoorCount: g => ['call', 'letter', 'neighbors', 'register'].filter(id => g.flag('quest_' + id)).length,
    ready: g => g.flag('quest_bedroom') && g.flag('quest_tower') && Q.outdoorCount(g) >= Q.outdoorRequired,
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
      // Earlier versions required the room deduction before leaving, but did not count it as a quest.
      if (!g.flag('quest_bedroom') && (g.flag('revealed') || g.flag('doorUnlocked') ||
        (g.flag('introDone') && ['stairwell', 'street', 'market', 'school', 'tower', 'observation'].includes(g.state.scene)))) {
        g.set('quest_bedroom');
        g.set('revealed');
      }
      for (const [id, quest] of Object.entries(quests)) {
        if (g.flag('quest_' + id)) g.addClue('quest_' + id, quest.note);
      }
      // Old key holders took the same drawer contents; never replenish spent cash.
      if (g.flag('key') && !g.flag('cashTaken')) g.set('cashTaken');
      if (g.flag('cashTaken')) g.addClue('cash', cashNote);
      if (g.flag('courage') || g.flag('met') || g.flag('finished')) remember(g);
      if (!g.flag('quest_tower') && !g.flag('met') && !g.flag('finished')) g.set('courage', false);
      for (const clue of g.state.clues) {
        const quest = quests[clue.id.replace(/^quest_/, '')];
        if (clue.id.startsWith('quest_') && quest) clue.text = quest.note;
        if (clue.id === 'alone') clue.text = g.flag('courage') ? nextStep : towerStep;
        if (clue.id === 'reveal') clue.text = quests.bedroom.note;
      }
      if (g.state.flags.phoneLocation === undefined) g.set('phoneLocation', random() < 0.5 ? 'street' : 'market');
      if (!['street', 'market'].includes(g.state.flags.phoneLocation)) throw new Error('Invalid saved phone location');
      AU.setMood(g.flag('met') ? 'meeting' : g.flag('courage') ? 'alone' : 'winter');
      g.save();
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
      if (!Q.ready(g) || Q.reflecting || g.flag('courage')) return;
      Q.reflecting = true;
      g.say([
        L('我一直在找一条回去的路。可每一条熟悉的线索，都断在同一个地方。', 'I keep searching for a way back. Every familiar thread breaks at the same place.'),
        L('屋里的东西，还能说是旧物。可走出那扇门，街上的人也把这个冬天，当成理所当然的今天。', 'The things in the room could have been keepsakes. But outside that door, everyone lives in this winter as naturally as today.'),
        L('不是摆设，不是旧节目，也不是谁在跟我开玩笑。这里确实是1991年，十二月。', 'Not old props. Not a rerun. Nobody is playing a trick on me. This really is December 1991.'),
        L('我认识的人，还没有走到我认识他们的那一天。知道我是谁的人，在这里一个也没有。', 'The people I know have not yet reached the day I meet them. Nobody here knows who I am.'),
        L('我真的，一个人留在过去了。', 'I really am here alone, in the past.'),
        ...G.verses.nobody.lines,
        gg => gg.addVerse(gg, 'nobody'),
        ...(g.flag('identityRemembered') ? [
          L('我没有再忘记自己的名字。只是直到登上那座塔，才明白记起自己，并不等于知道该往哪里去。', 'I have not forgotten my name again. Only up on the tower did I understand: remembering myself is not the same as knowing where to go.'),
        ] : [
          L('可那些散落的画面，开始一张一张接起来。我记得自己长大，离开，记得后来那么多年的日子。', 'Yet the scattered images begin to join. I remember growing up, leaving, all the years that followed.'),
          L('还有一个被我忘记的名字。不是别人的，是我的。', 'And a name I had forgotten. Not someone else\'s. Mine.'),
          L('木于丁。我叫木于丁。', 'Mu Yuding. My name is Mu Yuding.'),
        ]),
        L('这些路没有把我送回去，却一点一点，把我还给了自己。', 'These roads have not taken me home. Little by little, they have given me back to myself.'),
        L('在塔上，我把整座城找了一遍。现在才明白，不必等到认清每一扇窗，才敢敲一扇门。', 'From the tower I searched the whole city. I do not have to recognize every window before daring to knock on one door.'),
        L('只是记起自己，还不算走完。有一个人的名字仍在雾里，一想到她，心就像漏跳了一拍。', 'Remembering myself is not the whole journey. Someone else\'s name is still in the mist. The thought of her makes my heart miss a beat.'),
        g.flag('girlSeen')
          ? L('可操场上的那个身影……我还没有问过她的名字。', 'But that figure in the playground... I have not even asked her name.')
          : L('不知为什么，我总想去学校的操场。仿佛有什么人，正等在那里。', 'I do not know why I keep thinking of the school playground. As though someone is waiting there.'),
      ], () => {
        remember(g);
        Q.reflecting = false;
        AU.setMood('alone');
      });
    },
    journal(g) {
      const requiredDone = Number(g.flag('quest_bedroom')) + Number(g.flag('quest_tower')) + Math.min(Q.outdoorCount(g), Q.outdoorRequired);
      const remaining = Math.max(0, Q.outdoorRequired - Q.outdoorCount(g));
      const progress = L(`主线 ${requiredDone}/${Q.required} · 房间 + 彩电塔必做，另选四项中的两项`, `Journey ${requiredDone}/${Q.required} · bedroom + tower required; any two of four other leads`);
      const goal = g.flag('courage')
        ? L('现在：回到学校操场，向她开口。', 'Now: return to the playground and speak to her.')
        : g.flag('quest_bedroom')
          ? remaining
            ? L(`现在：另四项还差 ${remaining} 条线索。${g.flag('quest_tower') ? '塔上的风景还留在心里。' : '彩电塔也一定要去。'}`, `Now: follow ${remaining} more outdoor lead${remaining === 1 ? '' : 's'}. ${g.flag('quest_tower') ? 'The view from the tower stays with me.' : 'The tower journey is also required.'}`)
            : !g.flag('quest_tower')
              ? towerStep
              : L('现在：把心里的独白读完。有些记忆正慢慢回来。', 'Now: finish the reflection. Some memories are beginning to return.')
          : L('现在：先拼齐房间里的日期证据。我是谁？这里为什么这么眼熟？', 'Now: piece together the date evidence in the bedroom. Who am I? Why does this place feel familiar?');
      return [{ text: goal }, { text: progress }, ...Object.entries(quests).map(([id, quest]) => ({
        text: g.flag('quest_' + id)
          ? L('已完成 · ' + quest.title.zh, 'Done · ' + quest.title.en)
          : L('待寻找 · ' + quest.title.zh + '：' + (id === 'tower' ? Q.towerHint(g).zh : quest.hint.zh), 'Open · ' + quest.title.en + ': ' + (id === 'tower' ? Q.towerHint(g).en : quest.hint.en)),
      }))];
    },
    towerHint(g) {
      if (!g.flag('towerSearched')) return quests.tower.hint;
      if (!g.flag('cashTaken')) return L('回房间开灯，查看缝纫机抽屉，取出钥匙旁的钱。', 'Return to the bedroom, turn on the light and take the cash beside the key in the sewing-machine drawer.');
      if (!g.flag('towerChange') && !g.flag('towerTicket')) return L('塔下烤地瓜摊能换零钱，再去售票窗买票。', 'The sweet-potato seller can change your note. Then return to the ticket window.');
      if (!g.flag('towerTicket')) return L('拿两张一元纸币去售票窗买票。', 'Take two one-yuan notes to the ticket window.');
      return L('去检票口乘电梯，登塔后走到观景窗。', 'Use the lift entrance, then walk to the viewing window upstairs.');
    },
    phoneHotspot(location, x) {
      return {
        id: 'businessman', name: L('拿着大哥大的商人', 'Businessman with a brick phone'),
        x: x - 27, y: 238, w: 60, h: 210, walkX: x - 40, sfx: 'talk',
        visible: g => g.state.flags.phoneLocation === location,
        use(g) {
          if (g.flag('quest_call')) return g.say([
            L('商人：“再试也行。天这么冷，别在外头站太久。”', 'Businessman: "You can try again. It is cold. Do not stay out too long."'),
            g.flag('identityRemembered')
              ? L('我把那两个号码又默念了一遍。它们没有变，变的是我所在的时间。', 'I silently repeat both numbers. They have not changed. The time around me has.')
              : L('我把那两个号码又默念了一遍。也许记错的不是数字。可我还不敢想下去。', 'I silently repeat both numbers. Perhaps it is not the digits I have wrong. I am not ready to follow that thought.'),
          ]);
          g.say([
            L('他把砖头一样的大哥大换到另一只手。我鼓起勇气，问能不能借用一下。', 'He shifts the brick-sized phone to his other hand. I ask if I could borrow it.'),
            L('商人：“着急联系家里？打吧，别客气。”', 'Businessman: "Trying to reach home? Go ahead."'),
            g.flag('identityRemembered')
              ? L('我先拨自己的手机号码。十一位，记忆回来了，每个数字也都还在。', 'First, my own cellphone number. Eleven digits. My memory has returned, and every digit is still there.')
              : L('我先拨自己的手机号码。十一位，每个数字都记得清清楚楚，可我竟想不起自己的名字。', 'First, my own cellphone number. Eleven digits, every one clear, though my own name is still missing.'),
            () => AU.play('dial'),
            L('他看着我按完最后一位，皱了皱眉：“十一位？沈阳本地号六位，外地有七位的。你是不是把区号也算进去了？这号不对吧。”', 'He watches the last keypress and frowns. "Eleven digits? Local numbers here have six. Some other cities have seven. Did you include an area code? That number cannot be right."'),
            L('我又数了一遍。没有多按，也没有少按。手指记得的，比我能说清楚的还多。', 'I count again. No extra digits, none missing. My fingers remember more than I can explain.'),
            L('听筒里只有冰冷的提示：“您拨打的号码是空号。”', 'A cold announcement in the receiver: "The number you have dialed is not in service."'),
            () => AU.play('unavailable'),
            L('我又拨了家里的号码。这一次，手指有点发抖。', 'Then my home number. This time my fingers tremble.'),
            () => AU.play('dial'),
            L('还是空号。没有人接，也没有人在另一端等我。', 'Not in service either. Nobody answers. Nobody is waiting at the other end.'),
            () => AU.play('unavailable'),
            L('他从内兜摸出一本卷了角的小电话本：“要不，你写下来，我帮你看看。”', 'He takes a dog-eared little telephone book from his inside pocket. "Write it down. Let me have a look."'),
            L('薄薄几页纸上，名字挨着号码。我把电话还给他。我的号码，比这里的人多记着一些还没到来的岁月。', 'Names crowd beside numbers on the thin pages. I return the phone. My numbers seem to remember years that have not arrived here.'),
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
