import {
  flashDeals,
  trendingProducts,
  type FlashDeal,
  type Product,
} from "../home/home-data";

export type ProductDepartment =
  | "electronics"
  | "fashion-apparel"
  | "home-living"
  | "beauty-personal-care"
  | "sports-outdoors";

export type DepartmentFilter =
  | ProductDepartment
  | "audio"
  | "all"
  | "deals-discounts"
  | "books-stationery";

export type ListingProduct = {
  id: string;
  name: string;
  brand: string;
  image: string;
  imageAlt: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  popularity: number;
  department: ProductDepartment;
  collection?: string;
  category: string;
  categorySlug?: string;
  badge?: string;
  inStock: boolean;
  stock?: number;
  features: string[];
};

type RelatedProductDetails = {
  department: ProductDepartment;
  collection?: "audio";
  category: string;
  popularity: number;
  features: string[];
};

const audioProducts: ListingProduct[] = [
  {
    id: "aerosound-pro",
    name: "AeroSound Pro Active Noise Cancelling Headphones",
    brand: "AeroSound",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDwnRUc8I6vPMvGGyc7EouHmsjKJoW3i15yiVgG8lG0k-nGItAt8NVlU1l5DjIi1I0UTYP2zxMMALEpDYQxrBkNi0p-UHgSxmVFZCYr0ZtmQWNWUw7-UrdQ5-_DSwh3Dw8o5NiTppBmkYvZ1rlCDFZXMl08pKgVGt23lHPoizNOWL1D3nwFRL4eTxktJqwTOm66cpdbQmu4Z9pYlhDPVtmXPjQbD6I4j-SmtQp_V2N-",
    imageAlt:
      "Matte graphite over-ear headphones resting on a stone pedestal",
    price: 17999,
    originalPrice: 22499,
    rating: 4.9,
    reviewCount: 1842,
    popularity: 96,
    department: "electronics",
    collection: "audio",
    category: "Over-Ear Headphones",
    badge: "Best Seller",
    inStock: true,
    features: [
      "Active Noise Cancellation",
      "Built-in Microphone",
      "USB-C Charging",
    ],
  },
  {
    id: "sonictune-earbuds",
    name: "SonicTune True Wireless Earbuds with ANC",
    brand: "SonicTune",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBHQ5EPgw9BthYPATa9ywfSnPol-XzFbrv1LfFY9-1MqoCMc6f0hO7rR746wuev5gbFqtxsTSz9EtEhxajmuJOqMj-Qi_jMyVi9fQB39Uc_Uqn17khn3a8YQCPMJ8HZnpuH1eOByeJnz5fKsO_Vza-CYUCytjzkXJF0w3dBpHexJ-KeXrAcJ0SDebbVIXTH3OAilrkqeaURmjER59MsgITGnrhjwT64HKRzYoacJr3u",
    imageAlt: "White wireless earbuds in an open charging case",
    price: 7499,
    originalPrice: 9999,
    rating: 4.7,
    reviewCount: 950,
    popularity: 92,
    department: "electronics",
    collection: "audio",
    category: "In-Ear Earbuds",
    badge: "Hot Deal",
    inStock: true,
    features: [
      "Active Noise Cancellation",
      "Water Resistant",
      "USB-C Charging",
    ],
  },
  {
    id: "bassmaster-studio",
    name: "BassMaster Studio Over-Ear Hi-Fi Headphones",
    brand: "BassMaster",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBsaF57r9O4SiDO-ENvjpCOVUMIA-NMRIlYk_XTOrOaIUdcyRYO1Zo70QR_FMmrbcVWN5gOiaw9cszpOXU4iENNCLoJEqAVGBV482_Fg5P8WBTGiVz1w-IaSgFCJ3px9uuqeK8ENYWxfciJCUqjh8FW9yu4PyF0IyvTEaufyATdR_9SCLMXJSR9XYC0QxeqNeVxQiiEEauMob1jALlBakbnT2HSM_lHkxrnknTHByAd",
    imageAlt:
      "Brown leather hi-fi headphones with a brushed titanium frame",
    price: 12499,
    rating: 4.8,
    reviewCount: 620,
    popularity: 82,
    department: "electronics",
    collection: "audio",
    category: "Over-Ear Headphones",
    badge: "Staff Pick",
    inStock: true,
    features: ["Built-in Microphone"],
  },
  {
    id: "hyperbeat-sport",
    name: "HyperBeat Sport Waterproof Wireless Earbuds",
    brand: "HyperBeat",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDuNFQ0iJU9HpqiVfl8AIIVu6qOCvJEpAdS_iOKxitY3hrNmoXyktN9YblmaG28WU8H5JCVG7nFobhkk-aAK2CBfv47nvgoBEQGVySNyj-3iSlqDLkuPzgRS5whRjO15rW_G7C2kuD_aXUErKTFUPlYw9Ct9chmUTbLVJ5OEZS4RBcOMfkhy4-KovzaYWYQ4HDN-zscPpaLFpmSrnODXtjDjs_vcBrlckfyYn7lR7eU",
    imageAlt: "Water-resistant sport earbuds with bright neon accents",
    price: 3599,
    originalPrice: 4999,
    rating: 4.6,
    reviewCount: 1120,
    popularity: 85,
    department: "electronics",
    collection: "audio",
    category: "In-Ear Earbuds",
    inStock: true,
    features: ["Water Resistant", "USB-C Charging"],
  },
  {
    id: "ultrapulse-gaming",
    name: "UltraPulse ANC Wireless Gaming Headset",
    brand: "UltraPulse",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuA-L44g8bAa5gsonCrQTgRUydM0rzFO5m83-DQyLdPQGuK2061NhEX5_fm4P541CEexRO3SaMx5I7rfKi8hkZwEVGK-qPOfok-hVJuOFi_0_Em7ZyjdM8HOlG3ieHHyDOXfP30OyUvAseobsJcqmmTnXEXgoAjvkecAC0HOmod2H8Jr3bbeC2uiEq7FyKcVF8V9qcmN0SFDoXHjJj9dqEBvwPNliCNYFJNdkKhfL0M_",
    imageAlt: "Black gaming headset with a noise-cancelling microphone",
    price: 8199,
    originalPrice: 9999,
    rating: 4.8,
    reviewCount: 430,
    popularity: 78,
    department: "electronics",
    collection: "audio",
    category: "Gaming Headsets",
    badge: "Low Latency",
    inStock: true,
    features: ["Active Noise Cancellation", "Built-in Microphone"],
  },
  {
    id: "pureacoustic-carbon",
    name: "PureAcoustic Carbon Wireless Audiophile Headset",
    brand: "PureAcoustic",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBUvPn0qWn56Nj85QfRzs7Pp4rLB9-lRsqF3_PnzWccTuSDNl1yru6zj-WWa-Mv3BWx7KjF-iMIHjIc5lenP3IHE1KRp_r_aGp3GsM6gBaDMJG3m6sZW78VWSY9WOzehJ9y92FuG9A1LL18I1fy_R43Y0tLsCCe8KhRoQ4hhyk8D042evMbKrYuExsQOMVtGFECwtMCOGfp-VTo5Wyert3MLB5U4prnQ6DqsLLTV-FV",
    imageAlt: "Audiophile headphones beside a warm-lit amplifier",
    price: 24999,
    rating: 5,
    reviewCount: 210,
    popularity: 60,
    department: "electronics",
    collection: "audio",
    category: "Over-Ear Headphones",
    badge: "Premium",
    inStock: true,
    features: ["Built-in Microphone"],
  },
  {
    id: "minipocket-earbuds",
    name: "MiniPocket Bluetooth 5.3 Earbuds with LED Display",
    brand: "MiniPocket",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCaAVEWUyvfkw_YlCPKm5hBlEon3sb9QIWAvg9CvhvQ4IhpkDWyopUqG9tShRcx2PhgJv0oZbS4IKC6Cy0M_OUPs4pNYGsv-4SPtE4YCKyRTBECSVxGXGvrztVuQPHKqO0rNut6Svzanc-6RDsSSFJ2Q1kLpv5eZsiKQPDXYM4v4GKj_h98gKcX4YRuMcbC1cLbMMcf6ln5v2B9uO1cFYoTvmwzOmykUVW_c7uyERnq",
    imageAlt: "Compact wireless earbuds with a digital battery display",
    price: 1499,
    originalPrice: 2249,
    rating: 4.5,
    reviewCount: 3400,
    popularity: 98,
    department: "electronics",
    collection: "audio",
    category: "In-Ear Earbuds",
    inStock: true,
    features: ["USB-C Charging"],
  },
  {
    id: "soundstream-360",
    name: "SoundStream 360 Rugged Outdoor Speaker",
    brand: "SoundStream",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCv1_vm_rfsV9VNNemd1_zOsFLfivtjOVIwN2MmejGzIDvj50jqNVyFR20oLLxbygdQ01x3vii1ygBLVsl-4GOvPy8x3YSmxVis-DhOmXoDHyGuD--cDLVUPDXA11taq2TF6WUcdS6Myi2e4MjU93XQ4TMn26j-Cm0uBAS3wGLtwJCkEN81eLABaOfIR5fuifWUI3iMm8xauoTeroqNHktUQalghN4CkNmmZK_1BGFi",
    imageAlt: "Rugged olive outdoor speaker on a granite surface",
    price: 5999,
    rating: 4.6,
    reviewCount: 540,
    popularity: 75,
    department: "electronics",
    collection: "audio",
    category: "Wireless Speakers",
    inStock: true,
    features: ["Water Resistant"],
  },
];

