export type WebsiteTypeId =
  | 'business'
  | 'ecommerce'
  | 'marketplace'
  | 'landing'
  | 'booking'
  | 'blog'
  | 'news'
  | 'portfolio'
  | 'community'
  | 'wiki'
  | 'lms'
  | 'membership'
  | 'nonprofit'
  | 'event'
  | 'saas'
  | 'restaurant'
  | 'realestate'
  | 'healthcare';

export interface WebsiteTypeMeta {
  id: WebsiteTypeId;
  label: string;
  shortLabel: string;
  taglineDefault: string;
  heroTitleDefault: (brand: string) => string;
  heroSubtitleDefault: string;
  ctaPrimary: string;
  ctaSecondary: string;
  navLinks: string[];
  accentColor: string;
  keywords: string[];
}

export const WEBSITE_TYPES: WebsiteTypeMeta[] = [
  {
    id: 'business',
    label: 'Business / Corporate Website',
    shortLabel: 'Business / Corporate',
    taglineDefault: 'Strategic Solutions for Modern Enterprises',
    heroTitleDefault: (b) => `Building Lasting Growth with ${b}`,
    heroSubtitleDefault:
      'Trusted consulting, operational expertise, and tailored business solutions engineered to accelerate your organization.',
    ctaPrimary: 'Request Consultation',
    ctaSecondary: 'Our Services',
    navLinks: ['Home', 'Services', 'About', 'Team', 'Contact'],
    accentColor: '#10b981',
    keywords: ['corporate', 'company', 'business', 'consulting', 'enterprise', 'firm', 'b2b', 'logistics', 'accounting', 'law'],
  },
  {
    id: 'ecommerce',
    label: 'E-commerce / Online Store',
    shortLabel: 'E-commerce Store',
    taglineDefault: 'Curated Quality Delivered to Your Doorstep',
    heroTitleDefault: (b) => `Discover the Latest from ${b}`,
    heroSubtitleDefault:
      'Browse handpicked products with fast nationwide shipping, secure payments, and effortless returns.',
    ctaPrimary: 'Shop Now',
    ctaSecondary: 'Browse Categories',
    navLinks: ['Home', 'Shop', 'Categories', 'Reviews', 'Contact'],
    accentColor: '#10b981',
    keywords: ['ecommerce', 'e-commerce', 'online store', 'shop', 'woocommerce', 'cart', 'checkout', 'products', 'buy', 'sell', 'skincare', 'jewelry', 'clothing', 'apparel', 'fashion', 'electronics'],
  },
  {
    id: 'marketplace',
    label: 'Multi-Vendor Marketplace',
    shortLabel: 'Multi-Vendor Marketplace',
    taglineDefault: 'Hundreds of Verified Sellers in One Hub',
    heroTitleDefault: (b) => `Trade Directly with Trusted Vendors on ${b}`,
    heroSubtitleDefault:
      'Discover independent storefronts, compare verified ratings, and enjoy protected buyer checkout across every vendor.',
    ctaPrimary: 'Explore Vendors',
    ctaSecondary: 'Become a Seller',
    navLinks: ['Home', 'Vendors', 'Categories', 'Sell', 'Help'],
    accentColor: '#22c55e',
    keywords: ['marketplace', 'multi-vendor', 'multivendor', 'vendors', 'sellers', 'commission', 'dokan', 'wcfm', 'etsy', 'ebay', 'platform for sellers'],
  },
  {
    id: 'landing',
    label: 'Landing Page (Lead Gen / Product Launch)',
    shortLabel: 'Landing Page',
    taglineDefault: 'Launch Smarter. Convert Faster.',
    heroTitleDefault: (b) => `Meet ${b} — Built to Convert Visitors into Leads`,
    heroSubtitleDefault:
      'A high-impact single-page experience crafted for product launches, paid ad campaigns, and immediate lead capture.',
    ctaPrimary: 'Get Early Access',
    ctaSecondary: 'See How It Works',
    navLinks: ['Overview', 'Benefits', 'Pricing', 'FAQ', 'Sign Up'],
    accentColor: '#10b981',
    keywords: ['landing page', 'lead gen', 'lead generation', 'product launch', 'waitlist', 'promo', 'funnel', 'campaign', 'one page', 'single page', 'squeeze'],
  },
  {
    id: 'booking',
    label: 'Booking / Appointment Website',
    shortLabel: 'Booking & Appointments',
    taglineDefault: 'Instant Scheduling Without the Back-and-Forth',
    heroTitleDefault: (b) => `Book Your Next Session with ${b}`,
    heroSubtitleDefault:
      'Pick a service, choose an open time slot, and receive instant calendar confirmation and automated reminders.',
    ctaPrimary: 'Book Appointment',
    ctaSecondary: 'View Services',
    navLinks: ['Home', 'Services', 'Schedule', 'Reviews', 'Contact'],
    accentColor: '#10b981',
    keywords: ['booking', 'appointment', 'reservation', 'calendar', 'schedule', 'salon', 'barber', 'spa', 'tutor', 'session', 'consult slot'],
  },
  {
    id: 'blog',
    label: 'Blog / Personal Website',
    shortLabel: 'Blog / Personal',
    taglineDefault: 'Essays, Guides & Notes on Craft',
    heroTitleDefault: (b) => `Thoughts & Stories by ${b}`,
    heroSubtitleDefault:
      'Thoughtful long-form writing, tutorials, and personal dispatches published weekly with zero clutter.',
    ctaPrimary: 'Read Latest Posts',
    ctaSecondary: 'Subscribe',
    navLinks: ['Home', 'Articles', 'Topics', 'About', 'Newsletter'],
    accentColor: '#34d399',
    keywords: ['blog', 'personal website', 'writer', 'author', 'journal', 'articles', 'essays', 'creator', 'newsletter'],
  },
  {
    id: 'news',
    label: 'News / Magazine / Media Site',
    shortLabel: 'News & Magazine',
    taglineDefault: 'Independent Reporting & Sharp Analysis',
    heroTitleDefault: (b) => `${b} — Breaking Stories & Deep Dives`,
    heroSubtitleDefault:
      'Daily journalism, industry briefings, editorial features, and multimedia coverage curated by our newsroom.',
    ctaPrimary: 'Top Headlines',
    ctaSecondary: 'Subscribe',
    navLinks: ['Top Stories', 'Tech', 'Business', 'Culture', 'Subscribe'],
    accentColor: '#22c55e',
    keywords: ['news', 'magazine', 'media', 'publication', 'newspaper', 'journalism', 'editorial', 'press', 'headlines'],
  },
  {
    id: 'portfolio',
    label: 'Portfolio / Creative Agency',
    shortLabel: 'Portfolio / Agency',
    taglineDefault: 'Design, Engineering & Brand Storytelling',
    heroTitleDefault: (b) => `${b} — Crafting Digital Experiences That Stand Out`,
    heroSubtitleDefault:
      'We partner with ambitious founders and teams on AI automation, custom web builds, UI/UX systems, and brand identity.',
    ctaPrimary: 'Book a Call',
    ctaSecondary: 'Selected Work',
    navLinks: ['Home', 'Services', 'Work', 'Process', 'Contact'],
    accentColor: '#10b981',
    keywords: ['agency', 'portfolio', 'creative', 'studio', 'design agency', 'web dev', 'branding', 'case studies', 'freelance', 'photographer', 'architect', 'marketing agency', 'ai agency'],
  },
  {
    id: 'community',
    label: 'Social Media / Community / Forum',
    shortLabel: 'Community & Forum',
    taglineDefault: 'Connect, Discuss & Grow Together',
    heroTitleDefault: (b) => `Join the Conversation on ${b}`,
    heroSubtitleDefault:
      'A moderated member hub for topic discussions, Q&A threads, peer feedback, and live community events.',
    ctaPrimary: 'Join Community',
    ctaSecondary: 'Browse Topics',
    navLinks: ['Feed', 'Topics', 'Members', 'Guidelines', 'Join'],
    accentColor: '#10b981',
    keywords: ['community', 'forum', 'social', 'discussion', 'threads', 'buddypress', 'bbpress', 'discord alternative', 'network', 'club'],
  },
  {
    id: 'wiki',
    label: 'Wiki / Knowledge Base / Directory',
    shortLabel: 'Wiki & Directory',
    taglineDefault: 'Structured Documentation & Instant Search',
    heroTitleDefault: (b) => `${b} Help Center & Knowledge Directory`,
    heroSubtitleDefault:
      'Find answers fast with categorized documentation, step-by-step guides, and searchable resource listings.',
    ctaPrimary: 'Browse Docs',
    ctaSecondary: 'Submit Listing',
    navLinks: ['Docs', 'Categories', 'Directory', 'FAQ', 'Support'],
    accentColor: '#22c55e',
    keywords: ['wiki', 'knowledge base', 'documentation', 'docs', 'directory', 'listing site', 'help center', 'glossary', 'resource hub', 'yellow pages'],
  },
  {
    id: 'lms',
    label: 'Educational / E-learning (LMS)',
    shortLabel: 'E-learning / LMS',
    taglineDefault: 'Learn Practical Skills at Your Own Pace',
    heroTitleDefault: (b) => `Master In-Demand Skills with ${b}`,
    heroSubtitleDefault:
      'Structured video courses, hands-on quizzes, instructor mentorship, and verified completion certificates.',
    ctaPrimary: 'Explore Courses',
    ctaSecondary: 'Student Login',
    navLinks: ['Home', 'Courses', 'Instructors', 'Paths', 'Pricing'],
    accentColor: '#10b981',
    keywords: ['lms', 'e-learning', 'elearning', 'course', 'courses', 'academy', 'school', 'education', 'university', 'training', 'learndash', 'tutor lms', 'students', 'certificate'],
  },
  {
    id: 'membership',
    label: 'Membership / Subscription Site',
    shortLabel: 'Membership Site',
    taglineDefault: 'Exclusive Access, Templates & Perks',
    heroTitleDefault: (b) => `Unlock Member-Only Resources at ${b}`,
    heroSubtitleDefault:
      'Choose a flexible monthly or annual plan for gated content, member downloads, office hours, and private tools.',
    ctaPrimary: 'Become a Member',
    ctaSecondary: 'Compare Plans',
    navLinks: ['Home', 'Perks', 'Plans', 'FAQ', 'Sign In'],
    accentColor: '#22c55e',
    keywords: ['membership', 'subscription', 'members only', 'gated', 'paywall', 'recurring', 'patreon', 'vip', 'paid community', 'plan'],
  },
  {
    id: 'nonprofit',
    label: 'Nonprofit / Charity / Donation Site',
    shortLabel: 'Nonprofit / Charity',
    taglineDefault: 'Transparent Impact That Changes Lives',
    heroTitleDefault: (b) => `Stand Together for Lasting Change with ${b}`,
    heroSubtitleDefault:
      'Support active relief programs, education drives, and community initiatives with 100% transparent fund reporting.',
    ctaPrimary: 'Donate Now',
    ctaSecondary: 'View Impact',
    navLinks: ['Home', 'Causes', 'Impact', 'Volunteer', 'Donate'],
    accentColor: '#10b981',
    keywords: ['nonprofit', 'non-profit', 'charity', 'donation', 'donate', 'ngo', 'foundation', 'fundraiser', 'relief', 'welfare', 'zakat', 'volunteer'],
  },
  {
    id: 'event',
    label: 'Event / Wedding / Ticketing Site',
    shortLabel: 'Event & Ticketing',
    taglineDefault: 'Unforgettable Moments, Effortless RSVPs',
    heroTitleDefault: (b) => `Reserve Your Seat at ${b}`,
    heroSubtitleDefault:
      'Explore the full schedule, featured speakers, venue directions, and secure digital tickets or RSVP confirmation.',
    ctaPrimary: 'Get Tickets / RSVP',
    ctaSecondary: 'View Schedule',
    navLinks: ['Home', 'Schedule', 'Speakers', 'Venue', 'Tickets'],
    accentColor: '#34d399',
    keywords: ['event', 'wedding', 'ticket', 'ticketing', 'conference', 'summit', 'webinar', 'rsvp', 'festival', 'concert', 'workshop', 'invitation'],
  },
  {
    id: 'saas',
    label: 'SaaS / Web Application Dashboard',
    shortLabel: 'SaaS / Web App',
    taglineDefault: 'Automate Faster. Measure Everything.',
    heroTitleDefault: (b) => `${b} — Modern Software Built for Speed`,
    heroSubtitleDefault:
      'Real-time analytics, workflow automation, team permissions, and instant integrations in one crisp cloud platform.',
    ctaPrimary: 'Start Free Trial',
    ctaSecondary: 'Live Demo',
    navLinks: ['Product', 'Features', 'Dashboard', 'Pricing', 'FAQ'],
    accentColor: '#10b981',
    keywords: ['saas', 'software', 'web app', 'dashboard', 'startup', 'analytics', 'api', 'automation tool', 'cloud', 'b2b software', 'crm', 'erp'],
  },
  {
    id: 'restaurant',
    label: 'Restaurant / Food Delivery Site',
    shortLabel: 'Restaurant & Food',
    taglineDefault: 'Freshly Crafted Dishes & Fast Delivery',
    heroTitleDefault: (b) => `Handcrafted Flavors Served Daily at ${b}`,
    heroSubtitleDefault:
      'Explore our seasonal menu, chef specials, dine-in table reservations, and warm doorstep food delivery.',
    ctaPrimary: 'Reserve a Table',
    ctaSecondary: 'View Menu',
    navLinks: ['Home', 'Menu', 'Specials', 'Reviews', 'Reserve'],
    accentColor: '#10b981',
    keywords: ['restaurant', 'cafe', 'coffee', 'bakery', 'food', 'delivery', 'menu', 'pizza', 'burger', 'bistro', 'kitchen', 'catering', 'dine'],
  },
  {
    id: 'realestate',
    label: 'Real Estate / Property Listing Site',
    shortLabel: 'Real Estate',
    taglineDefault: 'Verified Properties & Local Advisors',
    heroTitleDefault: (b) => `Find Your Next Property with ${b}`,
    heroSubtitleDefault:
      'Browse curated homes, apartments, and commercial spaces with transparent pricing and private tour scheduling.',
    ctaPrimary: 'Browse Listings',
    ctaSecondary: 'Schedule Tour',
    navLinks: ['Home', 'Listings', 'Neighborhoods', 'Agents', 'Contact'],
    accentColor: '#22c55e',
    keywords: ['real estate', 'property', 'properties', 'realtor', 'house', 'apartment', 'villa', 'housing', 'broker', 'rent', 'buy home', 'commercial space'],
  },
  {
    id: 'healthcare',
    label: 'Healthcare / Clinic Portal',
    shortLabel: 'Healthcare / Clinic',
    taglineDefault: 'Compassionate Care & Modern Diagnostics',
    heroTitleDefault: (b) => `Trusted Medical Care at ${b}`,
    heroSubtitleDefault:
      'Meet board-certified specialists, review treatments and care packages, and book your visit online in under a minute.',
    ctaPrimary: 'Book Appointment',
    ctaSecondary: 'Our Doctors',
    navLinks: ['Home', 'Treatments', 'Doctors', 'Patient FAQ', 'Book'],
    accentColor: '#10b981',
    keywords: ['healthcare', 'clinic', 'hospital', 'doctor', 'medical', 'dental', 'dentist', 'patient', 'therapy', 'diagnostic', 'pharmacy', 'wellness clinic', 'health portal'],
  },
];

