import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_TSX =
  process.execArgv.some((arg) => arg.includes('tsx')) ||
  process.argv.some((arg) => arg.includes('tsx'));
const IS_PROD =
  process.env.NODE_ENV === 'production' ||
  process.env.npm_lifecycle_event === 'start' ||
  Boolean(process.env.K_SERVICE) ||
  (!IS_TSX && fs.existsSync(path.resolve(__dirname, 'dist', 'index.html')));

// Ephemeral in-memory session signing key (uses env var if supplied)
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

// First-run claimed admin hash (used only when process.env.ADMIN_PASSCODE is unset)
let claimedAdminHash: { salt: string; derivedKey: string } | null = null;

// Active session tokens (tokenId -> expiresAt)
const activeSessions = new Map<string, number>();
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours

// Simple in-memory rate limit for login attempts
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

// Admin-configured API-Football v3 key (kept strictly in server memory, never persisted to browser storage)
let adminConfiguredSportsApiKey = '';

// 10-minute server-side cache for API-Football v3 (protects 100 req/day free tier)
const API_FOOTBALL_ENDPOINT = 'https://v3.football.api-sports.io/fixtures';
const LIVE_SCORE_CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

interface CachedFixturesEntry {
  dateStr: string;
  dayBucket: 'yesterday' | 'today' | 'tomorrow';
  matches: MappedApiMatch[];
  fetchedAt: number;
  expiresAt: number;
  source: 'api-football' | 'fallback';
  reason: 'ok' | 'no_key' | 'quota_reached' | 'api_error' | 'empty_schedule';
  notice: string;
  rateLimitRemaining: number | null;
}

interface MappedApiMatch {
  id: string;
  league:
    | 'Premier League'
    | 'La Liga'
    | 'Serie A'
    | 'Bundesliga'
    | 'Ligue 1'
    | 'Champions League'
    | 'International';
  leagueDisplayName: string;
  leagueLogo: string;
  dayBucket: 'yesterday' | 'today' | 'tomorrow';
  kickoffTime: string;
  isoDate: string;
  homeTeam: string;
  homeShort: string;
  homeLogo: string;
  awayTeam: string;
  awayShort: string;
  awayLogo: string;
  homeScore: number;
  awayScore: number;
  status: 'LIVE' | 'HT' | 'FT' | 'Scheduled';
  statusShort: string;
  minute?: number;
  venue: string;
  referee: string;
  pinned: boolean;
  events: Array<{ minute: number; team: 'home' | 'away'; player: string; type: 'goal' | 'yellow' | 'red' }>;
}

const fixturesCache = new Map<string, CachedFixturesEntry>();
let apiRequestsToday = { date: new Date().toISOString().slice(0, 10), count: 0 };

// In-memory contact inquiries store
interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  department: string;
  subject: string;
  message: string;
  submittedAt: string;
}
const contactSubmissions: ContactSubmission[] = [];

// Dynamic sitemap slug registry (seeded with core articles, synced from client CMS)
const registeredArticleSlugs = new Map<string, { updatedAt: string }>([
  ['lamine-yamal-kylian-mbappe-el-clasico-new-era-rivalry', { updatedAt: '2026-12-01' }],
  ['nfl-conference-championship-tactical-quarterback-evolution', { updatedAt: '2026-12-01' }],
  ['six-nations-lineout-mastery-northern-hemisphere-rugby', { updatedAt: '2026-12-01' }],
  ['premier-league-title-race-midfield-press-metrics', { updatedAt: '2026-12-01' }],
  ['champions-league-knockout-nights-european-heavyweights', { updatedAt: '2026-11-30' }],
  ['la-liga-wing-play-renaissance-bernabeu-to-san-mames', { updatedAt: '2026-11-30' }],
  ['rugby-championship-scrum-dominance-world-cup-blueprint', { updatedAt: '2026-11-29' }],
  ['nfl-defensive-coordinators-two-high-shell-counter', { updatedAt: '2026-11-29' }],
  ['rugby-world-cup-expansion-tier-two-nations-rising', { updatedAt: '2026-11-28' }],
  ['serie-a-bundesliga-winter-tactical-shifts-analysis', { updatedAt: '2026-11-28' }],
  ['premier-league-set-piece-specialists-expected-goals', { updatedAt: '2026-11-27' }],
]);

// Global flagship clubs indexed in sitemap.xml & SSR SportsTeam schema
interface IndexedClubMeta {
  slug: string;
  name: string;
  arabicName?: string;
  league: string;
  stadium: string;
  sport: string;
}

