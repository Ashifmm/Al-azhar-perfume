import { Perfume, CustomerTestimonial, StoreSettings, CouponRecord } from '../types/perfume';
import heroArabianOudhAsset from '../assets/images/hero_arabian_oudh_1794381140642.jpg';
import heritageDistilleryAsset from '../assets/images/heritage_distillery_craft_1794381145860.jpg';
import productSultanAsset from '../assets/images/product_sultan_al_oudh_1794381141652.jpg';
import productAmberAsset from '../assets/images/product_royal_amber_noir_1794381143427.jpg';
import productRoseAsset from '../assets/images/product_imperial_rose_musk_1794381144312.jpg';
import productDehnAsset from '../assets/images/product_dehn_al_oudh_1794381146191.jpg';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  id: 1,
  store_name: 'AL AZHAR PERFUMES',
  whatsapp_number: '7017652090',
  contact_email: 'alazharperfumes.in@gmail.com',
  instagram_url: 'https://www.instagram.com/alazharperfumes.official/',
  free_shipping_threshold: 1499,
  shipping_charge: 99
};

export const WHATSAPP_NUMBER = '917017652090';

export const DEFAULT_COUPONS: CouponRecord[] = [
  {
    id: 'coup-welcome10',
    code: 'WELCOME10',
    discount_type: 'percentage',
    discount_value: 10,
    min_order_value: 999,
    max_discount: 2500,
    is_active: true
  },
  {
    id: 'coup-royal200',
    code: 'ROYAL200',
    discount_type: 'fixed',
    discount_value: 200,
    min_order_value: 1499,
    max_discount: 200,
    is_active: true
  },
  {
    id: 'coup-royal15',
    code: 'ROYAL15',
    discount_type: 'percentage',
    discount_value: 15,
    min_order_value: 2499,
    max_discount: 3500,
    is_active: true
  },
  {
    id: 'coup-azhar10',
    code: 'AZHAR10',
    discount_type: 'percentage',
    discount_value: 10,
    min_order_value: 500,
    max_discount: 2000,
    is_active: true
  }
];

// Verified High-Resolution Luxury Perfume Flacon Unsplash CDN Links
export const UNSPLASH_PERFUME_FLACONS = {
  sultan: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=82',
  amber: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=82',
  rose: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=900&q=82',
  dehn: 'https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=900&q=82',
  musk: 'https://images.unsplash.com/photo-1615634260167-c8cdede054de?auto=format&fit=crop&w=900&q=82',
  saffron: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=900&q=82'
} as const;

export const UNSPLASH_FALLBACK_LIST: string[] = [
  UNSPLASH_PERFUME_FLACONS.sultan,
  UNSPLASH_PERFUME_FLACONS.amber,
  UNSPLASH_PERFUME_FLACONS.rose,
  UNSPLASH_PERFUME_FLACONS.dehn,
  UNSPLASH_PERFUME_FLACONS.musk,
  UNSPLASH_PERFUME_FLACONS.saffron
];

export const HERO_IMAGE = heroArabianOudhAsset || UNSPLASH_PERFUME_FLACONS.sultan;
export const HERITAGE_IMAGE = heritageDistilleryAsset || UNSPLASH_PERFUME_FLACONS.saffron;

const IMG_SULTAN = productSultanAsset || UNSPLASH_PERFUME_FLACONS.sultan;
const IMG_AMBER = productAmberAsset || UNSPLASH_PERFUME_FLACONS.amber;
const IMG_ROSE = productRoseAsset || UNSPLASH_PERFUME_FLACONS.rose;
const IMG_DEHN = productDehnAsset || UNSPLASH_PERFUME_FLACONS.dehn;

const LEGACY_ASSET_PATH_MAP: Record<string, string> = {
  '/src/assets/images/hero_arabian_oudh_1794381140642.jpg': HERO_IMAGE,
  '/src/assets/images/heritage_distillery_craft_1794381145860.jpg': HERITAGE_IMAGE,
  '/src/assets/images/product_sultan_al_oudh_1794381141652.jpg': IMG_SULTAN,
  '/src/assets/images/product_royal_amber_noir_1794381143427.jpg': IMG_AMBER,
  '/src/assets/images/product_imperial_rose_musk_1794381144312.jpg': IMG_ROSE,
  '/src/assets/images/product_dehn_al_oudh_1794381146191.jpg': IMG_DEHN
};

