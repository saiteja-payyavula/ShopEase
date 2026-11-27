export type Category = {
  name: string;
  count: string;
  icon: "headphones" | "laptop" | "apparel" | "home" | "beauty" | "fitness";
  tone: string;
  href: string;
};

export type Product = {
  id: string;
  name: string;
  brand: string;
  image: string;
  imageAlt: string;
  price: number;
  originalPrice: number;
  rating: string;
  reviews: string;
  badge: string;
};

export type FlashDeal = Product & {
  discount: string;
  soldPercent: number;
  remaining: string;
};

export const heroImage = {
  src: "https://lh3.googleusercontent.com/aida-public/AB6AXuD3t8MWZghRmk5jWuI4cd5KhYETyJnfB3lFkZP8xfbvjRj69VdOcqrrfMcW2EWZkgibbQGQtSzU8eHN6V23Mf3t47x-d-WxZBtV6UNKms68pmQq_AQgtYW_j3fLEFYNQsiMDJPlEURyNHAP4TCqdTM_A_FsMT91kY6iXaiZEqhLl_cLePtNJZoP49yG5JKqdIyoZl4iXr1Kp-HSolVpGas0NN4L-booEbXlhrBPYVrE",
  alt: "Silver over-ear headphones on an acrylic pedestal in a blue-lit studio",
};

export const categories: Category[] = [
  {
    name: "Smartphones & Audio",
    count: "450+ Items",
    icon: "headphones",
    tone: "bg-primary-light text-primary",
    href: "/products?category=electronics",
  },
  {
    name: "Laptops & Computers",
    count: "320+ Items",
    icon: "laptop",
    tone: "bg-secondary-container text-secondary",
    href: "/products?category=electronics",
  },
  {
    name: "Fashion & Streetwear",
    count: "850+ Items",
    icon: "apparel",
    tone: "bg-primary-light text-primary",
    href: "/products?category=fashion-apparel",
  },
  {
    name: "Smart Home & Living",
    count: "210+ Items",
    icon: "home",
    tone: "bg-surface-container-high text-on-surface-variant",
    href: "/products?category=home-living",
  },
  {
    name: "Beauty & Wellness",
    count: "390+ Items",
    icon: "beauty",
    tone: "bg-primary-light text-primary",
    href: "/products?category=beauty-personal-care",
  },
  {
    name: "Fitness & Outdoors",
    count: "180+ Items",
    icon: "fitness",
    tone: "bg-primary-light text-primary",
    href: "/products?category=sports-outdoors",
  },
];