const INDEXED_CLUBS: IndexedClubMeta[] = [
  { slug: 'real-madrid', name: 'Real Madrid', arabicName: 'ريال مدريد', league: 'La Liga', stadium: 'Santiago Bernabéu, Madrid', sport: 'Football' },
  { slug: 'fc-barcelona', name: 'FC Barcelona', arabicName: 'برشلونة', league: 'La Liga', stadium: 'Spotify Camp Nou, Barcelona', sport: 'Football' },
  { slug: 'atletico-madrid', name: 'Atlético Madrid', arabicName: 'أتلتيكو مدريد', league: 'La Liga', stadium: 'Cívitas Metropolitano, Madrid', sport: 'Football' },
  { slug: 'athletic-club', name: 'Athletic Club', arabicName: 'أتلتيك بلباو', league: 'La Liga', stadium: 'San Mamés, Bilbao', sport: 'Football' },
  { slug: 'real-sociedad', name: 'Real Sociedad', arabicName: 'ريال سوسيداد', league: 'La Liga', stadium: 'Reale Arena, San Sebastián', sport: 'Football' },
  { slug: 'sevilla-fc', name: 'Sevilla FC', arabicName: 'إشبيلية', league: 'La Liga', stadium: 'Ramón Sánchez-Pizjuán, Seville', sport: 'Football' },
  { slug: 'arsenal', name: 'Arsenal', arabicName: 'أرسنال', league: 'Premier League', stadium: 'Emirates Stadium, London', sport: 'Football' },
  { slug: 'liverpool', name: 'Liverpool', arabicName: 'ليفربول', league: 'Premier League', stadium: 'Anfield, Liverpool', sport: 'Football' },
  { slug: 'manchester-city', name: 'Manchester City', arabicName: 'مانشستر سيتي', league: 'Premier League', stadium: 'Etihad Stadium, Manchester', sport: 'Football' },
  { slug: 'manchester-united', name: 'Manchester United', arabicName: 'مانشستر يونايتد', league: 'Premier League', stadium: 'Old Trafford, Manchester', sport: 'Football' },
  { slug: 'chelsea', name: 'Chelsea', arabicName: 'تشيلسي', league: 'Premier League', stadium: 'Stamford Bridge, London', sport: 'Football' },
  { slug: 'tottenham-hotspur', name: 'Tottenham Hotspur', arabicName: 'توتنهام', league: 'Premier League', stadium: 'Tottenham Hotspur Stadium, London', sport: 'Football' },
  { slug: 'aston-villa', name: 'Aston Villa', arabicName: 'أستون فيلا', league: 'Premier League', stadium: 'Villa Park, Birmingham', sport: 'Football' },
  { slug: 'newcastle-united', name: 'Newcastle United', arabicName: 'نيوكاسل يونايتد', league: 'Premier League', stadium: 'St. James’ Park, Newcastle', sport: 'Football' },
  { slug: 'inter-milan', name: 'Inter Milan', arabicName: 'إنتر ميلان', league: 'Serie A', stadium: 'San Siro, Milan', sport: 'Football' },
  { slug: 'ac-milan', name: 'AC Milan', arabicName: 'ميلان', league: 'Serie A', stadium: 'San Siro, Milan', sport: 'Football' },
  { slug: 'juventus', name: 'Juventus', arabicName: 'يوفنتوس', league: 'Serie A', stadium: 'Allianz Stadium, Turin', sport: 'Football' },
  { slug: 'napoli', name: 'Napoli', arabicName: 'نابولي', league: 'Serie A', stadium: 'Stadio Diego Armando Maradona, Naples', sport: 'Football' },
  { slug: 'as-roma', name: 'AS Roma', arabicName: 'روما', league: 'Serie A', stadium: 'Stadio Olimpico, Rome', sport: 'Football' },
  { slug: 'bayern-munich', name: 'Bayern Munich', arabicName: 'بايرن ميونخ', league: 'Bundesliga', stadium: 'Allianz Arena, Munich', sport: 'Football' },
  { slug: 'borussia-dortmund', name: 'Borussia Dortmund', arabicName: 'بوروسيا دورتموند', league: 'Bundesliga', stadium: 'Signal Iduna Park, Dortmund', sport: 'Football' },
  { slug: 'bayer-leverkusen', name: 'Bayer Leverkusen', arabicName: 'باير ليفركوزن', league: 'Bundesliga', stadium: 'BayArena, Leverkusen', sport: 'Football' },
  { slug: 'rb-leipzig', name: 'RB Leipzig', arabicName: 'لايبزيغ', league: 'Bundesliga', stadium: 'Red Bull Arena, Leipzig', sport: 'Football' },
  { slug: 'paris-saint-germain', name: 'Paris Saint-Germain', arabicName: 'باريس سان جيرمان', league: 'Ligue 1', stadium: 'Parc des Princes, Paris', sport: 'Football' },
  { slug: 'olympique-de-marseille', name: 'Olympique de Marseille', arabicName: 'أولمبيك مارسيليا', league: 'Ligue 1', stadium: 'Stade Vélodrome, Marseille', sport: 'Football' },
  { slug: 'as-monaco', name: 'AS Monaco', arabicName: 'موناكو', league: 'Ligue 1', stadium: 'Stade Louis II, Monaco', sport: 'Football' },
  { slug: 'al-hilal', name: 'Al Hilal', arabicName: 'الهلال', league: 'International', stadium: 'Kingdom Arena, Riyadh', sport: 'Football' },
  { slug: 'al-nassr', name: 'Al Nassr', arabicName: 'النصر', league: 'International', stadium: 'Al-Awwal Park, Riyadh', sport: 'Football' },
  { slug: 'al-ahly', name: 'Al Ahly', arabicName: 'الأهلي', league: 'International', stadium: 'Cairo International Stadium, Cairo', sport: 'Football' },
  { slug: 'inter-miami', name: 'Inter Miami', arabicName: 'إنتر ميامي', league: 'International', stadium: 'Chase Stadium, Fort Lauderdale', sport: 'Football' },
  { slug: 'spain', name: 'Spain', arabicName: 'منتخب إسبانيا', league: 'International', stadium: 'National Venues, Spain', sport: 'Football' },
  { slug: 'france', name: 'France', arabicName: 'منتخب فرنسا', league: 'International', stadium: 'Stade de France, Paris', sport: 'Football' },
  { slug: 'england', name: 'England', arabicName: 'منتخب إنجلترا', league: 'International', stadium: 'Wembley Stadium, London', sport: 'Football' },
  { slug: 'morocco', name: 'Morocco', arabicName: 'منتخب المغرب', league: 'International', stadium: 'Prince Moulay Abdellah Stadium, Rabat', sport: 'Football' },
  { slug: 'kansas-city-chiefs', name: 'Kansas City Chiefs', league: 'American Football', stadium: 'Arrowhead Stadium, Kansas City', sport: 'American Football' },
  { slug: 'buffalo-bills', name: 'Buffalo Bills', league: 'American Football', stadium: 'Highmark Stadium, Orchard Park', sport: 'American Football' },
  { slug: 'philadelphia-eagles', name: 'Philadelphia Eagles', league: 'American Football', stadium: 'Lincoln Financial Field, Philadelphia', sport: 'American Football' },
  { slug: 'ireland-rugby', name: 'Ireland Rugby', league: 'Rugby', stadium: 'Aviva Stadium, Dublin', sport: 'Rugby Union' },
  { slug: 'south-africa-springboks', name: 'South Africa Springboks', league: 'Rugby', stadium: 'Ellis Park, Johannesburg', sport: 'Rugby Union' },
  { slug: 'new-zealand-all-blacks', name: 'New Zealand All Blacks', league: 'Rugby', stadium: 'Eden Park, Auckland', sport: 'Rugby Union' },
];

const SEEDED_MATCH_SLUGS: string[] = [
  'real-madrid-vs-fc-barcelona',
  'arsenal-vs-liverpool',
  'manchester-city-vs-chelsea',
  'bayern-munich-vs-borussia-dortmund',
  'inter-milan-vs-juventus',
  'paris-saint-germain-vs-olympique-de-marseille',
  'real-madrid-vs-manchester-city',
  'fc-barcelona-vs-bayern-munich',
  'arsenal-vs-paris-saint-germain',
  'liverpool-vs-ac-milan',
  'atletico-madrid-vs-athletic-club',
  'spain-vs-france',
];

interface ServerLanguageMeta {
  code: string;
  ogLocale: string;
  dir: 'ltr' | 'rtl';
  title: string;
  description: string;
}

const SERVER_LANGUAGES: ServerLanguageMeta[] = [
  {
    code: 'en',
    ogLocale: 'en_US',
    dir: 'ltr',
    title: 'SPORT WORLD – Global Sports News, Live Scores, All Sports & Clubs',
    description:
      'Live football scores, daily fixtures, club hubs, and breaking news across Football, Basketball, Tennis, Formula 1, Cricket, MMA, NFL, and Rugby worldwide.',
  },
  {
    code: 'ar',
    ogLocale: 'ar_AR',
    dir: 'rtl',
    title: 'SPORT WORLD – أخبار الرياضة العالمية، نتائج المباريات المباشرة وكل الأندية',
    description:
      'تابع نتائج المباريات اليومية مباشرة وأخبار كرة القدم، كرة السلة، التنس، فورمولا 1، الملاكمة، الكريكت، الرغبي وجميع الرياضات والأندية العالمية لحظة بلحظة.',
  },
  {
    code: 'es',
    ogLocale: 'es_ES',
    dir: 'ltr',
    title: 'SPORT WORLD – Deportes en Vivo, Resultados de Fútbol, Clubes y Noticias',
    description:
      'Resultados en vivo de fútbol, partidos de hoy, clubes, baloncesto, tenis, Fórmula 1, NFL, rugby y todas las noticias deportivas del mundo en SPORT WORLD.',
  },
  {
    code: 'fr',
    ogLocale: 'fr_FR',
    dir: 'ltr',
    title: 'SPORT WORLD – Scores en Direct, Football, Tous les Sports et Clubs',
    description:
      'Suivez les scores de football en direct, matchs du jour, clubs, basketball, tennis, Formule 1, rugby, NFL et toute l’actualité sportive mondiale.',
  },
  {
    code: 'pt',
    ogLocale: 'pt_BR',
    dir: 'ltr',
    title: 'SPORT WORLD – Placar ao Vivo, Futebol, Todos os Esportes e Clubes',
    description:
      'Acompanhe jogos de hoje ao vivo, resultados de futebol, clubes mundiais, basquete, tênis, Fórmula 1, UFC, NFL, rugby e notícias de todos os esportes.',
  },
  {
    code: 'de',
    ogLocale: 'de_DE',
    dir: 'ltr',
    title: 'SPORT WORLD – Live-Ergebnisse, Fußball, Alle Sportarten & Vereine',
    description:
      'Aktuelle Fußball-Live-Ergebnisse, Spielpläne, Vereine, Basketball, Tennis, Formel 1, NFL, Rugby und weltweite Sportnachrichten auf SPORT WORLD.',
  },
  {
    code: 'it',
    ogLocale: 'it_IT',
    dir: 'ltr',
    title: 'SPORT WORLD – Risultati in Diretta, Calcio, Tutti gli Sport e Club',
    description:
      'Segui risultati calcio in diretta, partite di oggi, club, basket, tennis, Formula 1, MotoGP, rugby e tutte le notizie sportive internazionali.',
  },
  {
    code: 'tr',
    ogLocale: 'tr_TR',
    dir: 'ltr',
    title: 'SPORT WORLD – Canlı Skorlar, Futbol, Tüm Sporlar ve Kulüpler',
    description:
      'Canlı futbol skorları, günün maçları, dünya kulüpleri, basketbol, tenis, Formula 1, voleybol, NFL ve ragbi haberleri SPORT WORLD’de.',
  },
  {
    code: 'zh',
    ogLocale: 'zh_CN',
    dir: 'ltr',
    title: 'SPORT WORLD – 全球体育新闻、足球即时比分、所有体育项目与俱乐部',
    description:
      '实时追踪足球比分、今日赛程、世界俱乐部，以及篮球、网球、F1赛车、板球、综合格斗、橄榄球与全球体育深度报道。',
  },
  {
    code: 'ja',
    ogLocale: 'ja_JP',
    dir: 'ltr',
    title: 'SPORT WORLD – 世界スポーツ速報・サッカーライブスコア・全競技とクラブ',
    description:
      'サッカーのライブスコア、本日の試合日程、世界クラブ情報に加え、バスケットボール、テニス、F1、野球、ラグビー、NFLの最新スポーツニュースをお届けします。',
  },
  {
    code: 'hi',
    ogLocale: 'hi_IN',
    dir: 'ltr',
    title: 'SPORT WORLD – लाइव स्पोर्ट्स स्कोर, फुटबॉल, क्रिकेट और सभी खेल समाचार',
    description:
      'फुटबॉल लाइव स्कोर, आज के मैच, क्रिकेट, टेनिस, बास्केटबॉल, फॉर्मूला 1, रग्बी और दुनिया के सभी खेलों व क्लबों की ताज़ा खबरें।',
  },
  {
    code: 'ru',
    ogLocale: 'ru_RU',
    dir: 'ltr',
    title: 'SPORT WORLD – Спортивные Новости, Футбол Онлайн, Все Виды Спорта и Клубы',
    description:
      'Прямые результаты футбольных матчей, расписание на сегодня, мировые клубы, баскетбол, теннис, Формула-1, хоккей, бокс, ММА и все виды спорта.',
  },
  {
    code: 'id',
    ogLocale: 'id_ID',
    dir: 'ltr',
    title: 'SPORT WORLD – Skor Langsung Sepak Bola, Semua Olahraga, Klub & Berita',
    description:
      'Pantau skor langsung sepak bola, jadwal pertandingan hari ini, klub dunia, basket, tenis, Formula 1, MotoGP, bulu tangkis, NFL, dan rugbi di SPORT WORLD.',
  },
  {
    code: 'ko',
    ogLocale: 'ko_KR',
    dir: 'ltr',
    title: 'SPORT WORLD – 실시간 스포츠 스코어, 축구, 모든 스포츠 및 클럽 뉴스',
    description:
      '실시간 축구 스코어, 오늘의 경기 일정, 글로벌 클럽 허브, 농구, 테니스, F1, 야구, NFL, 럭비 등 전 세계 모든 스포츠 뉴스를 SPORT WORLD에서 확인하세요.',
  },
];

