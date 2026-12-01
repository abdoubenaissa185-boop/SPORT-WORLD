import {
  AnalyticsSnapshot,
  Article,
  AuthorProfile,
  CategoryMeta,
  LeagueName,
  Match,
  SiteSettings,
} from '../types/sports';

export const EDITORIAL_IMAGE_LIBRARY = [
  {
    label: 'Lamine Yamal vs Kylian Mbappé — El Clásico Face-Off',
    url: '/src/assets/images/el_clasico_yamal_mbappe_faceoff_1796163641339.jpg',
    caption: 'Lamine Yamal and Kylian Mbappé lock eyes in the classic El Clásico matchday face-off as Spanish football’s defining generational rivalry takes center stage.',
  },
  {
    label: 'NFL Primetime Quarterback',
    url: '/src/assets/images/hero_nfl_playoffs_1796160030737.jpg',
    caption: 'Primetime gridiron clash under floodlights as playoff seeding tightens across both conferences.',
  },
  {
    label: 'Six Nations Rugby Lineout',
    url: '/src/assets/images/rugby_six_nations_1796160031026.jpg',
    caption: 'Contested lineout under evening floodlights during northern hemisphere international competition.',
  },
  {
    label: 'Premier League Evening Derby',
    url: '/src/assets/images/premier_league_derby_1796160034013.jpg',
    caption: 'High-tempo midfield battle under the lights in a pivotal Premier League title-race encounter.',
  },
  {
    label: 'Champions League Kickoff',
    url: '/src/assets/images/champions_league_night_1796160037350.jpg',
    caption: 'Teams line up at center circle ahead of a decisive European knockout fixture.',
  },
  {
    label: 'La Liga Touchline Sprint',
    url: '/src/assets/images/la_liga_tactics_1796160038831.jpg',
    caption: 'Golden hour shadows stretch across the touchline during late-afternoon Spanish top-flight action.',
  },
  {
    label: 'Rugby Championship Scrum',
    url: '/src/assets/images/rugby_world_cup_scrum_1796160039807.jpg',
    caption: 'Forward packs engage under damp evening skies in a southern hemisphere Test match.',
  },
];

export const ALL_LEAGUES: LeagueName[] = [
  'Premier League',
  'La Liga',
  'Serie A',
  'Bundesliga',
  'Ligue 1',
  'Champions League',
  'International',
];

export const CATEGORY_DEFINITIONS: CategoryMeta[] = [
  {
    slug: 'premier-league',
    label: 'Premier League',
    categories: ['Premier League'],
    description: 'Match reports, tactical breakdowns, transfer intelligence, and title-race analysis from England’s top flight.',
  },
  {
    slug: 'la-liga',
    label: 'La Liga',
    categories: ['La Liga'],
    description: 'Comprehensive Spanish football coverage from Madrid and Barcelona to Bilbao, Seville, and San Sebastián.',
  },
  {
    slug: 'champions-league',
    label: 'Champions League',
    categories: ['Champions League'],
    description: 'European nights, knockout previews, coefficient briefings, and post-match tactical dispatches.',
  },
  {
    slug: 'nfl',
    label: 'American Football (NFL)',
    categories: ['American Football'],
    description: 'Quarterback film study, defensive scheme trends, draft scouting, and playoff race coverage across the NFL.',
  },
  {
    slug: 'rugby',
    label: 'Rugby',
    categories: ['Rugby'],
    description: 'Authoritative reporting on the Six Nations, The Rugby Championship, and World Cup preparation cycles.',
  },
  {
    slug: 'all-news',
    label: 'All Sports News',
    categories: [
      'Premier League',
      'La Liga',
      'Champions League',
      'American Football',
      'Rugby',
      'Football',
      'Other Sports',
    ],
    description: 'Every dispatch, match analysis, and long-form feature from the global SPORT WORLD newsroom.',
  },
];

export const SEED_AUTHORS: AuthorProfile[] = [
  {
    id: 'marcus-vance',
    name: 'Marcus Vance',
    role: 'Chief NFL Correspondent',
    desk: 'American Football Desk · New York',
    bio: 'Marcus has covered the NFL for 14 seasons, specializing in offensive pass-game architecture, quarterback decision metrics, and postseason scouting.',
    initials: 'MV',
  },
  {
    id: 'claire-delaney',
    name: 'Claire Delaney',
    role: 'Senior International Rugby Writer',
    desk: 'Rugby Union Desk · Dublin & London',
    bio: 'Former club fly-half and twelve-year Test match correspondent covering the Six Nations, The Rugby Championship, and Rugby World Cup cycles.',
    initials: 'CD',
  },
  {
    id: 'oliver-hargrave',
    name: 'Oliver Hargrave',
    role: 'European Football Editor',
    desk: 'Football Desk · London',
    bio: 'Oliver leads Premier League and UEFA Champions League coverage at SPORT WORLD, combining press-box reporting with expected-threat tactical analysis.',
    initials: 'OH',
  },
  {
    id: 'mateo-salazar',
    name: 'Mateo Salazar',
    role: 'Iberian Football Correspondent',
    desk: 'La Liga Desk · Madrid',
    bio: 'Mateo reports on La Liga, academy pipelines across Spain, and continental tactical evolution from Madrid and Bilbao.',
    initials: 'MS',
  },
];

