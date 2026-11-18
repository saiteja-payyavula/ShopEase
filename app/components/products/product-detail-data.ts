import type { ListingProduct } from "./product-data";

export type ProductDetailContent = {
  title?: string;
  badges?: string[];
  monthlySales?: number;
  description: string;
  gallery: { src: string; alt: string; label: string }[];
  colors: { name: string; hex: string }[];
  editions: {
    name: string;
    description: string;
    priceAdjustment: number;
    originalPriceAdjustment: number;
  }[];
  highlights: { title: string; description: string }[];
  specifications: { label: string; value: string }[];
  reviews: {
    name: string;
    location: string;
    title: string;
    rating: number;
    body: string;
    variant: string;
  }[];
  questions: { question: string; answer: string }[];
};

const aeroSoundGallery = [
  {
    src: "https://lh3.googleusercontent.com/aida-public/AB6AXuAft0G4heK3Anlz2kjqTiCJgQVexo5jq2sn5AjHzE7gi9x2R3ccUC4v6JNrx9UYHbEmtbTkod_IkUJGcVuxFSKXOlEhn5Of7fd9bAABehiegbc9OSzreEQiziHiRBsAFTM9wxUJNOB2xmkEM52lR61xpIqxs00_BAHRuwnBbqBejMWwZC89Y0mZUY53SS_xhROn_f8AekY4c6mGKFscvrBVEnmQEYNwHDulpklu0n7B",
    alt: "AeroSound Pro wireless headphones in matte midnight black",
    label: "Hero view",
  },
  {
    src: "https://lh3.googleusercontent.com/aida-public/AB6AXuAKF4r6q-QpUApPkvL4WtuYksz64LF6v_WGuz6EYRlo25F_9gyINHJdjCzBjJYt3O3eRnZCwVOppf-DQLiu_MmWn0YQuE-I9wNaKfo6qWJiAlMrBj-wVwNkMtEBEBplExtz3JXpNS2h6aK3BKHc7TjYV6jTgX8-djL90rogFppnMCQ-7C_7ZF0eJ_fLCimLJj7OYGrbatwqL0tIfabgtzNknpgNoPZuueQEMD3Hgjgj",
    alt: "AeroSound Pro headphones shown from the front",
    label: "Front",
  },
  {
    src: "https://lh3.googleusercontent.com/aida-public/AB6AXuBQMDcxDs6R4eNfRcF20ln6SM7AmjYF66o9uCCtWc3pzF291yWLpT-rkdqBYNq6zrlSEiE3pMmzJcPiDoUvmq4q3jBOdLKSTxYg1L1xsP3kMLCU9Gd5nCmKygNoB8Q8WYFxCTXQ7kcp6DUoy8k4tzyeLEp2heHO3xq_M--lVCDDnUw__nmAWPV9VcjA3cZ8iUH1Mv4P3P4E2XrpzDguv5TSg35Dw8lSJvh26ZWYATUT",
    alt: "AeroSound Pro headphones at an angled perspective",
    label: "Angled",
  },
  {
    src: "https://lh3.googleusercontent.com/aida-public/AB6AXuCgX7kwEpxo2Q5sKN7AOZ2iuGskTRJHVWHXeJeDNqPT5a6b3cQZ4hhQ1hqx-OSHJZkVLE3D5pn5PVzJ3JzPxwPRguoGSNveP7B1QP7CIoF60qjATJdu_joD3ukuXwAJFGWbo9T5HbEw_ad6ZQS5aHfceufTAXPvx6ufxTCqk7pWb5L5Ag8eQaHO3Pmq1RVb3KlKkMzHrsb--cn1Jv3dD3u3JUWW6TAEBuNSYPNmJ10J",
    alt: "AeroSound Pro headphones folded beside the travel case",
    label: "Travel case",
  },
  {
    src: "https://lh3.googleusercontent.com/aida-public/AB6AXuAgyS18GMzLJwIRUAlwzTdVGg_cRq1Qh_c5O1czvWtwVsCgZBOGSOquQR_4w-ioPpoKiUDSNX8JSkKcWAVpUlMta8JJ6guD75aBL-2v3Rhd_yluB9eBBctOSHpoWA6y5RwToJEHOpqK178AfZhLTVjdPwgnHjfRqKPXXdB-9_ahdc6D7qclz_Nn49On2kMVL10Ed-899jPIPCSyLp_wVshfhx8p4pTJIdW1HBXtg4EJ",
    alt: "Close-up of the AeroSound Pro memory-foam ear cushions",
    label: "Cushions",
  },
  {
    src: "https://lh3.googleusercontent.com/aida-public/AB6AXuBwACtImVSj_QZ_jO2PNtfuIf9YR5CuwwIFYTY_3B51zCxegbjftEWgs5qNF0nz7Xbw_YKa1GMLrmzQaE4DFMJ_9871n_lyCKbwXt0CLOy3l6QWnpvoY6FVvefFRJMhh3Y12Z63L_Gr0bn0UBL7UgAfeWBmNPZvBSYusb4zwbd2HdJfjz3jRd4Gi7YqJ849B3RdwGiBLJmV8mJRR9C3QWoT8KwsJ4PyPTdni1nKgytJ",
    alt: "A listener wearing AeroSound Pro headphones while working",
    label: "Lifestyle",
  },
];

