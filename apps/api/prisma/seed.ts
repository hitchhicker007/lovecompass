import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Clear existing data
  await prisma.journeyParticipant.deleteMany();
  await prisma.journeyCard.deleteMany();
  await prisma.response.deleteMany();
  await prisma.journey.deleteMany();
  await prisma.deckCompletion.deleteMany();
  await prisma.card.deleteMany();
  await prisma.deck.deleteMany();
  await prisma.category.deleteMany();
  await prisma.dateIdea.deleteMany();

  // Create Categories
  const categories = await Promise.all([
    prisma.category.create({
      data: {
        name: 'Digital Boundaries',
        description: 'Navigate the digital world together - from social media to screen time.',
        icon: '📱',
        order: 1,
      },
    }),
    prisma.category.create({
      data: {
        name: 'Social Battery',
        description: 'Understanding each other\'s social needs and recharge habits.',
        icon: '🔋',
        order: 2,
      },
    }),
    prisma.category.create({
      data: {
        name: 'Ex Factor',
        description: 'Past relationships and boundaries around former partners.',
        icon: '💭',
        order: 3,
      },
    }),
    prisma.category.create({
      data: {
        name: 'Money Mindset',
        description: 'Financial values, spending habits, and money management.',
        icon: '💰',
        order: 4,
      },
    }),
  ]);

  console.log('✅ Created categories');

  // Create Decks
  const digitalDeck = await prisma.deck.create({
    data: {
      categoryId: categories[0].id,
      name: 'Digital Boundaries Starter',
      description: 'Essential questions about digital life and boundaries.',
      order: 1,
    },
  });

  const socialDeck = await prisma.deck.create({
    data: {
      categoryId: categories[1].id,
      name: 'Social Battery Check',
      description: 'Explore your social energy and recharge needs.',
      order: 1,
    },
  });

  const exDeck = await prisma.deck.create({
    data: {
      categoryId: categories[2].id,
      name: 'Ex Factor Essentials',
      description: 'Navigate past relationships and current boundaries.',
      order: 1,
    },
  });

  const moneyDeck = await prisma.deck.create({
    data: {
      categoryId: categories[3].id,
      name: 'Money Mindset Foundation',
      description: 'Core financial values and money management styles.',
      order: 1,
    },
  });

  console.log('✅ Created decks');

  // Digital Boundaries Cards
  const digitalCards = [
    {
      title: 'Social Media Passwords',
      scenario: 'My partner wants access to my social media account passwords.',
      whyItMatters: 'Trust and privacy boundaries are foundational to healthy relationships.',
      tags: ['privacy', 'trust', 'digital'],
    },
    {
      title: 'Phone Privacy',
      scenario: 'My partner wants to look through my phone whenever they want.',
      whyItMatters: 'Personal space extends to digital devices and helps maintain individuality.',
      tags: ['privacy', 'boundaries', 'trust'],
    },
    {
      title: 'Couple Photos Online',
      scenario: 'My partner posts photos of us together on social media without asking first.',
      whyItMatters: 'Digital consent and control over your online presence matters.',
      tags: ['social-media', 'consent', 'boundaries'],
    },
    {
      title: 'Gaming Time',
      scenario: 'I want to dedicate 2-3 hours daily to online gaming with friends.',
      whyItMatters: 'Balancing hobbies with couple time affects relationship quality.',
      tags: ['hobbies', 'time-management', 'boundaries'],
    },
    {
      title: 'Texting Exes',
      scenario: 'I maintain friendly text conversations with one or two ex-partners.',
      whyItMatters: 'Past relationships and current boundaries need clear understanding.',
      tags: ['exes', 'communication', 'boundaries'],
    },
    {
      title: 'Phone at Dinner',
      scenario: 'Phones should be completely off the table during meals together.',
      whyItMatters: 'Quality time and presence show respect and prioritization.',
      tags: ['presence', 'quality-time', 'digital'],
    },
    {
      title: 'Location Sharing',
      scenario: 'We should share our live locations with each other 24/7.',
      whyItMatters: 'Safety versus autonomy is a delicate balance in relationships.',
      tags: ['safety', 'privacy', 'trust'],
    },
    {
      title: 'Work After Hours',
      scenario: 'I need to check work emails and messages during our evening time.',
      whyItMatters: 'Work-life balance affects relationship satisfaction and presence.',
      tags: ['work-life', 'boundaries', 'time'],
    },
    {
      title: 'Dating App Deletion',
      scenario: 'Both partners should delete all dating apps when becoming exclusive.',
      whyItMatters: 'Commitment signals and digital footprints matter to trust.',
      tags: ['commitment', 'trust', 'digital'],
    },
    {
      title: 'Online Friends',
      scenario: 'I have close friendships with people I\'ve only met online, never in person.',
      whyItMatters: 'Modern friendships look different and deserve recognition.',
      tags: ['friendships', 'digital', 'social'],
    },
    {
      title: 'Streaming Separately',
      scenario: 'We each watch our own shows separately instead of always together.',
      whyItMatters: 'Individual interests versus shared experiences shape togetherness.',
      tags: ['entertainment', 'together-time', 'independence'],
    },
    {
      title: 'Social Media Arguments',
      scenario: 'Relationship disagreements should never be shared on social media.',
      whyItMatters: 'Public versus private conflict resolution affects relationship dignity.',
      tags: ['conflict', 'privacy', 'respect'],
    },
    {
      title: 'LinkedIn Connections',
      scenario: 'I actively connect with and message people of any gender on LinkedIn for networking.',
      whyItMatters: 'Professional networking boundaries need trust and understanding.',
      tags: ['professional', 'networking', 'trust'],
    },
    {
      title: 'Screen Time Before Bed',
      scenario: 'I need to scroll through my phone for 30+ minutes before falling asleep.',
      whyItMatters: 'Digital habits affect intimacy and sleep quality together.',
      tags: ['habits', 'sleep', 'digital'],
    },
  ];

  for (let i = 0; i < digitalCards.length; i++) {
    await prisma.card.create({
      data: {
        ...digitalCards[i],
        deckId: digitalDeck.id,
        order: i + 1,
      },
    });
  }

  console.log('✅ Created Digital Boundaries cards');

  // Social Battery Cards
  const socialCards = [
    {
      title: 'Weekly Social Events',
      scenario: 'I want to attend social gatherings or parties at least 2-3 times per week.',
      whyItMatters: 'Social needs differ and impact relationship scheduling.',
      tags: ['socializing', 'energy', 'frequency'],
    },
    {
      title: 'Alone Time Needs',
      scenario: 'I need at least 2-3 hours of complete alone time every day to recharge.',
      whyItMatters: 'Respecting recharge needs prevents burnout and resentment.',
      tags: ['alone-time', 'recharge', 'boundaries'],
    },
    {
      title: 'Group Hangouts',
      scenario: 'Most of our free time should be spent with friends and family, not just us two.',
      whyItMatters: 'Social versus couple time balance shapes relationship intimacy.',
      tags: ['balance', 'socializing', 'couple-time'],
    },
    {
      title: 'Spontaneous Visitors',
      scenario: 'Friends dropping by unannounced is welcome and fun.',
      whyItMatters: 'Home boundaries and spontaneity preferences need alignment.',
      tags: ['boundaries', 'home', 'spontaneity'],
    },
    {
      title: 'Party Energy',
      scenario: 'I\'m the first to arrive and last to leave at any party or gathering.',
      whyItMatters: 'Energy levels and social endurance affect shared experiences.',
      tags: ['energy', 'socializing', 'personality'],
    },
    {
      title: 'Weekend Recharge',
      scenario: 'I prefer spending most weekends quietly at home instead of going out.',
      whyItMatters: 'Weekend rhythms and recharge styles need compatibility.',
      tags: ['recharge', 'weekends', 'energy'],
    },
    {
      title: 'Meeting New People',
      scenario: 'I actively seek out opportunities to meet new people and make new friends.',
      whyItMatters: 'Social expansion versus stability affects relationship dynamics.',
      tags: ['socializing', 'growth', 'friendship'],
    },
    {
      title: 'Small Talk Comfort',
      scenario: 'I find small talk energizing and enjoy chatting with strangers.',
      whyItMatters: 'Social comfort levels shape shared social situations.',
      tags: ['communication', 'socializing', 'personality'],
    },
    {
      title: 'Separate Friend Groups',
      scenario: 'We should each maintain separate friend groups rather than merging them.',
      whyItMatters: 'Social independence versus integration impacts relationship dynamics.',
      tags: ['friendships', 'independence', 'boundaries'],
    },
    {
      title: 'After-Work Socializing',
      scenario: 'I often make plans with coworkers or friends right after work.',
      whyItMatters: 'Daily routines and availability shape couple time quality.',
      tags: ['routine', 'time', 'socializing'],
    },
    {
      title: 'Large Gatherings',
      scenario: 'I feel drained and overwhelmed at events with more than 10-15 people.',
      whyItMatters: 'Social thresholds help plan inclusive events for both partners.',
      tags: ['energy', 'socializing', 'comfort'],
    },
    {
      title: 'Vacation Style',
      scenario: 'My ideal vacation involves meeting and interacting with lots of new people.',
      whyItMatters: 'Travel styles and social energy on vacation need alignment.',
      tags: ['travel', 'socializing', 'preferences'],
    },
    {
      title: 'Video Call Socializing',
      scenario: 'I regularly schedule long video calls with friends and family multiple times per week.',
      whyItMatters: 'Virtual social time is real social time and affects availability.',
      tags: ['digital', 'socializing', 'time'],
    },
    {
      title: 'Hosting Responsibilities',
      scenario: 'I love hosting gatherings at our place and taking care of all the details.',
      whyItMatters: 'Home hospitality and energy investment need shared understanding.',
      tags: ['hosting', 'home', 'energy'],
    },
  ];

  for (let i = 0; i < socialCards.length; i++) {
    await prisma.card.create({
      data: {
        ...socialCards[i],
        deckId: socialDeck.id,
        order: i + 1,
      },
    });
  }

  console.log('✅ Created Social Battery cards');

  // Ex Factor Cards
  const exCards = [
    {
      title: 'Friendship with Exes',
      scenario: 'I want to maintain genuine friendships with one or more ex-partners.',
      whyItMatters: 'Past relationship boundaries affect current relationship security.',
      tags: ['exes', 'boundaries', 'trust'],
    },
    {
      title: 'Ex on Social Media',
      scenario: 'Following and interacting with ex-partners on social media is fine.',
      whyItMatters: 'Digital boundaries with exes impact current relationship comfort.',
      tags: ['social-media', 'exes', 'boundaries'],
    },
    {
      title: 'Mutual Friends',
      scenario: 'I regularly hang out with friend groups that include my ex-partner.',
      whyItMatters: 'Social circles and past relationships create complex dynamics.',
      tags: ['friendships', 'exes', 'social'],
    },
    {
      title: 'Ex Relationship Details',
      scenario: 'I\'m comfortable sharing detailed stories and memories from past relationships.',
      whyItMatters: 'Transparency versus discretion shapes current relationship comfort.',
      tags: ['communication', 'exes', 'transparency'],
    },
    {
      title: 'Gifts from Exes',
      scenario: 'I want to keep meaningful gifts or items from previous relationships.',
      whyItMatters: 'Physical reminders of past relationships affect emotional space.',
      tags: ['exes', 'boundaries', 'possessions'],
    },
    {
      title: 'Ex Emergency Contact',
      scenario: 'My ex-partner occasionally reaches out during personal crises for support.',
      whyItMatters: 'Ongoing emotional connections with exes need clear boundaries.',
      tags: ['exes', 'boundaries', 'support'],
    },
    {
      title: 'Photos with Exes',
      scenario: 'I keep photos with ex-partners visible in my home or on display.',
      whyItMatters: 'Visual reminders of past relationships impact current emotional space.',
      tags: ['exes', 'boundaries', 'home'],
    },
    {
      title: 'Ex Family Contact',
      scenario: 'I maintain close relationships with my ex-partner\'s family members.',
      whyItMatters: 'Extended connections from past relationships create complex boundaries.',
      tags: ['exes', 'family', 'boundaries'],
    },
    {
      title: 'Breakup Reasons',
      scenario: 'My partner should tell me detailed reasons why their past relationships ended.',
      whyItMatters: 'Understanding relationship history helps assess compatibility.',
      tags: ['exes', 'communication', 'transparency'],
    },
    {
      title: 'Running Into Exes',
      scenario: 'If we run into my ex in public, I want to stop and chat briefly.',
      whyItMatters: 'Public interactions with exes affect current partner comfort.',
      tags: ['exes', 'social', 'boundaries'],
    },
    {
      title: 'Work with Ex',
      scenario: 'I work closely with an ex-partner and we have regular professional contact.',
      whyItMatters: 'Professional necessities and emotional boundaries need balance.',
      tags: ['exes', 'work', 'boundaries'],
    },
    {
      title: 'Comparing Partners',
      scenario: 'It\'s natural to sometimes compare aspects of current and past relationships.',
      whyItMatters: 'Mental comparisons affect present relationship appreciation.',
      tags: ['exes', 'communication', 'respect'],
    },
    {
      title: 'Ex at Weddings',
      scenario: 'If an ex is invited to a mutual friend\'s wedding, we should both attend.',
      whyItMatters: 'Social situations with exes present require comfort and communication.',
      tags: ['exes', 'social', 'boundaries'],
    },
    {
      title: 'Pet Custody',
      scenario: 'I maintain joint custody or visitation with a pet I shared with an ex-partner.',
      whyItMatters: 'Ongoing practical connections with exes need clear expectations.',
      tags: ['exes', 'boundaries', 'pets'],
    },
  ];

  for (let i = 0; i < exCards.length; i++) {
    await prisma.card.create({
      data: {
        ...exCards[i],
        deckId: exDeck.id,
        order: i + 1,
      },
    });
  }

  console.log('✅ Created Ex Factor cards');

  // Money Mindset Cards
  const moneyCards = [
    {
      title: 'Separate Finances',
      scenario: 'We should keep our finances completely separate, even in a long-term relationship.',
      whyItMatters: 'Financial structure affects autonomy and shared responsibility.',
      tags: ['finances', 'independence', 'structure'],
    },
    {
      title: 'Spending Threshold',
      scenario: 'Any purchase over $100 should be discussed with my partner first.',
      whyItMatters: 'Financial autonomy and transparency need clear boundaries.',
      tags: ['spending', 'communication', 'boundaries'],
    },
    {
      title: 'Luxury Spending',
      scenario: 'Regularly spending on luxury items and experiences is important to me.',
      whyItMatters: 'Spending values and lifestyle expectations need alignment.',
      tags: ['spending', 'lifestyle', 'values'],
    },
    {
      title: 'Splitting Bills',
      scenario: 'All shared expenses should be split exactly 50/50, regardless of income.',
      whyItMatters: 'Fairness perception and equity impact relationship harmony.',
      tags: ['finances', 'fairness', 'structure'],
    },
    {
      title: 'Emergency Fund Priority',
      scenario: 'Building a substantial emergency fund should be our top financial priority.',
      whyItMatters: 'Financial security priorities affect shared goal-setting.',
      tags: ['savings', 'security', 'planning'],
    },
    {
      title: 'Generous Gifting',
      scenario: 'I love giving expensive, extravagant gifts to show love and appreciation.',
      whyItMatters: 'Love languages and financial expression need understanding.',
      tags: ['gifting', 'love-languages', 'spending'],
    },
    {
      title: 'Investment Risk',
      scenario: 'I\'m comfortable with high-risk investments for potentially higher returns.',
      whyItMatters: 'Risk tolerance affects shared financial planning and security.',
      tags: ['investing', 'risk', 'planning'],
    },
    {
      title: 'Frugal Living',
      scenario: 'I prioritize saving money over spending on non-essential experiences.',
      whyItMatters: 'Lifestyle balance and spending philosophy shape daily choices.',
      tags: ['saving', 'lifestyle', 'values'],
    },
    {
      title: 'Financial Transparency',
      scenario: 'Partners should know exact details of each other\'s income, debts, and savings.',
      whyItMatters: 'Financial transparency builds trust but requires vulnerability.',
      tags: ['transparency', 'trust', 'communication'],
    },
    {
      title: 'Lending to Family',
      scenario: 'I would lend significant money to family members without consulting my partner.',
      whyItMatters: 'Family obligations and shared resources need clear communication.',
      tags: ['family', 'boundaries', 'finances'],
    },
    {
      title: 'Retirement Planning',
      scenario: 'We should start aggressively saving for retirement in our 20s/30s.',
      whyItMatters: 'Long-term planning priorities affect present lifestyle choices.',
      tags: ['planning', 'retirement', 'savings'],
    },
    {
      title: 'Dining Out Budget',
      scenario: 'Eating at restaurants 3-4 times per week is a normal part of my lifestyle.',
      whyItMatters: 'Daily spending habits and lifestyle expectations need alignment.',
      tags: ['spending', 'lifestyle', 'habits'],
    },
    {
      title: 'Career vs. Money',
      scenario: 'I would take a significant pay cut for a job I\'m more passionate about.',
      whyItMatters: 'Career fulfillment versus financial goals shape life decisions.',
      tags: ['career', 'values', 'priorities'],
    },
    {
      title: 'Credit Card Philosophy',
      scenario: 'I prefer using credit cards for most purchases to earn rewards and points.',
      whyItMatters: 'Financial tools and debt comfort levels need alignment.',
      tags: ['finances', 'tools', 'habits'],
    },
  ];

  for (let i = 0; i < moneyCards.length; i++) {
    await prisma.card.create({
      data: {
        ...moneyCards[i],
        deckId: moneyDeck.id,
        order: i + 1,
      },
    });
  }

  console.log('✅ Created Money Mindset cards');

  // Create Date Ideas
  const dateIdeas = [
    {
      title: 'Sunrise Hike & Breakfast',
      description: 'Wake up early, hike to a viewpoint for sunrise, then enjoy breakfast at a cozy local café.',
      tags: ['Adventure', 'Active', 'Nature'],
      priceLevel: 'LOW',
      vibe: 'Active',
    },
    {
      title: 'Cooking Class Together',
      description: 'Learn to make a new cuisine together in a hands-on cooking workshop.',
      tags: ['Growth', 'Creative', 'Food'],
      priceLevel: 'MEDIUM',
      vibe: 'Creative',
    },
    {
      title: 'Home Spa Night',
      description: 'Create a spa experience at home with face masks, massage, and relaxation.',
      tags: ['Cozy', 'Intimate', 'Relaxing'],
      priceLevel: 'FREE',
      vibe: 'Relaxed',
    },
    {
      title: 'Museum & Gallery Hop',
      description: 'Explore local art galleries and museums, then discuss your favorite pieces over coffee.',
      tags: ['Cultural', 'Growth', 'Creative'],
      priceLevel: 'LOW',
      vibe: 'Relaxed',
    },
    {
      title: 'Game Night Tournament',
      description: 'Host a friendly competition with board games, card games, or video games.',
      tags: ['Cozy', 'Fun', 'Competitive'],
      priceLevel: 'FREE',
      vibe: 'Relaxed',
    },
    {
      title: 'Outdoor Movie Under Stars',
      description: 'Set up a projector in the backyard or attend a drive-in movie theater.',
      tags: ['Romantic', 'Cozy', 'Entertainment'],
      priceLevel: 'LOW',
      vibe: 'Relaxed',
    },
    {
      title: 'Volunteer Together',
      description: 'Spend time giving back to your community at a local charity or organization.',
      tags: ['Growth', 'Social', 'Meaningful'],
      priceLevel: 'FREE',
      vibe: 'Active',
    },
    {
      title: 'Wine Tasting Tour',
      description: 'Visit local wineries or attend a wine tasting event to discover new favorites.',
      tags: ['Social', 'Food', 'Cultural'],
      priceLevel: 'MEDIUM',
      vibe: 'Relaxed',
    },
    {
      title: 'Bookstore & Coffee Date',
      description: 'Browse a bookstore together, pick books for each other, then read over coffee.',
      tags: ['Cozy', 'Growth', 'Quiet'],
      priceLevel: 'LOW',
      vibe: 'Relaxed',
    },
    {
      title: 'Dance Class Adventure',
      description: 'Try a new style of dance together - salsa, swing, or ballroom.',
      tags: ['Active', 'Fun', 'Growth'],
      priceLevel: 'MEDIUM',
      vibe: 'Active',
    },
    {
      title: 'Scenic Drive & Picnic',
      description: 'Take a drive through scenic areas and have a picnic at a beautiful spot.',
      tags: ['Adventure', 'Nature', 'Romantic'],
      priceLevel: 'LOW',
      vibe: 'Relaxed',
    },
    {
      title: 'Karaoke Night',
      description: 'Sing your hearts out at a karaoke bar or have a private session at home.',
      tags: ['Fun', 'Social', 'Entertainment'],
      priceLevel: 'LOW',
      vibe: 'Active',
    },
    {
      title: 'Farmers Market Morning',
      description: 'Explore a local farmers market, sample fresh foods, and cook together with your finds.',
      tags: ['Food', 'Local', 'Active'],
      priceLevel: 'LOW',
      vibe: 'Active',
    },
    {
      title: 'Stargazing Session',
      description: 'Drive away from city lights, bring blankets, and identify constellations together.',
      tags: ['Romantic', 'Nature', 'Quiet'],
      priceLevel: 'FREE',
      vibe: 'Relaxed',
    },
    {
      title: 'Pottery or Art Class',
      description: 'Get creative and make something together in a pottery or painting class.',
      tags: ['Creative', 'Growth', 'Fun'],
      priceLevel: 'MEDIUM',
      vibe: 'Creative',
    },
    {
      title: 'Live Music Night',
      description: 'Attend a concert, jazz club, or local band performance.',
      tags: ['Social', 'Entertainment', 'Cultural'],
      priceLevel: 'MEDIUM',
      vibe: 'Active',
    },
    {
      title: 'Photography Walk',
      description: 'Explore your city or nature with cameras, capturing beautiful moments together.',
      tags: ['Creative', 'Adventure', 'Nature'],
      priceLevel: 'FREE',
      vibe: 'Active',
    },
    {
      title: 'Breakfast in Bed',
      description: 'Prepare a special breakfast and enjoy it together without leaving the bedroom.',
      tags: ['Romantic', 'Cozy', 'Intimate'],
      priceLevel: 'FREE',
      vibe: 'Relaxed',
    },
    {
      title: 'Arcade or Bowling',
      description: 'Revisit classic date night fun at an arcade or bowling alley.',
      tags: ['Fun', 'Competitive', 'Entertainment'],
      priceLevel: 'LOW',
      vibe: 'Active',
    },
    {
      title: 'Weekend Getaway',
      description: 'Plan a surprise weekend trip to a nearby town or nature retreat.',
      tags: ['Adventure', 'Romantic', 'Travel'],
      priceLevel: 'HIGH',
      vibe: 'Active',
    },
    {
      title: 'Comedy Show Night',
      description: 'Laugh together at a stand-up comedy show or improv performance.',
      tags: ['Fun', 'Social', 'Entertainment'],
      priceLevel: 'MEDIUM',
      vibe: 'Relaxed',
    },
    {
      title: 'DIY Project Together',
      description: 'Build or create something for your home - furniture, décor, or garden project.',
      tags: ['Creative', 'Growth', 'Cozy'],
      priceLevel: 'LOW',
      vibe: 'Creative',
    },
    {
      title: 'Candlelit Dinner at Home',
      description: 'Cook a special meal together and set up a romantic dinner with candles and music.',
      tags: ['Romantic', 'Cozy', 'Food'],
      priceLevel: 'LOW',
      vibe: 'Relaxed',
    },
    {
      title: 'Themed Movie Marathon',
      description: 'Pick a theme and binge-watch movies with themed snacks and cozy blankets.',
      tags: ['Cozy', 'Entertainment', 'Relaxing'],
      priceLevel: 'FREE',
      vibe: 'Relaxed',
    },
  ];

  for (const idea of dateIdeas) {
    await prisma.dateIdea.create({
      data: idea,
    });
  }

  console.log('✅ Created date ideas');

  console.log('🎉 Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
