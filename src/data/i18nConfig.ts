export type SupportedLangCode =
  | 'en'
  | 'ar'
  | 'es'
  | 'fr'
  | 'pt'
  | 'de'
  | 'it'
  | 'tr'
  | 'zh'
  | 'ja'
  | 'hi'
  | 'ru'
  | 'id'
  | 'ko';

export interface LanguageConfig {
  code: SupportedLangCode;
  nativeName: string;
  englishName: string;
  ogLocale: string;
  dir: 'ltr' | 'rtl';
  seoTitle: string;
  seoDescription: string;
  ui: {
    home: string;
    liveScores: string;
    allSports: string;
    clubs: string;
    allNews: string;
    searchPlaceholder: string;
    dailyMatches: string;
    topStories: string;
    worldSportsTitle: string;
    worldSportsSubtitle: string;
  };
}

export const SUPPORTED_LANGUAGES: LanguageConfig[] = [
  {
    code: 'en',
    nativeName: 'English',
    englishName: 'English',
    ogLocale: 'en_US',
    dir: 'ltr',
    seoTitle: 'SPORT WORLD – Global Sports News, Live Scores, All Sports & Clubs',
    seoDescription:
      'Live football scores, daily fixtures, club hubs, and breaking news across Football, Basketball, Tennis, Formula 1, Cricket, MMA, NFL, and Rugby worldwide.',
    ui: {
      home: 'Home',
      liveScores: 'Live Scores',
      allSports: 'All Sports',
      clubs: 'Clubs',
      allNews: 'All News',
      searchPlaceholder: 'Search any sport, club, or match in any language...',
      dailyMatches: 'Daily Matches & Live Scores',
      topStories: 'Top Stories',
      worldSportsTitle: 'Every Sport in the World',
      worldSportsSubtitle:
        'Explore live scores, schedules, competitions, and international coverage across every major global sport.',
    },
  },
  {
    code: 'ar',
    nativeName: 'العربية',
    englishName: 'Arabic',
    ogLocale: 'ar_AR',
    dir: 'rtl',
    seoTitle: 'SPORT WORLD – أخبار الرياضة العالمية، نتائج المباريات المباشرة وكل الأندية',
    seoDescription:
      'تابع نتائج المباريات اليومية مباشرة وأخبار كرة القدم، كرة السلة، التنس، فورمولا 1، الملاكمة، الكريكت، الرغبي وجميع الرياضات والأندية العالمية لحظة بلحظة.',
    ui: {
      home: 'الرئيسية',
      liveScores: 'النتائج المباشرة',
      allSports: 'كل الرياضات',
      clubs: 'الأندية',
      allNews: 'كل الأخبار',
      searchPlaceholder: 'ابحث عن أي رياضة أو نادٍ أو مباراة بأي لغة...',
      dailyMatches: 'المباريات اليومية والنتائج المباشرة',
      topStories: 'أبرز الأخبار',
      worldSportsTitle: 'جميع الرياضات العالمية',
      worldSportsSubtitle:
        'تغطية شاملة للبطولات العالمية والنتائج المباشرة والأندية في كل رياضة حول العالم.',
    },
  },
  {
    code: 'es',
    nativeName: 'Español',
    englishName: 'Spanish',
    ogLocale: 'es_ES',
    dir: 'ltr',
    seoTitle: 'SPORT WORLD – Deportes en Vivo, Resultados de Fútbol, Clubes y Noticias',
    seoDescription:
      'Resultados en vivo de fútbol, partidos de hoy, clubes, baloncesto, tenis, Fórmula 1, NFL, rugby y todas las noticias deportivas del mundo en SPORT WORLD.',
    ui: {
      home: 'Inicio',
      liveScores: 'En Vivo',
      allSports: 'Deportes',
      clubs: 'Clubes',
      allNews: 'Noticias',
      searchPlaceholder: 'Buscar cualquier deporte, club o partido...',
      dailyMatches: 'Partidos de Hoy y Resultados en Vivo',
      topStories: 'Noticias Destacadas',
      worldSportsTitle: 'Todos los Deportes del Mundo',
      worldSportsSubtitle:
        'Resultados, calendarios, competiciones y cobertura internacional de todos los deportes.',
    },
  },
  {
    code: 'fr',
    nativeName: 'Français',
    englishName: 'French',
    ogLocale: 'fr_FR',
    dir: 'ltr',
    seoTitle: 'SPORT WORLD – Scores en Direct, Football, Tous les Sports et Clubs',
    seoDescription:
      'Suivez les scores de football en direct, matchs du jour, clubs, basketball, tennis, Formule 1, rugby, NFL et toute l’actualité sportive mondiale.',
    ui: {
      home: 'Accueil',
      liveScores: 'Scores Direct',
      allSports: 'Tous les Sports',
      clubs: 'Clubs',
      allNews: 'Actualités',
      searchPlaceholder: 'Rechercher un sport, un club ou un match...',
      dailyMatches: 'Matchs du Jour & Scores en Direct',
      topStories: 'À la Une',
      worldSportsTitle: 'Tous les Sports dans le Monde',
      worldSportsSubtitle:
        'Calendriers, résultats en direct, compétitions majeures et analyses dans chaque discipline.',
    },
  },
  {
    code: 'pt',
    nativeName: 'Português',
    englishName: 'Portuguese',
    ogLocale: 'pt_BR',
    dir: 'ltr',
    seoTitle: 'SPORT WORLD – Placar ao Vivo, Futebol, Todos os Esportes e Clubes',
    seoDescription:
      'Acompanhe jogos de hoje ao vivo, resultados de futebol, clubes mundiais, basquete, tênis, Fórmula 1, UFC, NFL, rugby e notícias de todos os esportes.',
    ui: {
      home: 'Início',
      liveScores: 'Ao Vivo',
      allSports: 'Esportes',
      clubs: 'Clubes',
      allNews: 'Notícias',
      searchPlaceholder: 'Pesquisar esporte, clube ou partida...',
      dailyMatches: 'Jogos de Hoje e Placar ao Vivo',
      topStories: 'Destaques',
      worldSportsTitle: 'Todos os Esportes do Mundo',
      worldSportsSubtitle:
        'Cobertura global, placares em tempo real e campeonatos de todas as modalidades.',
    },
  },
  {
    code: 'de',
    nativeName: 'Deutsch',
    englishName: 'German',
    ogLocale: 'de_DE',
    dir: 'ltr',
    seoTitle: 'SPORT WORLD – Live-Ergebnisse, Fußball, Alle Sportarten & Vereine',
    seoDescription:
      'Aktuelle Fußball-Live-Ergebnisse, Spielpläne, Vereine, Basketball, Tennis, Formel 1, NFL, Rugby und weltweite Sportnachrichten auf SPORT WORLD.',
    ui: {
      home: 'Startseite',
      liveScores: 'Live-Ticker',
      allSports: 'Sportarten',
      clubs: 'Vereine',
      allNews: 'Nachrichten',
      searchPlaceholder: 'Sportart, Verein oder Spiel suchen...',
      dailyMatches: 'Heutige Spiele & Live-Ergebnisse',
      topStories: 'Top-Meldungen',
      worldSportsTitle: 'Alle Sportarten weltweit',
      worldSportsSubtitle:
        'Entdecken Sie Live-Scores, Wettbewerbe und Berichterstattung zu jeder Sportart.',
    },
  },
  {
    code: 'it',
    nativeName: 'Italiano',
    englishName: 'Italian',
    ogLocale: 'it_IT',
    dir: 'ltr',
    seoTitle: 'SPORT WORLD – Risultati in Diretta, Calcio, Tutti gli Sport e Club',
    seoDescription:
      'Segui risultati calcio in diretta, partite di oggi, club, basket, tennis, Formula 1, MotoGP, rugby e tutte le notizie sportive internazionali.',
    ui: {
      home: 'Home',
      liveScores: 'Diretta',
      allSports: 'Tutti gli Sport',
      clubs: 'Club',
      allNews: 'Notizie',
      searchPlaceholder: 'Cerca sport, squadra o partita...',
      dailyMatches: 'Partite di Oggi e Risultati Live',
      topStories: 'In Primo Piano',
      worldSportsTitle: 'Tutti gli Sport del Mondo',
      worldSportsSubtitle:
        'Calendari, campionati internazionali e notizie aggiornate per ogni disciplina sportiva.',
    },
  },
  {
    code: 'tr',
    nativeName: 'Türkçe',
    englishName: 'Turkish',
    ogLocale: 'tr_TR',
    dir: 'ltr',
    seoTitle: 'SPORT WORLD – Canlı Skorlar, Futbol, Tüm Sporlar ve Kulüpler',
    seoDescription:
      'Canlı futbol skorları, günün maçları, dünya kulüpleri, basketbol, tenis, Formula 1, voleybol, NFL ve ragbi haberleri SPORT WORLD’de.',
    ui: {
      home: 'Ana Sayfa',
      liveScores: 'Canlı Skor',
      allSports: 'Tüm Sporlar',
      clubs: 'Kulüpler',
      allNews: 'Haberler',
      searchPlaceholder: 'Spor, kulüp veya maç ara...',
      dailyMatches: 'Günün Maçları ve Canlı Skorlar',
      topStories: 'Öne Çıkanlar',
      worldSportsTitle: 'Dünyadaki Tüm Sporlar',
      worldSportsSubtitle:
        'Her branştan canlı skorlar, turnuvalar ve küresel spor gazeteciliği.',
    },
  },
  {
    code: 'zh',
    nativeName: '中文',
    englishName: 'Chinese',
    ogLocale: 'zh_CN',
    dir: 'ltr',
    seoTitle: 'SPORT WORLD – 全球体育新闻、足球即时比分、所有体育项目与俱乐部',
    seoDescription:
      '实时追踪足球比分、今日赛程、世界俱乐部，以及篮球、网球、F1赛车、板球、综合格斗、橄榄球与全球体育深度报道。',
    ui: {
      home: '首页',
      liveScores: '即时比分',
      allSports: '全部体育',
      clubs: '俱乐部',
      allNews: '体育新闻',
      searchPlaceholder: '搜索任意体育项目、俱乐部或比赛...',
      dailyMatches: '今日赛程与即时比分',
      topStories: '头条新闻',
      worldSportsTitle: '全球体育项目大全',
      worldSportsSubtitle: '涵盖世界各大体育赛事、实时赛程、球队资料与权威新闻。',
    },
  },
  {
    code: 'ja',
    nativeName: '日本語',
    englishName: 'Japanese',
    ogLocale: 'ja_JP',
    dir: 'ltr',
    seoTitle: 'SPORT WORLD – 世界スポーツ速報・サッカーライブスコア・全競技とクラブ',
    seoDescription:
      'サッカーのライブスコア、本日の試合日程、世界クラブ情報に加え、バスケットボール、テニス、F1、野球、ラグビー、NFLの最新スポーツニュースをお届けします。',
    ui: {
      home: 'ホーム',
      liveScores: 'ライブ速報',
      allSports: '全スポーツ',
      clubs: 'クラブ',
      allNews: 'ニュース',
      searchPlaceholder: 'スポーツ・クラブ・試合を検索...',
      dailyMatches: '本日の試合・ライブスコア',
      topStories: 'トップニュース',
      worldSportsTitle: '世界の全スポーツ競技',
      worldSportsSubtitle: '主要大会、試合日程、ライブスコアと世界のスポーツ報道。',
    },
  },
  {
    code: 'hi',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
    ogLocale: 'hi_IN',
    dir: 'ltr',
    seoTitle: 'SPORT WORLD – लाइव स्पोर्ट्स स्कोर, फुटबॉल, क्रिकेट और सभी खेल समाचार',
    seoDescription:
      'फुटबॉल लाइव स्कोर, आज के मैच, क्रिकेट, टेनिस, बास्केटबॉल, फॉर्मूला 1, रग्बी और दुनिया के सभी खेलों व क्लबों की ताज़ा खबरें।',
    ui: {
      home: 'होम',
      liveScores: 'लाइव स्कोर',
      allSports: 'सभी खेल',
      clubs: 'क्लब',
      allNews: 'समाचार',
      searchPlaceholder: 'कोई भी खेल, क्लब या मैच खोजें...',
      dailyMatches: 'आज के मैच और लाइव स्कोर',
      topStories: 'प्रमुख खबरें',
      worldSportsTitle: 'दुनिया के सभी प्रमुख खेल',
      worldSportsSubtitle: 'क्रिकेट, फुटबॉल, टेनिस, बास्केटबॉल और हर खेल की वैश्विक कवरेज।',
    },
  },
  {
    code: 'ru',
    nativeName: 'Русский',
    englishName: 'Russian',
    ogLocale: 'ru_RU',
    dir: 'ltr',
    seoTitle: 'SPORT WORLD – Спортивные Новости, Футбол Онлайн, Все Виды Спорта и Клубы',
    seoDescription:
      'Прямые результаты футбольных матчей, расписание на сегодня, мировые клубы, баскетбол, теннис, Формула-1, хоккей, бокс, ММА и все виды спорта.',
    ui: {
      home: 'Главная',
      liveScores: 'Онлайн',
      allSports: 'Все виды спорта',
      clubs: 'Клубы',
      allNews: 'Новости',
      searchPlaceholder: 'Поиск спорта, клуба или матча...',
      dailyMatches: 'Матчи дня и результаты онлайн',
      topStories: 'Главные новости',
      worldSportsTitle: 'Все виды спорта мира',
      worldSportsSubtitle: 'Трансляции счёта, турниры, клубы и мировая спортивная аналитика.',
    },
  },
  {
    code: 'id',
    nativeName: 'Bahasa Indonesia',
    englishName: 'Indonesian',
    ogLocale: 'id_ID',
    dir: 'ltr',
    seoTitle: 'SPORT WORLD – Skor Langsung Sepak Bola, Semua Olahraga, Klub & Berita',
    seoDescription:
      'Pantau skor langsung sepak bola, jadwal pertandingan hari ini, klub dunia, basket, tenis, Formula 1, MotoGP, bulu tangkis, NFL, dan rugbi di SPORT WORLD.',
    ui: {
      home: 'Beranda',
      liveScores: 'Skor Live',
      allSports: 'Semua Olahraga',
      clubs: 'Klub',
      allNews: 'Berita',
      searchPlaceholder: 'Cari olahraga, klub, atau pertandingan...',
      dailyMatches: 'Jadwal Hari Ini & Skor Langsung',
      topStories: 'Berita Utama',
      worldSportsTitle: 'Semua Cabang Olahraga Dunia',
      worldSportsSubtitle: 'Jadwal pertandingan, hasil langsung, dan liputan olahraga internasional.',
    },
  },
  {
    code: 'ko',
    nativeName: '한국어',
    englishName: 'Korean',
    ogLocale: 'ko_KR',
    dir: 'ltr',
    seoTitle: 'SPORT WORLD – 실시간 스포츠 스코어, 축구, 모든 스포츠 및 클럽 뉴스',
    seoDescription:
      '실시간 축구 스코어, 오늘의 경기 일정, 글로벌 클럽 허브, 농구, 테니스, F1, 야구, NFL, 럭비 등 전 세계 모든 스포츠 뉴스를 SPORT WORLD에서 확인하세요.',
    ui: {
      home: '홈',
      liveScores: '실시간 스코어',
      allSports: '모든 스포츠',
      clubs: '클럽',
      allNews: '뉴스',
      searchPlaceholder: '스포츠, 클럽 또는 경기 검색...',
      dailyMatches: '오늘의 경기 및 실시간 스코어',
      topStories: '주요 뉴스',
      worldSportsTitle: '전 세계 모든 스포츠 종목',
      worldSportsSubtitle: '글로벌 리그 일정, 실시간 스코어, 클럽 정보 및 심층 보도.',
    },
  },
];

export const LANGUAGE_CODES: SupportedLangCode[] = SUPPORTED_LANGUAGES.map((l) => l.code);

export function isSupportedLang(code: string | null | undefined): code is SupportedLangCode {
  if (!code) return false;
  return LANGUAGE_CODES.includes(code.toLowerCase() as SupportedLangCode);
}

export function getLanguageConfig(code: string | null | undefined): LanguageConfig {
  const lower = (code || 'en').toLowerCase();
  return SUPPORTED_LANGUAGES.find((l) => l.code === lower) || SUPPORTED_LANGUAGES[0];
}
