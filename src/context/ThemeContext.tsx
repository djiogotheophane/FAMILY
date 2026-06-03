import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

export interface RealDish {
  id: string;
  name: string;
  englishName: string;
  description: string;
  descriptionEn: string;
  price: number;
  image: string;
  spicyLevel: 0 | 1 | 2 | 3;
  tags: string[];
}

export interface DesignModel {
  id: number;
  nameFr: string;
  nameEn: string;
  taglineFr: string;
  taglineEn: string;
  badge: string;
  colorNameFr: string;
  colorNameEn: string;
  
  // Custom theme colors for injection
  brandGold: string;
  brandRed: string;
  brandGreen: string;
  brandBeige: string;
  brandDark: string;
  brandCharcoal: string;
  textPrimary: string;
  textMuted: string;
  
  // Custom set of 4 premium real dishes for this specific model
  dishes: RealDish[];
  
  // Unsplash Premium Curated High-Res Atmosphere Images
  heroImage: string;
  galleryImages: string[];
}

interface ThemeContextType {
  activeModelId: number;
  setActiveModelId: (id: number) => void;
  isLightMode: boolean;
  setIsLightMode: (light: boolean) => void;
  isAutoCycle: boolean;
  setIsAutoCycle: (cycle: boolean) => void;
  currentModel: DesignModel;
  modelsList: DesignModel[];
  cycleTimeRemaining: number; // percentage of timer remaining for animation
}