const relatedProductDetails: Record<string, RelatedProductDetails> = {
  "keycraft-keyboard": {
    department: "electronics",
    category: "Computers & Accessories",
    popularity: 90,
    features: [],
  },
  "french-terry-pullover": {
    department: "fashion-apparel",
    category: "Fashion & Apparel",
    popularity: 84,
    features: [],
  },
  "glidepoint-mouse": {
    department: "electronics",
    category: "Computers & Accessories",
    popularity: 79,
    features: [],
  },
  "mistcalm-diffuser": {
    department: "home-living",
    category: "Home & Living",
    popularity: 76,
    features: [],
  },
  "hydropeak-flask": {
    department: "sports-outdoors",
    category: "Sports & Outdoors",
    popularity: 88,
    features: ["Water Resistant"],
  },
  "radiance-elixir": {
    department: "beauty-personal-care",
    category: "Beauty & Wellness",
    popularity: 86,
    features: [],
  },
  "airbuds-neo": {
    department: "electronics",
    collection: "audio",
    category: "In-Ear Earbuds",
    popularity: 93,
    features: ["Active Noise Cancellation", "USB-C Charging"],
  },
  "commuter-daypack": {
    department: "fashion-apparel",
    category: "Fashion & Apparel",
    popularity: 83,
    features: [],
  },
  "sonicpro-anc": {
    department: "electronics",
    collection: "audio",
    category: "Over-Ear Headphones",
    popularity: 95,
    features: ["Active Noise Cancellation", "Built-in Microphone"],
  },
  "ultraview-monitor": {
    department: "electronics",
    category: "Computers & Accessories",
    popularity: 81,
    features: [],
  },
  "pulsefit-watch": {
    department: "sports-outdoors",
    category: "Sports & Outdoors",
    popularity: 89,
    features: [],
  },
  "soundsphere-speaker": {
    department: "electronics",
    collection: "audio",
    category: "Wireless Speakers",
    popularity: 87,
    features: ["Water Resistant"],
  },
};

