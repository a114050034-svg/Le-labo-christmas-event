/**
 * LE LABO CHRISTMAS POP-UP 2026 — CAMPAIGN DATA & FRAGRANCE MATRIX
 * 活動設定、6 題測驗題庫與 4 大香氛人格處方籤集中於此，後續僅需修改此檔即可更新文案。
 */

window.CAMPAIGN_CONFIG = {
  brand: 'LE LABO',
  titleZh: '聖誕瓶安夜',
  titleEn: 'A NEW CHAPTER FROM YOUR OLD BOTTLE',
  dates: '2026/12/24 (四) – 2026/12/27 (日)',
  // TODO: 待與組員確認後，直接替換以下兩行字串即可
  location: '台北市信義區香堤大道',
  hours: '平日 11:00–20:00 ／ 假日 11:00–22:00',
  // 留空時會自動抓取目前上線網址生成 QR Code；若有固定短網址亦可直接填入
  qrTargetUrl: '',
  hashtags: '#LeLabo聖誕瓶安夜 #ANewChapterFromYourOldBottle #LeLabochristmaspopup',
  bgm: {
    // 點擊「開始測驗」時自動淡入聖誕輕音樂（符合手機瀏覽器不自動突襲發聲規範）
    enabledByDefaultOnStart: true,
    // 若品牌有自備授權 MP3 音檔，放進資料夾並填路徑（如 'audio/christmas-bgm.mp3'）；留空則使用內建柔音「平安夜」
    customAudioUrl: '',
    volume: 0.46
  }
};

window.QUESTIONS = [
  {
    id: 'q1',
    tag: 'Q1 / OLD BOTTLE MEMORY',
    weight: 1.0,
    text: '在聖誕前夕整理房間時，你翻出一只幾乎見底的舊香水瓶，你會怎麼形容裡頭殘留的氣息？',
    options: [
      { letter: 'A', persona: '03', text: '像下過雪的清晨森林，微涼、乾淨，只有自己知道的安靜氣味' },
      { letter: 'B', persona: '01', text: '像穿了好幾年的軟毛衣，溫暖、貼身，還留著冬夜的體溫' },
      { letter: 'C', persona: '04', text: '像剛剝開的橘子果皮，清脆、酸甜，讓人心情突然亮起來' },
      { letter: 'D', persona: '02', text: '像冬季壁爐旁的木頭與皮件，即使快用完了，味道依然很有存在感' }
    ]
  },
  {
    id: 'q2',
    tag: 'Q2 / CHRISTMAS EVE SCENE',
    weight: 1.0,
    text: '平安夜晚上九點，街道吹起微涼的風，此刻你最想置身於哪裡？',
    options: [
      { letter: 'A', persona: '02', text: '音樂微醺的聚會或爵士酒吧，你是大家目光自然的焦點' },
      { letter: 'B', persona: '04', text: '臨時起意搭上夜間電車，走進一條從沒逛過的閃亮小巷探險' },
      { letter: 'C', persona: '01', text: '暖黃燈光下的客廳或廚房，手裡捧著剛出爐的溫熱甜點' },
      { letter: 'D', persona: '03', text: '只有一盞檯燈的窗邊角落，關掉手機雜訊，安靜與自己相處' }
    ]
  },
  {
    id: 'q3',
    tag: 'Q3 / TEXTURE OF NEXT CHAPTER',
    weight: 1.5, // 核心香調質地偏好加權
    text: '如果要替你的「下一章」選一種專屬的生活材質或畫面，你的直覺是？',
    options: [
      { letter: 'A', persona: '01', text: '柔軟的針織毛毯與剛烤好的堅果餅乾' },
      { letter: 'B', persona: '03', text: '剛泡開的熱茶葉、原木桌面與窗上的霧氣' },
      { letter: 'C', persona: '02', text: '剪裁俐落的黑色大衣、暖黃的皮革與微暗燈光' },
      { letter: 'D', persona: '04', text: '沾著水珠的新鮮柑橘、透明玻璃杯與陽光' }
    ]
  },
  {
    id: 'q4',
    tag: 'Q4 / MEMORY & WISH WALL',
    weight: 1.0,
    text: '走進快閃店，如果要在記憶與許願牆上留下一句話給自己，你會寫什麼？',
    options: [
      { letter: 'A', persona: '04', text: '「明年要去沒去過的地方，試試那些以前沒想過的事。」' },
      { letter: 'B', persona: '01', text: '「謝謝一直陪在身邊的人，願我們都能好好被溫柔接住。」' },
      { letter: 'C', persona: '02', text: '「保持自己的節奏與態度，不必為了誰而改變。」' },
      { letter: 'D', persona: '03', text: '「允許自己偶爾慢下來，把世界調成靜音模式。」' }
    ]
  },
  {
    id: 'q5',
    tag: 'Q5 / SCENT PRESENCE',
    weight: 1.5, // 核心氣味擴散偏好加權
    text: '當你在人群中與人擦肩而過，你希望對方聞到什麼樣的「氣味印象」？',
    options: [
      { letter: 'A', persona: '03', text: '若有似無的乾淨體香，必須靠得很近才察覺得到' },
      { letter: 'B', persona: '02', text: '極具辨識度，人還沒走到就先讓人記住你的輪廓' },
      { letter: 'C', persona: '01', text: '像一個沒有防備的擁抱，讓人覺得安心、想再靠近一點' },
      { letter: 'D', persona: '04', text: '像冬日陽光突然灑進室內，明亮、跳脫、令人會心一笑' }
    ]
  },
  {
    id: 'q6',
    tag: 'Q6 / OPENING RITUAL',
    weight: 1.0,
    text: '打開全新香水瓶蓋、按下噴頭的第一道霧氣，對你來說意味著什麼？',
    options: [
      { letter: 'A', persona: '02', text: '替自己披上一件無形的戰袍，準備迎接下一場閃耀' },
      { letter: 'B', persona: '01', text: '點亮壁爐的第一根火柴，讓整個冬天瞬間暖和起來' },
      { letter: 'C', persona: '04', text: '轉開氣泡水的清脆聲響，一場未知冒險正式開始' },
      { letter: 'D', persona: '03', text: '深吸一口清冽森林空氣，把過去一年的疲憊徹底歸零' }
    ]
  }
];

