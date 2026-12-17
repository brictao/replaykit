const storyCopy = {
  solo: [
    'SOLO SHOW|独占整月|獨佔整月|ひと月の独演会',
    'Even the supporting cast was this game.|领衔主演是它，友情客串还是它。|領銜主演是它，友情客串還是它。|主演もゲストも、このゲーム。',
    'A whole month with the same title screen.|那个月的时光，共用同一个开始画面。|那個月的時光，共用同一個開始畫面。|あの月の入り口は、同じタイトル画面。'
  ],
  record: [
    'MONTH VS YEARS|以月胜年|以月勝年|年を超えた月',
    'The other years teamed up. Still lost.|其他年份组了队，也没打过这个月。|其他年份組了隊，也沒打過這個月。|ほかの年が束になっても、この月の勝ち。',
    'A month can feel like a year of play.|有些月份，装得下一整年的游戏时光。|有些月份，裝得下一整年的遊戲時光。|一年分の遊びが、ひと月にぎゅっと。'
  ],
  half: [
    'DOWN THE MIDDLE|平分秋色|平分秋色|ほぼ半分',
    'Who let this month cut the cake?|谁让这个月来切蛋糕的？|誰讓這個月來切蛋糕的？|ケーキを切ったの、この月でしょ？',
    'About half the story fits on a single page.|月历上的这一页，装了约半本故事。|月曆上的這一頁，裝了約半本故事。|物語のおよそ半分が、カレンダーの一枚に。'
  ],
  packed: [
    'MAIN EVENT|年度重头戏|年度重頭戲|あの年の主役',
    'The rest of the year got supporting roles.|这一年，其他月份都演了配角。|這一年，其他月份都演了配角。|この年、ほかの月はみんな脇役。',
    'Most of that year’s play lives on this page.|那年大半的游戏时光，都收在这一页。|那年大半的遊戲時光，都收在這一頁。|あの年の遊び時間の大半が、この一枚に。'
  ],
  epic: [
    'EPIC RUN|超长篇|超長篇|超大作の月',
    'The clock deserves a spot in the credits.|片尾字幕里，得给时钟留个位置。|片尾字幕裡，得給時鐘留個位置。|エンドロールに時計も載せてあげて。',
    'What moment stands out in all those hours?|那么多个小时，哪一刻最清晰？|那麼多個小時，哪一刻最清晰？|長い時間の中で、今も浮かぶのはどの瞬間？'
  ],
  light: [
    'SHORT AND SWEET|小玩片刻|小玩片刻|ほんのひととき',
    'Even the peak came in a travel size.|连巅峰都是便携装。|連巔峰都是隨身裝。|ピークもポケットサイズ。',
    'A short game can leave a long echo.|短短的游戏时光，也能有很长的回响。|短短的遊戲時光，也能有很長的迴響。|短いひとときにも、長い余韻が残る。'
  ],
  jan: [
    'OPENING ACT|开年高光|開年高光|年明けの山場',
    'January went straight to the boss fight.|一月跳过教程，直奔首领战。|一月跳過教學，直奔頭目戰。|年明け早々、いきなりボス戦。',
    'A fresh calendar opens on a high note.|新日历翻开，迎面就是高光。|新日曆翻開，迎面就是高光。|新しい暦をめくると、そこがもう山場。'
  ],
  dec: [
    'GRAND FINALE|压轴好戏|壓軸好戲|年末の大トリ',
    'December heard there was a deadline.|十二月一听要交卷，来劲了。|十二月一聽要交卷，來勁了。|締め切りと聞いて、師走が本気を出した。',
    'The last page of the year got the most ink.|这一年的最后一页，落墨最浓。|這一年的最後一頁，落墨最濃。|年の最後のページに、いちばん濃いインク。'
  ],
  summer: [
    'MIDYEAR PEAK|年中高峰|年中高峰|年の半ばのピーク',
    'The calendar put a boss fight in the middle.|日历把大招藏在了中间几页。|日曆把大招藏在了中間幾頁。|カレンダーの真ん中にボス戦が待っていた。',
    'What was life like around that time of year?|那年过到一半时，你过得怎么样？|那年過到一半時，你過得怎麼樣？|あの年の半ば、どんな毎日を過ごしてた？'
  ],
  month: [
    'WHAT A MONTH|那个月怎么了|那個月怎麼了|あの月に何が？',
    'Did that month come with bonus days?|这个月还附赠了几天吗？|這個月還附贈了幾天嗎？|あの月だけ、おまけの日があった？',
    'What comes back when you see that month?|看到那个月份，先想起了什么？|看到那個月份，先想起了什麼？|あの月を見て、真っ先に浮かぶのは何？'
  ],

  flat: [
    'STEADY BEAT|节拍很稳|節拍很穩|変わらぬリズム',
    'Did you set your playtime to cruise control?|游戏时长也能开定速巡航？|遊戲時數也能開定速巡航？|プレイ時間にも定速走行モードがあるの？',
    'The years change. A familiar rhythm stays.|年份在换，熟悉的节奏还在。|年份在換，熟悉的節奏還在。|年が変わっても、なじみのリズムが続く。'
  ],
  rise: [
    'UP THE STAIRS|年年登高|年年登高|年ごとに上へ',
    'Who turned the chart into a staircase?|谁把这张图修成了楼梯？|誰把這張圖修成了樓梯？|このグラフ、いつの間に階段になったの？',
    'Each year held a little more room for play.|一年又一年，游戏占的篇幅渐渐长了。|一年又一年，遊戲占的篇幅漸漸長了。|年を追うごとに、遊びのページが増えていく。'
  ],
  fall: [
    'FADE OUT|逐年渐弱|逐年漸弱|少しずつ静かに',
    'Who keeps turning down the playtime dial?|谁每年都把时长旋钮往回拧？|誰每年都把時數旋鈕往回轉？|毎年、遊び時間のつまみを絞ってるのは誰？',
    'Fewer hours. Which moments stayed with you?|游戏时间渐短，哪些瞬间留了下来？|遊戲時間漸短，哪些瞬間留了下來？|遊ぶ時間が減る中で、心に残った場面は？'
  ],
  bounce: [
    'BOUNCE BACK|触底回弹|觸底回彈|底からジャンプ',
    'Turns out the floor was a trampoline.|原来谷底铺了蹦床。|原來谷底鋪了彈跳床。|谷底にトランポリンが仕込んであった。',
    'After the quiet came more time to play.|那段安静的日子过后，游戏时间又多了。|那段安靜的日子過後，遊戲時間又多了。|静かな時期を越えて、また遊ぶ時間が増えた。'
  ],
  valley: [
    'QUIET VALLEY|途中低谷|途中低谷|途中の谷間',
    'Even the chart slipped in an intermission.|曲线还给自己安排了幕间休息。|曲線還給自己安排了幕間休息。|グラフも途中でひと休み。',
    'What filled the quieter part of the story?|故事里安静的那一段，写着什么？|故事裡安靜的那一段，寫著什麼？|物語の静かな一節には、何が書いてある？'
  ],
  wave: [
    'UPS AND DOWNS|起起落落|起起落落|波に乗って',
    'This chart should come with a seat belt.|看这张图，得先系好安全带。|看這張圖，得先繫好安全帶。|このグラフ、シートベルトが要りそう。',
    'Every turn in the line has a year attached.|曲线每拐个弯，都能读到一个年份。|曲線每拐個彎，都能讀到一個年份。|グラフの曲がり角には、それぞれの年がある。'
  ],
  jump: [
    'DOUBLE TAKE|时长翻番|時數翻倍|倍にジャンプ',
    'Did playtime find the multiplier button?|游戏时长捡到了翻倍道具？|遊戲時數撿到了翻倍道具？|プレイ時間に倍増アイテムを使った？',
    'What drew you in so much more that year?|那一年，是什么让你多玩了这么久？|那一年，是什麼讓你多玩了這麼久？|あの年、こんなに長く遊んだきっかけは？'
  ],
  drop: [
    'HALF TIME|时长对折|時數對折|半分の時間',
    'Playtime got a pretty drastic haircut.|游戏时长给自己剪了个短发。|遊戲時數給自己剪了個短髮。|プレイ時間がばっさりショートに。',
    'How did your days change that year?|那一年，你的日常有了什么变化？|那一年，你的日常有了什麼變化？|あの年、日々の暮らしはどう変わった？'
  ],
  latest: [
    'FINISHING HIGH|收尾登顶|收尾登頂|最後に頂点へ',
    'Who put the finish line on the summit?|终点线怎么画到山顶去了？|終點線怎麼畫到山頂去了？|ゴールテープ、山頂に張ったのは誰？',
    'The trail ends here, with a view.|这段路走到最后，正好能回望群山。|這段路走到最後，正好能回望群山。|ここが旅の終点。歩いてきた道が見渡せる。'
  ],
  early: [
    'HIGH START|开场即巅峰|開場即巔峰|開幕がピーク',
    'Who put the starting line on the summit?|谁把起跑线画在了山顶？|誰把起跑線畫在了山頂？|スタートラインを山頂に引いたのは誰？',
    'The tallest peak is back where we started.|回头望，最高的那座山就在起点。|回頭望，最高的那座山就在起點。|振り返れば、いちばん高い山は出発点に。'
  ],
  middle: [
    'PEAK EN ROUTE|途中登顶|途中登頂|道半ばの頂点',
    'The middle act stole the show.|中间那一幕，抢尽了风头。|中間那一幕，搶盡了風頭。|途中の一幕が、主役をさらっていった。',
    'Somewhere along the way, the view opened up.|走着走着，就到了视野最远的地方。|走著走著，就到了視野最遠的地方。|道の途中で、ふっと遠くまで見渡せた。'
  ],
  journey: [
    'TIME IN PLAY|时光回放|時光回放|遊びの足あと',
    'If only the chart had a rewind button.|这张图要是有倒带键就好了。|這張圖要是有倒帶鍵就好了。|このグラフに巻き戻しボタンがあればなあ。',
    'Which year would you visit for an evening?|如果只回去一个晚上，你会选哪一年？|如果只回去一個晚上，你會選哪一年？|一晩だけ戻れるなら、どの年にする？'
  ],

  only: [
    'SOLO BILLING|独占榜单|獨佔榜單|単独ランクイン',
    'The whole list fits on a name tag.|整张榜单，印张名牌就装下了。|整張榜單，印張名牌就裝下了。|このランキング、名札に収まるね。',
    'A single cover gets the whole frame.|这张封面，值得单独装进相框。|這張封面，值得單獨裝進相框。|この表紙を、ひとつの額に飾ろう。'
  ],
  repeat: [
    'ANNUAL REGULAR|年年有约|年年有約|毎年の常連',
    'One game has a standing reservation.|有款游戏在榜上订了个固定座。|有款遊戲在榜上訂了個固定座位。|ランキングに毎年の指定席があるみたい。',
    'A familiar cover ties the years together.|有张熟悉的封面，把这些年串了起来。|有張熟悉的封面，把這些年串了起來。|見慣れた表紙が、年と年をつないでいる。'
  ],
  change: [
    'FRESH CAST|年年换阵容|年年換陣容|毎年総入れ替え',
    'New year, new list. No reruns.|年度榜单换台，从不重播。|年度榜單轉台，從不重播。|年ごとに顔ぶれ一新。再放送なし。',
    'Each year has its own set of faces.|每一年的榜单，都有专属的面孔。|每一年的榜單，都有專屬的面孔。|どの年のランキングにも、その年だけの顔。'
  ],
  many: [
    'FULL HOUSE|满墙封面|滿牆封面|表紙がずらり',
    'We’re gonna need a bigger wall.|这份榜单，得换面大点的墙。|這份榜單，得換面大一點的牆。|この顔ぶれ、もっと広い壁が要るね。',
    'Which cover brings a whole day back?|哪张封面，能让你想起完整的一天？|哪張封面，能讓你想起完整的一天？|あの日を丸ごと思い出すのは、どの表紙？'
  ],
  again: [
    'ENCORE|再度上榜|再度上榜|また会えたね',
    'Hey, weren’t you on the other list too?|咦，别的年份榜上也有你吧？|咦，別的年份榜上也有你吧？|あれ、別の年のランキングにもいたよね？',
    'Same cover, different years. What changed?|同一张封面，不同的年份。你呢？|同一張封面，不同的年份。你呢？|同じ表紙、違う年。あの頃と今の君は？'
  ],
  wall: [
    'IN ROTATION|常玩清单|常玩清單|よく遊んだゲーム',
    'A group photo where nobody blinks.|这张合影，没人眨眼。|這張合照，沒人眨眼。|誰も目をつぶらない集合写真。',
    'Which cover can you hear just by looking?|哪张封面一入眼，耳边就响起了旋律？|哪張封面一入眼，耳邊就響起了旋律？|見ただけで音楽が聴こえてくる表紙はどれ？'
  ]
};