export const SEED_ARTICLES: Article[] = [
  {
    id: 'art-clasico-yamal-mbappe',
    title: 'Lamine Yamal vs. Kylian Mbappé: Inside the Electrifying Rivalry Redefining El Clásico and European Football',
    slug: 'lamine-yamal-kylian-mbappe-el-clasico-new-era-rivalry',
    metaDescription:
      'Tactical deep dive into how Lamine Yamal and Kylian Mbappé are transforming La Liga and UEFA Champions League football through explosive transition play and elite 1v1 mastery.',
    excerpt:
      'From Madrid to Barcelona, world football’s brightest generational duel pits Lamine Yamal’s fearless touchline artistry against Kylian Mbappé’s devastating vertical acceleration.',
    content: `Every era of European football eventually crystallizes around a single defining head-to-head duel. Tonight’s global conversation belongs unmistakably to two forwards reshaping how modern defenses must organize across 90 minutes: Barcelona prodigy Lamine Yamal and Real Madrid superstar Kylian Mbappé.

When both share the pitch under blazing El Clásico floodlights, every recovery sprint, half-space isolation, and transition pass carries the tension of a Champions League final.

## Two Contrasting Blueprints of Elite Attacking Threat

Though both operate at speeds that distort standard defensive distances, their tactical footprints could scarcely be more distinct—which is precisely what makes their rivalry so compelling.

- **Lamine Yamal’s touchline gravity:** Operating from the right flank, Yamal draws two defenders the instant he receives on the half-turn. His ability to disguise outside-of-the-boot diagonals or glide inside onto his left foot collapses compact back fours before they can reset.
- **Kylian Mbappé’s ruthless verticality:** Mbappé attacks the exact millisecond a defensive line steps half a yard too high. His diagonal darts from the left channel into the central corridor punish even the most disciplined high-line pressing systems.

> "Against Yamal, you cannot afford to dive in early on the touchline. Against Mbappé, you cannot afford to lose concentration for a single second behind your shoulder. Preparing for either demands perfection."

## How Their Duel Shapes La Liga and Champions League Contention

Statistical tracking across La Liga and UEFA Champions League fixtures underscores their combined influence: both rank in the top 2% across Europe’s top five leagues for progressive ball carries into the penalty area and shot-creating actions from open play.

With both Spain’s domestic title race and Europe’s knockout rounds entering their decisive winter stretch, every meeting between Lamine Yamal and Kylian Mbappé feels less like a single fixture and more like the opening chapter of a decade-long classic.`,
    category: 'La Liga',
    featuredImage: EDITORIAL_IMAGE_LIBRARY[0].url,
    imageCaption: EDITORIAL_IMAGE_LIBRARY[0].caption,
    tags: ['El Clásico', 'Lamine Yamal', 'Kylian Mbappé', 'La Liga', 'Champions League'],
    status: 'published',
    authorId: 'mateo-salazar',
    publishedAt: '2026-12-01T13:10:00Z',
    updatedAt: '2026-12-01T13:30:00Z',
    readingTimeMinutes: 5,
    views: 64890,
    featured: true,
  },
  {
    id: 'art-1',
    title: 'Inside the Playoff Stretch: How Motion-Heavy Offenses Are Dismantling Two-High NFL Defenses',
    slug: 'nfl-conference-championship-tactical-quarterback-evolution',
    metaDescription:
      'Film-room analysis of how NFL offensive coordinators use pre-snap motion and condensed splits to break two-high safety shells during the playoff push.',
    excerpt:
      'As December temperatures drop across AFC and NFC stadiums, the league’s sharpest quarterbacks are winning before the snap by weaponizing cheat motion and layered intermediate concepts.',
    content: `Across the NFL’s December stretch run, the chess match between offensive play-callers and defensive coordinators has reached a decisive inflection point. For three consecutive seasons, split-safety shells—Cover 2, Quarters, and Cover 6—capped explosive vertical passing and forced quarterbacks into patient, ten-play drives.

This winter, however, the balance of power has swung sharply back toward precision passing attacks built around rapid pre-snap motion, tight receiver alignments, and play-action discipline.

## Pre-Snap Motion as a Diagnostic Weapon

Rather than using motion strictly to create speed mismatches on the perimeter, championship-caliber offenses are deploying late shifts to expose coverage rotations a half-second before the ball is snapped. When a slot receiver accelerates across the formation at full speed, linebackers and nickel corners must either declare man leverage or pass the assignment horizontally—opening narrow, high-efficiency windows between the numbers.

> "You can disguise a two-high shell until the play clock hits three, but you cannot hide leverage once a receiver hits top gear across the formation. That half-step is the entire game in December."

Quarterbacks operating inside these systems have posted a 14.2% jump in expected points added (EPA) per drop-back against split-safety looks compared with static formations. Crucially, the approach reduces negative plays: sack rates on motion-assisted play-action concepts sit nearly two full percentage points below league average.

## Protecting the Pocket in Cold-Weather Venues

Tactical sophistication still requires physical execution up front. The teams positioning themselves for first-round byes share a common foundation: interior offensive lines capable of absorbing interior stunts without surrendering depth in the pocket.

- **Condensed splits force box stress:** Bringing wideouts tighter to the tackle box forces safeties to respect inside zone runs, opening dig and deep-over routes behind second-level defenders.
- **Check-down discipline wins fourth quarters:** Elite quarterbacks are accepting six-yard completions to running backs on early downs, staying ahead of the chains and neutralizing edge rushers on third-and-short.
- **Red-zone versatility:** Heavy personnel groupings (12 and 21 personnel) are increasingly lining up empty, forcing base linebackers to defend space against agile tight ends.

## What Defines the Contenders in January

When postseason football arrives, weather and hostile road environments compress margins even further. Teams that pair disciplined run efficiency with flexible, motion-driven passing menus travel far better than offenses dependent on isolated one-on-one vertical wins. With four weeks remaining on the regular-season calendar, the separation between genuine Super Bowl contenders and fragile wild-card hopefuls has never been clearer.`,
    category: 'American Football',
    featuredImage: EDITORIAL_IMAGE_LIBRARY[1].url,
    imageCaption: EDITORIAL_IMAGE_LIBRARY[1].caption,
    tags: ['NFL', 'Playoffs', 'Quarterbacks', 'Tactics', 'AFC & NFC'],
    status: 'published',
    authorId: 'marcus-vance',
    publishedAt: '2026-12-01T10:15:00Z',
    updatedAt: '2026-12-01T12:40:00Z',
    readingTimeMinutes: 6,
    views: 48210,
    featured: false,
  },
  {
    id: 'art-2',
    title: 'Six Nations Blueprint: Why Contested Lineouts and Aerial Kick-Chase Will Decide Northern Hemisphere Supremacy',
    slug: 'six-nations-lineout-mastery-northern-hemisphere-rugby',
    metaDescription:
      'An in-depth look at set-piece innovation, lineout speed, and kicking territory shaping the upcoming Six Nations rugby championship.',
    excerpt:
      'Autumn Test series data reveals that teams winning over 90% of their own throws while disrupting opposition maul setups win four out of five tight internationals.',
    content: `Northern hemisphere Test rugby has never been more finely balanced. With Ireland, France, Scotland, and England refining distinct tactical identities ahead of the upcoming Six Nations championship, autumn international metrics highlight one unmistakable separator: aerial and set-piece precision.

## Speed of Delivery at the Lineout

Modern Test defenses organize at blistering speed. A slow, predictable throw to the middle pod gives opposition defensive captains ample time to set a blitz line and smother the fly-half before the ball reaches the outside channels.

Coaches across Dublin, Paris, and Edinburgh have responded by shortening lineout calls and introducing rapid-fire front-peel variations. By getting the ball off the top within 1.4 seconds of the hooker’s release, attacking sides force blindside flankers to hesitate, opening space directly over the gainline.

## The Tactical Evolution of the 50:22 Kick

Since the introduction of the 50:22 law, back-three positioning has become a delicate balancing act. Pull your wingers deep to guard the touchlines and you concede easy exit territory through the middle; push them up to reinforce the rush defense and a precision spiral from the fly-half surrenders an attacking throw five meters from your own try line.

> "Set-piece dominance is no longer just about raw tonnage in the tight five. It is about choreography, deception, and converting territorial kicks into seven-point visits."

## Key Matchups Defining the Championship

- **Ireland’s phase-play precision** relies on lightning ruck speed—consistently under three seconds—requiring disciplined cleanouts from their back row.
- **France’s offloading power** thrives on broken-field transitions triggered immediately after contested high balls.
- **Scotland’s width and tempo** can stretch any rush defense when their lineout platform delivers clean first-phase possession.

With World Cup ranking seedings and championship silverware intertwined, the battle for set-piece authority in February and March promises to set the standard for global rugby union.`,
    category: 'Rugby',
    featuredImage: EDITORIAL_IMAGE_LIBRARY[2].url,
    imageCaption: EDITORIAL_IMAGE_LIBRARY[2].caption,
    tags: ['Rugby Union', 'Six Nations', 'Set Piece', 'International Rugby'],
    status: 'published',
    authorId: 'claire-delaney',
    publishedAt: '2026-12-01T09:00:00Z',
    updatedAt: '2026-12-01T11:20:00Z',
    readingTimeMinutes: 5,
    views: 34920,
  },
  {
    id: 'art-3',
    title: 'Midfield Control in the Premier League Title Race: Pressing Traps, Rest Defense, and Marginal Gains',
    slug: 'premier-league-title-race-midfield-press-metrics',
    metaDescription:
      'How the Premier League’s top clubs are balancing aggressive high pressing with airtight rest defense during the grueling winter fixture list.',
    excerpt:
      'As the festive schedule compresses recovery windows to 72 hours, the title contenders dominating midfield duels are separating themselves in expected goal difference.',
    content: `December is traditionally where Premier League title challenges either harden into championship campaigns or fracture under the weight of relentless fixtures. This season, the tactical story at the summit is defined less by reckless high pressing and more by controlled, selective midfield traps.

## The Shift From Constant Pressing to Structured Triggers

Managers across England’s top four have adapted to fixture congestion by replacing 90-minute full-pitch sprints with intelligent mid-block triggers. Rather than chasing every center-back touch, front threes now funnel opposition build-up toward a single touchline before springing a coordinated four-player press.

The payoff is measurable: fewer soft-tissue injuries, higher ball-recovery value in the middle third, and significantly lower exposure to direct counterattacks in behind the full-backs.

## Rest Defense: Stopping Transitions Before They Start

When elite sides commit seven players into the attacking third, the geometry of the remaining three—typically two center-backs plus an inverted full-back or holding midfielder—determines whether an opponent can escape.

- **Counter-pressing within five seconds** remains the fastest route to high-value shots inside the penalty area.
- **Dual-pivot flexibility** allows number eights to crash the box late while keeping central passing lanes sealed.
- **Squad rotation depth** across central midfield is proving decisive during back-to-back midweek and weekend kickoffs.

As the table enters its decisive winter stretch, the side that preserves its structural discipline during the final twenty minutes of away fixtures will hold the clearest path to May glory.`,
    category: 'Premier League',
    featuredImage: EDITORIAL_IMAGE_LIBRARY[3].url,
    imageCaption: EDITORIAL_IMAGE_LIBRARY[3].caption,
    tags: ['Premier League', 'Tactics', 'Title Race', 'Football Analytics'],
    status: 'published',
    authorId: 'oliver-hargrave',
    publishedAt: '2026-12-01T08:10:00Z',
    updatedAt: '2026-12-01T09:30:00Z',
    readingTimeMinutes: 5,
    views: 41650,
  },
  {
    id: 'art-4',
    title: 'Champions League Crunch Nights: League-Phase Standings, Automatic Qualification Permutations, and Tactical Surprises',
    slug: 'champions-league-knockout-nights-european-heavyweights',
    metaDescription:
      'Full breakdown of UEFA Champions League league-phase standings, top-eight qualification scenarios, and key tactical stories across Europe.',
    excerpt:
      'With every goal difference margin suddenly priceless under the expanded European format, continental giants cannot afford a single complacent away evening.',
    content: `The expanded UEFA Champions League league phase has transformed winter matchdays into high-stakes knockout dress rehearsals. Every single goal scored—or conceded in stoppage time—now ripples across a unified 36-club table where finishing inside the top eight spares exhausted squads an extra two-legged February playoff.

## Why Goal Difference Has Changed Away-Game Management

Historically, leading 2-0 away from home on Matchday 5 or 6 invited conservative substitutions and clock management. Under the current format, top clubs are keeping creative attackers on the pitch past the 80th minute in pursuit of third and fourth goals that could separate eighth place from ninth.

## Emerging Tactical Trends Across the Continent

- **Hybrid man-to-man pressing** imported from Bundesliga and Serie A clubs has disrupted traditional possession heavyweights on European nights.
- **Set-piece choreography** now accounts for nearly 28% of decisive goals in matches between top-twelve seeded sides.
- **Bench impact** has become a structural edge, with five substitutions turning the final quarter-hour into an athletic sprint.

With blockbuster fixtures pitting Premier League intensity against La Liga technical control and Serie A defensive organization, the road to the final has never looked more unpredictable.`,
    category: 'Champions League',
    featuredImage: EDITORIAL_IMAGE_LIBRARY[4].url,
    imageCaption: EDITORIAL_IMAGE_LIBRARY[4].caption,
    tags: ['Champions League', 'UEFA', 'European Football', 'Knockout Race'],
    status: 'published',
    authorId: 'oliver-hargrave',
    publishedAt: '2026-11-30T19:45:00Z',
    updatedAt: '2026-12-01T07:15:00Z',
    readingTimeMinutes: 4,
    views: 31400,
  },
  {
    id: 'art-5',
    title: 'La Liga’s Wing-Play Renaissance: How Direct One-v-One Specialists Are Unlocking Low Blocks Across Spain',
    slug: 'la-liga-wing-play-renaissance-bernabeu-to-san-mames',
    metaDescription:
      'From Madrid to Bilbao and Barcelona, explosive wingers are redefining La Liga attacking football against disciplined five-man defenses.',
    excerpt:
      'Spanish football’s hallmark central combinations have been supercharged by a new generation of touchline dribblers capable of beating double-teams on both feet.',
    content: `For more than a decade, La Liga’s tactical identity revolved around intricate interior triangles and patient ball circulation through midfield metropolitans. While technical composure in tight spaces remains foundational across Spain, this season belongs unmistakably to the touchline specialist.

## Stretching Compact Five-Man Backlines

Mid-table and European-chasing clubs across Spain have grown remarkably adept at shutting down central lanes with compact 5-4-1 and 4-4-2 mid-blocks. In response, the division’s top attacks are pinning explosive wide forwards directly against the touchline to force opposing full-backs into isolated 1v1 duels.

Once a winger beats his marker cleanly on the outside—or threatens to cut inside onto a stronger foot—the entire defensive block shifts horizontally, exposing the far-post half-space for late-arriving midfield runners.

## Academy Pipelines Producing Complete Wide Players

From San Mamés to La Masia and Valdebebas, Spanish academies have emphasized ambidextrous ball-carrying alongside defensive tracking. Today’s standout La Liga wingers lead the division not only in progressive carries into the penalty box, but also in final-third ball recoveries—proving that flair and tactical work rate now travel hand in hand.`,
    category: 'La Liga',
    featuredImage: EDITORIAL_IMAGE_LIBRARY[5].url,
    imageCaption: EDITORIAL_IMAGE_LIBRARY[5].caption,
    tags: ['La Liga', 'Spanish Football', 'Wingers', 'Tactical Analysis'],
    status: 'published',
    authorId: 'mateo-salazar',
    publishedAt: '2026-11-30T16:20:00Z',
    updatedAt: '2026-11-30T18:00:00Z',
    readingTimeMinutes: 4,
    views: 25880,
  },
  {
    id: 'art-6',
    title: 'Southern Hemisphere Power: What The Rugby Championship Taught Us About World Cup Scrum & Bench Strategy',
    slug: 'rugby-championship-scrum-dominance-world-cup-blueprint',
    metaDescription:
      'How South Africa, New Zealand, Argentina, and Australia are reshaping forward pack rotations and scrum mechanics on the road to the next Rugby World Cup.',
    excerpt:
      'Six-two forward bench splits, relentless breakdown physicality, and multi-phase tempo from The Rugby Championship continue to dictate the global tactical conversation.',
    content: `Few competitions test physical durability and tactical adaptability like The Rugby Championship. Across six grueling rounds spanning Johannesburg, Auckland, Buenos Aires, and Sydney, southern hemisphere heavyweights once again refined the blueprint that every contender must match on the road to the next Rugby World Cup.

## The Evolution of Impact Forward Benches

Replacing an entire front row and bringing fresh ball-carrying locks into the fray at the 48-minute mark has evolved from a bold gamble into an expected weapon. When executed with disciplined hybrid utility backs covering multiple jersey numbers, a 6-2 bench split allows sides to maintain peak collision dominance throughout the final twenty minutes—precisely when fatigue opens missed-tackle corridors.

## Scrum Penalties as Territorial Currency

In wet evening Tests where handling errors inevitably spike, scrum stability becomes decisive. Winning two consecutive penalties on opposition feed not only drains physical energy from the rival pack, it hands your fly-half effortless entries into the opposition 22 without risking a contested kick.

- **South Africa’s set-piece bench depth** sets the global benchmark for closing out one-score Test matches.
- **New Zealand’s counterattack speed** punishes loose kicking within three phases of turnover ball.
- **Argentina’s improved breakdown discipline** has turned Los Pumas into a genuine threat against every Tier 1 nation.`,
    category: 'Rugby',
    featuredImage: EDITORIAL_IMAGE_LIBRARY[6].url,
    imageCaption: EDITORIAL_IMAGE_LIBRARY[6].caption,
    tags: ['Rugby Championship', 'World Cup', 'Scrum', 'Southern Hemisphere'],
    status: 'published',
    authorId: 'claire-delaney',
    publishedAt: '2026-11-29T14:30:00Z',
    updatedAt: '2026-11-29T17:10:00Z',
    readingTimeMinutes: 5,
    views: 29140,
  },
  {
    id: 'art-7',
    title: 'How NFL Defensive Coordinators Are Countering Mobile Quarterbacks With Simulated Pressures',
    slug: 'nfl-defensive-coordinators-two-high-shell-counter',
    metaDescription:
      'Breaking down creeper blitzes, contain-rush lanes, and hybrid safety spies designed to neutralize dual-threat NFL quarterbacks.',
    excerpt:
      'Instead of sending six pass rushers and leaving corners exposed, modern NFL defenses are dropping edge linemen into hook zones while blitzing slot defenders.',
    content: `Defending a quarterback who can throw 55 yards off-platform and pick up twelve yards on a broken third down is the toughest assignment in American football. Traditional five- and six-man blitzes frequently backfire when a scrambling passer escapes containment into vacated grass.

## The Rise of the Four-Man Simulated Pressure

Defensive coordinators across the league have leaned heavily into "creepers" and simulated pressures: presenting six defenders along the line of scrimmage pre-snap, then rushing only four from unexpected angles while dropping a defensive end into the underneath passing window.

The result preserves seven-man coverage integrity behind the rush while forcing offensive linemen to make split-second protection slide adjustments—creating free lanes up the middle without sacrificing edge containment.`,
    category: 'American Football',
    featuredImage: EDITORIAL_IMAGE_LIBRARY[1].url,
    imageCaption: 'Defensive fronts disguising late four-man pressures in primetime NFL action.',
    tags: ['NFL', 'Defense', 'Film Study', 'Quarterbacks'],
    status: 'published',
    authorId: 'marcus-vance',
    publishedAt: '2026-11-29T11:00:00Z',
    updatedAt: '2026-11-29T11:00:00Z',
    readingTimeMinutes: 4,
    views: 19430,
  },
  {
    id: 'art-8',
    title: 'Rugby World Cup Expansion: How Emerging Nations Are Closing the Gap Through Domestic Pathways',
    slug: 'rugby-world-cup-expansion-tier-two-nations-rising',
    metaDescription:
      'Expanded Rugby World Cup qualification and structured international calendars are lifting competitive standards across Europe, the Pacific, and the Americas.',
    excerpt:
      'Improved athletic conditioning, cross-border club competition, and regular Tier 1 fixtures are narrowing historic scorelines ahead of the expanded tournament.',
    content: `With the Rugby World Cup expanding to 24 teams, emerging rugby nations across Europe, the Pacific Islands, and South America are accelerating investments in high-performance academies and domestic coaching infrastructure.

## Regular High-Intensity Fixtures Matter Most

Every performance director agrees on one fundamental truth: tactical speed cannot be simulated purely on the training paddock. Consistent exposure to Tier 1 intensity through structured Test windows and regional franchise leagues has sharpened decision-making under fatigue, turning former underdogs into disciplined, eighty-minute competitors.`,
    category: 'Rugby',
    featuredImage: EDITORIAL_IMAGE_LIBRARY[6].url,
    imageCaption: 'International rugby unions investing in forward conditioning and academy depth.',
    tags: ['Rugby World Cup', 'Global Rugby', 'Pathways'],
    status: 'published',
    authorId: 'claire-delaney',
    publishedAt: '2026-11-28T15:00:00Z',
    updatedAt: '2026-11-28T15:00:00Z',
    readingTimeMinutes: 3,
    views: 14780,
  },
  {
    id: 'art-9',
    title: 'Serie A & Bundesliga Midseason Briefing: Vertical Transitions and Three-Back Flexibility',
    slug: 'serie-a-bundesliga-winter-tactical-shifts-analysis',
    metaDescription:
      'A midseason review of tactical trends in Serie A and the Bundesliga as title races heat up before the winter break.',
    excerpt:
      'Wing-backs operating as auxiliary playmakers and aggressive ball-winning center-backs have powered the tightest title races in Italy and Germany in years.',
    content: `Across both Italy’s Serie A and Germany’s Bundesliga, tactical flexibility has become the hallmark of the top five clubs. Rigid formations on paper dissolve almost immediately after kickoff into fluid 3-2-5 attacking shapes that flood the opposition’s half-spaces.

## Center-Backs Stepping Into Midfield

Wide center-backs stepping boldly into midfield channels create instant numerical overloads, forcing rival forwards to choose between tracking deep runs or conceding free progression through the middle of the pitch.`,
    category: 'Football',
    featuredImage: EDITORIAL_IMAGE_LIBRARY[4].url,
    imageCaption: 'European leagues embracing fluid three-back shapes during midseason push.',
    tags: ['Serie A', 'Bundesliga', 'European Football', 'Tactics'],
    status: 'published',
    authorId: 'oliver-hargrave',
    publishedAt: '2026-11-28T10:30:00Z',
    updatedAt: '2026-11-28T10:30:00Z',
    readingTimeMinutes: 4,
    views: 16210,
  },
  {
    id: 'art-10',
    title: 'Set-Piece Specialists: Why Dedicated Corner Coaches Are Worth Ten Points a Premier League Season',
    slug: 'premier-league-set-piece-specialists-expected-goals',
    metaDescription:
      'Data analysis showing how dedicated set-piece coaching departments are transforming Premier League standings through repeatable dead-ball routines.',
    excerpt:
      'In-swinging deliveries to the far post, choreographed blocking runs, and throw-in routines have evolved into the sharpest edge in English football.',
    content: `Dead-ball situations were once treated as an afterthought at the end of Friday training sessions. Today, Premier League clubs employ full-time set-piece coaches supported by computer-vision analysts who study every opposing goalkeeper’s punch radius and zonal-marking habit.

Over a 38-match campaign, swinging a club’s net set-piece balance from minus-four to plus-twelve routinely equates to eight to ten additional league points—often the exact margin separating Champions League qualification from mid-table frustration.`,
    category: 'Premier League',
    featuredImage: EDITORIAL_IMAGE_LIBRARY[3].url,
    imageCaption: 'Dead-ball organization under intense pressure in England’s top flight.',
    tags: ['Premier League', 'Set Pieces', 'Data Analysis'],
    status: 'published',
    authorId: 'oliver-hargrave',
    publishedAt: '2026-11-27T13:15:00Z',
    updatedAt: '2026-11-27T13:15:00Z',
    readingTimeMinutes: 4,
    views: 21340,
  },
];