const SERVER_LANG_MAP = new Map(SERVER_LANGUAGES.map((l) => [l.code, l]));

interface IndexedWorldSportMeta {
  slug: string;
  name: string;
  alternateNames: string[];
  competitions: string[];
}

const INDEXED_WORLD_SPORTS: IndexedWorldSportMeta[] = [
  { slug: 'football', name: 'Football (Soccer)', alternateNames: ['كرة القدم', 'Fútbol', 'Futebol', 'Fußball', 'Calcio', 'Futbol', '足球', 'サッカー', 'फुटबॉल', 'Футбол', 'Sepak Bola', '축구'], competitions: ['FIFA World Cup', 'UEFA Champions League', 'Premier League', 'La Liga'] },
  { slug: 'basketball', name: 'Basketball', alternateNames: ['كرة السلة', 'Baloncesto', 'Basket-ball', 'Basquete', 'Pallacanestro', 'Basketbol', '篮球', 'バスケットボール', 'Баскетбол', '농구'], competitions: ['NBA', 'EuroLeague', 'FIBA World Cup'] },
  { slug: 'tennis', name: 'Tennis', alternateNames: ['التنس', 'Tenis', 'Tênis', '网球', 'テニス', 'टेनिस', 'Теннис', '테니스'], competitions: ['Wimbledon', 'Roland-Garros', 'US Open', 'Australian Open'] },
  { slug: 'american-football', name: 'American Football (NFL)', alternateNames: ['كرة القدم الأمريكية', 'Fútbol Americano', 'Football Américain', '美式橄榄球', '미식축구'], competitions: ['NFL', 'Super Bowl'] },
  { slug: 'rugby', name: 'Rugby Union & League', alternateNames: ['الرغبي', 'Rúgbi', 'Ragbi', '橄榄球', 'ラグビー', 'Регби', '럭비'], competitions: ['Rugby World Cup', 'Six Nations', 'The Rugby Championship'] },
  { slug: 'formula-1', name: 'Formula 1 & Motorsport', alternateNames: ['فورمولا 1', 'Fórmula 1', 'Formule 1', 'Formel 1', 'F1', 'Формула-1', '포뮬러 1'], competitions: ['FIA Formula 1 World Championship', 'MotoGP'] },
  { slug: 'cricket', name: 'Cricket', alternateNames: ['الكريكت', 'Críquet', 'Críquete', 'Kriket', '板球', 'クリケット', 'क्रिकेट', 'Крикет'], competitions: ['ICC Cricket World Cup', 'IPL', 'The Ashes'] },
  { slug: 'boxing-mma', name: 'Boxing & MMA (UFC)', alternateNames: ['الملاكمة والفنون القتالية', 'Boxeo y MMA', 'Boxe et MMA', 'Boxen', '拳击', 'ボクシング', 'Бокс и ММА', '복싱'], competitions: ['UFC', 'World Championship Boxing'] },
  { slug: 'athletics-olympics', name: 'Olympics & Athletics', alternateNames: ['الأولمبياد وألعاب القوى', 'Atletismo', 'Athlétisme', 'Leichtathletik', '田径与奥运会', '陸上競技', 'Олимпиада'], competitions: ['Olympic Games', 'World Athletics Championships', 'Diamond League'] },
  { slug: 'volleyball', name: 'Volleyball', alternateNames: ['الكرة الطائرة', 'Voleibol', 'Volley-ball', 'Vôlei', 'Voleybol', '排球', 'バレーボール', 'Волейбол', '배구'], competitions: ['FIVB Nations League', 'World Championship'] },
  { slug: 'handball', name: 'Handball', alternateNames: ['كرة اليد', 'Balonmano', 'Handebol', 'Pallamano', 'Hentbol', '手球', 'Гандбол', '핸드볼'], competitions: ['IHF World Championship', 'EHF Champions League'] },
  { slug: 'baseball', name: 'Baseball', alternateNames: ['البيسبول', 'Béisbol', 'Beisebol', '棒球', '野球', 'Бейсбол', '야구'], competitions: ['MLB World Series', 'World Baseball Classic'] },
  { slug: 'ice-hockey', name: 'Ice Hockey', alternateNames: ['هوكي الجليد', 'Hockey sobre Hielo', 'Eishockey', '冰球', 'アイスホッケー', 'Хоккей', '아이스하키'], competitions: ['NHL Stanley Cup', 'IIHF World Championship'] },
  { slug: 'golf', name: 'Golf', alternateNames: ['الغولف', 'Golfe', '高尔夫', 'ゴルフ', 'Гольф', '골프'], competitions: ['The Masters', 'The Open', 'PGA Tour', 'Ryder Cup'] },
  { slug: 'cycling', name: 'Cycling', alternateNames: ['سباق الدراجات', 'Ciclismo', 'Cyclisme', 'Radsport', '自行车', 'サイクリング', 'Велоспорт'], competitions: ['Tour de France', 'Giro d’Italia', 'Vuelta a España'] },
  { slug: 'swimming', name: 'Swimming & Aquatics', alternateNames: ['السباحة', 'Natación', 'Natation', 'Natação', 'Schwimmen', '游泳', '水泳', 'Плавание'], competitions: ['World Aquatics Championships', 'Olympic Swimming'] },
  { slug: 'badminton', name: 'Badminton & Table Tennis', alternateNames: ['تنس الريشة وتنس الطاولة', 'Bádminton', '羽毛球', '乒乓球', 'Bulu Tangkis', '배드민턴'], competitions: ['BWF World Championships', 'All England Open', 'WTT Grand Smash'] },
  { slug: 'esports', name: 'Esports', alternateNames: ['الرياضات الإلكترونية', 'Esport', 'E-Sport', '电子竞技', 'eスポーツ', 'Киберспорт', '이스포츠'], competitions: ['Esports World Cup', 'League of Legends Worlds'] },
];