export const trendingProducts: Product[] = [
  {
    id: "keycraft-keyboard",
    name: "KeyCraft Low-Profile Mechanical",
    brand: "AeroTech",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuA2DOptDTVAa0fWmTe3KVj1S63X1DQCmFLBYaIPjbTPfOTSJ2WcZq0E6pmNTGYLx_tc7M61CbBP9I9rfDtgJj5qoCnBDxH-_hd3YImgSSuzSC0ivnUZX70aub6xkogNQtSaWRN1Gcd3Uf4N7LAGkgelWkxqAaC_KLQ4vkNKU3_zjzIMdrpWeHmt4S2iYyo5EahM1oYBWnB4AO8U0XLZN0e4VNHexPqL0Y_DLr0tX06D",
    imageAlt: "Minimalist black wireless mechanical keyboard with white backlighting",
    price: 6799,
    originalPrice: 8499,
    rating: "4.9",
    reviews: "540 reviews",
    badge: "SAVE 20%",
  },
  {
    id: "french-terry-pullover",
    name: "Organic French Terry Pullover",
    brand: "LuxeLine",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuA6CpXk-EvzG4sdcoJPDnTdF0uKWKSxfeYxC9h9m5N0z4skvgyGb6T0q-CSiRCeOSgR_rDxPpIPPCHY8mTp0NsvF9hk2MAI0OCO893ZzXHP1OAfS2Ij09O0qbxAjAKrV4vzbWvDEVwBJ4wWKRzT3dbKNwPAIiHaUWccjIV1075tFsfAVAyXktV2JcX9sH57b6aL7kfq4orB54zQE-YyxTvw9C1oiw_ylZimrIA15mL2",
    imageAlt: "Folded beige cotton pullover on a warm timber surface",
    price: 2549,
    originalPrice: 2999,
    rating: "4.8",
    reviews: "380 reviews",
    badge: "SAVE 15%",
  },
  {
    id: "glidepoint-mouse",
    name: "GlidePoint Silent Studio Mouse",
    brand: "AeroTech",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCKIrdSRRYQjmM0lXFgYPIBPZVLzlR_QT4yKbzpFXmVlCHgEBqhJRFRjHcUrd502gC-_kpwGB94xdanEOYdv1UIo-_Wp4AnaiMhNNtPexZBbdLZnbRY2PPLrnpzQRG2yoDT16SFWKA0fexTtXsge2_7hH_7lFu1ZEoka05aHYqv8OjVtKUt7pwTnvRM2vwazknuJOkOQcd8cTzVsU9m0p4kkmCJUXIsEZbUIArMM8yG",
    imageAlt: "White wireless studio mouse with a metallic scroll wheel",
    price: 1399,
    originalPrice: 1999,
    rating: "4.7",
    reviews: "1,120 reviews",
    badge: "SAVE 30%",
  },
  {
    id: "mistcalm-diffuser",
    name: "MistCalm Ceramic Smart Diffuser",
    brand: "Zenith Living",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDVMAWycsU4Bpob_cI84tSy8lqylo3Av7jqMEYep_eafO8v1lps9G95oKy7HSM8K_h446F-5F3QW5BZ-CaHAvQScwryS9JBitEwrCEtqz9rU3Ns8gcuPgHG5ml3Gsapfy_RUG2BBAw_8mEuUWJwkeYfa4C_UHN90QgB2M7vAT_pc-o9qt0xhu9YgJ9_ulKsTo9wPlBKybLFrFiX3LirQqPw3XjcXaS0X3TQfKzjG44n",
    imageAlt: "Off-white ceramic diffuser releasing a fine mist in a bright room",
    price: 2099,
    originalPrice: 2799,
    rating: "4.9",
    reviews: "670 reviews",
    badge: "SAVE 25%",
  },
  {
    id: "hydropeak-flask",
    name: "HydroPeak 32oz Insulated Flask",
    brand: "ApexGear",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuC_T-9Kr7Gg7CdTBxS4W9_V7jf24HxCAfeUd9nEdI6Sg84NuZfQCVQ38jf1jGdOJDGsLyEFCyXkyZ6wvQdg6pRkfMPvysb8bGWP9wLuLq4dyvtIDpW3eUiVFMd-bIlIzBo-43QW4wYTSXfqXaDloifKfJFvQA6HLQujy8vQM6eXwRafuNpqpzcAB96HRETHB0IKmqKVTwzAjxTrx_s2K4xQQk6gByTYUyur42VCGNOR",
    imageAlt: "Deep green insulated steel flask on dark slate",
    price: 899,
    originalPrice: 1099,
    rating: "4.8",
    reviews: "1,450 reviews",
    badge: "SAVE 18%",
  },
  {
    id: "radiance-elixir",
    name: "Radiance Elixir Vitamin C",
    brand: "VelvetNaturals",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDiRVFjexzgY3Z-nnsqGbaw2DWm6_RQAyV_hZJsP90zIfmOmCvvtLziU8G2IurIKXhLN1xuRAbAIWRA_YJsQbOgt7PuhYwUIwhqkPy4mCrQ-_RiEtoAuEKLPimQzqUt78QuJa-CTWV2mzjFxsDeSAEWcpOfm9jJpNF4sfBkx90S2WVMaIn3IwbN-nWl1vHhBldpR-FQsND3vlFmQMVjMdWvaxqD0fp6PcKZBScqNwkM",
    imageAlt: "Amber vitamin C serum bottle on soft cream linen",
    price: 1399,
    originalPrice: 1799,
    rating: "4.9",
    reviews: "890 reviews",
    badge: "SAVE 22%",
  },
  {
    id: "airbuds-neo",
    name: "AirBuds Neo Active Noise Control",
    brand: "AeroTech",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCifQ9vcRP1rc0xHmQDsDoyY_vXp4E9NeKZDec-tKjZJH9vxrqVN5egLJb8TwdlhkCvjbX4p4nYmMqlrwcc_fOiXJuDwhjn1XYZ6Ct04xdcRPKPDXEn6D6Hf7w0f0ZFlqMaEfhRw-pt4OX887188XXAPkcK4Luw2RRJ0YeSmWHgDkhtpCkIhUhwDhlofdfsM-aKfb9fjtZ9QsD7astKKdsu1Zh2-wuc-XyzLzH8B4bC",
    imageAlt: "White wireless earbuds in an open charging case",
    price: 3899,
    originalPrice: 5999,
    rating: "4.7",
    reviews: "2,310 reviews",
    badge: "SAVE 35%",
  },
  {
    id: "commuter-daypack",
    name: "Commuter Pro City Daypack 22L",
    brand: "LuxeLine",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuARdeRUYDiHCC6D2xDQnuaGHV4u3gwZM8cjBWTUHk5SHbQ3E4r4cjYrw3QG7aDt4zo-PFIHqE2MreDjnnBaTA84CDg7R3lcr_k1LT-FHtl7DVnesKMGSf55ORqGTt-KIWM-qbrB4MtcdUfTbvx10BMZUHBXXp9YY_ytZ6IiM4DSdSzjSxQcfXxxhZjVUx2Fs6S6YSGhrUnAib2CSxGe2r9cYE0-BNi-6fxlbo3cA6NT",
    imageAlt: "Structured black city backpack standing on a polished concrete floor",
    price: 3399,
    originalPrice: 3999,
    rating: "4.9",
    reviews: "760 reviews",
    badge: "SAVE 15%",
  },
];

