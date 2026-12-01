import { LeagueName, Match } from '../types/sports';

export interface ClubProfile {
  slug: string;
  name: string;
  arabicName?: string;
  shortCode: string;
  league: string;
  country: string;
  stadium: string;
  sport: 'Football' | 'American Football' | 'Rugby Union';
  aliases: string[];
  summary: string;
  logo?: string;
}

export function toClubSlug(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'club';
}

export function toMatchSlug(homeTeam: string, awayTeam: string): string {
  return `${toClubSlug(homeTeam)}-vs-${toClubSlug(awayTeam)}`;
}

export function humanizeSlug(slug: string): string {
  const clean = slug
    .replace(/[^a-z0-9-]/gi, ' ')
    .replace(/-+/g, ' ')
    .trim();
  if (!clean) return 'Football Club';
  return clean
    .split(/\s+/)
    .map((word) => {
      const upper = word.toUpperCase();
      if (['FC', 'AC', 'AS', 'SC', 'CF', 'CD', 'PSG', 'NFL', 'RB', 'RC', 'US'].includes(upper)) {
        return upper;
      }
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
}

export const GLOBAL_CLUBS_DIRECTORY: ClubProfile[] = [
  // La Liga
  {
    slug: 'real-madrid',
    name: 'Real Madrid',
    arabicName: 'ريال مدريد',
    shortCode: 'RMA',
    league: 'La Liga',
    country: 'Spain',
    stadium: 'Santiago Bernabéu, Madrid',
    sport: 'Football',
    aliases: ['real madrid cf', 'madrid', 'los blancos', 'ريال مدريد', 'الريال'],
    summary: 'Follow Real Madrid live scores, La Liga and UEFA Champions League fixtures, match statistics, lineups, and breaking tactical news on SPORT WORLD.',
  },
  {
    slug: 'fc-barcelona',
    name: 'FC Barcelona',
    arabicName: 'برشلونة',
    shortCode: 'BAR',
    league: 'La Liga',
    country: 'Spain',
    stadium: 'Spotify Camp Nou, Barcelona',
    sport: 'Football',
    aliases: ['barcelona', 'barca', 'fcb', 'برشلونة', 'البرسا'],
    summary: 'Track FC Barcelona live scores, El Clásico coverage, La Liga and Champions League schedule, goal scorers, and newsroom analysis on SPORT WORLD.',
  },
  {
    slug: 'atletico-madrid',
    name: 'Atlético Madrid',
    arabicName: 'أتلتيكو مدريد',
    shortCode: 'ATM',
    league: 'La Liga',
    country: 'Spain',
    stadium: 'Cívitas Metropolitano, Madrid',
    sport: 'Football',
    aliases: ['atletico', 'atleti', 'أتلتيكو مدريد'],
    summary: 'Live Atlético Madrid match results, La Liga fixtures, European nights, and tactical coverage from Madrid.',
  },
  {
    slug: 'athletic-club',
    name: 'Athletic Club',
    arabicName: 'أتلتيك بلباو',
    shortCode: 'ATH',
    league: 'La Liga',
    country: 'Spain',
    stadium: 'San Mamés, Bilbao',
    sport: 'Football',
    aliases: ['athletic bilbao', 'bilbao', 'أتلتيك بلباو'],
    summary: 'Live scores, fixtures, and Basque football reporting for Athletic Club in La Liga and European competition.',
  },
  {
    slug: 'real-sociedad',
    name: 'Real Sociedad',
    arabicName: 'ريال سوسيداد',
    shortCode: 'RSO',
    league: 'La Liga',
    country: 'Spain',
    stadium: 'Reale Arena, San Sebastián',
    sport: 'Football',
    aliases: ['la real', 'sociedad', 'ريال سوسيداد'],
    summary: 'Real Sociedad live match scores, upcoming fixtures, results, and La Liga tactical dispatches.',
  },
  {
    slug: 'sevilla-fc',
    name: 'Sevilla FC',
    arabicName: 'إشبيلية',
    shortCode: 'SEV',
    league: 'La Liga',
    country: 'Spain',
    stadium: 'Ramón Sánchez-Pizjuán, Seville',
    sport: 'Football',
    aliases: ['sevilla', 'إشبيلية'],
    summary: 'Sevilla FC live scores, Spanish top-flight fixtures, results, and matchday updates on SPORT WORLD.',
  },

  // Premier League
  {
    slug: 'arsenal',
    name: 'Arsenal',
    arabicName: 'أرسنال',
    shortCode: 'ARS',
    league: 'Premier League',
    country: 'England',
    stadium: 'Emirates Stadium, London',
    sport: 'Football',
    aliases: ['arsenal fc', 'gunners', 'أرسنال', 'ارسنال'],
    summary: 'Follow Arsenal live scores, Premier League title-race fixtures, Champions League matches, stats, and expert reporting.',
  },
  {
    slug: 'liverpool',
    name: 'Liverpool',
    arabicName: 'ليفربول',
    shortCode: 'LIV',
    league: 'Premier League',
    country: 'England',
    stadium: 'Anfield, Liverpool',
    sport: 'Football',
    aliases: ['liverpool fc', 'reds', 'ليفربول'],
    summary: 'Liverpool FC live scores, Anfield fixtures, Premier League and Champions League results, and in-depth match coverage.',
  },
  {
    slug: 'manchester-city',
    name: 'Manchester City',
    arabicName: 'مانشستر سيتي',
    shortCode: 'MCI',
    league: 'Premier League',
    country: 'England',
    stadium: 'Etihad Stadium, Manchester',
    sport: 'Football',
    aliases: ['man city', 'city', 'mcfc', 'مانشستر سيتي', 'السيتي'],
    summary: 'Manchester City live scores, Premier League and Champions League schedule, tactical metrics, and matchday analysis.',
  },
  {
    slug: 'manchester-united',
    name: 'Manchester United',
    arabicName: 'مانشستر يونايتد',
    shortCode: 'MUN',
    league: 'Premier League',
    country: 'England',
    stadium: 'Old Trafford, Manchester',
    sport: 'Football',
    aliases: ['man utd', 'man united', 'mufc', 'مانشستر يونايتد', 'اليونايتد'],
    summary: 'Manchester United live scores, Old Trafford match reports, upcoming fixtures, and Premier League news.',
  },
  {
    slug: 'chelsea',
    name: 'Chelsea',
    arabicName: 'تشيلسي',
    shortCode: 'CHE',
    league: 'Premier League',
    country: 'England',
    stadium: 'Stamford Bridge, London',
    sport: 'Football',
    aliases: ['chelsea fc', 'blues', 'تشيلسي'],
    summary: 'Chelsea FC live scores, Premier League fixtures, European results, and London football news on SPORT WORLD.',
  },
  {
    slug: 'tottenham-hotspur',
    name: 'Tottenham Hotspur',
    arabicName: 'توتنهام',
    shortCode: 'TOT',
    league: 'Premier League',
    country: 'England',
    stadium: 'Tottenham Hotspur Stadium, London',
    sport: 'Football',
    aliases: ['spurs', 'tottenham', 'توتنهام'],
    summary: 'Tottenham Hotspur live scores, North London derby fixtures, match results, and tactical analysis.',
  },
  {
    slug: 'aston-villa',
    name: 'Aston Villa',
    arabicName: 'أستون فيلا',
    shortCode: 'AVL',
    league: 'Premier League',
    country: 'England',
    stadium: 'Villa Park, Birmingham',
    sport: 'Football',
    aliases: ['villa', 'أستون فيلا'],
    summary: 'Aston Villa live scores, Premier League and European fixtures, and tactical analysis from Villa Park.',
  },
  {
    slug: 'newcastle-united',
    name: 'Newcastle United',
    arabicName: 'نيوكاسل يونايتد',
    shortCode: 'NEW',
    league: 'Premier League',
    country: 'England',
    stadium: 'St. James’ Park, Newcastle',
    sport: 'Football',
    aliases: ['newcastle', 'magpies', 'نيوكاسل'],
    summary: 'Newcastle United live match scores, fixture schedule, and Premier League news coverage.',
  },

  // Serie A
  {
    slug: 'inter-milan',
    name: 'Inter Milan',
    arabicName: 'إنتر ميلان',
    shortCode: 'INT',
    league: 'Serie A',
    country: 'Italy',
    stadium: 'San Siro, Milan',
    sport: 'Football',
    aliases: ['inter', 'internazionale', 'إنتر ميلان', 'انتر'],
    summary: 'Inter Milan live scores, Serie A and Champions League fixtures, San Siro match reports, and Italian football tactics.',
  },
  {
    slug: 'ac-milan',
    name: 'AC Milan',
    arabicName: 'ميلان',
    shortCode: 'ACM',
    league: 'Serie A',
    country: 'Italy',
    stadium: 'San Siro, Milan',
    sport: 'Football',
    aliases: ['milan', 'rossoneri', 'ميلان', 'اي سي ميلان'],
    summary: 'AC Milan live scores, Serie A schedule, Champions League coverage, and matchday updates on SPORT WORLD.',
  },
  {
    slug: 'juventus',
    name: 'Juventus',
    arabicName: 'يوفنتوس',
    shortCode: 'JUV',
    league: 'Serie A',
    country: 'Italy',
    stadium: 'Allianz Stadium, Turin',
    sport: 'Football',
    aliases: ['juve', 'يوفنتوس'],
    summary: 'Juventus live scores, Serie A and European fixtures, match results, and Italian football coverage.',
  },
  {
    slug: 'napoli',
    name: 'Napoli',
    arabicName: 'نابولي',
    shortCode: 'NAP',
    league: 'Serie A',
    country: 'Italy',
    stadium: 'Stadio Diego Armando Maradona, Naples',
    sport: 'Football',
    aliases: ['ssc napoli', 'نابولي'],
    summary: 'SSC Napoli live scores, Serie A matchday updates, fixtures, and southern Italian football news.',
  },
  {
    slug: 'as-roma',
    name: 'AS Roma',
    arabicName: 'روما',
    shortCode: 'ROM',
    league: 'Serie A',
    country: 'Italy',
    stadium: 'Stadio Olimpico, Rome',
    sport: 'Football',
    aliases: ['roma', 'روما'],
    summary: 'AS Roma live scores, Stadio Olimpico fixtures, Serie A results, and European news.',
  },

  // Bundesliga
  {
    slug: 'bayern-munich',
    name: 'Bayern Munich',
    arabicName: 'بايرن ميونخ',
    shortCode: 'BAY',
    league: 'Bundesliga',
    country: 'Germany',
    stadium: 'Allianz Arena, Munich',
    sport: 'Football',
    aliases: ['fc bayern', 'bayern', 'بايرن ميونخ', 'البايرن'],
    summary: 'Bayern Munich live scores, Bundesliga and UEFA Champions League fixtures, match stats, and Allianz Arena coverage.',
  },
  {
    slug: 'borussia-dortmund',
    name: 'Borussia Dortmund',
    arabicName: 'بوروسيا دورتموند',
    shortCode: 'BVB',
    league: 'Bundesliga',
    country: 'Germany',
    stadium: 'Signal Iduna Park, Dortmund',
    sport: 'Football',
    aliases: ['dortmund', 'bvb', 'بوروسيا دورتموند', 'دورتموند'],
    summary: 'Borussia Dortmund live scores, Bundesliga fixtures, Champions League nights, and match reports.',
  },
  {
    slug: 'bayer-leverkusen',
    name: 'Bayer Leverkusen',
    arabicName: 'باير ليفركوزن',
    shortCode: 'LEV',
    league: 'Bundesliga',
    country: 'Germany',
    stadium: 'BayArena, Leverkusen',
    sport: 'Football',
    aliases: ['leverkusen', 'باير ليفركوزن'],
    summary: 'Bayer Leverkusen live scores, Bundesliga title fixtures, tactical breakdowns, and match results.',
  },
  {
    slug: 'rb-leipzig',
    name: 'RB Leipzig',
    arabicName: 'لايبزيغ',
    shortCode: 'RBL',
    league: 'Bundesliga',
    country: 'Germany',
    stadium: 'Red Bull Arena, Leipzig',
    sport: 'Football',
    aliases: ['leipzig', 'لايبزيغ'],
    summary: 'RB Leipzig live match scores, Bundesliga fixtures, and European football results.',
  },

  // Ligue 1
  {
    slug: 'paris-saint-germain',
    name: 'Paris Saint-Germain',
    arabicName: 'باريس سان جيرمان',
    shortCode: 'PSG',
    league: 'Ligue 1',
    country: 'France',
    stadium: 'Parc des Princes, Paris',
    sport: 'Football',
    aliases: ['psg', 'paris sg', 'باريس سان جيرمان', 'باريس'],
    summary: 'Paris Saint-Germain live scores, Ligue 1 and UEFA Champions League fixtures, Parc des Princes results, and breaking news.',
  },
  {
    slug: 'olympique-de-marseille',
    name: 'Olympique de Marseille',
    arabicName: 'أولمبيك مارسيليا',
    shortCode: 'OM',
    league: 'Ligue 1',
    country: 'France',
    stadium: 'Stade Vélodrome, Marseille',
    sport: 'Football',
    aliases: ['marseille', 'om', 'مارسيليا'],
    summary: 'Olympique de Marseille live scores, Ligue 1 fixtures, Le Classique coverage, and Vélodrome match reports.',
  },
  {
    slug: 'as-monaco',
    name: 'AS Monaco',
    arabicName: 'موناكو',
    shortCode: 'MON',
    league: 'Ligue 1',
    country: 'France',
    stadium: 'Stade Louis II, Monaco',
    sport: 'Football',
    aliases: ['monaco', 'موناكو'],
    summary: 'AS Monaco live scores, Ligue 1 and European fixtures, and matchday analysis.',
  },

  // Arab & Global Giants
  {
    slug: 'al-hilal',
    name: 'Al Hilal',
    arabicName: 'الهلال',
    shortCode: 'HIL',
    league: 'International',
    country: 'Saudi Arabia',
    stadium: 'Kingdom Arena, Riyadh',
    sport: 'Football',
    aliases: ['al hilal sfc', 'الهلال', 'الهلال السعودي'],
    summary: 'Al Hilal live scores, Saudi Pro League and AFC Champions League fixtures, results, and breaking club coverage.',
  },
  {
    slug: 'al-nassr',
    name: 'Al Nassr',
    arabicName: 'النصر',
    shortCode: 'NAS',
    league: 'International',
    country: 'Saudi Arabia',
    stadium: 'Al-Awwal Park, Riyadh',
    sport: 'Football',
    aliases: ['al nassr fc', 'النصر', 'النصر السعودي'],
    summary: 'Al Nassr live scores, upcoming fixtures, goals, and international football news on SPORT WORLD.',
  },
  {
    slug: 'al-ahly',
    name: 'Al Ahly',
    arabicName: 'الأهلي',
    shortCode: 'AHL',
    league: 'International',
    country: 'Egypt',
    stadium: 'Cairo International Stadium, Cairo',
    sport: 'Football',
    aliases: ['al ahly sc', 'الأهلي', 'الاهلي المصري'],
    summary: 'Al Ahly SC live scores, CAF Champions League and domestic fixtures, results, and matchday reports.',
  },
  {
    slug: 'inter-miami',
    name: 'Inter Miami',
    arabicName: 'إنتر ميامي',
    shortCode: 'MIA',
    league: 'International',
    country: 'United States',
    stadium: 'Chase Stadium, Fort Lauderdale',
    sport: 'Football',
    aliases: ['inter miami cf', 'إنتر ميامي'],
    summary: 'Inter Miami live scores, MLS fixtures, international tournaments, and match statistics.',
  },

  // National Teams
  {
    slug: 'spain',
    name: 'Spain',
    arabicName: 'منتخب إسبانيا',
    shortCode: 'ESP',
    league: 'International',
    country: 'Spain',
    stadium: 'Various National Venues',
    sport: 'Football',
    aliases: ['la roja', 'إسبانيا', 'اسبانيا'],
    summary: 'Spain national team live scores, UEFA Nations League and World Cup qualifier fixtures, lineups, and analysis.',
  },
  {
    slug: 'france',
    name: 'France',
    arabicName: 'منتخب فرنسا',
    shortCode: 'FRA',
    league: 'International',
    country: 'France',
    stadium: 'Stade de France, Paris',
    sport: 'Football',
    aliases: ['les bleus', 'فرنسا'],
    summary: 'France national team live scores, international fixtures, tactical analysis, and tournament coverage.',
  },
  {
    slug: 'england',
    name: 'England',
    arabicName: 'منتخب إنجلترا',
    shortCode: 'ENG',
    league: 'International',
    country: 'England',
    stadium: 'Wembley Stadium, London',
    sport: 'Football',
    aliases: ['three lions', 'إنجلترا'],
    summary: 'England national team live scores, Wembley fixtures, international match reports, and squad updates.',
  },
  {
    slug: 'morocco',
    name: 'Morocco',
    arabicName: 'منتخب المغرب',
    shortCode: 'MAR',
    league: 'International',
    country: 'Morocco',
    stadium: 'Prince Moulay Abdellah Stadium, Rabat',
    sport: 'Football',
    aliases: ['atlas lions', 'المغرب', 'أسود الأطلس'],
    summary: 'Morocco national team live scores, AFCON and World Cup qualifier fixtures, results, and news on SPORT WORLD.',
  },

  // NFL & International Rugby Flagship Teams
  {
    slug: 'kansas-city-chiefs',
    name: 'Kansas City Chiefs',
    arabicName: 'كانساس سيتي تشيفس',
    shortCode: 'KC',
    league: 'American Football',
    country: 'United States',
    stadium: 'Arrowhead Stadium, Kansas City',
    sport: 'American Football',
    aliases: ['chiefs', 'kc chiefs'],
    summary: 'Kansas City Chiefs NFL news, playoff race analysis, offensive scheme breakdowns, and game previews on SPORT WORLD.',
  },
  {
    slug: 'buffalo-bills',
    name: 'Buffalo Bills',
    arabicName: 'بوفالو بيلز',
    shortCode: 'BUF',
    league: 'American Football',
    country: 'United States',
    stadium: 'Highmark Stadium, Orchard Park',
    sport: 'American Football',
    aliases: ['bills'],
    summary: 'Buffalo Bills AFC contention analysis, quarterback film study, and NFL game coverage.',
  },
  {
    slug: 'philadelphia-eagles',
    name: 'Philadelphia Eagles',
    arabicName: 'فيلادلفيا إيجلز',
    shortCode: 'PHI',
    league: 'American Football',
    country: 'United States',
    stadium: 'Lincoln Financial Field, Philadelphia',
    sport: 'American Football',
    aliases: ['eagles'],
    summary: 'Philadelphia Eagles NFC coverage, trench play analysis, and weekly NFL reporting.',
  },
  {
    slug: 'ireland-rugby',
    name: 'Ireland Rugby',
    arabicName: 'منتخب أيرلندا للرغبي',
    shortCode: 'IRE',
    league: 'Rugby',
    country: 'Ireland',
    stadium: 'Aviva Stadium, Dublin',
    sport: 'Rugby Union',
    aliases: ['ireland', 'six nations ireland'],
    summary: 'Ireland Rugby Six Nations and Test match coverage, lineout breakdowns, and international Rugby World Cup reporting.',
  },
  {
    slug: 'south-africa-springboks',
    name: 'South Africa Springboks',
    arabicName: 'جنوب أفريقيا سبرينغبوكس',
    shortCode: 'RSA',
    league: 'Rugby',
    country: 'South Africa',
    stadium: 'Ellis Park, Johannesburg',
    sport: 'Rugby Union',
    aliases: ['springboks', 'south africa rugby'],
    summary: 'South Africa Springboks Rugby Championship and World Cup scrum analysis, Test previews, and international rugby news.',
  },
  {
    slug: 'new-zealand-all-blacks',
    name: 'New Zealand All Blacks',
    arabicName: 'نيوزيلندا أول بلاكس',
    shortCode: 'NZL',
    league: 'Rugby',
    country: 'New Zealand',
    stadium: 'Eden Park, Auckland',
    sport: 'Rugby Union',
    aliases: ['all blacks', 'new zealand rugby'],
    summary: 'New Zealand All Blacks international Test match reporting, Rugby Championship coverage, and tactical analysis.',
  },
];

export function findClubBySlugOrName(input: string): ClubProfile | undefined {
  const normalizedSlug = toClubSlug(input);
  const lower = input.trim().toLowerCase();
  return GLOBAL_CLUBS_DIRECTORY.find(
    (c) =>
      c.slug === normalizedSlug ||
      c.name.toLowerCase() === lower ||
      c.arabicName === input.trim() ||
      c.shortCode.toLowerCase() === lower ||
      c.aliases.some((alias) => alias.toLowerCase() === lower || toClubSlug(alias) === normalizedSlug)
  );
}

export function resolveClubProfile(
  slugOrName: string,
  matches: Match[] = []
): ClubProfile {
  const known = findClubBySlugOrName(slugOrName);
  const targetSlug = known ? known.slug : toClubSlug(slugOrName);

  // Enrich with logo or match metadata from live fixtures if available
  const matchingFixture = matches.find(
    (m) => toClubSlug(m.homeTeam) === targetSlug || toClubSlug(m.awayTeam) === targetSlug
  );

  let matchedLogo: string | undefined;
  let matchedName: string | undefined;
  let matchedShort: string | undefined;
  let matchedLeague: LeagueName | undefined;

  if (matchingFixture) {
    const isHome = toClubSlug(matchingFixture.homeTeam) === targetSlug;
    matchedLogo = isHome ? matchingFixture.homeLogo : matchingFixture.awayLogo;
    matchedName = isHome ? matchingFixture.homeTeam : matchingFixture.awayTeam;
    matchedShort = isHome ? matchingFixture.homeShort : matchingFixture.awayShort;
    matchedLeague = matchingFixture.league;
  }

  if (known) {
    return {
      ...known,
      logo: matchedLogo || known.logo,
    };
  }

  const displayName = matchedName || humanizeSlug(slugOrName);
  return {
    slug: targetSlug,
    name: displayName,
    shortCode: matchedShort || displayName.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'CLB',
    league: matchedLeague || 'International Football',
    country: 'Global',
    stadium: matchingFixture?.venue || 'Home Stadium',
    sport: 'Football',
    aliases: [displayName.toLowerCase()],
    summary: `Follow ${displayName} live scores, daily match fixtures, results, statistics, and breaking sports news on SPORT WORLD.`,
    logo: matchedLogo,
  };
}
