import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react';
import {
  ShoppingBag,
  X,
  Plus,
  Minus,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Phone,
  Clock,
  ArrowUpRight,
  ArrowUp,
  Check,
  Utensils,
  Menu as MenuIcon,
} from 'lucide-react';
import {
  parseBrandParams,
  calculateCartTotalItems,
  calculateCartSubtotal,
  formatWhatsAppCartUrl,
  validateReservationInput,
  formatWhatsAppReservationUrl,
  filterDishesByCategory,
  type Dish,
  type CartItem,
} from './utils/cafeLogic';

const CATEGORIES = [
  'All favourites',
  'Chinese & Asian',
  'Italian',
  'Pizza',
  'Burgers',
  'Sandwiches & Wraps',
  'Starters & Sides',
  'Desserts',
  'Beverages',
];

const DISHES: Dish[] = [
  {
    id: 'dragon-fire-noodles',
    name: 'Dragon Fire Noodles',
    category: 'Chinese & Asian',
    price: 425,
    isVeg: true,
    spiceLevel: 'Fiery',
    isBestseller: true,
    signatureIndex: '01 / OUR SIGNATURES',
    shortDesc:
      'Wok-charred hand-pulled noodles tossed in house bird’s eye chilli oil, toasted sesame, and charred scallions.',
    ingredients: [
      'Hand-pulled wheat noodles',
      'Bird’s eye chilli oil',
      'Charred scallions',
      'Toasted white sesame',
      'Aged black vinegar',
      'Crispy garlic',
    ],
    image:
      'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=1000&q=85',
  },
  {
    id: 'sesame-chilli-paneer',
    name: 'Sesame Chilli Paneer',
    category: 'Starters & Sides',
    price: 445,
    isVeg: true,
    spiceLevel: 'Medium',
    isBestseller: true,
    shortDesc:
      'Crisp artisan cottage cheese glazed in smoky soy-ginger reduction with roasted sesame seeds and bell peppers.',
    ingredients: [
      'Artisan malai paneer',
      'Smoky soy glaze',
      'Fresh ginger juliennes',
      'Toasted sesame',
      'Scallion greens',
    ],
    image:
      'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=1000&q=85',
  },
  {
    id: 'truffle-alfredo-pasta',
    name: 'Truffle Alfredo Pasta',
    category: 'Italian',
    price: 595,
    isVeg: true,
    spiceLevel: 'Mild',
    isBestseller: true,
    signatureIndex: '02 / OUR SIGNATURES',
    shortDesc:
      'Artisanal fettuccine ribboned in 24-month aged Parmigiano-Reggiano cream and shaved Umbrian black truffle.',
    ingredients: [
      'Handmade fettuccine',
      'Black summer truffle paste',
      '24-month Parmigiano-Reggiano',
      'Cultured butter',
      'Cracked tellicherry pepper',
    ],
    image:
      'https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?auto=format&fit=crop&w=1000&q=85',
  },
  {
    id: 'burrata-margherita-pizza',
    name: 'Burrata Margherita Pizza',
    category: 'Pizza',
    price: 645,
    isVeg: true,
    spiceLevel: 'Mild',
    isBestseller: true,
    shortDesc:
      '72-hour fermented sourdough blistered in wood fire, crowned with San Marzano tomatoes and creamy whole burrata.',
    ingredients: [
      '72-hr sourdough crust',
      'San Marzano D.O.P. tomatoes',
      'Fresh creamy burrata',
      'Sweet Genovese basil',
      'Extra virgin olive oil',
    ],
    image:
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1000&q=85',
  },
  {
    id: 'signature-gourmet-burger',
    name: 'Signature Gourmet Burger',
    category: 'Burgers',
    price: 545,
    isVeg: false,
    spiceLevel: 'Medium',
    isBestseller: true,
    signatureIndex: '03 / OUR SIGNATURES',
    shortDesc:
      'Double-seared gourmet patty layered with truffle aioli, 18-month aged cheddar, and balsamic caramelized onions on buttered brioche.',
    ingredients: [
      'Toasted artisan brioche',
      'Char-grilled gourmet patty',
      'Aged white cheddar',
      'Balsamic caramelized onions',
      'House truffle aioli',
      'Wild rocket',
    ],
    image:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1000&q=85',
  },
  {
    id: 'tandoori-chicken-wrap',
    name: 'Tandoori Chicken Wrap',
    category: 'Sandwiches & Wraps',
    price: 445,
    isVeg: false,
    spiceLevel: 'Medium',
    isBestseller: true,
    shortDesc:
      'Charcoal-smoked tandoori morsels wrapped in flaky roomali flatbread with mint-coriander chutney and pickled shallots.',
    ingredients: [
      'Smoked tandoori chicken',
      'Flaky roomali wrap',
      'House mint yogurt',
      'Pickled red shallots',
      'Crisp romaine',
    ],
    image:
      'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=1000&q=85',
  },
  {
    id: 'dark-chocolate-fondant',
    name: 'Dark Chocolate Fondant',
    category: 'Desserts',
    price: 345,
    isVeg: true,
    spiceLevel: 'Mild',
    isBestseller: true,
    shortDesc:
      'Warm 70% single-origin dark chocolate lava cake with a molten center, served alongside Madagascar vanilla bean gelato.',
    ingredients: [
      '70% Belgian dark couverture',
      'Madagascar bourbon vanilla gelato',
      'Cocoa nib tuile',
      'Maldon sea salt flakes',
    ],
    image:
      'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1000&q=85',
  },
  {
    id: 'orange-espresso-tonic',
    name: 'Orange Espresso Tonic',
    category: 'Beverages',
    price: 295,
    isVeg: true,
    spiceLevel: 'Mild',
    isBestseller: true,
    shortDesc:
      'Double-shot single-estate Arabica espresso layered over botanical Indian tonic water, fresh Valencia orange zest, and rosemary.',
    ingredients: [
      '100% Arabica double espresso',
      'Artisanal quinine tonic',
      'Fresh Valencia orange infusion',
      'Torched rosemary sprig',
    ],
    image:
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1000&q=85',
  },
];

const CATEGORY_CARDS = [
  {
    num: '01',
    name: 'Chinese & Asian',
    subtitle: 'Wok-fired aromatics & hand-pulled classics',
    image:
      'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=80',
  },
  {
    num: '02',
    name: 'Italian',
    subtitle: 'Handmade pasta & slow-simmered sauces',
    image:
      'https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?auto=format&fit=crop&w=800&q=80',
  },
  {
    num: '03',
    name: 'Pizza',
    subtitle: '72-hour sourdough & blistered artisan crusts',
    image:
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80',
  },
  {
    num: '04',
    name: 'Burgers',
    subtitle: 'Buttered brioche & gourmet house blends',
    image:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
  },
  {
    num: '05',
    name: 'Sandwiches & Wraps',
    subtitle: 'Charcoal-grilled fillings & artisanal breads',
    image:
      'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80',
  },
  {
    num: '06',
    name: 'Starters & Sides',
    subtitle: 'Small plates built for unhurried sharing',
    image:
      'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80',
  },
  {
    num: '07',
    name: 'Desserts',
    subtitle: 'Single-origin chocolate & patisserie craft',
    image:
      'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80',
  },
  {
    num: '08',
    name: 'Beverages',
    subtitle: 'Specialty coffee, botanical tonics & elixirs',
    image:
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
  },
];

const CRAFT_ACCORDION = [
  {
    id: 'craft-1',
    title: 'The care behind the craft',
    content:
      'Every morning begins four hours before our doors open. From 72-hour cold-fermented sourdough bases to house-infused bird’s eye chilli oils and freshly ground single-estate coffee beans, we refuse shortcuts so every plate arrives with unmistakable depth.',
  },
  {
    id: 'craft-2',
    title: 'Sourced with intention, plated with poise',
    content:
      'We partner with boutique farms and artisanal producers for our burrata, couverture chocolate, and seasonal produce—bringing global culinary discipline to warm, unhurried neighbourhood hospitality.',
  },
  {
    id: 'craft-3',
    title: 'An atmosphere designed to linger',
    content:
      'Warm walnut timber, soft amber illumination, and curated acoustics ensure that whether you arrive for a quiet afternoon espresso or a celebratory dinner, time slows down the moment you take your seat.',
  },
];