function getActiveSportsApiKey(): { key: string; source: 'admin' | 'env' | 'none' } {
  const adminKey = adminConfiguredSportsApiKey.trim();
  if (adminKey.length > 0) return { key: adminKey, source: 'admin' };
  const envKey = (process.env.SPORTS_API_KEY || '').trim();
  if (envKey.length > 0) return { key: envKey, source: 'env' };
  return { key: '', source: 'none' };
}

function maskKeyPreview(key: string): string {
  if (!key) return '';
  if (key.length <= 6) return '••••••';
  return `••••••${key.slice(-4)}`;
}

function incrementDailyApiCounter(): number {
  const today = new Date().toISOString().slice(0, 10);
  if (apiRequestsToday.date !== today) {
    apiRequestsToday = { date: today, count: 0 };
  }
  apiRequestsToday.count += 1;
  return apiRequestsToday.count;
}

function getDateForDayBucket(dayBucket: 'yesterday' | 'today' | 'tomorrow'): string {
  const now = new Date();
  const offsetDays = dayBucket === 'yesterday' ? -1 : dayBucket === 'tomorrow' ? 1 : 0;
  const target = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + offsetDays));
  return target.toISOString().slice(0, 10);
}

const PRIORITY_LEAGUE_MAP: Record<
  number,
  'Premier League' | 'La Liga' | 'Serie A' | 'Bundesliga' | 'Ligue 1' | 'Champions League' | 'International'
> = {
  39: 'Premier League',
  140: 'La Liga',
  135: 'Serie A',
  78: 'Bundesliga',
  61: 'Ligue 1',
  2: 'Champions League',
  3: 'Champions League',
  1: 'International',
  4: 'International',
  5: 'International',
  9: 'International',
  10: 'International',
  15: 'International',
  848: 'Champions League',
};

function resolveLeagueCategory(
  leagueId: number,
  leagueName: string
): 'Premier League' | 'La Liga' | 'Serie A' | 'Bundesliga' | 'Ligue 1' | 'Champions League' | 'International' {
  if (PRIORITY_LEAGUE_MAP[leagueId]) return PRIORITY_LEAGUE_MAP[leagueId];
  const lower = leagueName.toLowerCase();
  if (lower.includes('premier league')) return 'Premier League';
  if (lower.includes('la liga') || lower.includes('primera')) return 'La Liga';
  if (lower.includes('serie a')) return 'Serie A';
  if (lower.includes('bundesliga')) return 'Bundesliga';
  if (lower.includes('ligue 1')) return 'Ligue 1';
  if (lower.includes('champions league') || lower.includes('uefa')) return 'Champions League';
  return 'International';
}

function mapApiFootballStatus(shortCode: string): 'LIVE' | 'HT' | 'FT' | 'Scheduled' {
  const code = (shortCode || 'NS').toUpperCase();
  if (code === 'HT') return 'HT';
  if (['1H', '2H', 'ET', 'BT', 'P', 'LIVE', 'INT'].includes(code)) return 'LIVE';
  if (['FT', 'AET', 'PEN'].includes(code)) return 'FT';
  return 'Scheduled';
}

function makeTeamShortCode(name: string): string {
  const cleaned = name.replace(/[^a-zA-Z0-9\s]/g, '').trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return (words[0].slice(0, 2) + words[1].slice(0, 1)).toUpperCase();
  }
  return cleaned.slice(0, 3).toUpperCase() || 'TBD';
}

function formatKickoffUtc(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return 'TBA';
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function mapApiFootballFixtures(
  rawList: unknown[],
  dayBucket: 'yesterday' | 'today' | 'tomorrow'
): MappedApiMatch[] {
  const mapped: Array<{ match: MappedApiMatch; priority: number }> = [];

  for (const item of rawList) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, any>;
    const fixture = rec.fixture || {};
    const league = rec.league || {};
    const teams = rec.teams || {};
    const goals = rec.goals || {};

    const leagueId = Number(league.id) || 0;
    const leagueDisplayName = String(league.name || 'International Football');
    const isPriority = Boolean(PRIORITY_LEAGUE_MAP[leagueId]);
    const category = resolveLeagueCategory(leagueId, leagueDisplayName);
    const shortStatus = String(fixture.status?.short || 'NS').toUpperCase();
    const mappedStatus = mapApiFootballStatus(shortStatus);
    const isoDate = String(fixture.date || new Date().toISOString());
    const homeName = String(teams.home?.name || 'Home');
    const awayName = String(teams.away?.name || 'Away');

    const venueParts = [fixture.venue?.name, fixture.venue?.city].filter(Boolean);
    const match: MappedApiMatch = {
      id: `apifb-${fixture.id ?? Math.random().toString(36).slice(2)}`,
      league: category,
      leagueDisplayName,
      leagueLogo: typeof league.logo === 'string' ? league.logo : '',
      dayBucket,
      kickoffTime: formatKickoffUtc(isoDate),
      isoDate,
      homeTeam: homeName,
      homeShort: makeTeamShortCode(homeName),
      homeLogo: typeof teams.home?.logo === 'string' ? teams.home.logo : '',
      awayTeam: awayName,
      awayShort: makeTeamShortCode(awayName),
      awayLogo: typeof teams.away?.logo === 'string' ? teams.away.logo : '',
      homeScore: typeof goals.home === 'number' ? goals.home : 0,
      awayScore: typeof goals.away === 'number' ? goals.away : 0,
      status: mappedStatus,
      statusShort: shortStatus,
      minute: typeof fixture.status?.elapsed === 'number' ? fixture.status.elapsed : undefined,
      venue: venueParts.length > 0 ? venueParts.join(', ') : 'Stadium TBA',
      referee: typeof fixture.referee === 'string' && fixture.referee.trim() ? fixture.referee : 'TBA',
      pinned: isPriority && (mappedStatus === 'LIVE' || mappedStatus === 'HT'),
      events: [],
    };

    const statusScore = mappedStatus === 'LIVE' ? 0 : mappedStatus === 'HT' ? 1 : mappedStatus === 'Scheduled' ? 2 : 3;
    const priority = (isPriority ? 0 : 100) + statusScore;
    mapped.push({ match, priority });
  }

  return mapped
    .sort((a, b) => a.priority - b.priority)
    .slice(0, 36)
    .map((x) => x.match);
}

function hashPassword(password: string, salt?: string): { salt: string; derivedKey: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { salt: actualSalt, derivedKey };
}

function verifyHash(password: string, salt: string, storedDerivedKey: string): boolean {
  const { derivedKey } = hashPassword(password, salt);
  const a = Buffer.from(derivedKey, 'hex');
  const b = Buffer.from(storedDerivedKey, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function createSessionToken(): string {
  const tokenId = crypto.randomBytes(24).toString('hex');
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const payload = `${tokenId}.${expiresAt}`;
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
  activeSessions.set(tokenId, expiresAt);
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [tokenId, expiresStr, sig] = parts;
  const expiresAt = Number(expiresStr);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) {
    activeSessions.delete(tokenId);
    return false;
  }
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(`${tokenId}.${expiresStr}`)
    .digest('hex');
  const sigBuf = Buffer.from(sig, 'hex');
  const expBuf = Buffer.from(expectedSig, 'hex');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  const storedExpiry = activeSessions.get(tokenId);
  return Boolean(storedExpiry && Date.now() <= storedExpiry);
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined;
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Authentication required. Please sign in to the Admin Dashboard.' });
    return;
  }
  next();
}