export const SEED_MATCHES: Match[] = [
  // TODAY — LIVE & SCHEDULED & FT
  {
    id: 'm-pl-1',
    league: 'Premier League',
    dayBucket: 'today',
    kickoffTime: '20:00',
    isoDate: '2026-12-01T20:00:00Z',
    homeTeam: 'Arsenal',
    homeShort: 'ARS',
    awayTeam: 'Liverpool',
    awayShort: 'LIV',
    homeScore: 2,
    awayScore: 1,
    status: 'LIVE',
    minute: 68,
    venue: 'Emirates Stadium, London',
    referee: 'Michael Oliver',
    possessionHome: 54,
    shotsOnTargetHome: 6,
    shotsOnTargetAway: 4,
    pinned: true,
    events: [
      { minute: 19, team: 'home', player: 'B. Saka', type: 'goal' },
      { minute: 41, team: 'away', player: 'M. Salah', type: 'goal' },
      { minute: 62, team: 'home', player: 'D. Rice', type: 'goal' },
    ],
  },
  {
    id: 'm-ll-1',
    league: 'La Liga',
    dayBucket: 'today',
    kickoffTime: '20:00',
    isoDate: '2026-12-01T20:00:00Z',
    homeTeam: 'Real Madrid',
    homeShort: 'RMA',
    awayTeam: 'Athletic Club',
    awayShort: 'ATH',
    homeScore: 1,
    awayScore: 1,
    status: 'LIVE',
    minute: 54,
    venue: 'Estadio Santiago Bernabéu, Madrid',
    referee: 'Jesús Gil Manzano',
    possessionHome: 61,
    shotsOnTargetHome: 5,
    shotsOnTargetAway: 3,
    pinned: true,
    events: [
      { minute: 27, team: 'away', player: 'N. Williams', type: 'goal' },
      { minute: 45, team: 'home', player: 'J. Bellingham', type: 'goal' },
    ],
  },
  {
    id: 'm-ucl-1',
    league: 'Champions League',
    dayBucket: 'today',
    kickoffTime: '20:00',
    isoDate: '2026-12-01T20:00:00Z',
    homeTeam: 'Bayern Munich',
    homeShort: 'BAY',
    awayTeam: 'Paris Saint-Germain',
    awayShort: 'PSG',
    homeScore: 2,
    awayScore: 2,
    status: 'HT',
    minute: 45,
    venue: 'Allianz Arena, Munich',
    referee: 'Slavko Vinčić',
    possessionHome: 52,
    shotsOnTargetHome: 4,
    shotsOnTargetAway: 5,
    pinned: true,
    events: [
      { minute: 12, team: 'home', player: 'H. Kane', type: 'goal' },
      { minute: 23, team: 'away', player: 'O. Dembélé', type: 'goal' },
      { minute: 34, team: 'away', player: 'B. Barcola', type: 'goal' },
      { minute: 44, team: 'home', player: 'J. Musiala', type: 'goal' },
    ],
  },
  {
    id: 'm-sa-1',
    league: 'Serie A',
    dayBucket: 'today',
    kickoffTime: '19:45',
    isoDate: '2026-12-01T19:45:00Z',
    homeTeam: 'Inter Milan',
    homeShort: 'INT',
    awayTeam: 'Napoli',
    awayShort: 'NAP',
    homeScore: 1,
    awayScore: 0,
    status: 'LIVE',
    minute: 79,
    venue: 'San Siro, Milan',
    referee: 'Daniele Orsato',
    possessionHome: 49,
    shotsOnTargetHome: 5,
    shotsOnTargetAway: 2,
    events: [{ minute: 51, team: 'home', player: 'L. Martínez', type: 'goal' }],
  },
  {
    id: 'm-bl-1',
    league: 'Bundesliga',
    dayBucket: 'today',
    kickoffTime: '17:30',
    isoDate: '2026-12-01T17:30:00Z',
    homeTeam: 'Bayer Leverkusen',
    homeShort: 'B04',
    awayTeam: 'Borussia Dortmund',
    awayShort: 'BVB',
    homeScore: 3,
    awayScore: 1,
    status: 'FT',
    venue: 'BayArena, Leverkusen',
    referee: 'Felix Zwayer',
    possessionHome: 58,
    shotsOnTargetHome: 8,
    shotsOnTargetAway: 4,
    events: [
      { minute: 16, team: 'home', player: 'F. Wirtz', type: 'goal' },
      { minute: 38, team: 'away', player: 'S. Guirassy', type: 'goal' },
      { minute: 67, team: 'home', player: 'V. Boniface', type: 'goal' },
      { minute: 86, team: 'home', player: 'J. Frimpong', type: 'goal' },
    ],
  },
  {
    id: 'm-l1-1',
    league: 'Ligue 1',
    dayBucket: 'today',
    kickoffTime: '21:00',
    isoDate: '2026-12-01T21:00:00Z',
    homeTeam: 'Olympique Marseille',
    homeShort: 'OM',
    awayTeam: 'AS Monaco',
    awayShort: 'MON',
    homeScore: 0,
    awayScore: 0,
    status: 'Scheduled',
    venue: 'Stade Vélodrome, Marseille',
    referee: 'Clément Turpin',
    events: [],
  },
  {
    id: 'm-pl-2',
    league: 'Premier League',
    dayBucket: 'today',
    kickoffTime: '21:15',
    isoDate: '2026-12-01T21:15:00Z',
    homeTeam: 'Manchester City',
    homeShort: 'MCI',
    awayTeam: 'Chelsea',
    awayShort: 'CHE',
    homeScore: 0,
    awayScore: 0,
    status: 'Scheduled',
    venue: 'Etihad Stadium, Manchester',
    referee: 'Anthony Taylor',
    events: [],
  },
  {
    id: 'm-int-1',
    league: 'International',
    dayBucket: 'today',
    kickoffTime: '20:30',
    isoDate: '2026-12-01T20:30:00Z',
    homeTeam: 'Spain',
    homeShort: 'ESP',
    awayTeam: 'France',
    awayShort: 'FRA',
    homeScore: 2,
    awayScore: 0,
    status: 'LIVE',
    minute: 61,
    venue: 'Estadio de La Cartuja, Seville',
    referee: 'Szymon Marciniak',
    possessionHome: 63,
    shotsOnTargetHome: 6,
    shotsOnTargetAway: 3,
    events: [
      { minute: 22, team: 'home', player: 'L. Yamal', type: 'goal' },
      { minute: 55, team: 'home', player: 'Pedri', type: 'goal' },
    ],
  },

  // YESTERDAY — ALL FT
  {
    id: 'm-y-1',
    league: 'Premier League',
    dayBucket: 'yesterday',
    kickoffTime: '19:30',
    isoDate: '2026-11-30T19:30:00Z',
    homeTeam: 'Tottenham Hotspur',
    homeShort: 'TOT',
    awayTeam: 'Aston Villa',
    awayShort: 'AVL',
    homeScore: 2,
    awayScore: 2,
    status: 'FT',
    venue: 'Tottenham Hotspur Stadium, London',
    referee: 'Craig Pawson',
    possessionHome: 56,
    shotsOnTargetHome: 7,
    shotsOnTargetAway: 5,
    events: [
      { minute: 14, team: 'home', player: 'H. Son', type: 'goal' },
      { minute: 31, team: 'away', player: 'O. Watkins', type: 'goal' },
      { minute: 60, team: 'away', player: 'M. Rogers', type: 'goal' },
      { minute: 84, team: 'home', player: 'D. Solanke', type: 'goal' },
    ],
  },
  {
    id: 'm-y-2',
    league: 'La Liga',
    dayBucket: 'yesterday',
    kickoffTime: '20:00',
    isoDate: '2026-11-30T20:00:00Z',
    homeTeam: 'FC Barcelona',
    homeShort: 'BAR',
    awayTeam: 'Atlético Madrid',
    awayShort: 'ATM',
    homeScore: 3,
    awayScore: 2,
    status: 'FT',
    venue: 'Estadi Olímpic Lluís Companys, Barcelona',
    referee: 'José María Sánchez',
    possessionHome: 64,
    shotsOnTargetHome: 8,
    shotsOnTargetAway: 4,
    events: [
      { minute: 18, team: 'home', player: 'R. Lewandowski', type: 'goal' },
      { minute: 40, team: 'away', player: 'J. Álvarez', type: 'goal' },
      { minute: 58, team: 'home', player: 'Raphinha', type: 'goal' },
      { minute: 74, team: 'away', player: 'A. Griezmann', type: 'goal' },
      { minute: 89, team: 'home', player: 'L. Yamal', type: 'goal' },
    ],
  },
  {
    id: 'm-y-3',
    league: 'Serie A',
    dayBucket: 'yesterday',
    kickoffTime: '18:00',
    isoDate: '2026-11-30T18:00:00Z',
    homeTeam: 'AC Milan',
    homeShort: 'ACM',
    awayTeam: 'Juventus',
    awayShort: 'JUV',
    homeScore: 1,
    awayScore: 1,
    status: 'FT',
    venue: 'San Siro, Milan',
    referee: 'Marco Guida',
    possessionHome: 51,
    shotsOnTargetHome: 4,
    shotsOnTargetAway: 4,
    events: [
      { minute: 35, team: 'home', player: 'R. Leão', type: 'goal' },
      { minute: 71, team: 'away', player: 'D. Vlahović', type: 'goal' },
    ],
  },
  {
    id: 'm-y-4',
    league: 'Ligue 1',
    dayBucket: 'yesterday',
    kickoffTime: '19:45',
    isoDate: '2026-11-30T19:45:00Z',
    homeTeam: 'Olympique Lyonnais',
    homeShort: 'OL',
    awayTeam: 'LOSC Lille',
    awayShort: 'LIL',
    homeScore: 2,
    awayScore: 0,
    status: 'FT',
    venue: 'Groupama Stadium, Lyon',
    referee: 'François Letexier',
    possessionHome: 53,
    shotsOnTargetHome: 6,
    shotsOnTargetAway: 2,
    events: [
      { minute: 29, team: 'home', player: 'A. Lacazette', type: 'goal' },
      { minute: 77, team: 'home', player: 'R. Cherki', type: 'goal' },
    ],
  },
  {
    id: 'm-y-5',
    league: 'International',
    dayBucket: 'yesterday',
    kickoffTime: '20:00',
    isoDate: '2026-11-30T20:00:00Z',
    homeTeam: 'England',
    homeShort: 'ENG',
    awayTeam: 'Germany',
    awayShort: 'GER',
    homeScore: 2,
    awayScore: 1,
    status: 'FT',
    venue: 'Wembley Stadium, London',
    referee: 'Danny Makkelie',
    possessionHome: 48,
    shotsOnTargetHome: 5,
    shotsOnTargetAway: 5,
    events: [
      { minute: 24, team: 'home', player: 'C. Palmer', type: 'goal' },
      { minute: 53, team: 'away', player: 'K. Havertz', type: 'goal' },
      { minute: 81, team: 'home', player: 'H. Kane', type: 'goal' },
    ],
  },

  // TOMORROW — SCHEDULED
  {
    id: 'm-t-1',
    league: 'Champions League',
    dayBucket: 'tomorrow',
    kickoffTime: '20:00',
    isoDate: '2026-12-02T20:00:00Z',
    homeTeam: 'Liverpool',
    homeShort: 'LIV',
    awayTeam: 'Real Madrid',
    awayShort: 'RMA',
    homeScore: 0,
    awayScore: 0,
    status: 'Scheduled',
    venue: 'Anfield, Liverpool',
    referee: 'François Letexier',
    pinned: true,
    events: [],
  },
  {
    id: 'm-t-2',
    league: 'Champions League',
    dayBucket: 'tomorrow',
    kickoffTime: '20:00',
    isoDate: '2026-12-02T20:00:00Z',
    homeTeam: 'Inter Milan',
    homeShort: 'INT',
    awayTeam: 'Arsenal',
    awayShort: 'ARS',
    homeScore: 0,
    awayScore: 0,
    status: 'Scheduled',
    venue: 'San Siro, Milan',
    referee: 'István Kovács',
    events: [],
  },
  {
    id: 'm-t-3',
    league: 'Premier League',
    dayBucket: 'tomorrow',
    kickoffTime: '19:45',
    isoDate: '2026-12-02T19:45:00Z',
    homeTeam: 'Newcastle United',
    homeShort: 'NEW',
    awayTeam: 'Manchester United',
    awayShort: 'MUN',
    homeScore: 0,
    awayScore: 0,
    status: 'Scheduled',
    venue: 'St James’ Park, Newcastle',
    referee: 'Simon Hooper',
    events: [],
  },
  {
    id: 'm-t-4',
    league: 'Bundesliga',
    dayBucket: 'tomorrow',
    kickoffTime: '19:30',
    isoDate: '2026-12-02T19:30:00Z',
    homeTeam: 'RB Leipzig',
    homeShort: 'RBL',
    awayTeam: 'Eintracht Frankfurt',
    awayShort: 'SGE',
    homeScore: 0,
    awayScore: 0,
    status: 'Scheduled',
    venue: 'Red Bull Arena, Leipzig',
    referee: 'Daniel Siebert',
    events: [],
  },
  {
    id: 'm-t-5',
    league: 'International',
    dayBucket: 'tomorrow',
    kickoffTime: '21:00',
    isoDate: '2026-12-02T21:00:00Z',
    homeTeam: 'Argentina',
    homeShort: 'ARG',
    awayTeam: 'Brazil',
    awayShort: 'BRA',
    homeScore: 0,
    awayScore: 0,
    status: 'Scheduled',
    venue: 'Estadio Monumental, Buenos Aires',
    referee: 'Wilmar Roldán',
    events: [],
  },
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  ga4MeasurementId: '',
  adsensePublisherId: '',
  adSlots: {
    headerBanner: true,
    inArticle: true,
    sidebar: true,
  },
  liveFeed: {
    provider: 'built-in',
    refreshIntervalSeconds: 30,
    enabledLeagues: [...ALL_LEAGUES],
  },
};