export function resolvePerfumeImageUrl(rawUrl?: string, fallbackSeed = 0): string {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return UNSPLASH_FALLBACK_LIST[Math.abs(fallbackSeed) % UNSPLASH_FALLBACK_LIST.length];
  }
  const trimmed = rawUrl.trim();
  if (LEGACY_ASSET_PATH_MAP[trimmed]) {
    return LEGACY_ASSET_PATH_MAP[trimmed];
  }
  if (trimmed.includes('product_sultan_al_oudh')) return IMG_SULTAN;
  if (trimmed.includes('product_royal_amber_noir')) return IMG_AMBER;
  if (trimmed.includes('product_imperial_rose_musk')) return IMG_ROSE;
  if (trimmed.includes('product_dehn_al_oudh')) return IMG_DEHN;
  if (trimmed.includes('hero_arabian_oudh')) return HERO_IMAGE;
  if (trimmed.includes('heritage_distillery_craft')) return HERITAGE_IMAGE;
  return trimmed;
}

export function getUnsplashFallbackByUrl(rawUrl?: string): string {
  if (!rawUrl) return UNSPLASH_PERFUME_FLACONS.sultan;
  const lower = rawUrl.toLowerCase();
  if (lower.includes('amber')) return UNSPLASH_PERFUME_FLACONS.amber;
  if (lower.includes('rose')) return UNSPLASH_PERFUME_FLACONS.rose;
  if (lower.includes('dehn')) return UNSPLASH_PERFUME_FLACONS.dehn;
  if (lower.includes('musk')) return UNSPLASH_PERFUME_FLACONS.musk;
  if (lower.includes('heritage')) return UNSPLASH_PERFUME_FLACONS.saffron;
  return UNSPLASH_PERFUME_FLACONS.sultan;
}