function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeHtml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonLdStringify(obj: unknown): string {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function toSeoSlug(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'club';
}

function humanizeSeoSlug(slug: string): string {
  const clean = slug
    .replace(/[^a-z0-9-]/gi, ' ')
    .replace(/-+/g, ' ')
    .trim()
    .slice(0, 100);
  if (!clean) return 'Sports Match';
  return clean
    .split(/\s+/)
    .map((w) => {
      const up = w.toUpperCase();
      if (['FC', 'AC', 'AS', 'SC', 'CF', 'PSG', 'NFL', 'RB'].includes(up)) return up;
      return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
    })
    .join(' ');
}

function resolveRequestLanguage(req: Request): ServerLanguageMeta {
  const pathname = (req.path || '/').replace(/\/+$/, '') || '/';
  const firstSegment = pathname.split('/').filter(Boolean)[0]?.toLowerCase() || '';
  if (SERVER_LANG_MAP.has(firstSegment)) {
    return SERVER_LANG_MAP.get(firstSegment)!;
  }
  const queryLang = typeof req.query.lang === 'string' ? req.query.lang.trim().toLowerCase() : '';
  if (SERVER_LANG_MAP.has(queryLang)) {
    return SERVER_LANG_MAP.get(queryLang)!;
  }
  return SERVER_LANGUAGES[0];
}

function buildHreflangLinksHtml(baseUrl: string, pathname: string): string[] {
  const isLangHome = pathname === '/' || SERVER_LANG_MAP.has(pathname.slice(1).toLowerCase());
  const cleanPath = isLangHome ? '/' : pathname;
  const links: string[] = [
    `    <link rel="alternate" hreflang="x-default" href="${escapeHtml(`${baseUrl}${cleanPath}`)}" />`,
  ];

  for (const lang of SERVER_LANGUAGES) {
    const href = isLangHome
      ? lang.code === 'en'
        ? `${baseUrl}/`
        : `${baseUrl}/${lang.code}`
      : lang.code === 'en'
        ? `${baseUrl}${cleanPath}`
        : `${baseUrl}${cleanPath}?lang=${lang.code}`;
    links.push(
      `    <link rel="alternate" hreflang="${escapeHtml(lang.code)}" href="${escapeHtml(href)}" />`
    );
  }
  return links;
}

function buildSeoHeadHtml(req: Request, baseUrl: string): { headHtml: string; langMeta: ServerLanguageMeta } {
  const pathname = (req.path || '/').replace(/\/+$/, '') || '/';
  const langMeta = resolveRequestLanguage(req);
  const canonicalUrl = `${baseUrl}${pathname === '/' ? '/' : pathname}`;
  const defaultImage = `${baseUrl}/src/assets/images/el_clasico_yamal_mbappe_faceoff_1796163641339.jpg`;

  let title = langMeta.title;
  let description = langMeta.description;
  let ogType = 'website';
  let jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: 'SPORT WORLD',
        url: `${baseUrl}/`,
        inLanguage: SERVER_LANGUAGES.map((l) => l.code),
        description,
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${baseUrl}/search?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'NewsMediaOrganization',
        name: 'SPORT WORLD',
        url: `${baseUrl}/`,
        logo: defaultImage,
        knowsAbout: INDEXED_WORLD_SPORTS.map((s) => s.name),
      },
    ],
  };

  const clubMatch = pathname.match(/^\/club\/([a-z0-9-]+)$/i);
  const fixtureMatch = pathname.match(/^\/match\/([a-z0-9-]+)$/i);
  const sportMatch = pathname.match(/^\/sport\/([a-z0-9-]+)$/i);
  const articleMatch = pathname.match(/^\/news\/([a-z0-9-]+)$/i);
  const categoryMatch = pathname.match(/^\/category\/([a-z0-9-]+)$/i);

  if (clubMatch) {
    const slug = clubMatch[1].toLowerCase().slice(0, 80);
    const known = INDEXED_CLUBS.find((c) => c.slug === slug);
    const clubName = known ? known.name : humanizeSeoSlug(slug);
    const league = known ? known.league : 'Global Football';
    const stadium = known ? known.stadium : 'Home Stadium';
    const arabicSuffix = known?.arabicName ? ` (${known.arabicName})` : '';

    title = `${clubName} Live Scores, Fixtures, Results & News | SPORT WORLD`;
    description = `${clubName}${arabicSuffix} live scores, daily ${league} fixtures, upcoming schedule, match stats, and breaking news on SPORT WORLD.`;
    jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'SportsTeam',
          name: clubName,
          ...(known?.arabicName ? { alternateName: known.arabicName } : {}),
          sport: known?.sport || 'Football',
          url: canonicalUrl,
          memberOf: { '@type': 'SportsOrganization', name: league },
          location: { '@type': 'Place', name: stadium },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
            { '@type': 'ListItem', position: 2, name: 'Clubs', item: `${baseUrl}/clubs` },
            { '@type': 'ListItem', position: 3, name: clubName, item: canonicalUrl },
          ],
        },
      ],
    };
  } else if (fixtureMatch) {
    const slug = fixtureMatch[1].toLowerCase().slice(0, 120);
    const allCachedMatches = Array.from(fixturesCache.values()).flatMap((e) => e.matches);
    const liveHit = allCachedMatches.find(
      (m) =>
        `${toSeoSlug(m.homeTeam)}-vs-${toSeoSlug(m.awayTeam)}` === slug ||
        `${toSeoSlug(m.awayTeam)}-vs-${toSeoSlug(m.homeTeam)}` === slug
    );

    const parts = slug.split('-vs-');
    const homeName = liveHit
      ? liveHit.homeTeam
      : INDEXED_CLUBS.find((c) => c.slug === parts[0])?.name || humanizeSeoSlug(parts[0] || 'Home');
    const awayName = liveHit
      ? liveHit.awayTeam
      : INDEXED_CLUBS.find((c) => c.slug === parts[1])?.name || humanizeSeoSlug(parts[1] || 'Away');
    const leagueName = liveHit?.leagueDisplayName || liveHit?.league || 'Football';
    const venueName = liveHit?.venue || 'Stadium';
    const startDate = liveHit?.isoDate || new Date().toISOString();

    title = `${homeName} vs ${awayName} Live Score, Stats & Result | SPORT WORLD`;
    description = `Follow ${homeName} vs ${awayName} (${leagueName}) live score, goal scorers, match clock, possession stats, and venue details on SPORT WORLD.`;
    jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'SportsEvent',
          name: `${homeName} vs ${awayName}`,
          description,
          url: canonicalUrl,
          startDate,
          eventStatus:
            liveHit?.status === 'FT'
              ? 'https://schema.org/EventCompleted'
              : 'https://schema.org/EventScheduled',
          location: { '@type': 'Place', name: venueName },
          homeTeam: { '@type': 'SportsTeam', name: homeName, url: `${baseUrl}/club/${toSeoSlug(homeName)}` },
          awayTeam: { '@type': 'SportsTeam', name: awayName, url: `${baseUrl}/club/${toSeoSlug(awayName)}` },
          competitor: [
            { '@type': 'SportsTeam', name: homeName },
            { '@type': 'SportsTeam', name: awayName },
          ],
          organizer: { '@type': 'SportsOrganization', name: leagueName },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
            { '@type': 'ListItem', position: 2, name: 'Live Scores', item: `${baseUrl}/live-scores` },
            { '@type': 'ListItem', position: 3, name: `${homeName} vs ${awayName}`, item: canonicalUrl },
          ],
        },
      ],
    };
  } else if (sportMatch) {
    const slug = sportMatch[1].toLowerCase().slice(0, 80);
    const knownSport = INDEXED_WORLD_SPORTS.find((s) => s.slug === slug);
    const sportName = knownSport ? knownSport.name : humanizeSeoSlug(slug);
    const altNames = knownSport ? knownSport.alternateNames : [];
    const comps = knownSport ? knownSport.competitions.join(', ') : `${sportName} Championships`;

    title = `${sportName} – Global News, Live Scores & Competitions | SPORT WORLD`;
    description = `Follow ${sportName} worldwide on SPORT WORLD: ${comps}, live updates, schedules, and international sports journalism in 14 languages.`;
    jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: title,
          description,
          url: canonicalUrl,
          inLanguage: SERVER_LANGUAGES.map((l) => l.code),
          about: {
            '@type': 'Thing',
            name: sportName,
            ...(altNames.length > 0 ? { alternateName: altNames } : {}),
          },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
            { '@type': 'ListItem', position: 2, name: 'All Sports', item: `${baseUrl}/sports` },
            { '@type': 'ListItem', position: 3, name: sportName, item: canonicalUrl },
          ],
        },
      ],
    };
  } else if (pathname === '/sports') {
    title = 'All World Sports Directory – Global Coverage in 14 Languages | SPORT WORLD';
    description =
      'Explore Football, Basketball, Tennis, Formula 1, Cricket, Boxing, MMA, NFL, Rugby, Olympics, Volleyball, Handball, Baseball, Golf, Cycling, and Esports worldwide on SPORT WORLD.';
  } else if (articleMatch) {
    const slug = articleMatch[1].toLowerCase().slice(0, 120);
    const headline = humanizeSeoSlug(slug);
    title = `${headline} | SPORT WORLD`;
    description = `Read ${headline} — authoritative sports journalism, tactical breakdown, and match analysis on SPORT WORLD.`;
    ogType = 'article';
    jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline,
      url: canonicalUrl,
      image: [defaultImage],
      publisher: { '@type': 'Organization', name: 'SPORT WORLD' },
    };
  } else if (pathname === '/live-scores') {
    title = 'Live Football Scores & Daily Match Schedule | SPORT WORLD';
    description =
      'Real-time football scores, goal scorers, and daily fixtures across Premier League, La Liga, Serie A, Bundesliga, Ligue 1, and Champions League.';
  } else if (pathname === '/clubs' || pathname === '/search') {
    const rawQ = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : '';
    title = rawQ
      ? `${rawQ} – Live Matches, Club Profile & News | SPORT WORLD`
      : 'Global Clubs & Match Search Directory | SPORT WORLD';
    description = rawQ
      ? `Live scores, upcoming fixtures, club profile, and sports news for ${rawQ} on SPORT WORLD.`
      : 'Search any football, NFL, or rugby club or match on SPORT WORLD for real-time live scores, daily schedules, and breaking news.';
  } else if (categoryMatch) {
    const catName = humanizeSeoSlug(categoryMatch[1]);
    title = `${catName} News, Live Scores & Tactical Analysis | SPORT WORLD`;
    description = `Latest ${catName} match reports, live scores, fixtures, and expert journalism on SPORT WORLD.`;
  }

  const hreflangLines = buildHreflangLinksHtml(baseUrl, pathname);
  const ogAlternateLocales = SERVER_LANGUAGES.filter((l) => l.code !== langMeta.code).map(
    (l) => `    <meta property="og:locale:alternate" content="${escapeHtml(l.ogLocale)}" />`
  );

  const headHtml = [
    `<title>${escapeHtml(title)}</title>`,
    `    <meta name="description" content="${escapeHtml(description)}" />`,
    `    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    ...hreflangLines,
    `    <meta property="og:site_name" content="SPORT WORLD" />`,
    `    <meta property="og:locale" content="${escapeHtml(langMeta.ogLocale)}" />`,
    ...ogAlternateLocales,
    `    <meta property="og:title" content="${escapeHtml(title)}" />`,
    `    <meta property="og:description" content="${escapeHtml(description)}" />`,
    `    <meta property="og:type" content="${escapeHtml(ogType)}" />`,
    `    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    `    <meta property="og:image" content="${escapeHtml(defaultImage)}" />`,
    `    <meta name="twitter:card" content="summary_large_image" />`,
    `    <meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `    <meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `    <meta name="twitter:image" content="${escapeHtml(defaultImage)}" />`,
    `    <script id="sport-world-ssr-jsonld" type="application/ld+json">${safeJsonLdStringify(jsonLd)}</script>`,
  ].join('\n');

  return { headHtml, langMeta };
}