export const WEBSITE_TYPE_MAP: Record<WebsiteTypeId, WebsiteTypeMeta> = Object.fromEntries(
  WEBSITE_TYPES.map((t) => [t.id, t])
) as Record<WebsiteTypeId, WebsiteTypeMeta>;

/**
 * Local deterministic matcher selecting the best of the 18 website templates
 * from either an explicit category selection or client brief keywords.
 * Zero API calls required.
 */
export function detectWebsiteType(
  clientBrief: string,
  selectedCategory?: string
): WebsiteTypeId {
  // 1. Honor explicit dropdown / category ID or exact label match first
  if (selectedCategory) {
    const cleanCat = selectedCategory.trim().toLowerCase();
    const direct = WEBSITE_TYPES.find(
      (t) => t.id === cleanCat || t.label.toLowerCase() === cleanCat || t.shortLabel.toLowerCase() === cleanCat
    );
    if (direct) return direct.id;
  }

  // 2. Score each website type by keyword match against brief + category text
  const text = `${clientBrief || ''} ${selectedCategory || ''}`.toLowerCase();
  let bestId: WebsiteTypeId = 'business';
  let bestScore = 0;

  for (const type of WEBSITE_TYPES) {
    let score = 0;
    for (const kw of type.keywords) {
      if (text.includes(kw)) {
        // Multi-word phrases get slightly higher specificity weight
        score += kw.includes(' ') ? 3 : 2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestId = type.id;
    }
  }

  // 3. Soft category fallback for WordPress/WooCommerce focus strings
  if (bestScore === 0 && selectedCategory) {
    if (/woocommerce/i.test(selectedCategory)) return 'ecommerce';
  }

  return bestId;
}