function toListingProduct(product: Product | FlashDeal): ListingProduct {
  const details = relatedProductDetails[product.id];

  if (!details) {
    throw new Error(`Missing catalog details for product "${product.id}".`);
  }

  return {
    id: product.id,
    name: product.name,
    brand: product.brand,
    image: product.image,
    imageAlt: product.imageAlt,
    price: product.price,
    originalPrice: product.originalPrice,
    rating: Number(product.rating),
    reviewCount: Number(product.reviews.replace(/\D/g, "")),
    popularity: details.popularity,
    department: details.department,
    collection: details.collection,
    category: details.category,
    badge: product.badge.startsWith("SAVE") ? undefined : product.badge,
    inStock: true,
    features: details.features,
  };
}

const relatedProducts = [...trendingProducts, ...flashDeals].map(
  toListingProduct,
);

export const catalogProducts: ListingProduct[] = [
  ...audioProducts,
  ...relatedProducts,
];

export const departmentTitles: Record<DepartmentFilter, string> = {
  audio: "Wireless Headphones & Audio Gear",
  all: "All Products",
  electronics: "Electronics & Accessories",
  "fashion-apparel": "Fashion & Apparel",
  "home-living": "Home & Living",
  "beauty-personal-care": "Beauty & Personal Care",
  "sports-outdoors": "Sports & Outdoors",
  "deals-discounts": "Deals & Discounts",
  "books-stationery": "Books & Stationery",
};