window.PERSONAS = {
  '01': {
    number: '01',
    enTitle: 'THE WARMTH',
    zhTitle: '暖意｜薑餅人・溫柔陪伴型',
    motifLabel: 'SPECIMEN: GINGERBREAD',
    keywords: ['溫暖', '柔和', '親膚'],
    commentary:
      '你就像冬夜裡不搶戲卻最令人安心的存在。新的一年，不必急著成為最耀眼的人，把溫柔留給自己與重要的人，就是最好的篇章。',
    primary: {
      name: 'TONKA 25',
      notes: '橙花 ・ 雪松 ・ 白麝香 ・ 零陵香豆',
      desc: '橙花、雪松與零陵香豆交織出烘烤般的暖意，像一件剛曬過太陽的柔軟毛衣，輕輕包裹冬季的微寒。'
    },
    secondary: {
      name: 'AMBRETTE 9',
      notes: '黃葵籽 ・ 梨香 ・ 清甜柑橘',
      desc: '以植物性黃葵籽與微甜果香為主調，純淨貼膚；單穿像天生體香，與 TONKA 25 疊擦更能襯托溫潤層次。'
    },
    // Vintage Etched Gingerbread Man SVG
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <rect x="8" y="8" width="104" height="104" stroke="#CFC9BE" stroke-width="1"/>
      <path d="M60 20C51 20 44 27 44 35C44 40 46.5 44 50 46.5L32 51C28 52 26 56 27 60C28 63.5 31.5 65.5 35 64.5L47 61L44 82L37 96C35 99.5 37 103.5 41 104C44.5 104.5 47.5 102 49 98.5L58 80H62L71 98.5C72.5 102 75.5 104.5 79 104C83 103.5 85 99.5 83 96L76 82L73 61L85 64.5C88.5 65.5 92 63.5 93 60C94 56 92 52 88 51L70 46.5C73.5 44 76 40 76 35C76 27 69 20 60 20Z" stroke="#1A1917" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="54.5" cy="33" r="1.6" fill="#1A1917"/>
      <circle cx="65.5" cy="33" r="1.6" fill="#1A1917"/>
      <path d="M55 39.5C57.5 41.5 62.5 41.5 65 39.5" stroke="#1A1917" stroke-width="1.3" stroke-linecap="round"/>
      <circle cx="60" cy="56" r="2" stroke="#7A2828" stroke-width="1.3"/>
      <circle cx="60" cy="65" r="2" stroke="#7A2828" stroke-width="1.3"/>
      <path d="M35 52C37 55 38 59 38 62" stroke="#233329" stroke-width="1.2" stroke-dasharray="2 2"/>
      <path d="M85 52C83 55 82 59 82 62" stroke="#233329" stroke-width="1.2" stroke-dasharray="2 2"/>
      <text x="14" y="106" font-family="Courier, monospace" font-size="7" fill="#5C5852">FIG.01</text>
    </svg>`
  },
  '02': {
    number: '02',
    enTitle: 'THE RADIANCE',
    zhTitle: '光芒｜星星・自信閃耀型',
    motifLabel: 'SPECIMEN: NORTH STAR',
    keywords: ['鮮明', '沉穩', '個性'],
    commentary:
      '你的存在本身就是一種風格。無論過去一年經歷了什麼，你依然懂得在人群中站穩自己的節奏，用沉著而獨特的氣場開啟新篇章。',
    primary: {
      name: 'SANTAL 33',
      notes: '檀香木 ・ 小荳蔻 ・ 皮革 ・ 紫羅蘭',
      desc: '經典的檀香木、小荳蔻與一絲煙燻皮革氣息，輪廓鮮明且極具辨識度，是替自己披上的隱形戰袍。'
    },
    secondary: {
      name: 'THÉ NOIR 29',
      notes: '紅茶葉 ・ 無花果 ・ 月桂葉 ・ 香根草',
      desc: '揉合紅茶葉、無花果與深沉木質，帶點神祕與優雅的微醺感，適合想展現更深邃大人感魅力的時刻。'
    },
    // Vintage Etched Star SVG
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <rect x="8" y="8" width="104" height="104" stroke="#CFC9BE" stroke-width="1"/>
      <circle cx="60" cy="60" r="34" stroke="#CFC9BE" stroke-width="1" stroke-dasharray="2 3"/>
      <path d="M60 18L67 49L98 56L67 63L60 94L53 63L22 56L53 49L60 18Z" stroke="#1A1917" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M40 36L56 52M80 36L64 52M40 76L56 60M80 76L64 60" stroke="#233329" stroke-width="1.2"/>
      <circle cx="60" cy="56" r="4" stroke="#7A2828" stroke-width="1.4"/>
      <circle cx="28" cy="28" r="1.4" fill="#1A1917"/>
      <circle cx="92" cy="88" r="1.4" fill="#1A1917"/>
      <text x="14" y="106" font-family="Courier, monospace" font-size="7" fill="#5C5852">FIG.02</text>
    </svg>`
  },
  '03': {
    number: '03',
    enTitle: 'THE STILLNESS',
    zhTitle: '靜謐｜雪花麋鹿・夢幻獨處型',
    motifLabel: 'SPECIMEN: STAG & SNOW',
    keywords: ['清新', '安靜', '木質'],
    commentary:
      '在喧囂的節慶裡，你偏愛替心靈留一塊安靜的留白。只有與自己獨處、呼吸純粹氣味的時候，你才能聽見下一段旅程的真正方向。',
    primary: {
      name: 'THÉ MATCHA 26',
      notes: '抹茶 ・ 無花果 ・ 雪松 ・ 苦橙',
      desc: '溫潤抹茶氣息遇上奶油感無花果與雪松木，不張揚卻讓人平靜，像在冬日午後替心靈按下暫停鍵。'
    },
    secondary: {
      name: 'ANOTHER 13',
      notes: '龍涎香醚 ・ 茉莉 ・ 苔蘚 ・ 黃葵籽',
      desc: '龍涎香醚結合淡淡茉莉與苔蘚，極致乾淨又帶點冷冽神祕感，會隨每個人體溫產生截然不同的專屬尾韻。'
    },
    // Vintage Etched Stag Antlers + Snowflake SVG
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <rect x="8" y="8" width="104" height="104" stroke="#CFC9BE" stroke-width="1"/>
      <!-- Minimal Stag Head & Antlers -->
      <path d="M51 56L45 78L60 95L75 78L69 56Z" stroke="#1A1917" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M51 60L38 54L43 66L50 67" stroke="#1A1917" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M69 60L82 54L77 66L70 67" stroke="#1A1917" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M54 56C51 44 42 36 33 34M43 42L42 30M48 48L34 45" stroke="#1A1917" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M66 56C69 44 78 36 87 34M77 42L78 30M72 48L86 45" stroke="#1A1917" stroke-width="1.4" stroke-linecap="round"/>
      <line x1="60" y1="74" x2="60" y2="95" stroke="#CFC9BE" stroke-width="1"/>
      <!-- Snowflake crest -->
      <path d="M60 22V36M53 29H67M55 24L65 34M65 24L55 34" stroke="#233329" stroke-width="1.3" stroke-linecap="round"/>
      <text x="14" y="106" font-family="Courier, monospace" font-size="7" fill="#5C5852">FIG.03</text>
    </svg>`
  },
  '04': {
    number: '04',
    enTitle: 'THE WHIMSY',
    zhTitle: '奇想｜糖果手杖・自由探索型',
    motifLabel: 'SPECIMEN: CANDY CANE',
    keywords: ['明亮', '活潑', '獨特'],
    commentary:
      '你的字典裡沒有一成不變。對你而言，舊瓶的結束不是終點，而是下一場未知冒險的起點，永遠對世界保有好奇與輕盈。',
    primary: {
      name: 'BERGAMOTE 22',
      notes: '佛手柑 ・ 葡萄柚 ・ 苦橙葉 ・ 雪松',
      desc: '鮮活多汁的佛手柑與葡萄柚，揉合微苦橙葉與乾淨木質，如冬日陽光穿透空氣般明亮爽朗。'
    },
    secondary: {
      name: 'YLANG 49',
      notes: '依蘭依蘭 ・ 梔子花 ・ 廣藿香 ・ 橡苔',
      desc: '以依蘭依蘭與梔子花開場，卻出人意料地落於廣藿香與深邃木質苔蘚；打破甜美框架，專為不愛撞香、熱愛探索的你準備。'
    },
    // Vintage Etched Candy Cane SVG
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <rect x="8" y="8" width="104" height="104" stroke="#CFC9BE" stroke-width="1"/>
      <path d="M47 46V35C47 26.5 53.5 21 61 21C68.5 21 75 26.5 75 35V92C75 95.5 72 98 68.5 98C65 98 62.5 95.5 62.5 92V35C62.5 33 61.5 32 59.8 32C58 32 57 33 57 35V46C57 49 54.8 51 52 51C49.2 51 47 49 47 46Z" stroke="#1A1917" stroke-width="1.6" stroke-linejoin="round"/>
      <!-- Etched diagonal stripes -->
      <line x1="63" y1="42" x2="75" y2="37" stroke="#7A2828" stroke-width="1.4"/>
      <line x1="63" y1="54" x2="75" y2="49" stroke="#233329" stroke-width="1.4"/>
      <line x1="63" y1="66" x2="75" y2="61" stroke="#7A2828" stroke-width="1.4"/>
      <line x1="63" y1="78" x2="75" y2="73" stroke="#233329" stroke-width="1.4"/>
      <line x1="63" y1="90" x2="75" y2="85" stroke="#7A2828" stroke-width="1.4"/>
      <!-- Sparkles -->
      <path d="M32 68V76M28 72H36" stroke="#1A1917" stroke-width="1.2"/>
      <path d="M90 40V46M87 43H93" stroke="#1A1917" stroke-width="1.2"/>
      <text x="14" y="106" font-family="Courier, monospace" font-size="7" fill="#5C5852">FIG.04</text>
    </svg>`
  }
};
