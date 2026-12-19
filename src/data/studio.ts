import { StudioInfo } from '../types';

export const INITIAL_STUDIO_INFO: StudioInfo = {
  name: 'INVISIBLE RABBIT',
  nameZh: '不见兔',
  tagline: 'INDEPENDENT GAMES FROM BEIJING & SHIJIAZHUANG',
  taglineZh: '来自北京与石家庄的独立游戏工作室',
  established: '2025',
  location: 'Beijing / Shijiazhuang',
  manifesto: 'Invisible Rabbit is an independent game studio based in Beijing and Shijiazhuang. We develop games for Steam along two parallel paths: experimental works that make room for unfamiliar ideas, and more focused games that take the simple pleasure of play seriously.',
  manifestoZh: '正式成立于 2025 年，团队分布于北京与石家庄，专注于 Steam 独立游戏开发。我们喜欢尝试新鲜、有趣、与众不同的玩法，尤其热衷于那些打破常规、充满创意的游戏设计。我们相信，游戏的魅力在于不断带来新的体验，也希望通过自己的作品，让玩家发现更多意想不到的乐趣。',
  socials: [],
  team: {
    zh: {
      label: '团队',
      intro: '遇见在这个小房间里打造无限游戏的热血生物。',
      members: [
        { name: '王兔兔', role: '策划 / 程序', bio: '这个团队人不多，但工种很齐，基本都是我。', image: '/IMG/1.jpg', url: 'https://www.superwyh.com/' },
        { name: '锅子', role: '美术 / 铲屎', bio: '虽然干活慢一点，但站在那里就很有说服力。', image: '/IMG/2.jpg' },
        { name: '11', role: '保安', bio: '排便不太顺利，出手倒是很利索。', image: '/IMG/3.png' },
      ],
    },
    en: {
      label: 'Team',
      intro: 'Meet the hot-blooded creatures building limitless games in this little room.',
      members: [
        { name: 'Wang Tutu', role: 'Design / Programming', bio: 'The team is small, but the roles are surprisingly complete. Most of them are basically me.', image: '/IMG/1.jpg', url: 'https://www.superwyh.com/' },
        { name: 'Guozi', role: 'Art / Cat Care', bio: 'Works a little slowly, but is convincing just by standing there.', image: '/IMG/2.jpg' },
        { name: '11', role: 'Security', bio: 'Bathroom business is not always smooth, but the response time definitely is.', image: '/IMG/3.png' },
      ],
    },
    ja: {
      label: 'チーム',
      intro: 'この小さな部屋で、無限のゲームをつくっている熱血生物たちに会ってください。',
      members: [
        { name: '王兔兔', role: '企画 / プログラム', bio: '人数は多くありませんが、役割はだいたい全部そろっています。ほとんど私です。', image: '/IMG/1.jpg', url: 'https://www.superwyh.com/' },
        { name: '锅子', role: 'アート / 猫係', bio: '作業は少しゆっくりですが、そこに立っているだけで妙な説得力があります。', image: '/IMG/2.jpg' },
        { name: '11', role: '警備', bio: 'お通じは少し不安定ですが、動き出すとかなり素早いです。', image: '/IMG/3.png' },
      ],
    },
    ko: {
      label: '팀',
      intro: '이 작은 방에서 무한한 게임을 만들고 있는 열혈 생물들을 만나 보세요.',
      members: [
        { name: '王兔兔', role: '기획 / 프로그래밍', bio: '팀 인원은 많지 않지만 맡는 일은 꽤 다양합니다. 사실 대부분은 저예요.', image: '/IMG/1.jpg', url: 'https://www.superwyh.com/' },
        { name: '锅子', role: '아트 / 집사', bio: '일은 조금 느리지만, 거기 서 있기만 해도 이상하게 설득력이 있습니다.', image: '/IMG/2.jpg' },
        { name: '11', role: '보안', bio: '배변은 조금 답답하지만, 움직일 때 손은 아주 빠릅니다.', image: '/IMG/3.png' },
      ],
    },
  },
  locales: {
    ja: {
      name: 'インビジブル・ラビット',
      tagline: '北京と石家荘を拠点とするインディーゲームスタジオ',
      location: '北京 / 石家荘',
      manifesto: '北京不见兔科技有限公司は2025年に設立され、チームは北京と石家荘に拠点を置き、Steam向けインディーゲーム開発に注力しています。私たちには並行する二つのプロダクトラインがあります。一つはより実験的で探索寄りの作品をつくる冒険のためのライン。もう一つは、ジャンルがより明確でゲームプレイが成熟した作品をつくり、ゲームの最も素朴な楽しさを丁寧に磨き上げるためのラインです。',
    },
    ko: {
      name: '인비저블 래빗',
      tagline: '베이징과 스자좡을 기반으로 하는 인디 게임 스튜디오',
      location: '베이징 / 스자좡',
      manifesto: '베이징 불견토 테크놀로지 유한회사는 2025년에 설립되었으며, 팀은 베이징과 스자좡에 분포해 있고 Steam 인디 게임 개발에 집중하고 있습니다. 우리는 두 개의 제품 라인을 병행합니다. 하나는 더 실험적이고 탐색적인 작품을 만드는 모험의 라인이고, 다른 하나는 장르가 더 분명하고 플레이가 더 성숙한 작품을 만들어 게임의 가장 소박한 즐거움을 제대로 다듬는 라인입니다.',
    },
  },
};