export const SEED_ANALYTICS: AnalyticsSnapshot = {
  totalPageViews: 282940,
  uniqueVisitors: 118420,
  avgReadDuration: '4m 18s',
  bounceRatePercent: 34.2,
  dailySeries: [
    { date: 'Nov 25', pageViews: 34200, uniqueVisitors: 14900 },
    { date: 'Nov 26', pageViews: 38900, uniqueVisitors: 16400 },
    { date: 'Nov 27', pageViews: 36100, uniqueVisitors: 15200 },
    { date: 'Nov 28', pageViews: 41800, uniqueVisitors: 17650 },
    { date: 'Nov 29', pageViews: 45400, uniqueVisitors: 19200 },
    { date: 'Nov 30', pageViews: 42940, uniqueVisitors: 17120 },
    { date: 'Dec 01', pageViews: 43600, uniqueVisitors: 17950 },
  ],
  trafficSources: [
    { source: 'Organic Search (Google / Bing)', visitors: 63946, sharePercent: 54, avgDuration: '4m 42s' },
    { source: 'Direct & Bookmarks', visitors: 27236, sharePercent: 23, avgDuration: '5m 05s' },
    { source: 'Social Media (X / Reddit / Threads)', visitors: 17763, sharePercent: 15, avgDuration: '3m 19s' },
    { source: 'News Aggregators & Referrals', visitors: 9475, sharePercent: 8, avgDuration: '3m 54s' },
  ],
};