export const PERFUMES: Perfume[] = [
  {
    id: 'azhar-01',
    slug: 'sultan-al-oudh',
    name: 'Sultan Al Oudh',
    arabicTitle: 'سلطان العود الملكي',
    subtitle: 'Aged Cambodian Agarwood & Smoked Saffron Extrait',
    family: 'Woody Oudh',
    gender: 'Unisex',
    collectionTier: 'Royal Editions',
    isFeatured: true,
    isBestseller: true,
    status: 'active',
    concentration: 'Extrait de Parfum',
    oilConcentrationPct: 38,
    longevity: '18+ Hours',
    sillage: 'Royal Trail',
    rating: 4.95,
    reviewCount: 184,
    shortDescription:
      'An imperial composition of 20-year aged Koh Kong Cambodian agarwood, ceremonial Kashmiri saffron, and dark labdanum resin.',
    story:
      'Macerated for nine lunar cycles in hand-blown crystal vessels, Sultan Al Oudh is our crown jewel. Opening with a sear of crimson Kashmiri Mongra saffron and bruised cardamom pods, the heart unveils wild resinous agarwood harvested from ancient heartwood trees, settling into a regal base of black ambergris and Mysore sandalwood.',
    keyNotes: ['Oudh', 'Saffron', 'Amber', 'Sandalwood'],
    pyramid: {
      top: [
        {
          name: 'Kashmiri Mongra Saffron',
          origin: 'Pampore, Kashmir',
          description: 'Warm leathery red stigmas harvested at dawn for a luminous spicy opening.'
        },
        {
          name: 'Black Guatemalan Cardamom',
          origin: 'Alta Verapaz',
          description: 'Smoky, camphoraceous spice that lifts the dense wood resins.'
        }
      ],
      heart: [
        {
          name: 'Aged Koh Kong Agarwood (Oudh)',
          origin: 'Cambodia',
          description: 'Dark, balsamic heartwood distilled in copper alembics with rich dried-plum undertones.'
        },
        {
          name: 'Damask Rose Absolute',
          origin: 'Taif Highlands',
          description: 'Velvety crimson petals that temper the raw power of the agarwood.'
        }
      ],
      base: [
        {
          name: 'Royal Black Ambergris',
          origin: 'Arabian Sea',
          description: 'Marine-warm, skin-binding fixative delivering an 18-hour royal trail.'
        },
        {
          name: 'Mysore Sandalwood Heart',
          origin: 'Karnataka, India',
          description: 'Creamy, meditative lactonic wood that lingers on fabric for days.'
        }
      ]
    },
    variants: [
      {
        size: '30ml',
        sizeMl: 30,
        price: 5490,
        originalPrice: 6500,
        stockQuantity: 18,
        sku: 'AZ-SAO-030',
        inStock: true,
        concentrationLabel: '30ml Travel Flacon · 38% Extrait'
      },
      {
        size: '50ml',
        sizeMl: 50,
        price: 8490,
        originalPrice: 9990,
        stockQuantity: 24,
        sku: 'AZ-SAO-050',
        inStock: true,
        concentrationLabel: '50ml Signature Crystal · 38% Extrait'
      },
      {
        size: '100ml',
        sizeMl: 100,
        price: 14900,
        originalPrice: 17500,
        stockQuantity: 12,
        sku: 'AZ-SAO-100',
        inStock: true,
        concentrationLabel: '100ml Sovereign Decanter · 38% Extrait'
      }
    ],
    images: [IMG_SULTAN, HERO_IMAGE, IMG_DEHN, HERITAGE_IMAGE],
    craftsmanshipNote: 'Batch #42 · Distilled in small copper stills & aged 270 days in oak.'
  },
  {
    id: 'azhar-02',
    slug: 'royal-amber-noir',
    name: 'Royal Amber Noir',
    arabicTitle: 'عنبر أسود ملكي',
    subtitle: 'Fossilized Baltic Amber, Roasted Tonka & Omani Frankincense',
    family: 'Oriental Amber',
    gender: 'Unisex',
    collectionTier: 'Bestsellers',
    isFeatured: true,
    isBestseller: true,
    status: 'active',
    concentration: 'Extrait de Parfum',
    oilConcentrationPct: 34,
    longevity: '14+ Hours',
    sillage: 'Commanding',
    rating: 4.92,
    reviewCount: 246,
    shortDescription:
      'A regal embrace of molten golden labdanum, sacred Dhofar Hojari frankincense, and dark Madagascar vanilla bean.',
    story:
      'Inspired by the sunlit marble courtyards of Muscat and Paris, Royal Amber Noir drapes the skin in liquid gold. Sacred green Hojari frankincense smoke weaves through a molten core of Andalusian labdanum and benzoin tears, anchored by cedar and unrefined vanilla pods.',
    keyNotes: ['Amber', 'Saffron', 'Sandalwood'],
    pyramid: {
      top: [
        {
          name: 'Green Hojari Frankincense',
          origin: 'Dhofar, Oman',
          description: 'Resinous sacred incense with a crisp citrus-pine brilliance.'
        },
        {
          name: 'Ceylon Cinnamon Bark',
          origin: 'Sri Lanka',
          description: 'Delicate warm spice that ignites the amber accord.'
        }
      ],
      heart: [
        {
          name: 'Andalusian Labdanum Resin',
          origin: 'Southern Spain',
          description: 'Deep, leathery-golden rockrose resin forming the opulent amber spine.'
        },
        {
          name: 'Siam Benzoin Tears',
          origin: 'Laos',
          description: 'Balsamic, honeyed resin that rounds every sharp edge.'
        }
      ],
      base: [
        {
          name: 'Cured Bourbon Vanilla Bean',
          origin: 'Madagascar',
          description: 'Dark, unsweetened pods with smoky guaiacol depth.'
        },
        {
          name: 'Smoked Atlas Cedarwood',
          origin: 'Morocco',
          description: 'Dry, noble timber providing architectural structure.'
        }
      ]
    },
    variants: [
      {
        size: '30ml',
        sizeMl: 30,
        price: 4290,
        originalPrice: 5200,
        stockQuantity: 30,
        sku: 'AZ-RAN-030',
        inStock: true,
        concentrationLabel: '30ml Travel Flacon · 34% Extrait'
      },
      {
        size: '50ml',
        sizeMl: 50,
        price: 6890,
        originalPrice: 8200,
        stockQuantity: 28,
        sku: 'AZ-RAN-050',
        inStock: true,
        concentrationLabel: '50ml Signature Crystal · 34% Extrait'
      },
      {
        size: '100ml',
        sizeMl: 100,
        price: 11990,
        originalPrice: 14500,
        stockQuantity: 15,
        sku: 'AZ-RAN-100',
        inStock: true,
        concentrationLabel: '100ml Sovereign Decanter · 34% Extrait'
      }
    ],
    images: [IMG_AMBER, HERO_IMAGE, IMG_SULTAN, HERITAGE_IMAGE],
    craftsmanshipNote: 'Hand-filtered through raw silk to preserve natural resin oils.'
  },
  {
    id: 'azhar-03',
    slug: 'dehn-al-oudh-royale',
    name: 'Dehn Al Oudh Royale',
    arabicTitle: 'دهن العود المعتق',
    subtitle: 'Vintage Assam & Trat Artisanal Pure Oudh Reserve',
    family: 'Woody Oudh',
    gender: 'Men',
    collectionTier: 'Royal Editions',
    isFeatured: true,
    isBestseller: false,
    status: 'active',
    concentration: 'Pure Dehn Al Oudh',
    oilConcentrationPct: 45,
    longevity: '18+ Hours',
    sillage: 'Royal Trail',
    rating: 4.98,
    reviewCount: 119,
    shortDescription:
      'Unadulterated hydro-distilled wild Assam and Trat agarwood aged in crystal decanters for an intoxicating, noble woody aura.',
    story:
      'Crafted for true connoisseurs of traditional Arabian perfumery, Dehn Al Oudh Royale unites the rich warmth of vintage Assam Hindi oudh with the sweet, honeyed spice of Trat agarwood. Zero synthetic extenders—only pure liquid gold matured to perfection.',
    keyNotes: ['Oudh', 'Sandalwood', 'Amber'],
    pyramid: {
      top: [
        {
          name: 'Wild Trat Agarwood',
          origin: 'Eastern Thailand',
          description: 'Sweet, spiced wood nectar with notes of dried fig and warm resin.'
        },
        {
          name: 'Nutmeg Mace',
          origin: 'Banda Islands',
          description: 'Aromatic dry warmth that bridges top and heart.'
        }
      ],
      heart: [
        {
          name: 'Vintage Assam Hindi Oudh',
          origin: 'Upper Assam, India',
          description: 'Deeply complex, leathery heartwood hydro-distilled over wood fires.'
        },
        {
          name: 'Red Myrrh Gum',
          origin: 'Somalia',
          description: 'Bittersweet ancient resin adding cathedral-like solemnity.'
        }
      ],
      base: [
        {
          name: 'Aged Indian Sandalwood',
          origin: 'Tamil Nadu, India',
          description: 'Velvety sandalwood oil used as the traditional co-distillation base.'
        },
        {
          name: 'Fossilized Amber Oil',
          origin: 'Himalayan Foothills',
          description: 'Dry, smoky mineral amber distilled in earthen deg-bhapka vessels.'
        }
      ]
    },
    variants: [
      {
        size: '30ml',
        sizeMl: 30,
        price: 6990,
        originalPrice: 8400,
        stockQuantity: 10,
        sku: 'AZ-DAO-030',
        inStock: true,
        concentrationLabel: '30ml Filigree Decanter · 45% Pure Reserve'
      },
      {
        size: '50ml',
        sizeMl: 50,
        price: 10990,
        originalPrice: 12900,
        stockQuantity: 14,
        sku: 'AZ-DAO-050',
        inStock: true,
        concentrationLabel: '50ml Filigree Decanter · 45% Pure Reserve'
      },
      {
        size: '100ml',
        sizeMl: 100,
        price: 18990,
        originalPrice: 22500,
        stockQuantity: 8,
        sku: 'AZ-DAO-100',
        inStock: true,
        concentrationLabel: '100ml Imperial Lattice Flacon · 45% Pure Reserve'
      }
    ],
    images: [IMG_DEHN, IMG_SULTAN, HERO_IMAGE, HERITAGE_IMAGE],
    craftsmanshipNote: 'Traditional Deg-Bhapka hydro-distillation · Single-estate heartwood.'
  },
  {
    id: 'azhar-04',
    slug: 'imperial-rose-and-musk',
    name: 'Imperial Rose & Musk',
    arabicTitle: 'ورد الطائف والمسك',
    subtitle: 'Thirty-Petal Taif Damask Rose, White Gazelle Musk & Saffron',
    family: 'Floral',
    gender: 'Women',
    collectionTier: 'Bestsellers',
    isFeatured: true,
    isBestseller: true,
    status: 'active',
    concentration: 'Extrait de Parfum',
    oilConcentrationPct: 35,
    longevity: '14+ Hours',
    sillage: 'Commanding',
    rating: 4.94,
    reviewCount: 212,
    shortDescription:
      'Over 4,000 hand-picked high-altitude Taif rose blossoms per bottle, woven with powdery white musk accord and golden saffron.',
    story:
      'High in the Sarawat Mountains of Taif, thirty-petal damask roses are harvested before sunrise when their essential oil concentration peaks. Imperial Rose & Musk captures that dewy, honey-spiced crimson bloom and rests it upon a cloud of botanical white musk, cashmere wood, and white amber.',
    keyNotes: ['Rose', 'Musk', 'Saffron', 'Amber'],
    pyramid: {
      top: [
        {
          name: 'High-Altitude Taif Rose Otto',
          origin: 'Al Hada, Taif',
          description: 'Crisp, honeyed, lemon-tinged rose oil of unmatched radiance.'
        },
        {
          name: 'Pink Peppercorn & Saffron',
          origin: 'Reunion Island & Iran',
          description: 'Sparkling rosy spice that highlights the fresh petals.'
        }
      ],
      heart: [
        {
          name: 'Isparta Rose Absolute',
          origin: 'Anatolia, Turkey',
          description: 'Jammy, dark crimson velvet rose heart.'
        },
        {
          name: 'Orris Butter (Iris Pallida)',
          origin: 'Florence, Italy',
          description: 'Three-year aged rhizome butter imparting suede-like powdery elegance.'
        }
      ],
      base: [
        {
          name: 'Royal White Tahara Musk',
          origin: 'Arabian Atelier Accord',
          description: 'Luminous, clean, skin-caressing botanical musk.'
        },
        {
          name: 'White Amber & Cashmere Wood',
          origin: 'Grasse & Riyadh',
          description: 'Silky warm cocoon that keeps the rose blooming for 14+ hours.'
        }
      ]
    },
    variants: [
      {
        size: '30ml',
        sizeMl: 30,
        price: 4490,
        originalPrice: 5400,
        stockQuantity: 25,
        sku: 'AZ-IRM-030',
        inStock: true,
        concentrationLabel: '30ml Ruby Crystal · 35% Extrait'
      },
      {
        size: '50ml',
        sizeMl: 50,
        price: 7290,
        originalPrice: 8600,
        stockQuantity: 32,
        sku: 'AZ-IRM-050',
        inStock: true,
        concentrationLabel: '50ml Ruby Crystal · 35% Extrait'
      },
      {
        size: '100ml',
        sizeMl: 100,
        price: 12490,
        originalPrice: 14900,
        stockQuantity: 19,
        sku: 'AZ-IRM-100',
        inStock: true,
        concentrationLabel: '100ml Sovereign Medallion · 35% Extrait'
      }
    ],
    images: [IMG_ROSE, HERO_IMAGE, IMG_AMBER, HERITAGE_IMAGE],
    craftsmanshipNote: 'Contains first-press spring harvest Taif Rose Otto.'
  },
  {
    id: 'azhar-05',
    slug: 'velvet-white-musk-al-haramain',
    name: 'Musk Al-Qasr Blanc',
    arabicTitle: 'مسك القصر الأبيض',
    subtitle: 'Pure Tahara White Musk, Florentine Iris & Mysore Sandalwood',
    family: 'Fresh Musks',
    gender: 'Unisex',
    collectionTier: 'Bestsellers',
    isFeatured: false,
    isBestseller: true,
    status: 'active',
    concentration: 'Royal Eau de Parfum',
    oilConcentrationPct: 30,
    longevity: '12+ Hours',
    sillage: 'Moderate-High',
    rating: 4.89,
    reviewCount: 168,
    shortDescription:
      'An ethereal, regal white musk composition layered with steamed rice accord, white lotus, and creamy sandalwood.',
    story:
      'Designed for serene sophistication and layering rituals, Musk Al-Qasr Blanc translates the traditional Arabian post-bath Misk Al-Tahara ritual into a fine sprayable parfum. Whisper-soft white lotus and bergamot melt into a heart of alabaster musk and aged Mysore sandalwood.',
    keyNotes: ['Musk', 'Sandalwood', 'Rose'],
    pyramid: {
      top: [
        {
          name: 'Calabrian Bergamot & White Lotus',
          origin: 'Southern Italy',
          description: 'Translucent, dewy opening that feels like cool marble at dawn.'
        },
        {
          name: 'White Cardamom Blossom',
          origin: 'Malabar Coast',
          description: 'Cool, aromatic spice without heaviness.'
        }
      ],
      heart: [
        {
          name: 'Alabaster Tahara Musk',
          origin: 'Madinah Tradition',
          description: 'Creamy, cotton-pure musk with a subtle pearlescent warmth.'
        },
        {
          name: 'White Tea & Jasmine Sambac',
          origin: 'Fujian & Madurai',
          description: 'Delicate floral serenity.'
        }
      ],
      base: [
        {
          name: 'Creamy Mysore Sandalwood',
          origin: 'Southern India',
          description: 'Milky, meditative wood foundation.'
        },
        {
          name: 'Ambrette Seed Absolute',
          origin: 'Ecuador',
          description: 'Rare botanical hibiscus musk with a natural skin-like magnetism.'
        }
      ]
    },
    variants: [
      {
        size: '30ml',
        sizeMl: 30,
        price: 3690,
        originalPrice: 4500,
        stockQuantity: 40,
        sku: 'AZ-MQB-030',
        inStock: true,
        concentrationLabel: '30ml Flacon · 30% Royal EDP'
      },
      {
        size: '50ml',
        sizeMl: 50,
        price: 5890,
        originalPrice: 6990,
        stockQuantity: 35,
        sku: 'AZ-MQB-050',
        inStock: true,
        concentrationLabel: '50ml Signature Crystal · 30% Royal EDP'
      },
      {
        size: '100ml',
        sizeMl: 100,
        price: 9990,
        originalPrice: 11900,
        stockQuantity: 20,
        sku: 'AZ-MQB-100',
        inStock: true,
        concentrationLabel: '100ml Sovereign Flacon · 30% Royal EDP'
      }
    ],
    images: [IMG_DEHN, IMG_AMBER, IMG_ROSE, HERITAGE_IMAGE],
    craftsmanshipNote: 'Cold-macerated for 120 days to preserve delicate top-note luminosity.'
  },
  {
    id: 'azhar-06',
    slug: 'majestic-saffron-and-oudh',
    name: 'Zafran & Leather Imperiale',
    arabicTitle: 'زعفران وجلد إمبراطوري',
    subtitle: 'Red Khorasan Saffron, Arabian Saddle Leather & Smoked Oudh',
    family: 'Oriental Amber',
    gender: 'Men',
    collectionTier: 'New Arrivals',
    isFeatured: true,
    isBestseller: false,
    status: 'active',
    concentration: 'Extrait de Parfum',
    oilConcentrationPct: 36,
    longevity: '18+ Hours',
    sillage: 'Royal Trail',
    rating: 4.93,
    reviewCount: 94,
    shortDescription:
      'A bold, equestrian-inspired Arabian extrait uniting red saffron threads, birch-tar leather, and resinous agarwood.',
    story:
      'Paying homage to the noble Arabian thoroughbreds, Zafran & Leather Imperiale pairs a fiery overdose of Khorasan saffron and blood orange with supple saddle leather, vetiver root, and dark Cambodian oudh.',
    keyNotes: ['Saffron', 'Oudh', 'Amber'],
    pyramid: {
      top: [
        {
          name: 'Red Khorasan Saffron',
          origin: 'Khorasan Province',
          description: 'Intense metallic-honeyed saffron spice.'
        },
        {
          name: 'Sicilian Blood Orange & Thyme',
          origin: 'Mount Etna, Italy',
          description: 'Aromatic bittersweet herbal-citrus spark.'
        }
      ],
      heart: [
        {
          name: 'Cured Arabian Saddle Leather',
          origin: 'Artisanal Accord',
          description: 'Supple, birch-smoked suede infused with frankincense resin.'
        },
        {
          name: 'Cypriol (Nagarmotha) Heart',
          origin: 'Madhya Pradesh, India',
          description: 'Earthy, dark woody-papyrus root that deepens the leather.'
        }
      ],
      base: [
        {
          name: 'Smoked Agarwood & Cade Oil',
          origin: 'Cambodia & Spain',
          description: 'Warm wood embers and rich resinous oudh.'
        },
        {
          name: 'Golden Amber & Patchouli Leaf',
          origin: 'Sumatra, Indonesia',
          description: 'Velvety dark chocolate-earthy finish.'
        }
      ]
    },
    variants: [
      {
        size: '30ml',
        sizeMl: 30,
        price: 4990,
        originalPrice: 5990,
        stockQuantity: 22,
        sku: 'AZ-ZLI-030',
        inStock: true,
        concentrationLabel: '30ml Travel Flacon · 36% Extrait'
      },
      {
        size: '50ml',
        sizeMl: 50,
        price: 7890,
        originalPrice: 9400,
        stockQuantity: 19,
        sku: 'AZ-ZLI-050',
        inStock: true,
        concentrationLabel: '50ml Signature Crystal · 36% Extrait'
      },
      {
        size: '100ml',
        sizeMl: 100,
        price: 13490,
        originalPrice: 15900,
        stockQuantity: 11,
        sku: 'AZ-ZLI-100',
        inStock: true,
        concentrationLabel: '100ml Sovereign Flacon · 36% Extrait'
      }
    ],
    images: [HERO_IMAGE, IMG_SULTAN, IMG_AMBER, HERITAGE_IMAGE],
    craftsmanshipNote: 'Infused with genuine saffron stigmas prior to final bottling.'
  },
  {
    id: 'azhar-07',
    slug: 'ward-al-malika-oudh',
    name: 'Ward Al-Malika Nocturne',
    arabicTitle: 'ورد الملكة الليلي',
    subtitle: 'Black Velvet Rose, Lychee Nectar, Incense & Dark Oudh',
    family: 'Floral',
    gender: 'Women',
    collectionTier: 'New Arrivals',
    isFeatured: false,
    isBestseller: false,
    status: 'active',
    concentration: 'Extrait de Parfum',
    oilConcentrationPct: 35,
    longevity: '14+ Hours',
    sillage: 'Commanding',
    rating: 4.91,
    reviewCount: 87,
    shortDescription:
      'A hypnotic floral-oriental tapestry where Damascus rose meets ruby pomegranate, frankincense tears, and velvety oudh.',
    story:
      'Crafted for grand evening soirées, Ward Al-Malika Nocturne contrasts the jewel-like tartness of ruby pomegranate and blackcurrant bud against an opulent heart of Damascus rose and smoky incense, resting on a sensual pillow of sandalwood and oudh.',
    keyNotes: ['Rose', 'Oudh', 'Amber', 'Musk'],
    pyramid: {
      top: [
        {
          name: 'Ruby Pomegranate & Blackcurrant Bud',
          origin: 'Kandahar & Burgundy',
          description: 'Lush, jewel-toned fruit nectar without cloying sweetness.'
        },
        {
          name: 'Davana Blossom',
          origin: 'Southern India',
          description: 'Boozy, herbaceous fruit complexity.'
        }
      ],
      heart: [
        {
          name: 'Midnight Damascus Rose',
          origin: 'Damascus Valley',
          description: 'Rich, spicy-velvet crimson petals.'
        },
        {
          name: 'Silver Frankincense Smoke',
          origin: 'Oman',
          description: 'Mystical incense veil wrapping the floral bouquet.'
        }
      ],
      base: [
        {
          name: 'Sweet Agarwood & Cashmeran',
          origin: 'Sylhet & Grasse',
          description: 'Smooth agarwood polished with cashmere musk.'
        },
        {
          name: 'Golden Benzoin & Musk',
          origin: 'Laos',
          description: 'Warm, resinous trail that commands attention.'
        }
      ]
    },
    variants: [
      {
        size: '30ml',
        sizeMl: 30,
        price: 4590,
        originalPrice: 5500,
        stockQuantity: 20,
        sku: 'AZ-WMN-030',
        inStock: true,
        concentrationLabel: '30ml Ruby Flacon · 35% Extrait'
      },
      {
        size: '50ml',
        sizeMl: 50,
        price: 7490,
        originalPrice: 8900,
        stockQuantity: 24,
        sku: 'AZ-WMN-050',
        inStock: true,
        concentrationLabel: '50ml Signature Crystal · 35% Extrait'
      },
      {
        size: '100ml',
        sizeMl: 100,
        price: 12890,
        originalPrice: 15200,
        stockQuantity: 14,
        sku: 'AZ-WMN-100',
        inStock: true,
        concentrationLabel: '100ml Sovereign Flacon · 35% Extrait'
      }
    ],
    images: [IMG_ROSE, IMG_DEHN, HERO_IMAGE, HERITAGE_IMAGE],
    craftsmanshipNote: 'Enfleurage-inspired dual rose extraction for three-dimensional bloom.'
  },
  {
    id: 'azhar-08',
    slug: 'mysore-sandalwood-oudh-santal',
    name: 'Santal Al-Mamlaka',
    arabicTitle: 'صندل المملكة الفاخر',
    subtitle: 'Imperial Mysore Sandalwood, Roasted Cardamom & White Oudh',
    family: 'Woody Oudh',
    gender: 'Unisex',
    collectionTier: 'Royal Editions',
    isFeatured: true,
    isBestseller: true,
    status: 'active',
    concentration: 'Extrait de Parfum',
    oilConcentrationPct: 36,
    longevity: '14+ Hours',
    sillage: 'Commanding',
    rating: 4.96,
    reviewCount: 142,
    shortDescription:
      'Sacred government-reserve Mysore sandalwood co-distilled with green Malabar cardamom, roasted fig leaf, and white agarwood.',
    story:
      'Santal Al-Mamlaka celebrates the centuries-old trade route between the Malabar coast and the Arabian Peninsula. Rare aged Santalum album heartwood is slow-distilled at low pressure to preserve its butter-rich α-santalol creaminess, illuminated by crushed green cardamom and white oudh.',
    keyNotes: ['Sandalwood', 'Oudh', 'Musk', 'Saffron'],
    pyramid: {
      top: [
        {
          name: 'Green Alleppey Cardamom',
          origin: 'Kerala, India',
          description: 'Freshly crushed aromatic pods with cool spicy lift.'
        },
        {
          name: 'Wild Fig Leaf & Saffron',
          origin: 'Mediterranean Basin',
          description: 'Green lactonic sap and golden warmth.'
        }
      ],
      heart: [
        {
          name: 'Reserve Mysore Sandalwood',
          origin: 'Mysuru, Karnataka',
          description: 'Unrivaled buttery, sacred wood heart with natural longevity.'
        },
        {
          name: 'Violet Leaf & Iris Root',
          origin: 'Tuscany, Italy',
          description: 'Velvety texture that binds the wood to skin.'
        }
      ],
      base: [
        {
          name: 'White Qi-Nan Oudh Accord',
          origin: 'Hainan & Cambodia',
          description: 'Cooling, honey-resinous rare agarwood.'
        },
        {
          name: 'Tonka Bean & Skin Musk',
          origin: 'Venezuela',
          description: 'Warm almond-coumarin drydown lasting well into the next day.'
        }
      ]
    },
    variants: [
      {
        size: '30ml',
        sizeMl: 30,
        price: 5190,
        originalPrice: 6200,
        stockQuantity: 18,
        sku: 'AZ-SAM-030',
        inStock: true,
        concentrationLabel: '30ml Travel Flacon · 36% Extrait'
      },
      {
        size: '50ml',
        sizeMl: 50,
        price: 8190,
        originalPrice: 9600,
        stockQuantity: 22,
        sku: 'AZ-SAM-050',
        inStock: true,
        concentrationLabel: '50ml Signature Crystal · 36% Extrait'
      },
      {
        size: '100ml',
        sizeMl: 100,
        price: 14290,
        originalPrice: 16800,
        stockQuantity: 10,
        sku: 'AZ-SAM-100',
        inStock: true,
        concentrationLabel: '100ml Sovereign Decanter · 36% Extrait'
      }
    ],
    images: [IMG_AMBER, IMG_DEHN, IMG_SULTAN, HERITAGE_IMAGE],
    craftsmanshipNote: 'Crafted with sustainably certified aged Santalum album heartwood.'
  }
];