const INTERIOR_GALLERY = [
  {
    index: '01 / THE DINING ROOM',
    title: 'Warm Walnut & Soft Amber Glow',
    desc: 'Intimate table spacing designed for conversation that flows effortlessly into the evening.',
    image:
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=85',
    span: 'md:col-span-7',
  },
  {
    index: '02 / THE LITTLE DETAILS',
    title: 'Tactile Stoneware & Brass',
    desc: 'Hand-thrown ceramic plates, linen napkins, and custom table lamps at every setting.',
    image:
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=85',
    span: 'md:col-span-5',
  },
  {
    index: '03 / AN EVENING, UNHURRIED',
    title: 'Candlelit Alchemy',
    desc: 'As dusk settles, the room transforms into a sanctuary of shadow, music, and aroma.',
    image:
      'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=900&q=85',
    span: 'md:col-span-5',
  },
  {
    index: '04 / YOUR QUIET CORNER',
    title: 'Velvet Banquettes & Bookshelves',
    desc: 'A secluded nook for solitary thinkers, slow mornings, and unhurried afternoons.',
    image:
      'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1000&q=85',
    span: 'md:col-span-7',
  },
];

const LIFESTYLE_MOMENTS = [
  {
    num: '01',
    caption: 'Friends sharing wood-fired plates and laughter across the walnut table',
    image:
      'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=800&q=80',
  },
  {
    num: '02',
    caption: 'Candlelit date nights over handmade Truffle Alfredo and botanical tonics',
    image:
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
  },
  {
    num: '03',
    caption: 'A flickering birthday candle atop our molten Dark Chocolate Fondant',
    image:
      'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80',
  },
  {
    num: '04',
    caption: 'Golden hour window chats over single-origin pour-overs and lattes',
    image:
      'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80',
  },
  {
    num: '05',
    caption: 'The theatrical sizzle of wok-fired Dragon Fire Noodles arriving table-side',
    image:
      'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=800&q=80',
  },
  {
    num: '06',
    caption: 'Unhurried Sunday family brunches with warm sourdough and cold-pressed elixirs',
    image:
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&q=80',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'The Truffle Alfredo Pasta and Orange Espresso Tonic rival the finest bistros I have visited in Milan. The lighting, the music, and the warmth of the staff turn dinner into an occasion.',
    author: 'Aarav Mehta',
    role: 'Architect & Culinary Enthusiast',
    dish: 'Truffle Alfredo Pasta',
  },
  {
    quote:
      'We celebrated our anniversary here last Friday. They had our corner table ready with candlelight, and the Dragon Fire Noodles had the most extraordinary smoky wok hei flavour.',
    author: 'Priya & Rohan Sen',
    role: 'Regular Guests',
    dish: 'Dragon Fire Noodles',
  },
  {
    quote:
      'Rarely do you find a space that works equally well for a focused afternoon coffee meeting and a lively evening gathering with friends. The Burrata Margherita is non-negotiable.',
    author: 'Siddharth Mohanty',
    role: 'Creative Director',
    dish: 'Burrata Margherita Pizza',
  },
  {
    quote:
      'Every detail feels intentional—from the weight of the stoneware plates to the molten center of the Dark Chocolate Fondant. Easily the most refined dining room in the city.',
    author: 'Ananya Deshmukh',
    role: 'Food Stylist',
    dish: 'Dark Chocolate Fondant',
  },
  {
    quote:
      'The Signature Gourmet Burger is a masterclass in balance. Crispy edges, soft buttered brioche, and truffle aioli that lingers without overpowering.',
    author: 'Vikramaditya Das',
    role: 'Hospitality Consultant',
    dish: 'Signature Gourmet Burger',
  },
  {
    quote:
      'Ordering ahead via their WhatsApp concierge and reserving our family table took thirty seconds. When we arrived, we were greeted by name with warm towels.',
    author: 'Dr. Meera Patnaik',
    role: 'Weekend Diner',
    dish: 'Sesame Chilli Paneer',
  },
];

const OCCASIONS = [
  {
    id: 'Date nights',
    label: 'Date nights',
    desc: 'Intimate corner seating, low amber candlelight & signature sharing courses.',
    prefill:
      'Occasion: Date Night — Requesting an intimate candlelit corner table for two.',
  },
  {
    id: 'Birthdays',
    label: 'Birthdays',
    desc: 'Celebratory table styling, custom dessert plating with candle & group service.',
    prefill:
      'Occasion: Birthday Celebration — Requesting celebratory table setup and a birthday candle on our dessert.',
  },
  {
    id: 'Friends gatherings',
    label: 'Friends gatherings',
    desc: 'Generous communal tables crafted for sharing pizzas, small plates & pitchers.',
    prefill:
      'Occasion: Friends Gathering — Requesting a lively central table suitable for sharing multiple plates.',
  },
  {
    id: 'Family dining',
    label: 'Family dining',
    desc: 'Comfortable banquette seating, attentive multi-course pacing & warm hospitality.',
    prefill:
      'Occasion: Family Dining — Requesting comfortable family seating with accessible space.',
  },
  {
    id: 'Casual business meetings',
    label: 'Casual business meetings',
    desc: 'Quiet acoustic zones, power access & specialty coffee service.',
    prefill:
      'Occasion: Casual Business Meeting — Requesting a quiet table suitable for conversation.',
  },
];

const TIME_SLOTS = [
  '12:00 PM',
  '12:30 PM',
  '01:00 PM',
  '01:30 PM',
  '02:00 PM',
  '02:30 PM',
  '03:00 PM',
  '03:30 PM',
  '04:00 PM',
  '04:30 PM',
  '05:00 PM',
  '05:30 PM',
  '06:00 PM',
  '06:30 PM',
  '07:00 PM',
  '07:30 PM',
  '08:00 PM',
  '08:30 PM',
  '09:00 PM',
  '09:30 PM',
  '10:00 PM',
];

