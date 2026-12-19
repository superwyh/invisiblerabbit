export const EXHIBITIONS = [
  {
    id: 'tankaiwan-2025',
    date: '2025-10',
    titles: {
      zh: '「摊开玩」独立游戏市集',
      en: 'Booom IndieFair',
      ja: '「摊开玩」 インディーゲームマーケット',
      ko: '탄카이완 인디 게임 마켓',
    },
    // Official event details: https://www.gcores.com/articles/204396
    // Organizer: https://www.gcores.com/articles/204132
    details: {
      zh: {
        organizer: '机核 GCORES · BOOOM 暴造游戏孵化器',
        date: '2025年10月18日—19日',
        venue: '中国北京市朝阳区东进国际中心 B1 下沉广场',
      },
      en: {
        organizer: 'GCORES · BOOOM Game Incubator',
        date: 'October 18–19, 2025',
        venue: 'B1 Sunken Plaza, Dongjin International Center, Chaoyang District, Beijing, China',
      },
      ja: {
        organizer: '機核 GCORES · BOOOM ゲームインキュベーター',
        date: '2025年10月18日〜19日',
        venue: '中国・北京市朝陽区 東進国際中心 B1 サンクンプラザ',
      },
      ko: {
        organizer: 'GCORES · BOOOM 게임 인큐베이터',
        date: '2025년 10월 18–19일',
        venue: '중국 베이징 차오양구 둥진 국제센터 B1 선큰 광장',
      },
    },
    gameId: 'invisible-room',
    awardId: 'booom',
    photos: [
      '/exhibitions/booom-indiefair-2025/cover.jpg',
      '/exhibitions/booom-indiefair-2025/photo-02.jpg',
      '/exhibitions/booom-indiefair-2025/photo-03.jpg',
      '/exhibitions/booom-indiefair-2025/photo-04.jpg',
      '/exhibitions/booom-indiefair-2025/photo-05.jpg',
    ],
  },
  {
    id: 'tgs-2026',
    date: '2026-09',
    titles: {
      zh: '东京电玩展',
      en: 'Tokyo Game Show',
      ja: '東京ゲームショウ',
      ko: '도쿄 게임쇼',
    },
    // https://tgs.cesa.or.jp/2026/en/about
    details: {
      zh: {
        organizer: '日本计算机娱乐协会（CESA）；共同主办：日经 BP、Sony Music Solutions',
        date: '2026年9月17日—20日',
        venue: '日本千叶市 · 幕张展览馆（Makuhari Messe）',
      },
      en: {
        organizer: "Computer Entertainment Supplier's Association (CESA); co-organizers: Nikkei BP, Sony Music Solutions",
        date: 'September 17–20, 2026',
        venue: 'Makuhari Messe, Chiba, Japan',
      },
      ja: {
        organizer: '一般社団法人コンピュータエンターテインメント協会（CESA）；共催：日経 BP、ソニー・ミュージックソリューションズ',
        date: '2026年9月17日〜20日',
        venue: '幕張メッセ（日本・千葉市）',
      },
      ko: {
        organizer: '일본 컴퓨터 엔터테인먼트 협회(CESA); 공동 주최: Nikkei BP, Sony Music Solutions',
        date: '2026년 9월 17–20일',
        venue: '일본 지바시 마쿠하리 멧세',
      },
    },
    gameId: 'invisible-room',
    awardId: 'tgs',
    photos: [
      '/exhibitions/tgs-2026/cover.jpg',
      '/exhibitions/tgs-2026/photo-01.jpg',
      '/exhibitions/tgs-2026/photo-02.jpg',
      '/exhibitions/tgs-2026/photo-03.jpg',
      '/exhibitions/tgs-2026/photo-04.jpg',
    ],
  },
].sort((a, b) => b.date.localeCompare(a.date));

export type Exhibition = typeof EXHIBITIONS[number];
