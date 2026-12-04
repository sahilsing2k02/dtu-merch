export interface HoodieColor {
  name: string;
  hex: string;
  stripeHex?: string;
  frontGradient: string;
  backGradient: string;
  isCreamTheme?: boolean;
}

export interface HoodieProduct {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  originalPrice: number;
  discountPerUnit: number;
  specs: string[];
  colors: HoodieColor[];
  sizes: string[];
  badge: string;
  frontText: string[];
  backText: string[];
  backSubtext: string;
  image?: string;
  inStock?: boolean;
}

export interface HoodieDesignSpec {
  id: string;
  editionNumber: string;
  editionTag: string;
  title: string;
  subtitle: string;
  colourwayKey: "cream" | "plain" | "sand" | "noir";
  mrp: number;
  salePrice: number;
  baseAdvance: number;
  discountPerUnit: number;
  inStock?: boolean;
  highlights: { label: string; detail: string }[];
  gallery?: { src: string; alt: string; label: string }[];
  isReplicaPlaceholder?: boolean;
}

export interface ComparisonRow {
  feature: string;
  design1: string;
  design2: string;
  isDifferent?: boolean;
}

export const SIZE_CHART: Record<string, { chest: string; length: string; shoulder: string }> = {
  XS:  { chest: "38", length: "25", shoulder: "18" },
  S:   { chest: "40", length: "26", shoulder: "19" },
  M:   { chest: "42", length: "27", shoulder: "20" },
  L:   { chest: "44", length: "28", shoulder: "21" },
  XL:  { chest: "46", length: "29", shoulder: "22" },
  XXL: { chest: "48", length: "30", shoulder: "23" },
};

export const PICKUP_POINTS = [
  "AB4 (Academic Block 4)",
] as const;

export const HOODIE_DESIGNS: HoodieDesignSpec[] = [
  {
    id: "classico-black-27",
    editionNumber: "Daylight '27",
    editionTag: "Daylight • Jet Black Edition",
    title: "Daylight",
    subtitle:
      "Jet-black 400 GSM fleece with arched DTU Delhi front print & Class of '27 back spine print.",
    colourwayKey: "noir",
    mrp: 1500,
    salePrice: 1149,
    baseAdvance: 899,
    discountPerUnit: 0,
    inStock: true,
    isReplicaPlaceholder: false,
    gallery: [
      {
        src: "/images/daylight-front.jpg",
        alt: "Daylight front DTU Delhi Technological University arched print and black hood drawstrings close-up",
        label: "Front & Cords",
      },
      {
        src: "/images/daylight-back.jpg",
        alt: "Daylight back Class of 27 vertical spine print close-up",
        label: "Back Spine",
      },
      {
        src: "/images/daylight-fleece.jpg",
        alt: "Daylight 400 GSM heavy brushed cotton fleece and ribbed cuff stitching close-up",
        label: "400 GSM Fleece",
      },
    ],
    highlights: [
      { label: "400 GSM Fleece", detail: "Jet-black combed cotton" },
      { label: "Class of '27 Spine", detail: "Cream CLASS OF & crimson 27" },
      { label: "₹1,149 • Min ₹1,049", detail: "Bundle & CR referral savings" },
      { label: "Custom Name Print", detail: "Matching cream varsity font" },
    ],
  },
  {
    id: "heritage-design-2",
    editionNumber: "Classico",
    editionTag: "Base Edition • Clean Sleeves",
    title: "Classico",
    subtitle:
      "Off-white 400 GSM fleece with clean stripeless sleeves, arched DTU Delhi front print & DelTech back seal.",
    colourwayKey: "sand",
    mrp: 1500,
    salePrice: 1299,
    baseAdvance: 899,
    discountPerUnit: 0,
    inStock: false,
    isReplicaPlaceholder: false,
    gallery: [
      {
        src: "/images/minimo-detail-front.jpg",
        alt: "Classico front DTU Delhi collegiate print and red woven DTU collar tag close-up",
        label: "Front & Collar Tag",
      },
      {
        src: "/images/minimo-detail-back.jpg",
        alt: "Classico back DelTech university circular crest and double maroon lines close-up",
        label: "Back Seal",
      },
      {
        src: "/images/minimo-detail-fabric.jpg",
        alt: "Classico 400 GSM heavy brushed cotton fleece and ribbed cuff stitching close-up",
        label: "400 GSM Fleece",
      },
    ],
    highlights: [
      { label: "400 GSM Fleece", detail: "Heavyweight combed cotton" },
      { label: "High-Density Prints", detail: "Crisp, fade-proof crest & arch" },
      { label: "Brushed Comfort", detail: "Soft fleece & ribbed cuffs" },
      { label: "Clean Sleeves", detail: "Minimalist stripeless look" },
    ],
  },
];

export const IS_STORE_OUT_OF_STOCK = HOODIE_DESIGNS.every((d) => d.inStock === false);

export function isProductInStock(productId?: string): boolean {
  if (IS_STORE_OUT_OF_STOCK) return false;
  const designMatch = HOODIE_DESIGNS.find((d) => d.id === productId);
  if (designMatch) return designMatch.inStock !== false;
  const productMatch = products.find((p) => p.id === productId);
  if (productMatch) return productMatch.inStock !== false;
  return true;
}