export const TESTIMONIALS: CustomerTestimonial[] = [
  {
    id: 'test-1',
    customerName: 'Nawabzada Tariq Al-Mansoor',
    role: 'Private Collector & Hospitality Director',
    city: 'Hyderabad',
    perfumePurchased: 'Sultan Al Oudh',
    bottleSize: '100ml',
    rating: 5,
    quote:
      'Having collected extraits from London, Muscat, and Dubai for twenty years, Sultan Al Oudh stands shoulder-to-shoulder with flacons costing ₹45,000. Two sprays on my sherwani lasted 22 hours through a winter wedding reception.',
    verifiedDate: 'October 2026'
  },
  {
    id: 'test-2',
    customerName: 'Dr. Meherunnisa Kidwai',
    role: 'Chief Dermatologist & Patron of Haute Parfumerie',
    city: 'New Delhi',
    perfumePurchased: 'Imperial Rose & Musk',
    bottleSize: '50ml',
    rating: 5,
    quote:
      'Most rose perfumes turn synthetic within an hour. Imperial Rose & Musk smells like freshly crushed Taif petals steeped in pure white tahara musk. Zero alcohol harshness on the skin and constant compliments in my clinic.',
    verifiedDate: 'November 2026'
  },
  {
    id: 'test-3',
    customerName: 'Vikramaditya Singhania',
    role: 'Managing Partner, Heritage Ventures',
    city: 'Mumbai',
    perfumePurchased: 'Royal Amber Noir',
    bottleSize: '100ml',
    rating: 5,
    quote:
      'The presentation box, heavy cut-crystal bottle, and the Hojari frankincense opening of Royal Amber Noir are extraordinary. Delivered to South Mumbai in 36 hours with white-glove packaging.',
    verifiedDate: 'October 2026'
  }
];

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Delhi (NCT)',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal'
];

