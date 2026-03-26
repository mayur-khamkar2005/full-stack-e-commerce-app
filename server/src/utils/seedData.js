const BRAND_LABELS = ["Nike", "Zara", "H&M"];
const CATEGORY_LABELS = ["Men", "Women", "Jackets", "Shoes"];

const toSku = (value) =>
  String(value)
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const buildVariants = (productName, variants) =>
  variants.map((variant, index) => ({
    size: variant.size,
    color: variant.color,
    stock: variant.stock,
    sku: `${toSku(productName)}-${toSku(variant.size)}-${toSku(
      variant.color || "mono"
    )}-${index + 1}`,
  }));

const escapeXml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const silhouetteMarkup = {
  jacket: `
    <rect x="170" y="90" width="172" height="220" rx="28" fill="#111111" />
    <rect x="188" y="110" width="136" height="180" rx="20" fill="#2f2f2f" />
    <path d="M170 128 L120 180 L140 208 L170 184" fill="#1b1b1b" />
    <path d="M342 128 L392 180 L372 208 L342 184" fill="#1b1b1b" />
    <rect x="250" y="112" width="12" height="178" rx="6" fill="#f5f5f5" opacity="0.9" />
    <rect x="202" y="198" width="42" height="62" rx="16" fill="#1b1b1b" />
    <rect x="268" y="198" width="42" height="62" rx="16" fill="#1b1b1b" />
  `,
  shoe: `
    <path d="M118 244 C162 214 218 198 286 198 C332 198 364 220 386 252 L410 280 C416 286 412 296 404 296 H142 C106 296 88 266 118 244 Z" fill="#141414" />
    <path d="M144 236 C188 214 232 208 290 208 C334 208 358 226 376 250" stroke="#f5f5f5" stroke-width="8" stroke-linecap="round" opacity="0.6" />
    <rect x="126" y="278" width="286" height="18" rx="9" fill="#d4d4d4" />
    <path d="M196 220 L234 208 L280 208" stroke="#9f9f9f" stroke-width="6" stroke-linecap="round" opacity="0.9" />
  `,
  womenswear: `
    <path d="M224 96 H288 L320 160 L296 308 H216 L192 160 Z" fill="#151515" />
    <path d="M202 136 L170 298 H148 L176 136" fill="#2f2f2f" />
    <path d="M310 136 L342 298 H364 L336 136" fill="#2f2f2f" />
    <path d="M216 308 Q256 340 296 308" fill="#dfdfdf" opacity="0.85" />
  `,
  menswear: `
    <rect x="188" y="98" width="136" height="204" rx="26" fill="#141414" />
    <rect x="208" y="118" width="96" height="78" rx="18" fill="#2b2b2b" />
    <rect x="218" y="208" width="76" height="84" rx="14" fill="#1c1c1c" />
    <rect x="230" y="98" width="52" height="20" rx="10" fill="#d6d6d6" opacity="0.85" />
    <rect x="202" y="190" width="108" height="10" rx="5" fill="#f5f5f5" opacity="0.65" />
  `,
};