export const featuredProducts = trendingProducts.slice(0, 4);

export const flashDeals: FlashDeal[] = [
  {
    id: "sonicpro-anc",
    name: "SonicPro Wireless ANC",
    brand: "AeroTech",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAzBKtmD_KXhXsTNCt5HLeVFZomLwoeZnOtonz71M5ryHwt7B7ZL9QiQrVOUtcMo-ZjIbbnZFdVROoSxZoKG7l8qiSx318LZbEByDg-gyV4qwUoS4OikP6r9ICp328S0l-RoqGpfKG9eY4nDR503Qy_QQxanea1ixs-WcARI8txwt1UGVVaJRM8GGn1AblEYjPgJKqGpX_jvJlsX8k57vi6GKPX6IRcLVxvTjVS4Ii4",
    imageAlt: "Matte charcoal noise-cancelling over-ear headphones on a white studio background",
    price: 5999,
    originalPrice: 9999,
    rating: "4.8",
    reviews: "1,240",
    badge: "BEST SELLER",
    discount: "40% OFF",
    soldPercent: 68,
    remaining: "14 Left",
  },
  {
    id: "ultraview-monitor",
    name: 'UltraView 4K OLED Monitor 27"',
    brand: "VisionCore",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDZ3KhJqOyeXk0jjqMnrYndWNeT3ul13G16anebU-akBWEMFe52VdtAdAJvUi4wNhColIF5LKzcM-5hwvwVwS_t-Z2012ybwzLIM35YNiOnKdLroVndLTRnDkYCc1fLUYV-Pm3pcKYgK3OvvkHMseB7JNa-0lNPm__0ZJqx8sZR_YdPyzD_mz3INqFYyG4xAJhFOCIwV6YUeVkVtVblBPJoYFMs-E73BRNXTLZOWIlw",
    imageAlt: "Slim OLED monitor displaying a landscape on a neat wooden desk",
    price: 32249,
    originalPrice: 42999,
    rating: "4.9",
    reviews: "840",
    badge: "HOT DEAL",
    discount: "25% OFF",
    soldPercent: 82,
    remaining: "6 Left",
  },
  {
    id: "pulsefit-watch",
    name: "PulseFit Series 5 Smartwatch",
    brand: "PulseFit",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDgk8E73wuPxXbMr4zMpjQqCBAXr0JxMGLC1CqCB9PaiO36nrhBn5nJVkgisSjydh2k_JFrb00uOssXRqgySPXvY2JMrB_2Q4wseSCquavK7eyhnOD67NEzFv8wcW25rNR9JS79kLUXsIOK50sdjH2qY9Tf0L-0p4qNeoKHQimSoQNQr1PvfUlxAEQk4iwQoK-6X9QkDgVmAPSkjcVhWyYfdNT4wjreG38mHXYjEB9a",
    imageAlt: "Black fitness smartwatch with activity display",
    price: 4999,
    originalPrice: 8499,
    rating: "4.7",
    reviews: "2,100",
    badge: "STAFF PICK",
    discount: "41% OFF",
    soldPercent: 54,
    remaining: "32 Left",
  },
  {
    id: "soundsphere-speaker",
    name: "SoundSphere 360 Speaker",
    brand: "SoundSphere",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDcX95a0A87VeXEh0BW8dDbuxhyexFXdo9ntg5tMovBeakCzsalx4iwcjEIqQJXssyBFjnHYFHS7ssUuPGlC_Xb72ZdpDNnlXBE7z8V8jEXP518LnmNeSeJADEAvtEd_d3x_U6d4jvkBqU4yhQEsDmDPjez4_5eN2AKtnamf2LbeCmUtu-5gFnfBpGL9R6d3RBj-eA7S12a1k7ooxNI0MLCPq0q_udzPxNsZmCyahuK",
    imageAlt: "Navy waterproof portable speaker with water droplets",
    price: 2499,
    originalPrice: 3999,
    rating: "4.6",
    reviews: "920",
    badge: "LIMITED STOCK",
    discount: "38% OFF",
    soldPercent: 91,
    remaining: "4 Left",
  },
];