export const FAQ_ITEMS = [
  {
    question: 'What makes AL AZHAR PERFUMES last 14 to 18+ hours on skin?',
    answer:
      'Unlike commercial Designer Eau de Toilette or standard Eau de Parfum sprays that contain 10%–15% fragrance oil diluted in fast-evaporating alcohol, our creations are formulated as Extraits de Parfum and Pure Reserves with 30% to 45% natural oil concentration. Each batch is macerated for 120 to 270 days with natural fixatives like aged Mysore sandalwood, Omani labdanum, and botanical musk.'
  },
  {
    question: 'Do you use authentic Dehn Al Oudh and natural botanicals?',
    answer:
      'Yes. Our oudh-forward compositions—including Sultan Al Oudh and Dehn Al Oudh Royale—incorporate genuine hydro-distilled agarwood from Koh Kong (Cambodia), Upper Assam (India), and Trat (Thailand), paired with first-harvest Kashmiri saffron and high-altitude Taif rose otto.'
  },
  {
    question: 'How does Cash on Delivery (COD) and shipping across India work?',
    answer:
      'We offer complimentary insured Royal Express delivery across all serviceable PIN codes in India on orders above ₹1,499 (₹99 flat insured shipping below ₹1,499). Both prepaid Razorpay (UPI, Credit/Debit Cards, NetBanking) and Cash on Delivery (COD) are supported, with dispatch within 24 hours in tamper-evident luxury coffrets.'
  },
  {
    question: 'Which bottle size should I choose—30ml, 50ml, or 100ml?',
    answer:
      'Because our Extraits contain up to 45% oil concentration, only 2 to 3 sprays are needed per wear. A 30ml flacon provides approximately 320 sprays (3–4 months of daily wear), the 50ml Signature Crystal provides 550 sprays, and the 100ml Sovereign Decanter offers our highest collector value per millilitre.'
  },
  {
    question: 'Can I place a bespoke or gifting order directly via WhatsApp?',
    answer:
      'Certainly. Every product page and cart drawer features a 1-Click "Order via WhatsApp" concierge button that pre-fills your selected fragrance, bottle size, SKU, and price directly to our Senior Fragrance Concierge (+91 7017652090) for immediate assistance.'
  }
];