function injectSeoIntoHtml(templateHtml: string, req: Request, baseUrl: string): string {
  const { headHtml, langMeta } = buildSeoHeadHtml(req, baseUrl);
  let html = templateHtml.replace(
    /<html\s+lang="[^"]*"(\s+dir="[^"]*")?\s*>/i,
    `<html lang="${escapeHtml(langMeta.code)}" dir="${langMeta.dir}">`
  );
  const startMarker = '<!-- SEO_HEAD_START -->';
  const endMarker = '<!-- SEO_HEAD_END -->';
  const startIdx = html.indexOf(startMarker);
  const endIdx = html.indexOf(endMarker);
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    html =
      html.slice(0, startIdx + startMarker.length) +
      '\n    ' +
      headHtml +
      '\n    ' +
      html.slice(endIdx);
    return html;
  }
  return html.replace('</head>', `    ${headHtml}\n  </head>`);
}

function getBaseUrl(req: Request): string {
  const envUrl = (process.env.APP_URL || '').trim();
  if (envUrl && envUrl !== 'MY_APP_URL' && /^https?:\/\//i.test(envUrl)) {
    return envUrl.replace(/\/+$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'https';
  const host = (req.headers['x-forwarded-host'] as string) || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`.replace(/\/+$/, '');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // --- Lightweight Health Check Endpoints for Cloud Run ---
  app.get('/healthz', (_req, res) => {
    res.status(200).json({ ok: true });
  });
  app.get('/api/health', (_req, res) => {
    res.status(200).json({ ok: true });
  });

  // --- SEO: Dynamic robots.txt & sitemap.xml ---
  app.get('/robots.txt', (req, res) => {
    const baseUrl = getBaseUrl(req);
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        '',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n')
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = getBaseUrl(req);
    const today = new Date().toISOString().split('T')[0];

    const homeAlternates = [
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(`${baseUrl}/`)}" />`,
      ...SERVER_LANGUAGES.map((l) => {
        const altHref = l.code === 'en' ? `${baseUrl}/` : `${baseUrl}/${l.code}`;
        return `    <xhtml:link rel="alternate" hreflang="${escapeXml(l.code)}" href="${escapeXml(altHref)}" />`;
      }),
    ].join('\n');

    const staticRoutes = [
      { loc: '/live-scores', changefreq: 'always', priority: '0.95' },
      { loc: '/sports', changefreq: 'daily', priority: '0.95' },
      { loc: '/clubs', changefreq: 'daily', priority: '0.9' },
      { loc: '/news', changefreq: 'hourly', priority: '0.9' },
      { loc: '/category/premier-league', changefreq: 'hourly', priority: '0.85' },
      { loc: '/category/la-liga', changefreq: 'hourly', priority: '0.85' },
      { loc: '/category/champions-league', changefreq: 'hourly', priority: '0.85' },
      { loc: '/category/nfl', changefreq: 'hourly', priority: '0.9' },
      { loc: '/category/rugby', changefreq: 'hourly', priority: '0.9' },
      { loc: '/about', changefreq: 'monthly', priority: '0.5' },
      { loc: '/contact', changefreq: 'monthly', priority: '0.5' },
      { loc: '/privacy-policy', changefreq: 'monthly', priority: '0.4' },
      { loc: '/terms', changefreq: 'monthly', priority: '0.4' },
      { loc: '/editorial-guidelines', changefreq: 'monthly', priority: '0.5' },
    ];

    // Collect all flagship + dynamically discovered live clubs and match slugs
    const clubSlugSet = new Set<string>(INDEXED_CLUBS.map((c) => c.slug));
    const matchSlugSet = new Set<string>(SEEDED_MATCH_SLUGS);

    for (const cachedEntry of fixturesCache.values()) {
      for (const m of cachedEntry.matches) {
        clubSlugSet.add(toSeoSlug(m.homeTeam));
        clubSlugSet.add(toSeoSlug(m.awayTeam));
        matchSlugSet.add(`${toSeoSlug(m.homeTeam)}-vs-${toSeoSlug(m.awayTeam)}`);
      }
    }

    const urls = [
      // All 14 international language editions with cross-linked hreflang alternates
      ...SERVER_LANGUAGES.map((l) => {
        const loc = l.code === 'en' ? `${baseUrl}/` : `${baseUrl}/${l.code}`;
        return `  <url>\n    <loc>${escapeXml(loc)}</loc>\n${homeAlternates}\n    <lastmod>${today}</lastmod>\n    <changefreq>hourly</changefreq>\n    <priority>1.0</priority>\n  </url>`;
      }),
      ...staticRoutes.map(
        (r) =>
          `  <url>\n    <loc>${escapeXml(`${baseUrl}${r.loc}`)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${r.changefreq}</changefreq>\n    <priority>${r.priority}</priority>\n  </url>`
      ),
      ...INDEXED_WORLD_SPORTS.map(
        (sport) =>
          `  <url>\n    <loc>${escapeXml(`${baseUrl}/sport/${encodeURIComponent(sport.slug)}`)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.9</priority>\n  </url>`
      ),
      ...Array.from(registeredArticleSlugs.entries()).map(
        ([slug, meta]) =>
          `  <url>\n    <loc>${escapeXml(`${baseUrl}/news/${encodeURIComponent(slug)}`)}</loc>\n    <lastmod>${escapeXml(meta.updatedAt)}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.85</priority>\n  </url>`
      ),
      ...Array.from(clubSlugSet).map(
        (clubSlug) =>
          `  <url>\n    <loc>${escapeXml(`${baseUrl}/club/${encodeURIComponent(clubSlug)}`)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.85</priority>\n  </url>`
      ),
      ...Array.from(matchSlugSet).map(
        (matchSlug) =>
          `  <url>\n    <loc>${escapeXml(`${baseUrl}/match/${encodeURIComponent(matchSlug)}`)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>hourly</changefreq>\n    <priority>0.9</priority>\n  </url>`
      ),
    ];

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
      ...urls,
      '</urlset>',
    ].join('\n');

    res.type('application/xml').send(xml);
  });

  // --- Public Live Scores Proxy with 10-Minute Cache (API-Football v3) ---
  app.get('/api/live-scores', async (req, res) => {
    const rawDay = String(req.query.day || 'today').toLowerCase();
    const dayBucket: 'yesterday' | 'today' | 'tomorrow' =
      rawDay === 'yesterday' || rawDay === 'tomorrow' ? rawDay : 'today';
    const dateStr = getDateForDayBucket(dayBucket);

    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined;
    const isAdminForce = req.query.force === '1' && verifySessionToken(token);

    const { key: apiKey } = getActiveSportsApiKey();
    if (!apiKey) {
      res.json({
        source: 'fallback',
        reason: 'no_key',
        notice: 'No API-Football key configured yet. Displaying built-in live fixtures until a key is saved in Live Score Manager.',
        matches: [],
        fromCache: false,
        cachedAt: null,
        cacheExpiresAt: null,
        rateLimitRemaining: null,
        requestsUsedToday: apiRequestsToday.count,
      });
      return;
    }

    const cacheKey = `${dayBucket}:${dateStr}`;
    const cached = fixturesCache.get(cacheKey);
    const now = Date.now();

    if (cached && now < cached.expiresAt && !isAdminForce) {
      res.json({
        source: cached.source,
        reason: cached.reason,
        notice: cached.notice,
        matches: cached.matches,
        fromCache: true,
        cachedAt: new Date(cached.fetchedAt).toISOString(),
        cacheExpiresAt: new Date(cached.expiresAt).toISOString(),
        rateLimitRemaining: cached.rateLimitRemaining,
        requestsUsedToday: apiRequestsToday.count,
      });
      return;
    }

    // Fetch directly from the real API-Football v3 endpoint with x-apisports-key header
    try {
      const targetUrl = `${API_FOOTBALL_ENDPOINT}?date=${encodeURIComponent(dateStr)}`;
      const apiRes = await fetch(targetUrl, {
        method: 'GET',
        headers: {
          'x-apisports-key': apiKey,
        },
      });

      const usedCount = incrementDailyApiCounter();
      const remainingHeader = apiRes.headers.get('x-ratelimit-requests-remaining');
      const rateLimitRemaining =
        remainingHeader !== null && !Number.isNaN(Number(remainingHeader))
          ? Number(remainingHeader)
          : null;

      const payload = (await apiRes.json().catch(() => null)) as Record<string, any> | null;

      // Detect daily quota / rate limit / auth errors from API-Football
      const errorsObj = payload?.errors;
      const errorMessages =
        errorsObj && typeof errorsObj === 'object'
          ? Object.values(errorsObj)
              .filter((v) => typeof v === 'string')
              .join(' ')
          : '';
      const isQuotaReached =
        apiRes.status === 429 ||
        rateLimitRemaining === 0 ||
        /limit|quota|requests/i.test(errorMessages);

      if (!apiRes.ok || isQuotaReached || (errorMessages && (!Array.isArray(payload?.response) || payload.response.length === 0))) {
        const reason = isQuotaReached ? 'quota_reached' : 'api_error';
        const notice = isQuotaReached
          ? 'API-Football daily request quota reached (100/day free tier). Gracefully falling back to built-in fixtures.'
          : errorMessages
            ? `API-Football notice: ${errorMessages}. Falling back to built-in fixtures.`
            : `API-Football returned HTTP ${apiRes.status}. Falling back to built-in fixtures.`;

        const entry: CachedFixturesEntry = {
          dateStr,
          dayBucket,
          matches: [],
          fetchedAt: now,
          expiresAt: now + LIVE_SCORE_CACHE_TTL_MS,
          source: 'fallback',
          reason,
          notice,
          rateLimitRemaining,
        };
        fixturesCache.set(cacheKey, entry);

        res.json({
          source: 'fallback',
          reason,
          notice,
          matches: [],
          fromCache: false,
          cachedAt: new Date(entry.fetchedAt).toISOString(),
          cacheExpiresAt: new Date(entry.expiresAt).toISOString(),
          rateLimitRemaining,
          requestsUsedToday: usedCount,
        });
        return;
      }

      const rawFixtures = Array.isArray(payload?.response) ? payload.response : [];
      const mappedMatches = mapApiFootballFixtures(rawFixtures, dayBucket);

      if (mappedMatches.length === 0) {
        const entry: CachedFixturesEntry = {
          dateStr,
          dayBucket,
          matches: [],
          fetchedAt: now,
          expiresAt: now + LIVE_SCORE_CACHE_TTL_MS,
          source: 'fallback',
          reason: 'empty_schedule',
          notice: `API-Football connected (${dateStr}), but returned 0 fixtures for this date. Showing built-in fixtures as fallback.`,
          rateLimitRemaining,
        };
        fixturesCache.set(cacheKey, entry);
        res.json({
          ...entry,
          fromCache: false,
          cachedAt: new Date(entry.fetchedAt).toISOString(),
          cacheExpiresAt: new Date(entry.expiresAt).toISOString(),
          requestsUsedToday: usedCount,
        });
        return;
      }

      const entry: CachedFixturesEntry = {
        dateStr,
        dayBucket,
        matches: mappedMatches,
        fetchedAt: now,
        expiresAt: now + LIVE_SCORE_CACHE_TTL_MS,
        source: 'api-football',
        reason: 'ok',
        notice: `Connected to API-Football v3 (${mappedMatches.length} fixtures cached for 10 minutes).`,
        rateLimitRemaining,
      };
      fixturesCache.set(cacheKey, entry);

      res.json({
        source: entry.source,
        reason: entry.reason,
        notice: entry.notice,
        matches: entry.matches,
        fromCache: false,
        cachedAt: new Date(entry.fetchedAt).toISOString(),
        cacheExpiresAt: new Date(entry.expiresAt).toISOString(),
        rateLimitRemaining,
        requestsUsedToday: usedCount,
      });
    } catch {
      res.json({
        source: 'fallback',
        reason: 'api_error',
        notice: 'Could not reach v3.football.api-sports.io. Serving fallback fixtures cleanly.',
        matches: [],
        fromCache: false,
        cachedAt: null,
        cacheExpiresAt: null,
        rateLimitRemaining: null,
        requestsUsedToday: apiRequestsToday.count,
      });
    }
  });

  // --- Admin Auth Routes ---
  app.get('/api/admin/status', (_req, res) => {
    const hasEnvPasscode = getEnvPasscode().length > 0;
    const isClaimed = Boolean(claimedAdminHash);
    const sportsKey = getActiveSportsApiKey();
    const geminiConfigured = Boolean(getGeminiClient());
    res.json({
      requiresSetup: !hasEnvPasscode && !isClaimed,
      usesEnvPasscode: hasEnvPasscode,
      sportsApiConfigured: sportsKey.source !== 'none',
      sportsApiSource: sportsKey.source,
      sportsApiPreview: maskKeyPreview(sportsKey.key),
      geminiConfigured,
    });
  });

  app.post('/api/admin/setup', (req, res) => {
    if (getEnvPasscode().length > 0 || claimedAdminHash) {
      res.status(409).json({ error: 'Admin password is already configured.' });
      return;
    }
    const { password } = req.body ?? {};
    if (typeof password !== 'string' || password.trim().length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
      return;
    }
    claimedAdminHash = hashPassword(password.trim());
    const token = createSessionToken();
    res.status(201).json({ token, message: 'Admin password initialized.' });
  });

  app.post('/api/admin/login', (req, res) => {
    const ip = req.ip || 'unknown';
    const now = Date.now();
    const attempt = loginAttempts.get(ip);
    if (attempt && attempt.resetAt > now && attempt.count >= 10) {
      res.status(429).json({ error: 'Too many sign-in attempts. Please wait a few minutes.' });
      return;
    }

    const envPasscode = getEnvPasscode();
    if (!envPasscode && !claimedAdminHash) {
      res.status(400).json({ error: 'Admin access has not been initialized yet.' });
      return;
    }

    const { password } = req.body ?? {};
    if (typeof password !== 'string' || password.length === 0 || password.length > 128) {
      res.status(400).json({ error: 'Please enter a valid password.' });
      return;
    }

    const isValid = envPasscode
      ? timingSafeStringEqual(password.trim(), envPasscode)
      : claimedAdminHash
        ? verifyHash(password.trim(), claimedAdminHash.salt, claimedAdminHash.derivedKey)
        : false;

    if (!isValid) {
      const nextCount = attempt && attempt.resetAt > now ? attempt.count + 1 : 1;
      loginAttempts.set(ip, { count: nextCount, resetAt: now + 1000 * 60 * 5 });
      res.status(401).json({ error: 'Incorrect admin password.' });
      return;
    }

    loginAttempts.delete(ip);
    const token = createSessionToken();
    res.json({ token });
  });

  app.post('/api/admin/logout', (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined;
    if (token) {
      const tokenId = token.split('.')[0];
      activeSessions.delete(tokenId);
    }
    res.json({ ok: true });
  });

  // --- Admin Protected: Configure / Clear API-Football v3 Key (Server-Only Memory) ---
  app.post('/api/admin/sports-api-key', requireAdminAuth, (req, res) => {
    const { apiKey } = req.body ?? {};
    if (typeof apiKey !== 'string' || apiKey.trim().length < 10 || apiKey.trim().length > 200) {
      res.status(400).json({ error: 'Please enter a valid API-Football key (10–200 characters).' });
      return;
    }
    adminConfiguredSportsApiKey = apiKey.trim();
    fixturesCache.clear();
    res.json({
      ok: true,
      sportsApiConfigured: true,
      sportsApiSource: 'admin',
      sportsApiPreview: maskKeyPreview(adminConfiguredSportsApiKey),
      message: 'API-Football key saved on server and cache cleared.',
    });
  });

  app.delete('/api/admin/sports-api-key', requireAdminAuth, (_req, res) => {
    adminConfiguredSportsApiKey = '';
    fixturesCache.clear();
    const fallback = getActiveSportsApiKey();
    res.json({
      ok: true,
      sportsApiConfigured: fallback.source !== 'none',
      sportsApiSource: fallback.source,
      sportsApiPreview: maskKeyPreview(fallback.key),
      message: 'Admin API-Football key cleared.',
    });
  });

  // Sync published article slugs to dynamic sitemap (Admin protected)
  app.post('/api/admin/sitemap-sync', requireAdminAuth, (req, res) => {
    const { slugs } = req.body ?? {};
    if (!Array.isArray(slugs)) {
      res.status(400).json({ error: 'Expected an array of slugs.' });
      return;
    }
    registeredArticleSlugs.clear();
    for (const item of slugs.slice(0, 500)) {
      if (
        item &&
        typeof item.slug === 'string' &&
        /^[a-z0-9-]+$/i.test(item.slug) &&
        typeof item.updatedAt === 'string'
      ) {
        registeredArticleSlugs.set(item.slug, { updatedAt: item.updatedAt.slice(0, 10) });
      }
    }
    res.json({ ok: true, indexedCount: registeredArticleSlugs.size });
  });

  // --- Admin Protected: Gemini AI Content Assistant ---
  app.post('/api/admin/ai-assist', requireAdminAuth, async (req, res) => {
    const { topic, mode, category } = req.body ?? {};
    if (typeof topic !== 'string' || topic.trim().length < 3 || topic.length > 500) {
      res.status(400).json({ error: 'Please provide a topic or match prompt (3–500 characters).' });
      return;
    }
    const validModes = ['draft', 'headlines', 'match-summary'];
    const safeMode = validModes.includes(mode) ? mode : 'draft';
    const safeCategory =
      typeof category === 'string' && category.trim().length > 0 ? category.trim().slice(0, 60) : 'Football';

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to enable the AI Content Assistant.',
      });
      return;
    }

    try {
      const modeInstructions: Record<string, string> = {
        draft:
          'Write a complete, authoritative 550–700 word sports journalism article in Markdown (using ## subheadings, sharp tactical analysis, and clean journalistic prose) formatted for SPORT WORLD. Include a compelling SEO headline, URL slug, 145-character meta description, 2-sentence excerpt, and 4–5 tags.',
        headlines:
          'Generate 5 distinct, high-CTR yet authoritative editorial sports headlines (avoid clickbait), pick the strongest one as title, plus an SEO slug, meta description, brief angle outline in Markdown, and 4 tags.',
        'match-summary':
          'Write a crisp, broadcast-grade 350–450 word post-match report in Markdown with ## Key Turning Points and ## Tactical Takeaway subheadings, plus SEO title, slug, meta description, excerpt, and 4 tags.',
      };

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Category: ${safeCategory}\nMode: ${safeMode}\nTopic / Prompt: ${topic.trim()}\n\n${modeInstructions[safeMode]}`,
        config: {
          systemInstruction:
            'You are a senior sports desk editor for SPORT WORLD, an international sports broadsheet covering global football, NFL, and international rugby. Write crisp, factual, publication-ready journalism with zero filler or clichés. Always return valid JSON matching the requested schema.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: 'Editorial headline (45-70 chars).' },
              slug: { type: Type.STRING, description: 'Lowercase hyphenated SEO URL slug.' },
              metaDescription: {
                type: Type.STRING,
                description: 'SEO meta description strictly between 120 and 158 characters.',
              },
              excerpt: { type: Type.STRING, description: 'Concise 1-2 sentence standfirst/deck.' },
              contentMarkdown: {
                type: Type.STRING,
                description: 'Full article body formatted in clean Markdown with ## subheadings.',
              },
              tags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '4 to 5 concise editorial tags.',
              },
              suggestedHeadlines: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 to 5 alternative headline options.',
              },
            },
            required: ['title', 'slug', 'metaDescription', 'excerpt', 'contentMarkdown', 'tags', 'suggestedHeadlines'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'The AI model returned an empty response. Please try again.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({ draft: parsed });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected error while generating draft.';
      const status =
        message.includes('403') || message.includes('PERMISSION_DENIED')
          ? 403
          : message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
            ? 429
            : 500;
      res.status(status).json({ error: message });
    }
  });

  // --- Public Contact Form Endpoint ---
  app.post('/api/contact', (req, res) => {
    const { name, email, department, subject, message } = req.body ?? {};
    if (
      typeof name !== 'string' ||
      name.trim().length < 2 ||
      name.length > 120 ||
      typeof email !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof subject !== 'string' ||
      subject.trim().length < 3 ||
      subject.length > 200 ||
      typeof message !== 'string' ||
      message.trim().length < 10 ||
      message.length > 4000
    ) {
      res.status(400).json({ error: 'Please complete all required fields with valid details.' });
      return;
    }

    const record: ContactSubmission = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: email.trim(),
      department: typeof department === 'string' ? department.trim().slice(0, 60) : 'General Editorial',
      subject: subject.trim(),
      message: message.trim(),
      submittedAt: new Date().toISOString(),
    };
    contactSubmissions.unshift(record);
    if (contactSubmissions.length > 100) contactSubmissions.pop();

    res.status(201).json({
      ok: true,
      id: record.id,
      message: 'Thank you for contacting SPORT WORLD. Our editorial desk typically responds within 1–2 business days.',
    });
  });

  // --- Admin Protected: View Contact Submissions ---
  app.get('/api/admin/contacts', requireAdminAuth, (_req, res) => {
    res.json({ submissions: contactSubmissions });
  });

  // --- Vite Middleware / Static Production Assets with SSR SEO Head Injection ---
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    const devIndexPath = path.resolve(__dirname, 'index.html');
    app.get('*', async (req, res, next) => {
      try {
        const rawHtml = fs.readFileSync(devIndexPath, 'utf-8');
        const seoHtml = injectSeoIntoHtml(rawHtml, req, getBaseUrl(req));
        const transformed = await vite.transformIndexHtml(req.originalUrl, seoHtml);
        res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(transformed);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const prodIndexPath = path.join(distDir, 'index.html');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (req, res) => {
      try {
        const rawHtml = fs.readFileSync(prodIndexPath, 'utf-8');
        const seoHtml = injectSeoIntoHtml(rawHtml, req, getBaseUrl(req));
        res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(seoHtml);
      } catch {
        res.sendFile(prodIndexPath);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SPORT WORLD server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SPORT WORLD server:', err);
  process.exit(1);
});