const DESIGN_MODELS: DesignModel[] = [
  {
    id: 1,
    nameFr: "L'Éclat d'Or de Bangkok",
    nameEn: "Bangkok Golden Glow",
    taglineFr: "La tradition royale et l'ancestrale noblesse impériale du Siam céleste.",
    taglineEn: "Royal traditions and the imperial grandeur of vintage celestial Siam.",
    badge: "🏆 ROYAL GOLD",
    colorNameFr: "Or Impérial",
    colorNameEn: "Imperial Gold",
    brandGold: "#D4AF37",
    brandRed: "#C83232",
    brandGreen: "#2E8B57",
    brandBeige: "#F5E6C8",
    brandDark: "#111112",
    brandCharcoal: "#1C1C1E",
    textPrimary: "#F5E6C8",
    textMuted: "rgba(245, 230, 200, 0.65)",
    heroImage: "https://images.unsplash.com/photo-1548943487-a2e4e43b4853?auto=format&fit=crop&q=80&w=1400",
    galleryImages: [
      "https://images.unsplash.com/photo-1626804475315-7798725841fe?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1548943487-a2e4e43b4853?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&q=80&w=800"
    ],
    dishes: [
      {
        id: "m01-d1",
        name: "Massaman Gai Impérial",
        englishName: "Royal Massaman Confit Chicken",
        description: "Un curry or et onctueux mijoté 8 heures au lait de coco frais, cannelle, cardamome, petites pommes de terre fondantes et cacahuètes grillées.",
        descriptionEn: "Golden creamy curry simmered 8 hours in fresh hand-pressed coconut cream, Ceylon cinnamon, baby potatoes, and premium roasted peanuts.",
        price: 310,
        image: "https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?auto=format&fit=crop&q=80&w=800",
        spicyLevel: 1,
        tags: ["signature", "best-seller"]
      },
      {
        id: "m01-d2",
        name: "Khao Soi Chiang Mai",
        englishName: "Chiang Mai Golden Noodle Soup",
        description: "Soupe de nouilles de blé croustillantes et tendres baignant dans un riche et soyeux bouillon de curry jaune doré aromatique aux échalotes confites.",
        descriptionEn: "Crispy and tender wheat egg noodles resting in a aromatic yellow coconut curry broth with soft shallots and local pickled cabbage.",
        price: 290,
        image: "https://images.unsplash.com/photo-1548943487-a2e4e43b4853?auto=format&fit=crop&q=80&w=800",
        spicyLevel: 2,
        tags: ["signature"]
      },
      {
        id: "m01-d3",
        name: "Pad Thai Boran Ancestral",
        englishName: "Classic Royal Pad Thai",
        description: "L'authentique classique de la Cour Impériale : nouilles de riz sautées aux œufs fermiers, crevettes géantes, pulpe blanche de tamarin sauvage et ciboule.",
        descriptionEn: "True heritage royal Pad Thai: flat rice noodles wok-tossed with local farms eggs, giant tail-on prawns, real forest sour tamarind juice.",
        price: 280,
        image: "https://images.unsplash.com/photo-1626804475315-7798725841fe?auto=format&fit=crop&q=80&w=800",
        spicyLevel: 0,
        tags: ["best-seller", "signature"]
      },
      {
        id: "m01-d4",
        name: "Mango Sticky Rice Imperial",
        englishName: "Nectar Mango Sticky Rice",
        description: "Le dessert culte : riz gluant parfumé à la vapeur de pandan sauvage et crème de coco chaude salée, accompagné de mangues jaunes extra douces tranchées.",
        descriptionEn: "Sweet sticky rice infused with fresh wild pandan aroma and warm salted coconut cream served with honeyed Nam Dok Mai mango slices.",
        price: 180,
        image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=800",
        spicyLevel: 0,
        tags: ["gluten-free", "vegan"]
      }
    ]
  },
  {
    id: 2,
    nameFr: "Siam Botanique Émeraude",
    nameEn: "Siam Botanical Emerald",
    taglineFr: "Un vent de fraîcheur herbeux, d'aromates bios et de délices légers de la forêt.",
    taglineEn: "A breath of green wild herbs, garden aromatics, and clean organic forest cooking.",
    badge: "🌱 CERTIFIED ORGANIC",
    colorNameFr: "Vert Menthe",
    colorNameEn: "Emerald Mint",
    brandGold: "#2E8B57",
    brandRed: "#C83232",
    brandGreen: "#4ADE80",
    brandBeige: "#E6F5EC",
    brandDark: "#09120E",
    brandCharcoal: "#121F18",
    textPrimary: "#E6F5EC",
    textMuted: "rgba(230, 245, 236, 0.65)",
    heroImage: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&q=80&w=1400",
    galleryImages: [
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1569154941061-e231b4725ef1?auto=format&fit=crop&q=80&w=800"
    ],
    dishes: [
      {
        id: "m02-d1",
        name: "Miang Kham Som Sauvage",
        englishName: "Herbal Wild Leaf Wrap",
        description: " Feuilles de bétel sauvages fraîches à garnir d'ail violet, piment oiseau, gingembre frais râpé, citron vert bio croustillant, cacahuètes et sirop caramélisé de palmier.",
        descriptionEn: "Traditional edible Betel leaves served with purple garlic, bird's eye chili, sweet sliced ginger, raw peanuts, roasted coconut, and wild palm sauce.",
        price: 195,
        image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=800",
        spicyLevel: 1,
        tags: ["vegetarian", "vegan", "gluten-free"]
      },
      {
        id: "m02-d2",
        name: "Gaeng Keow Wan Tofu",
        englishName: "Botanical Tofu Green Curry",
        description: "Curry vert aromatique fait maison aux piments verts d'alentours, lait de coco crémeux, aubergines siamoises violettes, mini orchidées de pois et cubes de tofu soyeux croustillants.",
        descriptionEn: "Vibrant local green chili curry with sweet coconut juice, purple golf ball Thai eggplants, wild pea flowers, and golden organic crispy tofu cubes.",
        price: 260,
        image: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&q=80&w=800",
        spicyLevel: 2,
        tags: ["vegetarian", "vegan", "gluten-free"]
      },
      {
        id: "m02-d3",
        name: "Khao Phad Kaeng Khiao Wan",
        englishName: "Wok Basil Infused Rice",
        description: "Riz parfumé sauté au wok à la pâte de basilic doux frais, haricots serpent croquants, kaffir râpé et pousses de bambou tendres.",
        descriptionEn: "Premium jasmine rice wok-fried with pure sweet basil puree, fresh snapped green beans, lime leaf slivers, and baby bamboo shoots.",
        price: 230,
        image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&q=80&w=800",
        spicyLevel: 1,
        tags: ["vegetarian", "vegan"]
      },
      {
        id: "m02-d4",
        name: "Khanom Krok à l'Herbe Douce",
        englishName: "Coconuts Custard Sweet Bites",
        description: "Petites crêpes chaudes de crème de coco fondante, cuites sous vos yeux avec un chapeau de ciboullette caramélisée et maïs doux local.",
        descriptionEn: "Melt-in-mouth traditional baked miniature spherical hot pockets of fresh coconut milk pudding with caramelized sweet garden chives.",
        price: 155,
        image: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&q=80&w=800",
        spicyLevel: 0,
        tags: ["vegetarian", "gluten-free"]
      }
    ]
  },
  {
    id: 3,
    nameFr: "Koh Samui Chili Pourpre",
    nameEn: "Sunset Chili Crimson",
    taglineFr: "La force vibrante des piments sauvages rôtis, des épices du wok et fruits de mer volcaniques.",
    taglineEn: "The deep energetic snap of flame-roasted chilies, sea salts, and active wok cooking.",
    badge: "🔥 CHEF SPICY LEVEL",
    colorNameFr: "Chili Cardinal",
    colorNameEn: "Chili Crimson",
    brandGold: "#FF7A59",
    brandRed: "#C22E2E",
    brandGreen: "#FFD700",
    brandBeige: "#FFF5F2",
    brandDark: "#170D0A",
    brandCharcoal: "#23130F",
    textPrimary: "#FFF5F2",
    textMuted: "rgba(255, 245, 242, 0.65)",
    heroImage: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=1400",
    galleryImages: [
      "https://images.unsplash.com/photo-1617093727343-374698b1b08d?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&q=80&w=800"
    ],
    dishes: [
      {
        id: "m03-d1",
        name: "Yum Woon Sen Talay Volcanique",
        englishName: "Zesty Glass Noodle Seafood Salad",
        description: "Salade tiède de nouilles de haricot de verre translucides, crevettes tigrées, calmar local, ail violet écrasé, piments oiseau concassés et citron de Samui.",
        descriptionEn: "Warm fire-tossed transparent glass noodles loaded with local prawns, tender squid rings, raw purple garlic, hand-bruised red chilies, and sour lime.",
        price: 250,
        image: "https://images.unsplash.com/photo-1617093727343-374698b1b08d?auto=format&fit=crop&q=80&w=800",
        spicyLevel: 3,
        tags: ["spicy", "signature"]
      },
      {
        id: "m03-d2",
        name: "Gaeng Som Curry du Sud",
        englishName: "Fiery Sea Bass Southern Curry",
        description: "Curry de bouillon orange vif sans coco originaire des îles du Sud, à la chair de bar poché, bambou amer, curcuma frais et piments déchaînés.",
        descriptionEn: "Bright intense coconut-free yellow-orange broth cooked with whole sea bass cuts, crushed forest galangal, and intense hot Thai spice keys.",
        price: 320,
        image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=800",
        spicyLevel: 3,
        tags: ["spicy", "gluten-free"]
      },
      {
        id: "m03-d3",
        name: "Neua Pad Krapow d'Angus",
        englishName: "Wok Holy Basil Angus Beef",
        description: "Effiloché de bœuf Angus de premier choix sauté en tempête de wok avec piments du pays rôtis, sauce d'huître supérieure et torrent de basilic sacré.",
        descriptionEn: "Prime dry-aged Angus beef wok-fried in extreme heat with red-hot chilies, slow-cooked molasses soy glaze, and fresh peppery holy basil leaves.",
        price: 275,
        image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&q=80&w=800",
        spicyLevel: 3,
        tags: ["best-seller"]
      },
      {
        id: "m03-d4",
        name: "Sorbet Citron Piment Confit",
        englishName: "Spicy Lime Island Sorbet",
        description: "Un sorbet glacé de citron vert sauvage pressé et un coulis piquant au sucre de canne roussie aromatisé à la menthe. Étonnant et vivifiant.",
        descriptionEn: "Crafted frozen lime sorbet topped with custom direct sweet candied red chili nectars and garden fresh crushed peppermint keys.",
        price: 160,
        image: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&q=80&w=800",
        spicyLevel: 1,
        tags: ["vegan", "gluten-free"]
      }
    ]
  },
  {
    id: 4,
    nameFr: "L'Orchidée Impériale en Soie",
    nameEn: "Royal Orchid Silk",
    taglineFr: "L'harmonie précieuse de la fleur de pois papillon, du crabe royal et du faste aristocratique.",
    taglineEn: "The premium display of butterfly pea colors, local blue crabs, and elite Siam lifestyle.",
    badge: "🔮 MAJESTIC LUXURY",
    colorNameFr: "Velours Orchidée",
    colorNameEn: "Orchid Violet",
    brandGold: "#C084FC",
    brandRed: "#EA580C",
    brandGreen: "#10B981",
    brandBeige: "#F9F5FC",
    brandDark: "#100B1A",
    brandCharcoal: "#1A1226",
    textPrimary: "#F9F5FC",
    textMuted: "rgba(249, 245, 252, 0.65)",
    heroImage: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=1400",
    galleryImages: [
      "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&q=80&w=800"
    ],
    dishes: [
      {
        id: "m04-d1",
        name: "Chor Muang Fleur de Crabe",
        englishName: "Vibrant Steamed Flower Dumplings",
        description: "Rares et fins raviolis de riz faits main en forme d'orchidées, colorés au bleu naturel de pois papillon, farcis de chair fine de crabe royal et d'échalotes rôties.",
        descriptionEn: "Highly rare artisanal hand-carved flour flower gems naturally dyed in blue pea blossom, filled with local blue crab meat flakes and roasts.",
        price: 270,
        image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=800",
        spicyLevel: 0,
        tags: ["signature", "best-seller"]
      },
      {
        id: "m04-d2",
        name: "Plah Nueng Lime Impératrice",
        englishName: "Noble Steamed Ginger Seabass",
        description: "Fines darnes de bar cuit à la vapeur de gingembre doux sauvage sous une pluie de jus de lime fraîche pressée, ail écrasé et tiges de coriandre.",
        descriptionEn: "Whole soft sea bass loin simmered slowly in rich clear ginger and key lime sauce, topped with wild crushed garlic and coriander twigs.",
        price: 390,
        image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=800",
        spicyLevel: 1,
        tags: ["signature", "gluten-free"]
      },
      {
        id: "m04-d3",
        name: "Curry de Crabe à la Carapace Molle",
        englishName: "Soft-Shell Golden Dry Curry",
        description: "Crabes entiers croustillants à la carapace tendre sautés au wok au curry jaune crémeux infusé de lait concentré, poivrons doux, œuf battu et herbes.",
        descriptionEn: "Sweet whole crispy fried local softshell crabs tossed inside an ancient egg-infused creamy yellow curry sauce with red peppers and celery leaves.",
        price: 410,
        image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&q=80&w=800",
        spicyLevel: 1,
        tags: ["best-seller"]
      },
      {
        id: "m04-d4",
        name: "Khao Niew Dum à la Crème de Taro",
        englishName: "Warm Imperial Black Sticky Rice",
        description: "Riz gluant noir entier sauvage mijoté longuement, nappe riche de crème de coco tiède de taro blanc doux. Texture rustique et royale.",
        descriptionEn: "Wild unpolished antioxidant-rich black sticky rice topped with delicious warm creamy taro puree and fresh-squeezed sweet coconut fat.",
        price: 190,
        image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=800",
        spicyLevel: 0,
        tags: ["vegetarian", "vegan", "gluten-free"]
      }
    ]
  },
  {
    id: 5,
    nameFr: "L'Azur d'Andaman (Mousson Bleue)",
    nameEn: "Andaman Lagoon Blue",
    taglineFr: "L'air frais marin, poisson d'eau profonde rôti, et douceurs glacées au lait de coco.",
    taglineEn: "The oceanic breeze, deep ocean roasted snapper species, and icy tropical treats.",
    badge: "🌊 EXCLUSIF ANDAMAN",
    colorNameFr: "Océan Turquoise",
    colorNameEn: "Lagoon Teal",
    brandGold: "#38BDF8",
    brandRed: "#F97316",
    brandGreen: "#14B8A6",
    brandBeige: "#F0F9FF",
    brandDark: "#060E14",
    brandCharcoal: "#0F1E29",
    textPrimary: "#F0F9FF",
    textMuted: "rgba(240, 249, 255, 0.65)",
    heroImage: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=1400",
    galleryImages: [
      "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1569154941061-e231b4725ef1?auto=format&fit=crop&q=80&w=800"
    ],
    dishes: [
      {
        id: "m05-d1",
        name: "Tod Mun Pla D'Andaman",
        englishName: "Crafted Snapper Curry Cakes",
        description: "Beignets dorés de filet de vivaneau rouge parfumés au gingembre sauvage, galanga blanc et pignons rôtis servis avec concombre croquant dans une vinaigrette douce.",
        descriptionEn: "Golden savory fish discs made with deep-sea red snapper filet, fresh ginger keys, and snapped local yard-long beans, served with chilled vinegar chutney.",
        price: 220,
        image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=800",
        spicyLevel: 1,
        tags: ["signature"]
      },
      {
        id: "m05-d2",
        name: "Goong Ob Woonsen Impérial",
        englishName: "Claypot Pears Tiger Prawns",
        description: "Crevettes tigrées géantes entières cuites et étuvées au wok d'argile sur un lit de délicates vermicelles de verre poivrées, huile de sésame et racines de coriandre sauvage.",
        descriptionEn: "Classic claypot steamed giant tiger prawns dressed over seasoned peppery bean thread glass noodles, rich root garlic sauce, and wild celery garnish.",
        price: 380,
        image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=800",
        spicyLevel: 0,
        tags: ["signature", "best-seller"]
      },
      {
        id: "m05-d3",
        name: "Curry d'Ananas de Phuket aux Moules",
        englishName: "Phuket Pineapple Mussel Curry",
        description: "Curry de coco rouge onctueux cuit avec de savoureux morceaux acidulés d'ananas de Phuket et des moules géantes des falaises de mer locales.",
        descriptionEn: "Creamy wild red coconut curry with hand-cut sweet Phuket pineapple chunks and deep-ocean blue shelled giant cliff mussels.",
        price: 310,
        image: "https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?auto=format&fit=crop&q=80&w=800",
        spicyLevel: 2,
        tags: ["spicy"]
      },
      {
        id: "m05-d4",
        name: "Bua Loy Fleur des Tropiques",
        englishName: "Sweet Jasmine Flower Coconut Pearls",
        description: "Boules moelleuses de riz de sésame aux colorants naturels floraux indigo baignant dans une soupe crémeuse de crème de coco tiède parfumée aux grains d'orge.",
        descriptionEn: "Warm sweet soft sticky rice balls in delicate floral tones served inside hot thick coconut milk nectar and roasted sesame toppings.",
        price: 160,
        image: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&q=80&w=800",
        spicyLevel: 0,
        tags: ["vegetarian", "vegan", "gluten-free"]
      }
    ]
  }
];

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeModelId, setActiveModelId] = useState<number>(1);
  const [isLightMode, setIsLightMode] = useState<boolean>(false);
  const [isAutoCycle, setIsAutoCycle] = useState<boolean>(true);
  const [cycleTimeRemaining, setCycleTimeRemaining] = useState<number>(100);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  const CYCLE_INTERVAL = 12000; // 12 seconds per theme

  // Cycle mechanism
  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (timerRef.current) clearTimeout(timerRef.current);

    if (isAutoCycle) {
      startTimeRef.current = Date.now();
      setCycleTimeRemaining(100);

      // Smooth percentage decrease
      intervalRef.current = setInterval(() => {
        const elapsed = Date.now() - startTimeRef.current;
        const progress = Math.max(0, 100 - (elapsed / CYCLE_INTERVAL) * 100);
        setCycleTimeRemaining(progress);
      }, 100);

      // Trigger next state
      timerRef.current = setTimeout(() => {
        setActiveModelId(prev => (prev === 5 ? 1 : prev + 1));
      }, CYCLE_INTERVAL);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [activeModelId, isAutoCycle]);

  // Adjust theme variables inside Document
  const currentModel = DESIGN_MODELS.find(m => m.id === activeModelId) || DESIGN_MODELS[0];

  useEffect(() => {
    const root = document.documentElement;
    
    // Custom colors configuration map
    const gold = currentModel.brandGold;
    const red = currentModel.brandRed;
    const green = currentModel.brandGreen;
    
    // Base bg calculation
    let beige, dark, charcoal, txtPrimary, txtMuted;
    
    if (isLightMode) {
      root.classList.add('light');
      // Elegant light/pastel configuration customized based on model
      beige = "#181A1C"; // Deep charcoal text
      dark = "#FBFBF9";  // Elegant linen white background
      charcoal = "#FFFFFF"; // Clean white paper cards
      txtPrimary = "#181A1C";
      txtMuted = "rgba(24, 26, 28, 0.6)";
    } else {
      root.classList.remove('light');
      // Premium Sombre-Clair (soft/warm charcoal dark with model tint)
      beige = currentModel.brandBeige;
      dark = currentModel.brandDark;
      charcoal = currentModel.brandCharcoal;
      txtPrimary = currentModel.brandBeige;
      txtMuted = currentModel.textMuted;
    }

    root.style.setProperty('--brand-gold', gold);
    root.style.setProperty('--brand-red', red);
    root.style.setProperty('--brand-green', green);
    root.style.setProperty('--brand-beige', beige);
    root.style.setProperty('--brand-dark', dark);
    root.style.setProperty('--brand-charcoal', charcoal);
    root.style.setProperty('--text-primary', txtPrimary);
    root.style.setProperty('--text-muted', txtMuted);
    root.style.setProperty('--scroller-track', dark);

    // Also set direct Tailwind v4 color variables on DOM root
    root.style.setProperty('--color-brand-gold', gold);
    root.style.setProperty('--color-brand-red', red);
    root.style.setProperty('--color-brand-green', green);
    root.style.setProperty('--color-brand-beige', beige);
    root.style.setProperty('--color-brand-dark', dark);
    root.style.setProperty('--color-brand-charcoal', charcoal);
    root.style.setProperty('--color-text-primary', txtPrimary);
    root.style.setProperty('--color-text-muted', txtMuted);
    
  }, [activeModelId, isLightMode, currentModel]);

  return (
    <ThemeContext.Provider value={{
      activeModelId,
      setActiveModelId,
      isLightMode,
      setIsLightMode,
      isAutoCycle,
      setIsAutoCycle,
      currentModel,
      modelsList: DESIGN_MODELS,
      cycleTimeRemaining
    }}>
      {/* Dynamic CSS Injector for beautiful immediate transitions */}
      <style>{`
        :root, html, body, #root, * {
          --brand-gold: ${currentModel.brandGold};
          --brand-red: ${currentModel.brandRed};
          --brand-green: ${currentModel.brandGreen};
          --brand-beige: ${isLightMode ? '#181A1C' : currentModel.brandBeige};
          --brand-dark: ${isLightMode ? '#FBFBF9' : currentModel.brandDark};
          --brand-charcoal: ${isLightMode ? '#FFFFFF' : currentModel.brandCharcoal};
          --text-primary: ${isLightMode ? '#181A1C' : currentModel.brandBeige};
          --text-muted: ${isLightMode ? 'rgba(24, 26, 28, 0.6)' : currentModel.textMuted};

          /* Directly override Tailwind CSS v4 color variables for full reactive coverage */
          --color-brand-gold: ${currentModel.brandGold};
          --color-brand-red: ${currentModel.brandRed};
          --color-brand-green: ${currentModel.brandGreen};
          --color-brand-beige: ${isLightMode ? '#181A1C' : currentModel.brandBeige};
          --color-brand-dark: ${isLightMode ? '#FBFBF9' : currentModel.brandDark};
          --color-brand-charcoal: ${isLightMode ? '#FFFFFF' : currentModel.brandCharcoal};
          --color-text-primary: ${isLightMode ? '#181A1C' : currentModel.brandBeige};
          --color-text-muted: ${isLightMode ? 'rgba(24, 26, 28, 0.6)' : currentModel.textMuted};
        }
        body {
          background-color: var(--brand-dark) !important;
          color: var(--brand-beige) !important;
          transition: background-color 0.4s ease, color 0.4s ease;
        }
      `}</style>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
