import type { WebsiteTypeId } from '@shared/templateTypes';
import type { CurrencyCode } from '@shared/types';
import { CURRENCY_SYMBOLS } from '@shared/pricing';

export interface PreviewCatalogItem {
  id: string;
  title: string;
  category: string;
  priceUsd: number;
  compareAtUsd?: number;
  rating: number;
  reviews: number;
  badge?: string;
  inStock: boolean;
  shortDesc: string;
  fullDesc: string;
  specs: string;
  imageUrl: string;
  fallbackBg: string;
}

export interface PreviewBlogPost {
  id: string;
  category: string;
  title: string;
  excerpt: string;
  author: string;
  date: string;
  readTime: string;
  imageUrl: string;
}

export interface NichePreviewConfig {
  isStore: boolean;
  primaryLabel: string; // e.g., "Shop" vs "Services"
  itemNoun: string; // "Product" vs "Service" vs "Course" vs "Listing"
  ctaWord: string; // "Add to Cart" vs "Select Package"
  accentHex: string;
  heroImage: string;
  promoBanner: {
    kicker: string;
    title: string;
    subtitle: string;
    cta: string;
  };
  categories: string[];
  items: PreviewCatalogItem[];
  posts: PreviewBlogPost[];
  reviews: Array<{ name: string; role: string; quote: string; rating: number }>;
}

export function formatMoney(usd: number, currency: CurrencyCode): string {
  const rate =
    currency === 'PKR' ? 278 : currency === 'EUR' ? 0.92 : currency === 'GBP' ? 0.79 : currency === 'CAD' ? 1.38 : currency === 'AUD' ? 1.52 : 1;
  const raw = usd * rate;
  const val = currency === 'PKR' ? Math.round(raw / 50) * 50 : Math.round(raw);
  return `${CURRENCY_SYMBOLS[currency] ?? '$'}${val.toLocaleString('en-US')}`;
}