function ResilientImage({
  src,
  alt,
  className = '',
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#231E18] via-[#171411] to-[#0E0C0A] text-[#D4A359] p-6 text-center ${className}`}
      >
        <Utensils className="w-8 h-8 mb-2 opacity-75" />
        <span className="font-serif-editorial text-sm text-[#F5F0E8]/90">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

function ParallaxPicture({
  src,
  alt,
  offset = 36,
  containerClassName = '',
  imageClassName = '',
}: {
  src: string;
  alt: string;
  offset?: number;
  containerClassName?: string;
  imageClassName?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${containerClassName}`}>
      <motion.div
        style={{ y }}
        className="w-full h-[118%] -top-[9%] relative will-change-transform"
      >
        <ResilientImage
          src={src}
          alt={alt}
          className={`w-full h-full object-cover ${imageClassName}`}
        />
      </motion.div>
    </div>
  );
}

export default function App() {
  // Dynamic URL Personalization
  const brandConfig = useMemo(
    () => parseBrandParams(typeof window !== 'undefined' ? window.location.search : ''),
    []
  );

  useEffect(() => {
    document.title = `${brandConfig.name} — ${brandConfig.city} | Editorial Luxury Cafe & Dining`;
  }, [brandConfig]);

  // State
  const [cart, setCart] = useState<CartItem[]>([{ dish: DISHES[0], quantity: 1 }]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All favourites');
  const [selectedDish, setSelectedDish] = useState<Dish | null>(null);
  const [addedDishId, setAddedDishId] = useState<string | null>(null);
  const [openAccordion, setOpenAccordion] = useState<string>('craft-1');
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [selectedOccasion, setSelectedOccasion] = useState<string>('Date nights');

  // Tomorrow's date in YYYY-MM-DD
  const tomorrowStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  }, []);

  // Reservation Form State
  const [resName, setResName] = useState('');
  const [resMobile, setResMobile] = useState('');
  const [resDate, setResDate] = useState(tomorrowStr);
  const [resTime, setResTime] = useState('07:30 PM');
  const [resGuests, setResGuests] = useState('2 Guests');
  const [resNotes, setResNotes] = useState(OCCASIONS[0].prefill);
  const [resError, setResError] = useState('');
  const [resSuccessUrl, setResSuccessUrl] = useState('');

  // Cart Helpers
  const addToCart = (dish: Dish) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.dish.id === dish.id);
      if (existing) {
        return prev.map((item) =>
          item.dish.id === dish.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { dish, quantity: 1 }];
    });
    setAddedDishId(dish.id);
    setTimeout(() => setAddedDishId(null), 1400);
  };

  const updateQuantity = (dishId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.dish.id === dishId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const totalItems = useMemo(() => calculateCartTotalItems(cart), [cart]);
  const subtotal = useMemo(() => calculateCartSubtotal(cart), [cart]);
  const whatsappCartUrl = useMemo(
    () => formatWhatsAppCartUrl(cart, brandConfig),
    [cart, brandConfig]
  );

  // Filtered dishes for Section 03
  const filteredDishes = useMemo(
    () => filterDishesByCategory(DISHES, activeCategory),
    [activeCategory]
  );

  // Signatures for Section 02
  const signatureDishes = useMemo(
    () => DISHES.filter((d) => Boolean(d.signatureIndex)),
    []
  );

  // Handlers for cross-section interactions
  const handleCategoryCardClick = (catName: string) => {
    setActiveCategory(catName);
    const el = document.getElementById('menu');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOccasionClick = (occ: (typeof OCCASIONS)[0]) => {
    setSelectedOccasion(occ.id);
    setResNotes(occ.prefill);
    const el = document.getElementById('reservations');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleReservationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErr = validateReservationInput({
      fullName: resName,
      mobile: resMobile,
      date: resDate,
      timeSlot: resTime,
      guests: resGuests,
      specialRequest: resNotes,
    });
    if (validationErr) {
      setResError(validationErr);
      setResSuccessUrl('');
      return;
    }
    setResError('');
    const waUrl = formatWhatsAppReservationUrl(
      {
        fullName: resName,
        mobile: resMobile,
        date: resDate,
        timeSlot: resTime,
        guests: resGuests,
        specialRequest: resNotes,
      },
      brandConfig
    );
    setResSuccessUrl(waUrl);
  };

  return (
    <div className="min-h-screen bg-[#0E0C0A] text-[#F5F0E8] selection:bg-[#D4A359] selection:text-[#0E0C0A]">
      {/* 1. STICKY GLASS NAVBAR */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-[#0E0C0A]/85 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
          {/* Left: Brand & City */}
          <a href="#home" className="group flex flex-col shrink-0">
            <span className="font-serif-editorial text-xl sm:text-2xl tracking-wider text-[#F5F0E8] group-hover:text-[#D4A359] transition-colors">
              {brandConfig.name}
            </span>
            <span className="text-[11px] tracking-[0.22em] uppercase text-[#D4A359]/90">
              {brandConfig.city}
            </span>
          </a>

          {/* Center Navigation */}
          <nav className="hidden lg:flex items-center gap-8 text-sm text-[#F5F0E8]/80">
            {[
              { label: 'Home', href: '#home' },
              { label: 'About', href: '#about' },
              { label: 'Menu', href: '#menu' },
              { label: 'Gallery', href: '#gallery' },
              { label: 'Reservations', href: '#reservations' },
              { label: 'Contact', href: '#contact' },
            ].map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="hover:text-[#D4A359] transition-colors py-1 whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right: Cart & Primary CTA */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Open Order Cart (${totalItems} items)`}
              className="relative p-2.5 rounded-full border border-white/15 bg-[#171411] hover:border-[#D4A359] transition-colors"
            >
              <ShoppingBag className="w-5 h-5 text-[#F5F0E8]" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#D4A359] text-[#0E0C0A] text-xs font-bold flex items-center justify-center tabular-nums">
                  {totalItems}
                </span>
              )}
            </button>

            <a
              href="#reservations"
              className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#D4A359] text-[#0E0C0A] text-xs font-semibold uppercase tracking-widest hover:bg-[#e3b56b] transition-colors whitespace-nowrap"
            >
              Reserve a Table
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Menu"
              className="lg:hidden p-2.5 rounded-full border border-white/15 text-[#F5F0E8]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Dropdown */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="lg:hidden bg-[#171411] border-b border-white/10 px-6 py-6 space-y-4"
            >
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  { label: 'Home', href: '#home' },
                  { label: 'About', href: '#about' },
                  { label: 'Menu', href: '#menu' },
                  { label: 'Gallery', href: '#gallery' },
                  { label: 'Reservations', href: '#reservations' },
                  { label: 'Contact', href: '#contact' },
                ].map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2 text-[#F5F0E8]/90 hover:text-[#D4A359]"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
              <a
                href="#reservations"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full text-center py-3 rounded-full bg-[#D4A359] text-[#0E0C0A] text-xs font-semibold uppercase tracking-widest"
              >
                Reserve a Table
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main>
        {/* 2. CINEMATIC FULL-BLEED HERO SECTION */}
        <section
          id="home"
          className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden"
        >
          <div className="absolute inset-0 z-0">
            <motion.div
              initial={{ scale: 1.14, opacity: 0.4 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1] }}
              className="w-full h-full"
            >
              <ParallaxPicture
                src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=2000&q=85"
                alt={`${brandConfig.name} Dining Room`}
                offset={55}
                containerClassName="w-full h-full"
                imageClassName="scale-105"
              />
            </motion.div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#0E0C0A] via-[#0E0C0A]/70 to-[#0E0C0A]/50" />

            {/* Subtle Ambient Warm Gold Aura */}
            <motion.div
              animate={{
                opacity: [0.18, 0.32, 0.18],
                scale: [1, 1.12, 1],
              }}
              transition={{
                duration: 7,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[340px] rounded-full bg-[#D4A359]/20 blur-[120px]"
            />
          </div>

          <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center py-24">
            {/* Micro-Label Reveal with Animated Hairline */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="inline-flex items-center gap-4 mb-7"
            >
              <motion.span
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="hidden sm:block w-10 h-px bg-[#D4A359]/60 origin-right"
              />
              <p className="text-xs sm:text-sm uppercase tracking-[0.3em] text-[#D4A359]">
                WELCOME TO {brandConfig.name} · {brandConfig.city}
              </p>
              <motion.span
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="hidden sm:block w-10 h-px bg-[#D4A359]/60 origin-left"
              />
            </motion.div>

            {/* Staggered Word-by-Word Editorial Headline Reveal */}
            <h1 className="font-serif-editorial text-4xl sm:text-6xl lg:text-7xl leading-[1.1] tracking-tight text-[#F5F0E8] mb-7">
              {['Where', 'Every', 'Bite', 'Becomes', 'a'].map((word, index) => (
                <motion.span
                  key={word}
                  initial={{ opacity: 0, y: 32 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.75,
                    delay: 0.15 + index * 0.09,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="inline-block mr-[0.26em]"
                >
                  {word}
                </motion.span>
              ))}
              <motion.em
                initial={{ opacity: 0, y: 32, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: 0.9,
                  delay: 0.65,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="inline-block italic text-[#D4A359] font-normal relative"
              >
                Memory.
                <motion.span
                  initial={{ scaleX: 0, opacity: 0 }}
                  animate={{ scaleX: 1, opacity: 1 }}
                  transition={{ duration: 0.9, delay: 1.05, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute -bottom-1.5 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#D4A359]/80 to-transparent origin-left"
                />
              </motion.em>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-2xl mx-auto text-base sm:text-lg text-[#F5F0E8]/80 font-light leading-relaxed mb-11"
            >
              Bold flavours. Beautiful moments. An extraordinary dining experience crafted in the
              heart of {brandConfig.city}.
            </motion.p>

            {/* Dual CTAs with Spring Micro-Interactions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <motion.a
                href="#menu"
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                className="w-full sm:w-auto px-8 py-4 rounded-full bg-[#D4A359] text-[#0E0C0A] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#e3b56b] shadow-lg shadow-[#D4A359]/15 transition-colors"
              >
                Explore Our Menu
              </motion.a>
              <motion.a
                href="#reservations"
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                className="w-full sm:w-auto px-8 py-4 rounded-full border border-[#F5F0E8]/30 bg-white/5 backdrop-blur-sm text-[#F5F0E8] text-xs font-semibold uppercase tracking-[0.2em] hover:border-[#D4A359] hover:text-[#D4A359] transition-colors"
              >
                Reserve Your Table
              </motion.a>
            </motion.div>

            {/* Animated Scroll to Discover Cue */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 1.2 }}
              className="mt-20"
            >
              <a
                href="#about"
                className="inline-flex flex-col items-center gap-3 text-xs uppercase tracking-[0.25em] text-[#F5F0E8]/55 hover:text-[#D4A359] transition-colors"
              >
                <motion.span
                  animate={{ y: [0, 4, 0] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                >
                  Scroll to discover
                </motion.span>
                <span className="relative w-px h-12 bg-white/15 overflow-hidden">
                  <motion.span
                    animate={{ y: ['-100%', '100%'] }}
                    transition={{
                      duration: 1.8,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="absolute inset-0 w-full h-full bg-gradient-to-b from-transparent via-[#D4A359] to-transparent"
                  />
                </span>
              </a>
            </motion.div>
          </div>
        </section>

        {/* 3. SECTION 01 — THE ART OF DINING */}
        <section id="about" className="py-24 sm:py-32 bg-[#0E0C0A] border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="lg:col-span-5 space-y-6"
              >
                <div className="text-xs uppercase tracking-[0.25em] text-[#D4A359]">
                  01 / THE ART OF DINING
                </div>
                <h2 className="font-serif-editorial text-3xl sm:text-5xl leading-tight text-[#F5F0E8]">
                  Not Just a Cafe.{' '}
                  <em className="italic text-[#D4A359] font-normal">A Feeling.</em>
                </h2>
                <p className="text-lg font-serif-editorial italic text-[#F5F0E8]/90">
                  “More than coffee. More than food. An experience, beautifully shared.”
                </p>
                <p className="text-sm sm:text-base text-[#F5F0E8]/70 leading-relaxed">
                  Born in {brandConfig.city}, {brandConfig.name} was envisioned as an editorial
                  sanctuary where culinary craft meets unhurried conversation. Whether you gather
                  over wok-charred signatures, hand-rolled pasta, or a single-origin espresso tonic,
                  every table is set to honour the company you keep.
                </p>
                <div className="pt-2">
                  <a
                    href="#craft"
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#D4A359] border-b border-[#D4A359]/40 pb-1.5 hover:border-[#D4A359]"
                  >
                    <span>Our Story</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              </motion.div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-[#171411]"
                >
                  <ParallaxPicture
                    src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=900&q=85"
                    alt="Warm interior mood"
                    offset={28}
                    containerClassName="w-full h-80 sm:h-96"
                    imageClassName="hover:scale-105 transition-transform duration-700"
                  />
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 36 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.15 }}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-[#171411] sm:mt-12"
                >
                  <ParallaxPicture
                    src="https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=900&q=85"
                    alt="Social dining moment"
                    offset={34}
                    containerClassName="w-full h-80 sm:h-96"
                    imageClassName="hover:scale-105 transition-transform duration-700"
                  />
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. SECTION 02 — THE SIGNATURES */}
        <section className="py-24 sm:py-32 bg-[#171411] border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6 pb-8 border-b border-white/10">
              <div>
                <motion.div
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  className="inline-flex items-center gap-3 mb-3"
                >
                  <span className="w-8 h-px bg-[#D4A359]" />
                  <p className="text-xs uppercase tracking-[0.28em] text-[#D4A359]">
                    02 / THE SIGNATURES · CHEF’S TRILOGY
                  </p>
                </motion.div>
                <h2 className="font-serif-editorial text-4xl sm:text-6xl text-[#F5F0E8] leading-[1.08]">
                  {['Made', 'to'].map((word, idx) => (
                    <motion.span
                      key={word}
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.65, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                      className="inline-block mr-[0.25em]"
                    >
                      {word}
                    </motion.span>
                  ))}
                  <motion.em
                    initial={{ opacity: 0, y: 24, scale: 0.96 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.75, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="inline-block italic text-[#D4A359] font-normal relative"
                  >
                    Crave.
                    <motion.span
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, delay: 0.45 }}
                      className="absolute -bottom-1 left-0 right-0 h-px bg-[#D4A359]/60 origin-left"
                    />
                  </motion.em>
                </h2>
              </div>
              <p className="text-sm text-[#F5F0E8]/70 max-w-md leading-relaxed">
                Three defining plates from our kitchen—each balancing bold technique, heirloom
                ingredients, and unforgettable flavour.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {signatureDishes.map((dish, idx) => (
                <motion.div
                  key={dish.id}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.12, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  whileHover={{ y: -8 }}
                  className="group rounded-2xl bg-[#0E0C0A] border border-white/10 overflow-hidden flex flex-col justify-between hover:border-[#D4A359]/60 transition-all duration-300 shadow-lg"
                >
                  <div>
                    <div className="relative h-64 overflow-hidden">
                      <ResilientImage
                        src={dish.image}
                        alt={dish.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0E0C0A] via-[#0E0C0A]/25 to-transparent" />
                      <span className="absolute top-4 left-4 text-[11px] uppercase tracking-[0.2em] text-[#D4A359] bg-[#0E0C0A]/85 backdrop-blur-md px-3.5 py-1 rounded-full border border-white/10">
                        {dish.signatureIndex}
                      </span>
                      <span className="absolute bottom-3 right-5 font-serif-editorial italic text-3xl text-[#D4A359]/85">
                        0{idx + 1}
                      </span>
                    </div>

                    <div className="p-6 sm:p-7">
                      <div className="text-[11px] uppercase tracking-[0.2em] text-[#D4A359]/90 mb-2 flex items-center gap-2">
                        <span>{dish.category}</span>
                        <span>·</span>
                        <span className="font-serif-editorial italic capitalize text-[#F5F0E8]/70">
                          {dish.spiceLevel} Spice
                        </span>
                      </div>

                      <div className="flex items-baseline justify-between gap-2 mb-2.5">
                        <h3 className="font-serif-editorial text-2xl sm:text-[26px] text-[#F5F0E8] group-hover:text-[#D4A359] transition-colors leading-snug">
                          {dish.name}
                        </h3>
                        <span className="flex-1 border-b border-dotted border-white/20 mx-1.5 mb-1.5" />
                        <span className="font-serif-editorial text-2xl text-[#D4A359] tabular-nums shrink-0">
                          ₹{dish.price}
                        </span>
                      </div>

                      <div className="w-10 group-hover:w-full h-px bg-[#D4A359]/45 transition-all duration-500 mb-3.5" />

                      <p className="text-sm text-[#F5F0E8]/70 line-clamp-2 leading-relaxed mb-3">
                        {dish.shortDesc}
                      </p>

                      <p className="font-serif-editorial italic text-xs text-[#D4A359]/80 truncate">
                        Tasting notes: {dish.ingredients.slice(0, 3).join(' · ')}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 sm:px-7 sm:pb-7 pt-2 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedDish(dish)}
                      className="flex-1 py-3 px-4 rounded-xl border border-white/15 text-xs uppercase tracking-widest text-[#F5F0E8] hover:border-[#D4A359] hover:text-[#D4A359] transition-colors"
                    >
                      Discover the Dish
                    </button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => addToCart(dish)}
                      aria-label={`Add ${dish.name} to cart`}
                      className="p-3 rounded-xl bg-[#D4A359] text-[#0E0C0A] hover:bg-[#e3b56b] transition-colors"
                    >
                      {addedDishId === dish.id ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Plus className="w-4 h-4" />
                      )}
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. SECTION 03 — THE CROWD FAVOURITES (LIGHT IVORY CONTRAST SURFACE) */}
        <section id="menu" className="py-24 sm:py-32 bg-[#F5F0E8] text-[#0E0C0A] relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Editorial Menu Header with Staggered Word & Line Reveal */}
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6 pb-8 border-b border-[#0E0C0A]/10">
              <div>
                <motion.div
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                  className="inline-flex items-center gap-3 mb-3"
                >
                  <span className="w-8 h-px bg-[#8C6229]" />
                  <p className="text-xs uppercase tracking-[0.28em] text-[#8C6229] font-semibold">
                    03 / THE CROWD FAVOURITES · CURATED MENU
                  </p>
                </motion.div>

                <h2 className="font-serif-editorial text-4xl sm:text-6xl text-[#0E0C0A] leading-[1.08] tracking-tight">
                  {['Your', 'Next', 'Favourite'].map((word, idx) => (
                    <motion.span
                      key={word}
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 0.65,
                        delay: idx * 0.08,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="inline-block mr-[0.25em]"
                    >
                      {word}
                    </motion.span>
                  ))}
                  <motion.em
                    initial={{ opacity: 0, y: 24, scale: 0.96 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.75, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="inline-block italic text-[#8C6229] font-normal relative"
                  >
                    Starts Here.
                    <motion.span
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute -bottom-1 left-0 right-0 h-px bg-[#8C6229]/60 origin-left"
                    />
                  </motion.em>
                </h2>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="max-w-md space-y-2"
              >
                <p className="font-serif-editorial italic text-lg text-[#8C6229]">
                  “Eight culinary chapters, one unforgettable table.”
                </p>
                <p className="text-sm text-[#0E0C0A]/70 leading-relaxed">
                  Explore our most requested plates across eight culinary disciplines. Filter by
                  craving or add directly to your WhatsApp table order.
                </p>
              </motion.div>
            </div>

            {/* Interactive Category Filter Bar with Smooth Sliding Pill */}
            <div className="flex items-center justify-between gap-4 mb-10 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                {CATEGORIES.map((category) => {
                  const active = activeCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setActiveCategory(category)}
                      className={`relative px-4 py-2 rounded-full text-xs font-semibold tracking-[0.13em] uppercase whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'text-[#F5F0E8]'
                          : 'bg-[#E8E0D4]/80 text-[#0E0C0A]/75 hover:text-[#0E0C0A] hover:bg-[#ded4c5]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="activeMenuCategoryPill"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                          className="absolute inset-0 rounded-full bg-[#0E0C0A] shadow-md"
                        />
                      )}
                      <span className="relative z-10">{category}</span>
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Editorial Chapter Counter */}
              <motion.div
                key={activeCategory}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="hidden lg:flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#8C6229] font-medium shrink-0"
              >
                <span className="font-serif-editorial italic text-base capitalize">
                  {activeCategory}
                </span>
                <span>·</span>
                <span className="tabular-nums">{filteredDishes.length} Signature Plates</span>
              </motion.div>
            </div>

            {/* 8 Bestselling Dish Cards Grid with Editorial Typography & Motion */}
            <motion.div
              layout
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7"
            >
              <AnimatePresence mode="popLayout">
                {filteredDishes.map((dish, idx) => (
                  <motion.div
                    key={dish.id}
                    layout
                    initial={{ opacity: 0, y: 24, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{
                      duration: 0.45,
                      delay: idx * 0.05,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    whileHover={{ y: -6 }}
                    className="group rounded-2xl bg-white border border-[#0E0C0A]/10 overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-xl hover:border-[#8C6229]/40 transition-all duration-300"
                  >
                    <div>
                      <div className="relative h-56 overflow-hidden bg-[#171411]">
                        <ResilientImage
                          src={dish.image}
                          alt={dish.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0E0C0A]/65 via-transparent to-transparent opacity-70 group-hover:opacity-90 transition-opacity" />

                        <div className="absolute top-3.5 left-3.5 text-[10px] font-semibold uppercase tracking-[0.2em] bg-[#0E0C0A]/90 text-[#D4A359] px-3 py-1 rounded-full backdrop-blur-sm">
                          Bestseller
                        </div>

                        {/* Editorial Index Number Watermark on Image Corner */}
                        <span className="absolute bottom-3 right-4 font-serif-editorial italic text-2xl text-[#F5F0E8]/90 drop-shadow">
                          № 0{idx + 1}
                        </span>
                      </div>

                      <div className="p-5 sm:p-6">
                        {/* Unboxed Editorial Metadata Kicker */}
                        <div className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.14em] text-[#8C6229] font-semibold mb-2 whitespace-nowrap overflow-hidden">
                          <span className="truncate">{dish.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className={dish.isVeg ? 'text-emerald-800 shrink-0' : 'text-amber-900 shrink-0'}>
                            {dish.isVeg ? 'Veg' : 'Non-Veg'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-serif-editorial italic capitalize font-normal text-[#0E0C0A]/65 shrink-0">
                            {dish.spiceLevel}
                          </span>
                        </div>

                        {/* Dish Title + Fine-Dining Dotted Leader + Editorial Serif Price */}
                        <div className="flex items-baseline justify-between gap-2 mb-2.5">
                          <h3 className="font-serif-editorial text-xl sm:text-[22px] font-semibold text-[#0E0C0A] group-hover:text-[#8C6229] transition-colors leading-snug">
                            {dish.name}
                          </h3>
                          <span className="flex-1 border-b border-dotted border-[#0E0C0A]/25 mx-1 mb-1 min-w-[12px]" />
                          <span className="font-serif-editorial text-xl font-bold text-[#0E0C0A] group-hover:text-[#8C6229] transition-colors tabular-nums shrink-0">
                            ₹{dish.price}
                          </span>
                        </div>

                        {/* Animated Accent Hairline under Title */}
                        <div className="w-8 group-hover:w-full h-px bg-[#8C6229]/40 transition-all duration-500 mb-3" />

                        <p className="text-xs text-[#0E0C0A]/75 line-clamp-2 leading-relaxed mb-3">
                          {dish.shortDesc}
                        </p>

                        {/* Italicized Culinary Notes Preview */}
                        <p className="font-serif-editorial italic text-xs text-[#0E0C0A]/60 truncate">
                          Notes: {dish.ingredients.slice(0, 3).join(', ')}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-0 flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setSelectedDish(dish)}
                        className="px-3.5 py-2.5 rounded-xl border border-[#0E0C0A]/15 text-xs font-medium text-[#0E0C0A] hover:border-[#0E0C0A] hover:bg-[#F5F0E8]/60 transition-colors whitespace-nowrap"
                      >
                        View Details
                      </button>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => addToCart(dish)}
                        className="flex-1 py-2.5 px-3.5 rounded-xl bg-[#0E0C0A] text-[#F5F0E8] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#8C6229] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap shadow-sm"
                      >
                        {addedDishId === dish.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#D4A359]" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5 text-[#D4A359]" />
                            <span>Add to Cart</span>
                          </>
                        )}
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          </div>
        </section>

        {/* 6. SECTION 04 — BEHIND EVERY BEAUTIFUL BITE */}
        <section id="craft" className="py-24 sm:py-32 bg-[#0E0C0A] border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6">
                <div className="relative rounded-2xl overflow-hidden border border-white/10">
                  <ParallaxPicture
                    src="https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=1000&q=85"
                    alt="Executive Chef finishing a dish"
                    offset={35}
                    containerClassName="w-full h-[460px]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E0C0A]/80 via-transparent to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#D4A359]">
                      KITCHEN PHILOSOPHY · {brandConfig.name}
                    </p>
                    <p className="font-serif-editorial text-xl text-[#F5F0E8]">
                      Every plate finished by hand under the warm pass.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-6">
                <p className="text-xs uppercase tracking-[0.25em] text-[#D4A359]">
                  04 / BEHIND EVERY BEAUTIFUL BITE
                </p>
                <h2 className="font-serif-editorial text-3xl sm:text-5xl text-[#F5F0E8] leading-tight">
                  Crafted With Passion.{' '}
                  <em className="italic text-[#D4A359] font-normal">Served With Soul.</em>
                </h2>
                <p className="text-sm sm:text-base text-[#F5F0E8]/70 leading-relaxed">
                  Great hospitality lies in the unseen gestures—the patience of a slow reduction,
                  the crackle of a blistering crust, and the genuine warmth of a table set
                  exclusively for you.
                </p>

                {/* Interactive Expandable Accordion */}
                <div className="space-y-3 pt-4">
                  {CRAFT_ACCORDION.map((item) => {
                    const isOpen = openAccordion === item.id;
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl bg-[#171411] border border-white/10 overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenAccordion(isOpen ? '' : item.id)}
                          aria-expanded={isOpen}
                          className="w-full px-6 py-4 flex items-center justify-between text-left text-sm sm:text-base font-medium text-[#F5F0E8] hover:text-[#D4A359] transition-colors"
                        >
                          <span>{item.title}</span>
                          <span className="text-[#D4A359] text-lg font-serif-editorial">
                            {isOpen ? '−' : '+'}
                          </span>
                        </button>
                        <AnimatePresence>
                          {isOpen && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="px-6 pb-5 text-sm text-[#F5F0E8]/70 leading-relaxed"
                            >
                              {item.content}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. SECTION 05 — FLAVOURS WITHOUT BOUNDARIES (8 MENU CATEGORIES GRID) */}
        <section className="py-24 sm:py-32 bg-[#171411] border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-[#D4A359] mb-3">
                  05 / CURATED DISCIPLINES
                </p>
                <h2 className="font-serif-editorial text-3xl sm:text-5xl text-[#F5F0E8]">
                  Flavours Without{' '}
                  <em className="italic text-[#D4A359] font-normal">Boundaries.</em>
                </h2>
              </div>
              <p className="text-sm text-[#F5F0E8]/70 max-w-md">
                Select any culinary chapter below to filter our live menu and explore dishes crafted
                for that mood.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {CATEGORY_CARDS.map((cat) => (
                <button
                  key={cat.num}
                  type="button"
                  onClick={() => handleCategoryCardClick(cat.name)}
                  className="group text-left relative h-64 rounded-2xl overflow-hidden border border-white/10 bg-[#0E0C0A] focus:outline-none focus:ring-2 focus:ring-[#D4A359]"
                >
                  <ResilientImage
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover opacity-65 group-hover:scale-105 group-hover:opacity-80 transition-all duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E0C0A] via-[#0E0C0A]/40 to-transparent" />
                  <div className="absolute inset-0 p-6 flex flex-col justify-between">
                    <span className="text-xs font-mono text-[#D4A359] tracking-widest">
                      {cat.num}
                    </span>
                    <div>
                      <h3 className="font-serif-editorial text-2xl text-[#F5F0E8] group-hover:text-[#D4A359] transition-colors">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-[#F5F0E8]/70 mt-1">{cat.subtitle}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 8. SECTION 06 — HERO DISH SPOTLIGHT */}
        <section className="py-24 sm:py-32 bg-[#0E0C0A] border-t border-white/10 relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-[#171411] border border-white/10 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-6 p-8 sm:p-12 lg:p-16 flex flex-col justify-center space-y-6">
                <p className="text-xs uppercase tracking-[0.25em] text-[#D4A359]">
                  06 / CHEF’S SPOTLIGHT
                </p>
                <h2 className="font-serif-editorial text-3xl sm:text-5xl text-[#F5F0E8] leading-tight">
                  Turn Up the <em className="italic text-[#D4A359] font-normal">Flavour.</em>
                </h2>
                <p className="text-xl font-serif-editorial text-[#F5F0E8]/90">
                  Dragon Fire Noodles — ₹425
                </p>
                <p className="text-sm sm:text-base text-[#F5F0E8]/70 leading-relaxed">
                  Seared at high flame in a seasoned carbon-steel wok for authentic smoky depth,
                  tossed with crushed bird’s eye chillies, crispy golden garlic, and hand-pulled
                  wheat ribbons.
                </p>

                {/* Flavor attribute text */}
                <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-widest text-[#D4A359] pt-2">
                  <span>Wok-fired</span>
                  <span>·</span>
                  <span>Chilli & garlic</span>
                  <span>·</span>
                  <span>Unforgettable</span>
                </div>

                <div className="pt-4 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setSelectedDish(DISHES[0])}
                    className="px-7 py-3.5 rounded-full bg-[#D4A359] text-[#0E0C0A] text-xs font-semibold uppercase tracking-widest hover:bg-[#e3b56b] transition-colors"
                  >
                    Discover the Dish
                  </button>
                  <button
                    type="button"
                    onClick={() => addToCart(DISHES[0])}
                    className="px-7 py-3.5 rounded-full border border-white/20 text-xs font-semibold uppercase tracking-widest text-[#F5F0E8] hover:border-[#D4A359] transition-colors"
                  >
                    Add to Order · ₹425
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6 relative min-h-[360px] lg:min-h-full overflow-hidden">
                <ParallaxPicture
                  src={DISHES[0].image}
                  alt="Dragon Fire Noodles Spotlight"
                  offset={38}
                  containerClassName="w-full h-full min-h-[360px]"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#171411] via-transparent to-transparent hidden lg:block" />
              </div>
            </div>
          </div>
        </section>

        {/* 9. SECTION 07 — STAY FOR THE ATMOSPHERE (4-FRAME INTERIOR GALLERY) */}
        <section id="gallery" className="py-24 sm:py-32 bg-[#0E0C0A] border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-14">
              <p className="text-xs uppercase tracking-[0.25em] text-[#D4A359] mb-3">
                07 / THE SANCTUARY
              </p>
              <h2 className="font-serif-editorial text-3xl sm:text-5xl text-[#F5F0E8]">
                Stay for the <em className="italic text-[#D4A359] font-normal">Atmosphere.</em>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {INTERIOR_GALLERY.map((item) => (
                <div
                  key={item.index}
                  className={`${item.span} group relative rounded-2xl overflow-hidden border border-white/10 bg-[#171411] h-80 sm:h-96`}
                >
                  <ParallaxPicture
                    src={item.image}
                    alt={item.title}
                    offset={30}
                    containerClassName="w-full h-full"
                    imageClassName="group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E0C0A] via-[#0E0C0A]/30 to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6">
                    <p className="text-[11px] uppercase tracking-[0.22em] text-[#D4A359] mb-1">
                      {item.index}
                    </p>
                    <h3 className="font-serif-editorial text-2xl text-[#F5F0E8]">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-[#F5F0E8]/75 mt-1">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 10. SECTION 08 — 6-FRAME LIFESTYLE GRID (LIGHT SURFACE) */}
        <section className="py-24 sm:py-32 bg-[#F5F0E8] text-[#0E0C0A]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-14">
              <p className="text-xs uppercase tracking-[0.25em] text-[#8C6229] font-semibold mb-3">
                08 / SHARED TABLE STORIES
              </p>
              <h2 className="font-serif-editorial text-3xl sm:text-5xl text-[#0E0C0A]">
                Good Food. Great Company.{' '}
                <em className="italic text-[#8C6229] font-normal">Beautiful Memories.</em>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {LIFESTYLE_MOMENTS.map((moment) => (
                <div
                  key={moment.num}
                  className="group rounded-2xl overflow-hidden bg-white border border-[#0E0C0A]/10 shadow-sm flex flex-col"
                >
                  <div className="relative h-64 overflow-hidden">
                    <ResilientImage
                      src={moment.image}
                      alt={moment.caption}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <span className="absolute top-4 left-4 text-xs font-mono font-semibold bg-[#0E0C0A]/80 text-[#D4A359] px-3 py-1 rounded-full">
                      {moment.num}
                    </span>
                  </div>
                  <div className="p-5">
                    <p className="text-sm text-[#0E0C0A]/80 leading-relaxed">{moment.caption}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 11. SECTION 09 — TESTIMONIAL CAROUSEL & SECTION 10 — OCCASIONS SELECTOR */}
        <section className="py-24 sm:py-32 bg-[#0E0C0A] border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-28">
            {/* Section 09: Testimonials */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-6">
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-[#D4A359] mb-3">
                    09 / GUESTBOOK
                  </p>
                  <h2 className="font-serif-editorial text-3xl sm:text-5xl text-[#F5F0E8]">
                    Words Worth <em className="italic text-[#D4A359] font-normal">Sharing.</em>
                  </h2>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-xs uppercase tracking-widest text-[#F5F0E8]/60 tabular-nums">
                    {testimonialIdx + 1} of {TESTIMONIALS.length}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setTestimonialIdx((prev) =>
                        prev === 0 ? TESTIMONIALS.length - 1 : prev - 1
                      )
                    }
                    aria-label="Previous Testimonial"
                    className="p-3 rounded-full border border-white/15 hover:border-[#D4A359] text-[#F5F0E8] transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setTestimonialIdx((prev) =>
                        prev === TESTIMONIALS.length - 1 ? 0 : prev + 1
                      )
                    }
                    aria-label="Next Testimonial"
                    className="p-3 rounded-full border border-white/15 hover:border-[#D4A359] text-[#F5F0E8] transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="rounded-3xl bg-[#171411] border border-white/10 p-8 sm:p-14">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={testimonialIdx}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.35 }}
                    className="max-w-4xl"
                  >
                    <p className="font-serif-editorial italic text-2xl sm:text-3xl text-[#F5F0E8] leading-relaxed mb-8">
                      “{TESTIMONIALS[testimonialIdx].quote}”
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-sm">
                      <span className="font-semibold text-[#D4A359]">
                        {TESTIMONIALS[testimonialIdx].author}
                      </span>
                      <span className="text-white/30">·</span>
                      <span className="text-[#F5F0E8]/70">
                        {TESTIMONIALS[testimonialIdx].role}
                      </span>
                      <span className="text-white/30">·</span>
                      <span className="text-xs text-[#F5F0E8]/50">
                        Ordered {TESTIMONIALS[testimonialIdx].dish}
                      </span>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Section 10: Make Every Occasion Extraordinary */}
            <div>
              <div className="mb-10">
                <p className="text-xs uppercase tracking-[0.25em] text-[#D4A359] mb-3">
                  10 / PRIVATE & SOCIAL GATHERINGS
                </p>
                <h2 className="font-serif-editorial text-3xl sm:text-5xl text-[#F5F0E8] mb-3">
                  Make Every Occasion{' '}
                  <em className="italic text-[#D4A359] font-normal">Extraordinary.</em>
                </h2>
                <p className="text-sm text-[#F5F0E8]/70">
                  Select an occasion below to automatically tailor your reservation request at{' '}
                  {brandConfig.name}.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {OCCASIONS.map((occ) => {
                  const isSelected = selectedOccasion === occ.id;
                  return (
                    <button
                      key={occ.id}
                      type="button"
                      onClick={() => handleOccasionClick(occ)}
                      className={`text-left p-6 rounded-2xl border transition-all flex flex-col justify-between ${
                        isSelected
                          ? 'bg-[#D4A359]/15 border-[#D4A359] text-[#F5F0E8]'
                          : 'bg-[#171411] border-white/10 text-[#F5F0E8]/80 hover:border-white/30'
                      }`}
                    >
                      <div>
                        <h3 className="font-serif-editorial text-xl text-[#F5F0E8] mb-2">
                          {occ.label}
                        </h3>
                        <p className="text-xs text-[#F5F0E8]/65 leading-relaxed">{occ.desc}</p>
                      </div>
                      <div className="mt-6 flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-[#D4A359]">
                        <span>Prefill Table Request</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 12. SECTION 11 — LIVE WHATSAPP RESERVATION FORM */}
        <section
          id="reservations"
          className="py-24 sm:py-32 bg-[#171411] border-t border-white/10"
        >
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <p className="text-xs uppercase tracking-[0.25em] text-[#D4A359] mb-3">
                11 / TABLE CONCIERGE
              </p>
              <h2 className="font-serif-editorial text-3xl sm:text-5xl text-[#F5F0E8] mb-3">
                Your Table <em className="italic text-[#D4A359] font-normal">Awaits.</em>
              </h2>
              <p className="text-sm text-[#F5F0E8]/70">
                Reserve directly with our host desk at {brandConfig.name} ({brandConfig.city}) via
                instant WhatsApp confirmation.
              </p>
            </div>

            <form
              onSubmit={handleReservationSubmit}
              noValidate
              className="rounded-3xl bg-[#0E0C0A] border border-white/10 p-6 sm:p-10 space-y-6"
            >
              {resError && (
                <div
                  role="alert"
                  className="p-4 rounded-xl bg-red-950/60 border border-red-500/40 text-xs text-red-200"
                >
                  {resError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="res-name"
                    className="block text-xs uppercase tracking-widest text-[#F5F0E8]/70 mb-2"
                  >
                    Full Name *
                  </label>
                  <input
                    id="res-name"
                    type="text"
                    required
                    value={resName}
                    onChange={(e) => setResName(e.target.value)}
                    placeholder="e.g. Aarav Mehta"
                    className="w-full px-4 py-3.5 rounded-xl bg-[#171411] border border-white/15 text-sm text-[#F5F0E8] focus:outline-none focus:border-[#D4A359]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="res-mobile"
                    className="block text-xs uppercase tracking-widest text-[#F5F0E8]/70 mb-2"
                  >
                    10-Digit Mobile Number *
                  </label>
                  <input
                    id="res-mobile"
                    type="tel"
                    required
                    maxLength={10}
                    value={resMobile}
                    onChange={(e) => setResMobile(e.target.value.replace(/\D/g, ''))}
                    placeholder="9876543210"
                    className="w-full px-4 py-3.5 rounded-xl bg-[#171411] border border-white/15 text-sm text-[#F5F0E8] focus:outline-none focus:border-[#D4A359] tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <label
                    htmlFor="res-date"
                    className="block text-xs uppercase tracking-widest text-[#F5F0E8]/70 mb-2"
                  >
                    Preferred Date
                  </label>
                  <input
                    id="res-date"
                    type="date"
                    min={tomorrowStr}
                    value={resDate}
                    onChange={(e) => setResDate(e.target.value)}
                    className="w-full px-4 py-3.5 rounded-xl bg-[#171411] border border-white/15 text-sm text-[#F5F0E8] focus:outline-none focus:border-[#D4A359]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="res-time"
                    className="block text-xs uppercase tracking-widest text-[#F5F0E8]/70 mb-2"
                  >
                    Time Slot (IST)
                  </label>
                  <select
                    id="res-time"
                    value={resTime}
                    onChange={(e) => setResTime(e.target.value)}
                    className="w-full px-4 py-3.5 rounded-xl bg-[#171411] border border-white/15 text-sm text-[#F5F0E8] focus:outline-none focus:border-[#D4A359]"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="res-guests"
                    className="block text-xs uppercase tracking-widest text-[#F5F0E8]/70 mb-2"
                  >
                    Number of Guests
                  </label>
                  <select
                    id="res-guests"
                    value={resGuests}
                    onChange={(e) => setResGuests(e.target.value)}
                    className="w-full px-4 py-3.5 rounded-xl bg-[#171411] border border-white/15 text-sm text-[#F5F0E8] focus:outline-none focus:border-[#D4A359]"
                  >
                    {Array.from({ length: 20 }, (_, i) => i + 1).map((num) => (
                      <option key={num} value={`${num} ${num === 1 ? 'Guest' : 'Guests'}`}>
                        {num} {num === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="res-notes"
                  className="block text-xs uppercase tracking-widest text-[#F5F0E8]/70 mb-2"
                >
                  Special Request / Occasion Notes
                </label>
                <textarea
                  id="res-notes"
                  rows={3}
                  value={resNotes}
                  onChange={(e) => setResNotes(e.target.value)}
                  placeholder="Let us know about dietary preferences, high-chair needs, or celebration notes..."
                  className="w-full px-4 py-3.5 rounded-xl bg-[#171411] border border-white/15 text-sm text-[#F5F0E8] focus:outline-none focus:border-[#D4A359]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-4 rounded-full bg-[#D4A359] text-[#0E0C0A] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#e3b56b] transition-colors"
              >
                Reserve via WhatsApp (+91 {brandConfig.phone})
              </button>

              {resSuccessUrl && (
                <div className="p-4 rounded-xl bg-emerald-950/50 border border-emerald-500/30 text-xs text-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span>
                    Reservation request ready for {brandConfig.name} (+91 {brandConfig.phone}).
                  </span>
                  <a
                    href={resSuccessUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-semibold text-[#D4A359] whitespace-nowrap"
                  >
                    Send on WhatsApp Now →
                  </a>
                </div>
              )}
            </form>
          </div>
        </section>

        {/* SECTION 12 — FIND YOUR WAY */}
        <section id="contact" className="py-24 bg-[#0E0C0A] border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-5 rounded-3xl bg-[#171411] border border-white/10 p-8 sm:p-10 flex flex-col justify-between space-y-8">
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-[#D4A359] mb-3">
                    12 / FIND YOUR WAY
                  </p>
                  <h2 className="font-serif-editorial text-3xl sm:text-4xl text-[#F5F0E8] mb-6">
                    Visit <em className="italic text-[#D4A359] font-normal">{brandConfig.name}.</em>
                  </h2>

                  <div className="space-y-5 text-sm text-[#F5F0E8]/80">
                    <div className="flex items-start gap-3.5">
                      <MapPin className="w-5 h-5 text-[#D4A359] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-[#F5F0E8]">Location</p>
                        <p className="text-[#F5F0E8]/70">{brandConfig.city}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <Phone className="w-5 h-5 text-[#D4A359] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-[#F5F0E8]">Direct Desk & WhatsApp</p>
                        <a
                          href={`tel:+91${brandConfig.phone}`}
                          className="text-[#D4A359] hover:underline tabular-nums"
                        >
                          +91 {brandConfig.phone}
                        </a>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <Clock className="w-5 h-5 text-[#D4A359] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-[#F5F0E8]">Hours of Service</p>
                        <p className="text-[#F5F0E8]/70">
                          Monday – Sunday: 12:00 PM – 11:00 PM IST
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${brandConfig.name} ${brandConfig.city}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-full border border-[#D4A359] text-xs font-semibold uppercase tracking-widest text-[#D4A359] hover:bg-[#D4A359] hover:text-[#0E0C0A] transition-colors"
                >
                  <span>Get Directions</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>

              {/* Interactive Area Map Preview Card */}
              <div className="lg:col-span-7 rounded-3xl bg-[#171411] border border-white/10 overflow-hidden relative min-h-[340px] flex items-center justify-center">
                <div className="absolute inset-0">
                  <ParallaxPicture
                    src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=1200&q=80"
                    alt={`Map neighbourhood view of ${brandConfig.city}`}
                    offset={32}
                    containerClassName="w-full h-full"
                    imageClassName="opacity-35"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#0E0C0A] via-transparent to-[#0E0C0A]/40" />
                <div className="relative z-10 text-center p-8 max-w-md rounded-2xl bg-[#0E0C0A]/90 backdrop-blur-md border border-white/15">
                  <span className="inline-flex p-3 rounded-full bg-[#D4A359]/20 text-[#D4A359] mb-3">
                    <MapPin className="w-6 h-6" />
                  </span>
                  <h3 className="font-serif-editorial text-2xl text-[#F5F0E8]">
                    {brandConfig.name}
                  </h3>
                  <p className="text-xs uppercase tracking-widest text-[#D4A359] mt-1 mb-4">
                    {brandConfig.city}
                  </p>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      `${brandConfig.name} ${brandConfig.city}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#F5F0E8] hover:text-[#D4A359]"
                  >
                    <span>Open Live Google Map</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 4-COLUMN EDITORIAL FOOTER */}
      <footer className="bg-[#0E0C0A] border-t border-white/10 pt-16 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-14 border-b border-white/10">
            <div>
              <p className="font-serif-editorial text-2xl text-[#F5F0E8] mb-2">
                {brandConfig.name}
              </p>
              <p className="text-xs uppercase tracking-[0.2em] text-[#D4A359] mb-4">
                {brandConfig.city}
              </p>
              <p className="text-xs text-[#F5F0E8]/60 leading-relaxed">
                Where every bite becomes a memory. Artisanal plates, specialty coffee, and warm
                evening hospitality.
              </p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#D4A359] mb-4">Navigation</p>
              <ul className="space-y-2.5 text-xs text-[#F5F0E8]/70">
                <li>
                  <a href="#home" className="hover:text-[#D4A359]">
                    Home
                  </a>
                </li>
                <li>
                  <a href="#about" className="hover:text-[#D4A359]">
                    Our Story
                  </a>
                </li>
                <li>
                  <a href="#menu" className="hover:text-[#D4A359]">
                    The Menu
                  </a>
                </li>
                <li>
                  <a href="#gallery" className="hover:text-[#D4A359]">
                    Atmosphere Gallery
                  </a>
                </li>
                <li>
                  <a href="#reservations" className="hover:text-[#D4A359]">
                    Table Reservations
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#D4A359] mb-4">Signatures</p>
              <ul className="space-y-2.5 text-xs text-[#F5F0E8]/70">
                <li>Dragon Fire Noodles · ₹425</li>
                <li>Truffle Alfredo Pasta · ₹595</li>
                <li>Burrata Margherita Pizza · ₹645</li>
                <li>Signature Gourmet Burger · ₹545</li>
                <li>Orange Espresso Tonic · ₹295</li>
              </ul>
            </div>

            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#D4A359] mb-4">
                Direct Concierge
              </p>
              <p className="text-xs text-[#F5F0E8]/70 mb-2">{brandConfig.city}</p>
              <p className="text-xs text-[#D4A359] tabular-nums mb-4">+91 {brandConfig.phone}</p>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#F5F0E8]/80 hover:text-[#D4A359]"
              >
                <span>Back to top</span>
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#F5F0E8]/50 gap-4">
            <p>
              © {new Date().getFullYear()} {brandConfig.name}. All rights reserved.
            </p>
            <p className="text-[#D4A359]/80">
              Interactive Dining Concept crafted for {brandConfig.name}
            </p>
          </div>
        </div>
      </footer>

      {/* DISH DETAIL MODAL */}
      <AnimatePresence>
        {selectedDish && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedDish(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="modal-dish-title"
              className="w-full max-w-lg rounded-3xl bg-[#171411] border border-white/15 overflow-hidden text-[#F5F0E8]"
            >
              <div className="relative h-64">
                <ResilientImage
                  src={selectedDish.image}
                  alt={selectedDish.name}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setSelectedDish(null)}
                  aria-label="Close Dish Details"
                  className="absolute top-4 right-4 p-2.5 rounded-full bg-[#0E0C0A]/80 text-[#F5F0E8] hover:text-[#D4A359]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 sm:p-8 space-y-5">
                <div className="flex items-center justify-between text-xs uppercase tracking-widest text-[#D4A359]">
                  <span>{selectedDish.category}</span>
                  <span>
                    {selectedDish.isVeg ? 'Vegetarian' : 'Non-Vegetarian'} ·{' '}
                    {selectedDish.spiceLevel} Spice
                  </span>
                </div>

                <div className="flex items-baseline justify-between gap-4">
                  <h3
                    id="modal-dish-title"
                    className="font-serif-editorial text-3xl text-[#F5F0E8]"
                  >
                    {selectedDish.name}
                  </h3>
                  <span className="text-xl font-semibold text-[#D4A359] tabular-nums">
                    ₹{selectedDish.price}
                  </span>
                </div>

                <p className="text-sm text-[#F5F0E8]/75 leading-relaxed">
                  {selectedDish.shortDesc}
                </p>

                <div>
                  <p className="text-xs uppercase tracking-widest text-[#F5F0E8]/50 mb-2">
                    Key Ingredients & Preparation
                  </p>
                  <p className="text-xs text-[#F5F0E8]/80 leading-relaxed">
                    {selectedDish.ingredients.join(' · ')}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    addToCart(selectedDish);
                    setSelectedDish(null);
                    setIsCartOpen(true);
                  }}
                  className="w-full py-4 rounded-full bg-[#D4A359] text-[#0E0C0A] text-xs font-semibold uppercase tracking-widest hover:bg-[#e3b56b] transition-colors"
                >
                  Add to Cart — ₹{selectedDish.price}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SLIDE-OUT WHATSAPP CART DRAWER */}
      <AnimatePresence>
        {isCartOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex justify-end"
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              onClick={(e) => e.stopPropagation()}
              aria-label="Your Order Cart"
              className="w-full max-w-md bg-[#171411] border-l border-white/10 h-full flex flex-col justify-between p-6 sm:p-8"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-white/10">
                  <div>
                    <h3 className="font-serif-editorial text-2xl text-[#F5F0E8]">
                      Your Table Order
                    </h3>
                    <p className="text-xs text-[#D4A359]">
                      {brandConfig.name} · {brandConfig.city}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsCartOpen(false)}
                    aria-label="Close Cart"
                    className="p-2 rounded-full border border-white/15 text-[#F5F0E8]"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {cart.length === 0 ? (
                  <div className="py-20 text-center space-y-3">
                    <ShoppingBag className="w-10 h-10 text-[#F5F0E8]/30 mx-auto" />
                    <p className="text-sm text-[#F5F0E8]/60">Your order tray is currently empty.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-white/10 max-h-[60vh] overflow-y-auto pr-1">
                    {cart.map((item) => (
                      <div
                        key={item.dish.id}
                        className="py-4 flex items-center justify-between gap-4"
                      >
                        <div>
                          <h4 className="font-serif-editorial text-lg text-[#F5F0E8]">
                            {item.dish.name}
                          </h4>
                          <p className="text-xs text-[#D4A359] tabular-nums">
                            ₹{item.dish.price} each
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.dish.id, -1)}
                            aria-label={`Decrease quantity of ${item.dish.name}`}
                            className="p-1.5 rounded-lg border border-white/15 text-[#F5F0E8] hover:border-[#D4A359]"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center text-sm tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.dish.id, 1)}
                            aria-label={`Increase quantity of ${item.dish.name}`}
                            className="p-1.5 rounded-lg border border-white/15 text-[#F5F0E8] hover:border-[#D4A359]"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {cart.length > 0 && (
                <div className="pt-6 border-t border-white/10 space-y-4">
                  <div className="flex items-center justify-between text-base">
                    <span className="text-[#F5F0E8]/70">Subtotal</span>
                    <span className="font-serif-editorial text-2xl text-[#D4A359] tabular-nums">
                      ₹{subtotal}
                    </span>
                  </div>
                  <a
                    href={whatsappCartUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full py-4 rounded-full bg-[#D4A359] text-[#0E0C0A] text-center text-xs font-semibold uppercase tracking-widest hover:bg-[#e3b56b] transition-colors"
                  >
                    Send Order on WhatsApp
                  </a>
                </div>
              )}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