const createSvgImage = ({
  title,
  panel,
  tone = "#111111",
  accent = "#d4d4d4",
  silhouette = "jacket",
}) => {
  const safeTitle = escapeXml(title);
  const safePanel = escapeXml(panel);
  const markup = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 520" fill="none">
      <rect width="520" height="520" rx="40" fill="#f5f5f5" />
      <rect x="24" y="24" width="472" height="472" rx="30" fill="#fafafa" stroke="#d4d4d4" />
      <rect x="58" y="58" width="404" height="404" rx="28" fill="url(#panel)" />
      <g opacity="0.88">${silhouetteMarkup[silhouette]}</g>
      <text x="72" y="92" font-size="18" letter-spacing="4" fill="#6b7280" font-family="Arial, Helvetica, sans-serif">${safePanel}</text>
      <text x="72" y="428" font-size="34" font-weight="700" fill="#111111" font-family="Arial, Helvetica, sans-serif">${safeTitle}</text>
      <text x="72" y="456" font-size="16" fill="#6b7280" font-family="Arial, Helvetica, sans-serif">BLACK / WHITE / GREY STUDY</text>
      <defs>
        <linearGradient id="panel" x1="58" y1="58" x2="462" y2="462">
          <stop offset="0%" stop-color="${tone}" />
          <stop offset="58%" stop-color="#2f2f2f" />
          <stop offset="100%" stop-color="${accent}" />
        </linearGradient>
      </defs>
    </svg>
  `;

  return `data:image/svg+xml;utf8,${encodeURIComponent(markup)}`;
};

const createImageSet = (name, silhouette, tone, accent) => [
  createSvgImage({ title: name, panel: "STUDIO", silhouette, tone, accent }),
  createSvgImage({ title: name, panel: "DETAIL", silhouette, tone: accent, accent }),
  createSvgImage({ title: name, panel: "FIT", silhouette, tone, accent: "#ffffff" }),
];

const productCatalog = [
  {
    name: "Zara Structured Wool Overcoat",
    category: "Jackets",
    brand: "Zara",
    price: 189,
    compareAtPrice: 239,
    description:
      "A longline overcoat with a sharp shoulder, soft brushed wool handfeel, and clean hidden placket that gives the whole outfit a tailored editorial finish.",
    shortDescription:
      "Tailored wool overcoat with a longline silhouette and hidden placket.",
    tags: ["overcoat", "tailored", "winter", "monochrome"],
    features: ["Brushed wool blend", "Structured shoulder", "Hidden button placket"],
    specifications: [
      { label: "Fabric", value: "Wool blend" },
      { label: "Fit", value: "Relaxed tailored" },
      { label: "Closure", value: "Hidden front buttons" },
    ],
    isFeatured: true,
    orderCount: 64,
    silhouette: "jacket",
    tone: "#121212",
    accent: "#d4d4d4",
    variants: buildVariants("Zara Structured Wool Overcoat", [
      { size: "S", color: "Black", stock: 6 },
      { size: "M", color: "Black", stock: 8 },
      { size: "L", color: "Graphite", stock: 5 },
      { size: "XL", color: "Black", stock: 3 },
    ]),
  },
  {
    name: "H&M Cropped Utility Bomber",
    category: "Jackets",
    brand: "H&M",
    price: 119,
    compareAtPrice: 149,
    description:
      "A cropped bomber with crisp ribbing, matte hardware, and enough structure to feel polished without losing the ease of an everyday layer.",
    shortDescription:
      "Cropped bomber jacket with matte hardware and clean ribbed trim.",
    tags: ["bomber", "cropped", "utility", "layering"],
    features: ["Cropped cut", "Matte zip hardware", "Rib collar and cuffs"],
    specifications: [
      { label: "Fabric", value: "Structured twill" },
      { label: "Fit", value: "Boxy cropped" },
      { label: "Lining", value: "Smooth satin-touch" },
    ],
    orderCount: 52,
    silhouette: "jacket",
    tone: "#2a2a2a",
    accent: "#bdbdbd",
    variants: buildVariants("H&M Cropped Utility Bomber", [
      { size: "XS", color: "Stone", stock: 4 },
      { size: "S", color: "Black", stock: 7 },
      { size: "M", color: "Stone", stock: 8 },
      { size: "L", color: "Black", stock: 4 },
    ]),
  },
  {
    name: "Nike Tech Shield Parka",
    category: "Jackets",
    brand: "Nike",
    price: 210,
    compareAtPrice: 260,
    description:
      "Performance outerwear tuned for wet-city commutes, with a matte technical shell, storm guard collar, and streamlined pockets that keep the silhouette sleek.",
    shortDescription:
      "Technical shell parka with storm guard details and a clean finish.",
    tags: ["parka", "technical", "weatherproof", "city"],
    features: ["Storm guard collar", "Technical shell", "Hidden utility pockets"],
    specifications: [
      { label: "Fabric", value: "Water-resistant nylon" },
      { label: "Fit", value: "Modern straight" },
      { label: "Use", value: "Rain-ready commuter layer" },
    ],
    isFeatured: true,
    orderCount: 71,
    silhouette: "jacket",
    tone: "#090909",
    accent: "#d8d8d8",
    variants: buildVariants("Nike Tech Shield Parka", [
      { size: "S", color: "Black", stock: 6 },
      { size: "M", color: "Black", stock: 8 },
      { size: "L", color: "Ash", stock: 6 },
      { size: "XL", color: "Black", stock: 4 },
    ]),
  },
  {
    name: "Nike Court Quiet Leather Sneaker",
    category: "Shoes",
    brand: "Nike",
    price: 138,
    compareAtPrice: 165,
    description:
      "A pared-back leather sneaker with tonal overlays, subtle cushioning, and a low-profile outsole that works with denim, trousers, and soft tailoring.",
    shortDescription:
      "Minimal leather sneaker with tonal overlays and cushioned comfort.",
    tags: ["sneaker", "leather", "court", "tonal"],
    features: ["Tonal leather upper", "Soft foam footbed", "Low-profile cupsole"],
    specifications: [
      { label: "Upper", value: "Leather" },
      { label: "Outsole", value: "Rubber cupsole" },
      { label: "Drop", value: "Low profile" },
    ],
    isFeatured: true,
    orderCount: 94,
    silhouette: "shoe",
    tone: "#111111",
    accent: "#ededed",
    variants: buildVariants("Nike Court Quiet Leather Sneaker", [
      { size: "40", color: "White", stock: 5 },
      { size: "41", color: "White", stock: 7 },
      { size: "42", color: "Black", stock: 9 },
      { size: "43", color: "Black", stock: 6 },
    ]),
  },
  {
    name: "Zara Contrast Sole Runner",
    category: "Shoes",
    brand: "Zara",
    price: 112,
    compareAtPrice: 139,
    description:
      "A fashion runner with a sharp monochrome upper, layered mesh texture, and a sculpted outsole that adds energy without overpowering the outfit.",
    shortDescription:
      "Monochrome fashion runner with layered mesh and a sculpted sole.",
    tags: ["runner", "mesh", "fashion", "lightweight"],
    features: ["Layered mesh upper", "Cushioned sole", "Monochrome finish"],
    specifications: [
      { label: "Upper", value: "Mesh and faux leather" },
      { label: "Weight", value: "Lightweight" },
      { label: "Style", value: "Lifestyle runner" },
    ],
    orderCount: 55,
    silhouette: "shoe",
    tone: "#2c2c2c",
    accent: "#f0f0f0",
    variants: buildVariants("Zara Contrast Sole Runner", [
      { size: "39", color: "Stone", stock: 4 },
      { size: "40", color: "Stone", stock: 6 },
      { size: "41", color: "Black", stock: 7 },
      { size: "42", color: "Black", stock: 5 },
    ]),
  },
  {
    name: "H&M Leather Chelsea Boot",
    category: "Shoes",
    brand: "H&M",
    price: 124,
    compareAtPrice: 154,
    description:
      "A sleek ankle boot with a polished leather finish, slim elastic panel, and clean toe shape that moves easily between weekday and weekend looks.",
    shortDescription:
      "Polished leather Chelsea boot with a sharp ankle silhouette.",
    tags: ["boot", "chelsea", "polished", "leather"],
    features: ["Polished finish", "Elastic side panel", "Refined almond toe"],
    specifications: [
      { label: "Upper", value: "Polished faux leather" },
      { label: "Sole", value: "Rubber blend" },
      { label: "Height", value: "Ankle" },
    ],
    orderCount: 48,
    silhouette: "shoe",
    tone: "#151515",
    accent: "#cacaca",
    variants: buildVariants("H&M Leather Chelsea Boot", [
      { size: "40", color: "Black", stock: 5 },
      { size: "41", color: "Black", stock: 6 },
      { size: "42", color: "Black", stock: 6 },
      { size: "43", color: "Grey", stock: 4 },
    ]),
  },
  {
    name: "Nike Air Studio Trainer",
    category: "Shoes",
    brand: "Nike",
    price: 146,
    compareAtPrice: 178,
    description:
      "A cross-training sneaker with a stable platform, flexible forefoot, and understated monochrome layering designed for gym sessions and all-day wear.",
    shortDescription:
      "Stable cross-training sneaker with monochrome layered detailing.",
    tags: ["trainer", "gym", "cross-training", "air"],
    features: ["Stable platform", "Flexible forefoot", "Soft heel cushioning"],
    specifications: [
      { label: "Support", value: "Training-ready stability" },
      { label: "Cushioning", value: "Responsive foam" },
      { label: "Use", value: "Studio to street" },
    ],
    orderCount: 82,
    silhouette: "shoe",
    tone: "#0c0c0c",
    accent: "#dedede",
    variants: buildVariants("Nike Air Studio Trainer", [
      { size: "39", color: "White", stock: 4 },
      { size: "40", color: "White", stock: 6 },
      { size: "41", color: "Graphite", stock: 7 },
      { size: "42", color: "Graphite", stock: 6 },
    ]),
  },
  {
    name: "Zara Pleated Column Dress",
    category: "Women",
    brand: "Zara",
    price: 134,
    compareAtPrice: 164,
    description:
      "A fluid column dress with a soft drape, sharp shoulder line, and subtle pleating that makes the whole silhouette feel intentionally elevated.",
    shortDescription:
      "Soft pleated column dress with a sharp shoulder and fluid drape.",
    tags: ["dress", "column", "pleated", "occasion"],
    features: ["Sharp shoulder line", "Fluid pleating", "Straight column shape"],
    specifications: [
      { label: "Fabric", value: "Flowing satin weave" },
      { label: "Fit", value: "Straight column" },
      { label: "Length", value: "Midi" },
    ],
    isFeatured: true,
    orderCount: 61,
    silhouette: "womenswear",
    tone: "#141414",
    accent: "#ededed",
    variants: buildVariants("Zara Pleated Column Dress", [
      { size: "XS", color: "Black", stock: 4 },
      { size: "S", color: "Black", stock: 7 },
      { size: "M", color: "Silver Grey", stock: 6 },
      { size: "L", color: "Silver Grey", stock: 3 },
    ]),
  },
  {
    name: "H&M Oversized Cotton Shirt",
    category: "Women",
    brand: "H&M",
    price: 74,
    compareAtPrice: 92,
    description:
      "An oversized button-up with clean cuffs, a crisp collar, and just enough volume to style tucked, open, or layered over knitwear.",
    shortDescription:
      "Oversized button-up shirt with a crisp collar and relaxed volume.",
    tags: ["shirt", "oversized", "cotton", "layering"],
    features: ["Crisp collar", "Relaxed body", "Long cuffs"],
    specifications: [
      { label: "Fabric", value: "Dense cotton poplin" },
      { label: "Fit", value: "Oversized" },
      { label: "Hem", value: "Curved high-low" },
    ],
    orderCount: 46,
    silhouette: "womenswear",
    tone: "#2a2a2a",
    accent: "#ffffff",
    variants: buildVariants("H&M Oversized Cotton Shirt", [
      { size: "XS", color: "White", stock: 5 },
      { size: "S", color: "White", stock: 8 },
      { size: "M", color: "Stone", stock: 7 },
      { size: "L", color: "Stone", stock: 5 },
    ]),
  },
  {
    name: "Nike Studio Knit Set Top",
    category: "Women",
    brand: "Nike",
    price: 88,
    compareAtPrice: 104,
    description:
      "A performance knit top with a close body fit, soft stretch recovery, and refined seam placement that keeps the look premium in and out of the studio.",
    shortDescription:
      "Stretch knit studio top with a sculpted fit and refined seams.",
    tags: ["studio", "knit", "athleisure", "stretch"],
    features: ["Sculpted fit", "Soft stretch recovery", "Minimal seam placement"],
    specifications: [
      { label: "Fabric", value: "Performance knit" },
      { label: "Fit", value: "Close body" },
      { label: "Feel", value: "Soft compression" },
    ],
    orderCount: 57,
    silhouette: "womenswear",
    tone: "#1c1c1c",
    accent: "#cfcfcf",
    variants: buildVariants("Nike Studio Knit Set Top", [
      { size: "XS", color: "Black", stock: 6 },
      { size: "S", color: "Black", stock: 8 },
      { size: "M", color: "Grey", stock: 7 },
      { size: "L", color: "Grey", stock: 4 },
    ]),
  },
  {
    name: "Zara Satin Contrast Blouse",
    category: "Women",
    brand: "Zara",
    price: 96,
    compareAtPrice: 120,
    description:
      "A minimal satin blouse finished with a soft sheen, elongated cuffs, and a clean placket that gives it the same ease as premium editorial separates.",
    shortDescription:
      "Minimal satin blouse with elongated cuffs and a soft sheen.",
    tags: ["blouse", "satin", "minimal", "smart"],
    features: ["Soft sheen finish", "Elongated cuffs", "Clean hidden placket"],
    specifications: [
      { label: "Fabric", value: "Washed satin" },
      { label: "Fit", value: "Fluid straight" },
      { label: "Styling", value: "Desk to dinner" },
    ],
    orderCount: 43,
    silhouette: "womenswear",
    tone: "#101010",
    accent: "#d7d7d7",
    variants: buildVariants("Zara Satin Contrast Blouse", [
      { size: "XS", color: "Ivory", stock: 4 },
      { size: "S", color: "Ivory", stock: 7 },
      { size: "M", color: "Black", stock: 6 },
      { size: "L", color: "Black", stock: 4 },
    ]),
  },
  {
    name: "Nike Essential Fleece Crew",
    category: "Men",
    brand: "Nike",
    price: 84,
    compareAtPrice: 99,
    description:
      "An elevated fleece crew with a dense loopback interior, slightly dropped shoulder, and minimalist branding that keeps the look clean from every angle.",
    shortDescription:
      "Dense fleece crewneck with a relaxed shoulder and clean finish.",
    tags: ["fleece", "crew", "relaxed", "everyday"],
    features: ["Dense loopback interior", "Relaxed shoulder", "Minimal branding"],
    specifications: [
      { label: "Fabric", value: "Loopback fleece" },
      { label: "Fit", value: "Relaxed" },
      { label: "Neckline", value: "Classic crew" },
    ],
    orderCount: 69,
    silhouette: "menswear",
    tone: "#181818",
    accent: "#d6d6d6",
    variants: buildVariants("Nike Essential Fleece Crew", [
      { size: "S", color: "Black", stock: 7 },
      { size: "M", color: "Black", stock: 9 },
      { size: "L", color: "Heather Grey", stock: 8 },
      { size: "XL", color: "Heather Grey", stock: 5 },
    ]),
  },
  {
    name: "Zara Relaxed Utility Trouser",
    category: "Men",
    brand: "Zara",
    price: 98,
    compareAtPrice: 124,
    description:
      "Relaxed tailoring meets utility detail in a wide trouser that sits clean through the waist and drops with the right amount of volume through the leg.",
    shortDescription:
      "Wide utility trouser with relaxed tailoring and clean volume.",
    tags: ["trouser", "utility", "wide leg", "tailored"],
    features: ["Wide-leg shape", "Utility pocket detail", "Relaxed tailored waist"],
    specifications: [
      { label: "Fabric", value: "Structured suiting blend" },
      { label: "Rise", value: "Mid rise" },
      { label: "Leg", value: "Wide straight" },
    ],
    orderCount: 58,
    silhouette: "menswear",
    tone: "#202020",
    accent: "#ececec",
    variants: buildVariants("Zara Relaxed Utility Trouser", [
      { size: "30", color: "Black", stock: 5 },
      { size: "32", color: "Black", stock: 8 },
      { size: "34", color: "Charcoal", stock: 7 },
      { size: "36", color: "Charcoal", stock: 4 },
    ]),
  },
  {
    name: "H&M Textured Knit Polo",
    category: "Men",
    brand: "H&M",
    price: 64,
    compareAtPrice: 82,
    description:
      "A refined knit polo with a subtle texture, clean placket, and soft drape that reads elevated while staying easy enough for everyday rotation.",
    shortDescription:
      "Textured knit polo with a clean placket and soft drape.",
    tags: ["polo", "knit", "smart casual", "texture"],
    features: ["Subtle texture", "Soft drape", "Open placket"],
    specifications: [
      { label: "Fabric", value: "Fine-gauge knit" },
      { label: "Fit", value: "Regular" },
      { label: "Placket", value: "Open collar" },
    ],
    orderCount: 37,
    silhouette: "menswear",
    tone: "#151515",
    accent: "#d9d9d9",
    variants: buildVariants("H&M Textured Knit Polo", [
      { size: "S", color: "Stone", stock: 5 },
      { size: "M", color: "Stone", stock: 7 },
      { size: "L", color: "Black", stock: 6 },
      { size: "XL", color: "Black", stock: 4 },
    ]),
  },
  {
    name: "Nike Tailored Tech Pant",
    category: "Men",
    brand: "Nike",
    price: 108,
    compareAtPrice: 132,
    description:
      "A technical trouser with tapered ease, stretch comfort, and a matte finish that keeps it sharp enough for travel days, meetings, and weekends alike.",
    shortDescription:
      "Matte technical pant with tapered ease and all-day stretch.",
    tags: ["tech pant", "travel", "tapered", "stretch"],
    features: ["Matte technical finish", "Tapered leg", "All-day stretch"],
    specifications: [
      { label: "Fabric", value: "Stretch woven" },
      { label: "Fit", value: "Tapered modern" },
      { label: "Use", value: "Travel and commute" },
    ],
    orderCount: 63,
    silhouette: "menswear",
    tone: "#111111",
    accent: "#f3f3f3",
    variants: buildVariants("Nike Tailored Tech Pant", [
      { size: "30", color: "Black", stock: 6 },
      { size: "32", color: "Black", stock: 8 },
      { size: "34", color: "Slate", stock: 7 },
      { size: "36", color: "Slate", stock: 4 },
    ]),
  },
  {
    name: "Zara Boxy Heavyweight Tee",
    category: "Men",
    brand: "Zara",
    price: 48,
    compareAtPrice: 58,
    description:
      "A heavyweight cotton tee with a cropped boxy shape, dense handfeel, and clean neckline made to anchor monochrome layering.",
    shortDescription:
      "Heavyweight boxy tee with a dense premium cotton feel.",
    tags: ["tee", "heavyweight", "boxy", "basics"],
    features: ["Heavyweight jersey", "Boxy body", "Clean neckline"],
    specifications: [
      { label: "Fabric", value: "Premium cotton jersey" },
      { label: "Fit", value: "Boxy cropped" },
      { label: "Weight", value: "Heavyweight" },
    ],
    orderCount: 41,
    silhouette: "menswear",
    tone: "#262626",
    accent: "#ffffff",
    variants: buildVariants("Zara Boxy Heavyweight Tee", [
      { size: "S", color: "White", stock: 7 },
      { size: "M", color: "White", stock: 9 },
      { size: "L", color: "Black", stock: 8 },
      { size: "XL", color: "Black", stock: 5 },
    ]),
  },
  {
    name: "H&M Tailored Wide Leg Trouser",
    category: "Women",
    brand: "H&M",
    price: 92,
    compareAtPrice: 118,
    description:
      "A soft tailored trouser with a longer break, pressed front, and high waist designed for monochrome wardrobes that still want movement and polish.",
    shortDescription:
      "High-waist wide leg trouser with soft tailored structure.",
    tags: ["trouser", "wide leg", "tailored", "high waist"],
    features: ["High waist", "Pressed front crease", "Wide-leg drape"],
    specifications: [
      { label: "Fabric", value: "Soft suiting blend" },
      { label: "Rise", value: "High rise" },
      { label: "Leg", value: "Wide" },
    ],
    orderCount: 53,
    silhouette: "womenswear",
    tone: "#181818",
    accent: "#f5f5f5",
    variants: buildVariants("H&M Tailored Wide Leg Trouser", [
      { size: "XS", color: "Black", stock: 4 },
      { size: "S", color: "Black", stock: 7 },
      { size: "M", color: "Pearl Grey", stock: 6 },
      { size: "L", color: "Pearl Grey", stock: 4 },
    ]),
  },
  {
    name: "Nike Sculpt Zip Mid Layer",
    category: "Women",
    brand: "Nike",
    price: 102,
    compareAtPrice: 126,
    description:
      "A sculpting mid layer with smooth compression, thumbhole sleeves, and a sharp zip neckline that moves seamlessly between training and travel styling.",
    shortDescription:
      "Sculpting zip mid layer with smooth compression and thumbholes.",
    tags: ["mid layer", "zip", "training", "compression"],
    features: ["Smooth compression feel", "Thumbhole sleeves", "Streamlined zip neck"],
    specifications: [
      { label: "Fabric", value: "Stretch performance knit" },
      { label: "Fit", value: "Sculpted close fit" },
      { label: "Use", value: "Training or layering" },
    ],
    orderCount: 59,
    silhouette: "womenswear",
    tone: "#0f0f0f",
    accent: "#dfdfdf",
    variants: buildVariants("Nike Sculpt Zip Mid Layer", [
      { size: "XS", color: "Black", stock: 5 },
      { size: "S", color: "Black", stock: 7 },
      { size: "M", color: "Grey", stock: 6 },
      { size: "L", color: "Grey", stock: 4 },
    ]),
  },
];

export const seedProducts = productCatalog.map((product) => ({
  ...product,
  stock: product.variants.reduce((sum, variant) => sum + variant.stock, 0),
  images: createImageSet(
    product.name,
    product.silhouette,
    product.tone,
    product.accent
  ),
  averageRating: 0,
  reviewCount: 0,
}));

export const seedMetadata = {
  brands: BRAND_LABELS,
  categories: CATEGORY_LABELS,
};