export function getNichePreviewConfig(typeId: WebsiteTypeId, brand: string): NichePreviewConfig {
  const commonPosts: PreviewBlogPost[] = [
    {
      id: 'post-1',
      category: 'Guide',
      title: `How ${brand} Delivers Consistent Results in 2026`,
      excerpt: 'Behind the scenes of our process, quality benchmarks, and customer-first approach that sets us apart.',
      author: 'Editorial Team',
      date: 'Dec 22, 2026',
      readTime: '5 min read',
      imageUrl: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=900&q=80',
    },
    {
      id: 'post-2',
      category: 'Insights',
      title: 'Top 5 Things Smart Customers Look for Before Buying',
      excerpt: 'Transparent pricing, fast mobile UX, verified reviews, and reliable post-purchase support explained.',
      author: 'Strategy Desk',
      date: 'Dec 15, 2026',
      readTime: '4 min read',
      imageUrl: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=80',
    },
    {
      id: 'post-3',
      category: 'Updates',
      title: 'What Is New This Season: Fresh Releases & Improvements',
      excerpt: 'Explore our latest catalog updates, faster turnaround times, and new support options.',
      author: `${brand} Team`,
      date: 'Dec 08, 2026',
      readTime: '3 min read',
      imageUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80',
    },
  ];

  const commonReviews = [
    { name: 'Ayesha Kamran', role: 'Verified Customer', quote: `Seamless experience with ${brand}. Everything felt clear, fast, and thoughtfully crafted from start to finish.`, rating: 5 },
    { name: 'Bilal Mahmood', role: 'Repeat Client', quote: 'Clean mobile navigation, transparent pricing, and responsive customer support whenever we had a question.', rating: 5 },
    { name: 'Sana Tariq', role: 'Business Owner', quote: 'Exceeded expectations in quality and speed. Easily one of the most trustworthy teams we have worked with.', rating: 5 },
  ];

  if (typeId === 'ecommerce' || typeId === 'marketplace') {
    return {
      isStore: true,
      primaryLabel: 'Shop',
      itemNoun: 'Product',
      ctaWord: 'Add to Cart',
      accentHex: '#0F766E',
      heroImage: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1600&q=80',
      promoBanner: {
        kicker: 'Limited Seasonal Offer',
        title: 'Save 10% on Your First Order',
        subtitle: 'Use coupon code SAVE10 at checkout with fast nationwide shipping and Cash on Delivery.',
        cta: 'Shop Bestsellers',
      },
      categories: ['All', 'Featured', 'Bestsellers', 'New Arrivals', 'Bundles'],
      items: [
        {
          id: 'ec-1',
          title: 'Minimalist Ceramic Pour-Over Set',
          category: 'Bestsellers',
          priceUsd: 48,
          compareAtUsd: 60,
          rating: 4.9,
          reviews: 124,
          badge: 'Bestseller',
          inStock: true,
          shortDesc: 'Hand-glazed stoneware brewer crafted for balanced daily flavor.',
          fullDesc: 'Precision-engineered ceramic dripper paired with a matching glass carafe. Designed for effortless temperature retention, easy cleanup, and timeless countertop presence.',
          specs: 'Material: High-fire Stoneware & Borosilicate Glass · Capacity: 600ml · Dishwasher Safe · 1-Year Warranty',
          imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
          fallbackBg: 'linear-gradient(135deg, #f1f5f9 0%, #cbd5e1 100%)',
        },
        {
          id: 'ec-2',
          title: 'Everyday Canvas Carry Tote',
          category: 'Featured',
          priceUsd: 39,
          rating: 4.8,
          reviews: 89,
          badge: 'Popular',
          inStock: true,
          shortDesc: 'Heavyweight waxed cotton tote with padded 15" laptop sleeve.',
          fullDesc: 'Built to carry laptops, books, and daily essentials comfortably. Reinforced stitching, magnetic top snap, and water-repellent organic cotton canvas.',
          specs: 'Dimensions: 40 × 34 × 12 cm · Fabric: 16oz Organic Waxed Canvas · Color: Stone / Charcoal',
          imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=80',
          fallbackBg: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
        },
        {
          id: 'ec-3',
          title: 'Wireless Noise-Canceling Headphones',
          category: 'New Arrivals',
          priceUsd: 129,
          compareAtUsd: 159,
          rating: 4.9,
          reviews: 213,
          badge: 'Save 19%',
          inStock: true,
          shortDesc: 'Studio-grade acoustic tuning with 40-hour battery life.',
          fullDesc: 'Immerse yourself in crisp audio anywhere with adaptive active noise cancellation, ultra-soft memory foam ear cushions, and USB-C fast charging.',
          specs: 'Battery: 40 hrs · Bluetooth 5.3 · Multipoint Pairing · Includes Hard Travel Case',
          imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
          fallbackBg: 'linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%)',
        },
        {
          id: 'ec-4',
          title: 'Nordic Matte Desk Lamp',
          category: 'Featured',
          priceUsd: 64,
          rating: 4.7,
          reviews: 67,
          inStock: true,
          shortDesc: 'Adjustable warm-to-daylight LED lamp with solid oak base.',
          fullDesc: 'Flicker-free architectural task lighting with smooth touch dimming. Complements both home offices and studio desks effortlessly.',
          specs: 'Lumens: 800 lm · Color Temp: 2700K–5000K · Base: Natural Oak & Matte Steel',
          imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
          fallbackBg: 'linear-gradient(135deg, #f1f5f9 0%, #dbeafe 100%)',
        },
        {
          id: 'ec-5',
          title: 'Botanical Skincare Starter Bundle',
          category: 'Bundles',
          priceUsd: 78,
          compareAtUsd: 96,
          rating: 5.0,
          reviews: 152,
          badge: 'Bundle',
          inStock: true,
          shortDesc: 'Cleanser, vitamin C serum, and barrier moisturizer gift trio.',
          fullDesc: 'Complete daily routine formulated with clean plant extracts for radiant, hydrated skin without harsh synthetic fragrances.',
          specs: 'Includes: 120ml Cleanser, 30ml Serum, 50ml Cream · Dermatologist Tested · Cruelty Free',
          imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80',
          fallbackBg: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
        },
        {
          id: 'ec-6',
          title: 'Classic Stainless Analog Watch',
          category: 'New Arrivals',
          priceUsd: 95,
          rating: 4.8,
          reviews: 78,
          badge: 'New',
          inStock: true,
          shortDesc: 'Sapphire crystal timepiece with quick-release leather strap.',
          fullDesc: 'Understated minimalist dial powered by Japanese quartz movement inside a brushed 316L stainless steel case.',
          specs: 'Case: 40mm · Water Resistance: 5 ATM · Movement: Miyota Quartz · 2-Year Warranty',
          imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
          fallbackBg: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)',
        },
      ],
      posts: commonPosts,
      reviews: commonReviews,
    };
  }

  if (typeId === 'restaurant') {
    return {
      isStore: true,
      primaryLabel: 'Menu',
      itemNoun: 'Dish',
      ctaWord: 'Order Now',
      accentHex: '#B45309',
      heroImage: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=80',
      promoBanner: {
        kicker: 'Chef Table Special',
        title: 'Freshly Prepared Daily — Dine In or Delivery',
        subtitle: 'Order online with code SAVE10 for 10% off your first feast or reserve a table for tonight.',
        cta: 'Browse Full Menu',
      },
      categories: ['All', 'Starters', 'Mains', 'Desserts', 'Drinks'],
      items: [
        { id: 'rs-1', title: 'Charred Artisan Flatbread', category: 'Starters', priceUsd: 11, rating: 4.9, reviews: 88, badge: 'Chef Pick', inStock: true, shortDesc: 'Wood-fired dough with roasted garlic oil and whipped herb ricotta.', fullDesc: 'Hand-stretched sourdough baked in our stone oven at 450°C and topped with seasonal herbs.', specs: 'Serves 2 · Vegetarian · Contains Gluten & Dairy', imageUrl: 'https://images.unsplash.com/photo-1541745537411-b8046dc6d66c?auto=format&fit=crop&w=900&q=80', fallbackBg: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)' },
        { id: 'rs-2', title: 'Flame-Grilled Signature Platter', category: 'Mains', priceUsd: 26, rating: 5.0, reviews: 164, badge: 'Bestseller', inStock: true, shortDesc: 'Ember-roasted skewers, saffron rice, and charred seasonal vegetables.', fullDesc: 'Our house signature cooked over hardwood charcoal with aromatic spices and tangy yogurt dip.', specs: 'Serves 1–2 · Gluten Free · Mild or Spicy', imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80', fallbackBg: 'linear-gradient(135deg, #ffedd5 0%, #fed7aa 100%)' },
        { id: 'rs-3', title: 'Creamy Truffle Mushroom Pasta', category: 'Mains', priceUsd: 19, rating: 4.8, reviews: 112, inStock: true, shortDesc: 'Fresh tagliatelle tossed with roasted wild mushrooms and parmesan.', fullDesc: 'Silky hand-cut pasta finished with aged Parmigiano-Reggiano, black pepper, and fresh thyme.', specs: 'Vegetarian · Freshly Made Daily', imageUrl: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=80', fallbackBg: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)' },
        { id: 'rs-4', title: 'Pistachio Cardamom Cake', category: 'Desserts', priceUsd: 10, rating: 4.9, reviews: 73, badge: 'New', inStock: true, shortDesc: 'Chilled sponge soaked in saffron milk with toasted pistachio crumble.', fullDesc: 'A delicate house dessert balancing warm cardamom notes with light whipped cream.', specs: 'Individual Slice · Contains Nuts & Dairy', imageUrl: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=900&q=80', fallbackBg: 'linear-gradient(135deg, #fef9c3 0%, #fde047 100%)' },
        { id: 'rs-5', title: 'Citrus Mint Sparkler', category: 'Drinks', priceUsd: 6, rating: 4.8, reviews: 59, inStock: true, shortDesc: 'Fresh pressed lime, garden mint, crushed ice, and sparkling soda.', fullDesc: 'Zero-proof botanical refresher crafted fresh to order.', specs: '350ml · Chilled · Vegan', imageUrl: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=80', fallbackBg: 'linear-gradient(135deg, #ecfdf5 0%, #a7f3d0 100%)' },
        { id: 'rs-6', title: 'Roasted Tomato Basil Soup', category: 'Starters', priceUsd: 9, rating: 4.7, reviews: 45, inStock: true, shortDesc: 'Velvety slow-roasted vine tomatoes served with toasted sourdough.', fullDesc: 'Comforting classic simmered with garlic confit and fresh sweet basil leaves.', specs: 'Served Hot · Vegetarian', imageUrl: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=900&q=80', fallbackBg: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)' },
      ],
      posts: commonPosts,
      reviews: commonReviews,
    };
  }

  if (typeId === 'portfolio' || typeId === 'business' || typeId === 'saas' || typeId === 'landing') {
    return {
      isStore: false,
      primaryLabel: 'Services',
      itemNoun: 'Package',
      ctaWord: 'Add to Inquiry',
      accentHex: '#2563EB',
      heroImage:
        typeId === 'saas'
          ? 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1600&q=80'
          : 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80',
      promoBanner: {
        kicker: typeId === 'saas' ? '14-Day Free Trial' : 'Ready to Scale?',
        title: typeId === 'saas' ? 'Launch Faster with Automated Insights' : 'Book a Free 20-Minute Strategy Call',
        subtitle: `Discover how ${brand} helps ambitious teams streamline operations, ship faster, and grow measurable revenue.`,
        cta: 'Get Started Today',
      },
      categories: ['All', 'Strategy', 'Engineering', 'Design', 'Growth'],
      items: [
        { id: 'ag-1', title: 'Custom Web Platform Build', category: 'Engineering', priceUsd: 2400, rating: 5.0, reviews: 42, badge: 'Popular', inStock: true, shortDesc: 'Fast, responsive WordPress or React web build engineered to convert.', fullDesc: 'Includes UX wireframes, responsive design system, CMS setup, technical SEO baseline, speed optimization, and launch QA.', specs: 'Timeline: 3–4 Weeks · Dedicated Lead Engineer · 30-Day Launch Support', imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80', fallbackBg: 'linear-gradient(135deg, #eff6ff 0%, #bfdbfe 100%)' },
        { id: 'ag-2', title: 'AI Workflow & Automation Suite', category: 'Engineering', priceUsd: 1850, rating: 4.9, reviews: 31, badge: 'New', inStock: true, shortDesc: 'Automate client intake, quoting, lead routing, and reporting via AI.', fullDesc: 'End-to-end prompt architecture, API integration, validation schemas, and reliability guardrails connected to your tools.', specs: 'Timeline: 2–3 Weeks · Structured Outputs · Documentation Included', imageUrl: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=900&q=80', fallbackBg: 'linear-gradient(135deg, #eef2ff 0%, #c7d2fe 100%)' },
        { id: 'ag-3', title: 'Brand Identity & UI/UX System', category: 'Design', priceUsd: 1400, rating: 4.9, reviews: 56, inStock: true, shortDesc: 'Cohesive typography, color palette, component kit, and Figma prototypes.', fullDesc: 'Modern visual design tailored to differentiate your brand across marketing sites, decks, and product interfaces.', specs: 'Deliverables: Figma Kit, Style Guide, Responsive Mockups', imageUrl: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=900&q=80', fallbackBg: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)' },
        { id: 'ag-4', title: 'Conversion & Technical SEO Audit', category: 'Growth', priceUsd: 750, rating: 4.8, reviews: 48, inStock: true, shortDesc: 'Core Web Vitals fixes, schema markup, and prioritized growth roadmap.', fullDesc: 'Detailed site audit pinpointing speed bottlenecks, crawl errors, and landing page conversion opportunities.', specs: 'Timeline: 7 Days · Actionable PDF Report & Live Walkthrough', imageUrl: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=900&q=80', fallbackBg: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)' },
        { id: 'ag-5', title: 'Product Discovery & Roadmapping', category: 'Strategy', priceUsd: 950, rating: 4.9, reviews: 27, inStock: true, shortDesc: 'User flows, MVP scoping, milestone planning, and risk breakdown.', fullDesc: 'Align stakeholders around a realistic technical scope and transparent cost breakdown before writing code.', specs: 'Timeline: 5 Days · Architecture Spec & Milestone Estimate', imageUrl: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=900&q=80', fallbackBg: 'linear-gradient(135deg, #f1f5f9 0%, #cbd5e1 100%)' },
        { id: 'ag-6', title: 'Ongoing Care & Growth Retainer', category: 'Growth', priceUsd: 490, rating: 4.9, reviews: 63, badge: 'Monthly', inStock: true, shortDesc: 'Priority updates, uptime monitoring, backups, and monthly optimization.', fullDesc: 'Peace of mind for growing teams needing reliable security patching, content updates, and iterative A/B improvements.', specs: 'Billed Monthly · 12h Priority Support · Cancel Anytime', imageUrl: 'https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=900&q=80', fallbackBg: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)' },
      ],
      posts: commonPosts,
      reviews: commonReviews,
    };
  }

  // Healthcare, Real Estate, LMS, Booking, Blog, News, Community, Wiki, Membership, Nonprofit, Event
  const accent =
    typeId === 'healthcare' || typeId === 'booking'
      ? '#0F766E'
      : typeId === 'realestate'
      ? '#1E3A8A'
      : typeId === 'nonprofit'
      ? '#059669'
      : '#2563EB';

  const heroMap: Partial<Record<WebsiteTypeId, string>> = {
    healthcare: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1600&q=80',
    realestate: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=80',
    lms: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1600&q=80',
    event: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1600&q=80',
    nonprofit: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1600&q=80',
  };

  return {
    isStore: true,
    primaryLabel: typeId === 'realestate' ? 'Listings' : typeId === 'lms' ? 'Courses' : 'Services',
    itemNoun: typeId === 'realestate' ? 'Property' : typeId === 'lms' ? 'Course' : 'Option',
    ctaWord: typeId === 'nonprofit' ? 'Donate' : typeId === 'event' ? 'Get Ticket' : 'Add to Cart',
    accentHex: accent,
    heroImage: heroMap[typeId] || 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1600&q=80',
    promoBanner: {
      kicker: 'Featured Highlight',
      title: `Explore Everything ${brand} Has to Offer`,
      subtitle: 'Clear pricing, responsive booking and browsing, and dedicated support tailored to your goals.',
      cta: 'Explore Options',
    },
    categories: ['All', 'Featured', 'Popular', 'Standard', 'Premium'],
    items: [
      { id: 'gn-1', title: `Core ${brand} Offering`, category: 'Featured', priceUsd: 49, rating: 4.9, reviews: 84, badge: 'Popular', inStock: true, shortDesc: 'Our most-requested option delivering immediate value and fast access.', fullDesc: `Designed specifically around the needs of ${brand} customers with seamless onboarding and clear transparent pricing.`, specs: 'Instant Access · Flexible Terms · Dedicated Support', imageUrl: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=900&q=80', fallbackBg: 'linear-gradient(135deg, #f1f5f9 0%, #dbeafe 100%)' },
      { id: 'gn-2', title: `Plus ${brand} Package`, category: 'Popular', priceUsd: 99, rating: 4.8, reviews: 62, badge: 'Best Value', inStock: true, shortDesc: 'Expanded features with priority assistance and bonus resources.', fullDesc: 'Ideal for returning visitors and teams seeking enhanced flexibility, guidance, and faster turnaround.', specs: 'Priority Support · Full Access · Satisfaction Guarantee', imageUrl: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=80', fallbackBg: 'linear-gradient(135deg, #eff6ff 0%, #cbd5e1 100%)' },
      { id: 'gn-3', title: `Starter ${brand} Session`, category: 'Standard', priceUsd: 29, rating: 4.7, reviews: 41, inStock: true, shortDesc: 'Lightweight introductory option with zero long-term commitment.', fullDesc: 'A simple, approachable starting point to experience quality firsthand.', specs: 'No Commitment · Instant Confirmation', imageUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80', fallbackBg: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)' },
      { id: 'gn-4', title: `Premium ${brand} Suite`, category: 'Premium', priceUsd: 179, rating: 5.0, reviews: 39, badge: 'Premium', inStock: true, shortDesc: 'Full-service flagship package with personalized concierge support.', fullDesc: 'Our highest level of attention and customization for demanding projects and milestones.', specs: '1-on-1 Dedicated Advisor · Complete Coverage', imageUrl: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=900&q=80', fallbackBg: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)' },
    ],
    posts: commonPosts,
    reviews: commonReviews,
  };
}