export const COMPARISON_CHECKLIST: ComparisonRow[] = [
  {
    feature: "3D Fit & Fabric",
    design1: "400 GSM Brushed Cotton Fleece",
    design2: "400 GSM Brushed Cotton Fleece",
    isDifferent: false,
  },
  {
    feature: "Sleeve & Trim Styling",
    design1: "Oxblood Varsity Arm Stripes",
    design2: "Replica Preview (New Design Pending)",
    isDifferent: true,
  },
  {
    feature: "Front & Back Artwork",
    design1: "Varsity Chest Mark + DelTech Seal",
    design2: "Replica Preview (Design 02 Coming Soon)",
    isDifferent: true,
  },
  {
    feature: "Custom Name & B.Tech Batch",
    design1: "Included (Printed Under Back Seal)",
    design2: "Included (Printed Under Back Seal)",
    isDifferent: false,
  },
  {
    feature: "Sizes Available",
    design1: "S, M, L, XL, XXL",
    design2: "S, M, L, XL, XXL",
    isDifferent: false,
  },
  {
    feature: "Launch Price",
    design1: "₹1,199 (MRP ₹1,499)",
    design2: "₹1,199 (MRP ₹1,499) • Final TBD",
    isDifferent: true,
  },
];

export const products: HoodieProduct[] = [
  {
    id: "classico-black-27",
    name: "Daylight",
    subtitle:
      "Jet-black 400 GSM fleece with arched DTU Delhi front print & Class of '27 back spine print",
    price: 1149,
    originalPrice: 1500,
    discountPerUnit: 0,
    inStock: true,
    specs: ["400 GSM FLEECE", "CLASS OF '27 SPINE", "CREAM VARSITY NAME"],
    image: "/images/daylight-front.jpg",
    colors: [
      {
        name: "Jet Black • Daylight",
        hex: "#1A1A1D",
        stripeHex: "#8D1D1A",
        frontGradient: "from-[#1E1E22] via-[#161618] to-[#0E0E10]",
        backGradient: "from-[#1A1A1D] via-[#131315] to-[#0C0C0E]",
        isCreamTheme: false,
      },
    ],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    badge: "DAYLIGHT '27",
    frontText: ["DTU", "DELHI", "EST. 1941"],
    backText: ["CLASS OF", "27"],
    backSubtext: "Delhi Technological University",
  },
  {
    id: "heritage-1941",
    name: "Classico",
    subtitle:
      "Off-white 400 GSM fleece with oxblood sleeve stripes, varsity chest typography & DelTech back seal",
    price: 1399,
    originalPrice: 1399,
    discountPerUnit: 0,
    inStock: false,
    specs: ["400 GSM FLEECE", "OXBLOOD STRIPE", "PUFF & CREST PRINT"],
    image: "/images/dtu-cream-hoodie.jpg",
    colors: [
      {
        name: "Off White • Classico",
        hex: "#F5F2EB",
        stripeHex: "#781215",
        frontGradient: "from-[#F7EBDC] via-[#F2E2CC] to-[#E9D5BA]",
        backGradient: "from-[#F2E2CC] via-[#EBD9C1] to-[#E2CCB0]",
        isCreamTheme: true,
      },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    badge: "CLASSICO",
    frontText: ["DTU", "DELHI", "DELTECH"],
    backText: ["DELTECH", "SEAL"],
    backSubtext: "Delhi Technological University",
  },
  {
    id: "heritage-design-2",
    name: "Classico",
    subtitle:
      "Off-white 400 GSM fleece without sleeve stripes, arched DTU Delhi front print & DelTech back seal",
    price: 1299,
    originalPrice: 1500,
    discountPerUnit: 0,
    inStock: false,
    specs: ["400 GSM FLEECE", "CLEAN SLEEVES", "CUSTOM NAME & BATCH"],
    image: "/images/dtu-cream-hoodie.jpg",
    colors: [
      {
        name: "Off White • Classico",
        hex: "#F5F2EB",
        stripeHex: "#781215",
        frontGradient: "from-[#F7EBDC] via-[#F2E2CC] to-[#E9D5BA]",
        backGradient: "from-[#F2E2CC] via-[#EBD9C1] to-[#E2CCB0]",
        isCreamTheme: true,
      },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    badge: "CLASSICO",
    frontText: ["DTU", "DELHI", "DELTECH"],
    backText: ["DELTECH", "SEAL"],
    backSubtext: "Delhi Technological University",
  },
  {
    id: "heritage-plain",
    name: "DTU '41 Classic Hoodie (No Stripes)",
    subtitle:
      "Minimalist off-white 400 GSM fleece without sleeve stripes, varsity chest typography & DelTech back seal",
    price: 1299,
    originalPrice: 1299,
    discountPerUnit: 0,
    inStock: false,
    specs: ["400 GSM FLEECE", "CLEAN SLEEVES", "PUFF & CREST PRINT"],
    image: "/images/dtu-cream-hoodie.jpg",
    colors: [
      {
        name: "Off White (No Stripes)",
        hex: "#F5F2EB",
        frontGradient: "from-[#F7EBDC] via-[#F2E2CC] to-[#E9D5BA]",
        backGradient: "from-[#F2E2CC] via-[#EBD9C1] to-[#E2CCB0]",
        isCreamTheme: true,
      },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    badge: "MINIMAL DTU EDITION",
    frontText: ["DTU", "DELHI", "DELTECH"],
    backText: ["DELTECH", "SEAL"],
    backSubtext: "Delhi Technological University",
  },
];