const aeroSoundDetails: ProductDetailContent = {
  title:
    "AeroSound Pro Wireless Noise-Cancelling Headphones with Spatial Audio & 40h Battery",
  badges: ["Hi-Res Audio Certified", "360° Spatial Sound"],
  monthlySales: 800,
  description:
    "Enjoy detailed, high-resolution audio with adaptive noise cancellation, spatial sound, and a comfortable fit made for long listening sessions. Multipoint Bluetooth keeps your phone and laptop connected, while the long-lasting battery is ready for work, travel, and downtime.",
  gallery: aeroSoundGallery,
  colors: [
    { name: "Matte Midnight Black", hex: "#17191d" },
    { name: "Platinum Silver", hex: "#cbd2dc" },
    { name: "Deep Navy", hex: "#172554" },
    { name: "Sand Dune Beige", hex: "#f4e8c8" },
  ],
  editions: [
    {
      name: "Standard Edition",
      description: "Includes a braided 3.5 mm cable and soft carry pouch.",
      priceAdjustment: 0,
      originalPriceAdjustment: 0,
    },
    {
      name: "Deluxe Bundle",
      description: "Adds a molded travel case and an airplane adapter.",
      priceAdjustment: 2500,
      originalPriceAdjustment: 3500,
    },
  ],
  highlights: [
    {
      title: "Industry-leading ANC",
      description: "Triple-core hybrid noise cancellation for focused listening.",
    },
    {
      title: "40-hour battery",
      description: "A quick 10-minute charge gives up to 5 hours of playback.",
    },
    {
      title: "Multipoint Bluetooth 5.3",
      description: "Switch between your phone and laptop without reconnecting.",
    },
    {
      title: "Custom EQ tuning",
      description: "Fine-tune your listening profile in the ShopEase app.",
    },
  ],
  specifications: [
    { label: "Acoustic driver", value: "40 mm custom neodymium diaphragm" },
    { label: "Frequency response", value: "20 Hz–40 kHz (Hi-Res mode)" },
    { label: "Weight", value: "250 g" },
    { label: "Audio codecs", value: "LDAC, AAC, aptX HD, SBC" },
    { label: "Bluetooth", value: "5.3 with BLE Audio support" },
    { label: "Charging", value: "USB-C, Power Delivery 3.0" },
    { label: "Noise cancellation", value: "6-microphone hybrid ANC array" },
    { label: "Battery life", value: "Up to 40 hours with ANC on" },
  ],
  reviews: [
    {
      name: "Marcus Rodriguez",
      location: "Verified ShopEase customer",
      title: "Excellent noise cancellation for a busy workday",
      rating: 5,
      body:
        "The ANC makes a real difference in a shared workspace, and the ear cushions stay comfortable through long calls. Battery life has been excellent so far.",
      variant: "Matte Midnight Black · Standard Edition",
    },
    {
      name: "Elena Rostova",
      location: "Verified ShopEase customer",
      title: "Easy switching between my laptop and phone",
      rating: 5,
      body:
        "Multipoint switching is smooth and call quality is clear. The travel case in the Deluxe Bundle is sturdy and convenient.",
      variant: "Platinum Silver · Deluxe Bundle",
    },
  ],
  questions: [
    {
      question: "Can I use these headphones with a wired gaming controller?",
      answer:
        "Yes. The included 3.5 mm audio cable connects to compatible controller headphone jacks.",
    },
    {
      question: "Does the companion app work on iOS and Android?",
      answer:
        "Yes. The ShopEase Sound Studio app supports both iOS and Android for EQ adjustments and firmware updates.",
    },
  ],
};

export function getProductDetailContent(
  product: ListingProduct,
): ProductDetailContent {
  if (product.id === "aerosound-pro") {
    return aeroSoundDetails;
  }

  return {
    description: `${product.name} from ${product.brand} is part of our curated ${product.category.toLowerCase()} collection. Review the product details below and choose the configuration that best fits your needs.`,
    gallery: [
      {
        src: product.image,
        alt: product.imageAlt,
        label: "Product image",
      },
    ],
    colors: [],
    editions: [
      {
        name: "Standard Edition",
        description: "The product configuration shown in the catalog.",
        priceAdjustment: 0,
        originalPriceAdjustment: 0,
      },
    ],
    highlights: product.features.map((feature) => ({
      title: feature,
      description: `${feature} is included with this product.`,
    })),
    specifications: [
      { label: "Brand", value: product.brand },
      { label: "Category", value: product.category },
      { label: "Customer rating", value: `${product.rating.toFixed(1)} / 5` },
      {
        label: "Availability",
        value: product.inStock ? "In stock" : "Currently unavailable",
      },
    ],
    reviews: [
      {
        name: "ShopEase customer",
        location: "Verified purchase",
        title: "A dependable everyday choice",
        rating: product.rating,
        body:
          "The product feels well made and works as expected. I have been happy with its quality and value.",
        variant: "Standard Edition",
      },
    ],
    questions: [
      {
        question: "What is included with this product?",
        answer:
          "The package includes the product and any accessories listed in its description.",
      },
      {
        question: "Can I get help choosing the right option?",
        answer:
          "Contact ShopEase customer care for help with product details before placing an order.",
      },
    ],
  };
}