export const testimonials = [
  {
    name: "Elena Rostova",
    location: "Verified Buyer · New York",
    date: "2 days ago",
    quote:
      "Ordered the SonicPro ANC headphones on Tuesday evening and they were on my desk Thursday morning. Pristine packaging with tamper-proof sealing. The audio profile is astounding!",
    avatar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuB1UxfXwJWpKQ_DIUuMBvuGFfOZ--jY7NN4vmdKJ40YqQd2gkGiSc0TLK9VYTj3WCxbkKwEIrecVjq71KOvYqUkVr1n9AMFrhwbT3OYsxJILWUFjEG5224-81g1OzjELWub_oUwRze1l0-tWMvqhModGl9C1ip6nqQ1Jj93jEf83Wg4yYDDWgy9A98sEAnFxm8ir2DBRrM0TZpbYcZ23FSAAkGp6TrSphljdyJ33f0C",
    avatarAlt: "Elena Rostova",
  },
  {
    name: "Marcus Vance",
    location: "Verified Buyer · Seattle",
    date: "1 week ago",
    quote:
      "ShopEase makes product discovery actually enjoyable without popup clutter. The 4K monitor was packaged with heavy corner buffers and arrived completely flawless. Customer service answered my cable query in 2 minutes.",
    avatar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuD2IHz92MC8yUHxA89bYxNPgaVqxgBfgWkv69QBGbM05jTeS9wUKdIwl5-PI0wVFP4R0ePJwvl-PO8SVqk-v1ikoWHqG_J0AqGVTukGOh4bjCFfb3TR5WnrvZ7gXORYowd6LPoMKilCuTO-aUZOnOT7-i8Lj5OqfFxNq0YbjiNXhkapYlDpCSQPF7lfaHF62VjDQ2e0uJ80iVYwFF3OAWtkhFnLMLJAo5xvsa4RCtt-",
    avatarAlt: "Marcus Vance",
  },
  {
    name: "Devi Patel",
    location: "Verified Buyer · Austin",
    date: "3 days ago",
    quote:
      "The live status tracking via WhatsApp is game-changing. I knew the precise delivery window to the hour. Everything from the French Terry hoodie to the ceramic diffuser exceeded my expectations.",
    avatar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDWGkDrk0Qd4B1zMsGp8hjO-hVYQL1B2JSGjo6707AOfCr-3dj_WYBoU5Dg08UBu-6fEQuEhWhrG6L6tD178BGz2Hcu9MnGebRvZBs44F-4hKrFnYDJQgaK-Q1ThZIRQt1nQHMW73Q9jn9APGGepD4k4AyWmRSMOR3uYJ7rhwSdXa7QWBaS1gO4Zv0eInsyWiylD5OB15dBBo7vM6PxOcOs7uhkkYAiHaXqGsOm6Yly",
    avatarAlt: "Devi Patel",
  },
];
