export type CategorySlug =
  | 'woodworking-machinery-parts'
  | 'textile-mechanical-parts'
  | 'tubing-aluminum-cnc'
  | 'hardware-electrical-fittings'

export interface StorefrontCategory {
  id: string
  slug: CategorySlug
  name: string
  description: string
  image: string
  materials: string[]
  items: string[]
  sortOrder: number
}

export interface StorefrontProduct {
  id: string
  slug: string
  productKey: string
  name: string
  model: string
  category: CategorySlug
  image: string
  gallery: string[]
  summary: string
  description: string
  overview: string
  specs: [string, string][]
  process: string
  materials: string
  features: string[]
  applications: string[]
  advantages: string[]
  sortOrder: number
}

export interface ProductSearchDto {
  slug: string
  name: string
  category: CategorySlug
  image: string
  summary: string
}

export interface StorefrontArticle {
  id: string
  slug: string
  title: string
  excerpt: string
  content: string
  featuredImage: string | null
  publishedAt: string | null
  sortOrder: number
  seoTitle?: string
  seoDescription?: string
}

export interface StorefrontTenant {
  id: string
  domain: string
  name: string
  legalName: string
  brandLockup: string
  siteTitle: string
  siteTagline: string
  siteDescription: string
  seoTitle: string
  seoDescription: string
  seoKeywords: string
  logoUrl: string
  faviconUrl: string
  contactPhone: string
  contactPhoneHref: string
  contactEmail: string
  contactEmailHref: string
  contactAddress: string
  contactAddressShort: string
  creditCode: string
  founded: string
  foundedLong: string
  legalRep: string
  capital: string
  defaultLanguage: string
  supportedLanguages: string[]
}

export interface NavItem {
  id?: string
  href: string
  label: string
  mega?: boolean
}

export function resolveLocalizedText(
  map: Record<string, unknown> | null | undefined,
  fallback: string,
  locale = 'en',
  defaultLocale = 'en',
): string {
  if (map && typeof map === 'object') {
    const direct = map[locale]
    if (typeof direct === 'string' && direct.trim()) return direct.trim()
    const defVal = map[defaultLocale]
    if (typeof defVal === 'string' && defVal.trim()) return defVal.trim()
  }
  return fallback
}

export function resolveLocalizedList(
  map: Record<string, unknown> | null | undefined,
  fallback: unknown,
  locale = 'en',
  defaultLocale = 'en',
): string[] {
  if (map && typeof map === 'object') {
    const direct = map[locale]
    if (Array.isArray(direct) && direct.length) return direct.map(String)
    const defVal = map[defaultLocale]
    if (Array.isArray(defVal) && defVal.length) return defVal.map(String)
  }
  return Array.isArray(fallback) ? fallback.map(String) : []
}

export const verifiedAssets = {
  logo: 'https://pub-c7a22068052144a5805830c30d280128.r2.dev/site-assets/judintech/media/brand/logo-judintech.webp',
  license: 'https://pub-c7a22068052144a5805830c30d280128.r2.dev/site-assets/judintech/media/certificates/business-license.webp',
  banners: [
    'https://pub-c7a22068052144a5805830c30d280128.r2.dev/site-assets/judintech/media/banners/banner-1-hd.webp',
    'https://pub-c7a22068052144a5805830c30d280128.r2.dev/site-assets/judintech/media/banners/banner-2-hd.webp',
    'https://pub-c7a22068052144a5805830c30d280128.r2.dev/site-assets/judintech/media/banners/banner-3-hd.webp',
  ],
  workshop: [
    { src: 'https://pub-c7a22068052144a5805830c30d280128.r2.dev/site-assets/judintech/media/workshop/factory-1-v2.webp', title: 'Plant gatehouse', note: 'Nanming Subdistrict, Xinchang County', alt: 'Judintech plant gatehouse entrance on Xinhe South Road' },
    { src: 'https://pub-c7a22068052144a5805830c30d280128.r2.dev/site-assets/judintech/media/workshop/factory-2-v2.webp', title: 'CNC turning line corridor', note: 'Multi-station turning machines and bar feeder setups', alt: 'CNC turning corridor inside the Jiuding Machinery workshop' },
    { src: 'https://pub-c7a22068052144a5805830c30d280128.r2.dev/site-assets/judintech/media/workshop/factory-3-v2.webp', title: 'DATAN ME1160 machining center', note: 'Large-format 3-axis vertical milling center', alt: 'DATAN ME1160 vertical machining center with tool rack' },
    { src: 'https://pub-c7a22068052144a5805830c30d280128.r2.dev/site-assets/judintech/media/workshop/factory-4-v2.webp', title: 'Milling & drilling workcell', note: 'Fixed-table drilling and secondary machining line', alt: 'Workshop milling and multi-spindle drilling station' },
    { src: 'https://pub-c7a22068052144a5805830c30d280128.r2.dev/site-assets/judintech/media/workshop/factory-5-v2.webp', title: 'Radial boring & QC station', note: 'In-process hole boring and cast component verification', alt: 'Operator performing boring and inspection on cast iron parts' },
    { src: 'https://pub-c7a22068052144a5805830c30d280128.r2.dev/site-assets/judintech/media/workshop/factory-6-v2.webp', title: 'LIZZINI grinder bay', note: 'Italian cylindrical grinding of ground steel tubes', alt: 'Operator beside a LIZZINI cylindrical grinder with stacked steel tubes' },
    { src: 'https://pub-c7a22068052144a5805830c30d280128.r2.dev/site-assets/judintech/media/workshop/factory-7-v2.webp', title: 'RFCZ20 & H36 turning cell', note: 'High-repeatability shaft and bushing CNC lathes', alt: 'RFCZ20 and H36 CNC lathes running shaft production' },
    { src: 'https://pub-c7a22068052144a5805830c30d280128.r2.dev/site-assets/judintech/media/workshop/factory-8-v2.webp', title: 'DATAN ME-650 center', note: 'Dedicated precision housing and bracket milling', alt: 'DATAN ME-650 CNC machining center on the shop floor' },
    { src: 'https://pub-c7a22068052144a5805830c30d280128.r2.dev/site-assets/judintech/media/workshop/factory-9-v2.webp', title: 'Export palletizing warehouse', note: 'JD179-02 / JD179-05 export cartons palletized for shipment', alt: 'Stretch-wrapped export pallets marked JD179-02 and JD179-05' },
    { src: 'https://pub-c7a22068052144a5805830c30d280128.r2.dev/site-assets/judintech/media/workshop/factory-10-v2.webp', title: 'Feeder stand assembly bench', note: 'Dedicated sub-assembly and clamping test bench', alt: 'Assembled woodworking feeder stand mounted on factory test fixture' },
    { src: 'https://pub-c7a22068052144a5805830c30d280128.r2.dev/site-assets/judintech/media/workshop/factory-11-v2.webp', title: 'Full shop floor view', note: 'Integrated turning, milling and batch handling floor', alt: 'Wide panoramic view of Xinchang County Jiuding Machinery shop floor' },
  ],
} as const

export const defaultHeroSlides = [
  {
    image: verifiedAssets.banners[0],
    title: 'Precision CNC Parts for Woodworking & Textile Equipment',
    copy: 'Custom feeder stands, precision shafts, castings, and aluminum assemblies engineered from drawings or samples.',
    cta: 'Browse Product Catalog',
    href: '/products',
    alt: 'Row of CNC turning centers inside the Judintech production hall',
  },
  {
    image: verifiedAssets.banners[1],
    title: 'RFCZ20 & H36 Lathes, DATAN CNC Centers & LIZZINI Grinders',
    copy: 'Integrated turning, milling, UK gear cutting, and Italian precision grinding delivering 300,000-500,000 pcs monthly.',
    cta: 'Explore Factory Equipment',
    href: '/capabilities',
    alt: 'CNC spindle machining a steel shaft with coolant spray',
  },
  {
    image: verifiedAssets.banners[2],
    title: 'Italy Export Supply & Custom Non-Standard Machining Cases',
    copy: 'Sample-matched mass production across steel, cast iron, and non-ferrous assemblies with ~45-day standard turnaround.',
    cta: 'View Machining Cases',
    href: '/cases',
    alt: 'Machined metal components laid out beside engineering drawings and calipers',
  },
]

export const cases = [
  {
    slug: 'multi-axis-plates-blocks',
    title: 'Custom Multi-Axis Machined Plates & Blocks',
    image: 'https://pub-c7a22068052144a5805830c30d280128.r2.dev/site-assets/judintech/media/cases/case-cnc-parts-1.webp',
    summary: 'Large black-finished plates with bored apertures, slots and dense hole patterns for machine frames.',
    process: 'Multi-axis milling, boring, drilling',
    material: 'Steel plate',
  },
  {
    slug: 'nonstandard-bushings-brackets',
    title: 'Precision Non-Standard Bushings & Brackets',
    image: 'https://pub-c7a22068052144a5805830c30d280128.r2.dev/site-assets/judintech/media/cases/case-cnc-parts-2.webp',
    summary: 'Compact blocks, rings, clamps and brackets produced from customer drawings in mixed batches.',
    process: 'CNC turning, milling, tapping',
    material: 'Steel and alloy steel',
  },
  {
    slug: 'cast-iron-housings-saddles',
    title: 'Heavy Cast Iron Machinery Housings & Saddles',
    image: 'https://pub-c7a22068052144a5805830c30d280128.r2.dev/site-assets/judintech/media/cases/case-cast-iron-parts.webp',
    summary: 'Heavy cast bases, saddles, bearing housings and flanges machined on large-bed centers.',
    process: 'Casting finish machining, boring, milling',
    material: 'Cast iron',
  },
]

export const equipment = [
  { name: 'RFCZ20 CNC lathe', count: '3', role: 'CNC turning of shafts, discs and flanges' },
  { name: 'H36 CNC lathe', count: '6', role: 'CNC turning of mid-size parts' },
  { name: 'XQ6225', count: '4', role: 'Milling and general machining' },
  { name: 'DATAN ME1160 / ME650 / VL740', count: '3 models', role: 'Vertical machining centers for 3-axis milling' },
  { name: 'UK gear cutting machine', count: '1', role: 'Gear and toothed-part cutting' },
  { name: 'LIZZINI precision grinder (Italy)', count: '2', role: 'Cylindrical grinding of shafts and tubes' },
  { name: 'Finishing and ancillary units', count: '15', role: 'Drilling, tapping, deburring and finishing' },
]

export const faqs = [
  {
    q: 'Can you manufacture from drawings or physical samples?',
    a: 'Yes. We work from engineering drawings, 3D models or physical samples. For sample-based orders, outgoing parts are checked against the approved sample.',
  },
  {
    q: 'What is your standard turnaround?',
    a: 'Standard turnaround is approximately 45 days. The confirmed schedule depends on part complexity, material and quantity, and is stated in your quotation.',
  },
  {
    q: 'Which materials do you machine?',
    a: 'Steel, alloy steel, cast iron, aluminum alloy, copper and brass. Tell us the grade you need in your inquiry.',
  },
  {
    q: 'Do you supply export customers?',
    a: 'Yes. We have supplied Italian woodworking machinery customers over the long term and pack goods on export pallets with labelled references.',
  },
  {
    q: 'What should I include in an inquiry?',
    a: 'Drawings or a sample photo, material, quantity, surface treatment and target delivery. The more detail you share, the faster our engineers can respond.',
  },
  {
    q: 'How is quality checked?',
    a: 'Incoming material inspection, in-process checks at each machining stage, and sample-matched inspection before outgoing packing.',
  },
  {
    q: 'Do you list prices online?',
    a: 'No. Every part is quoted individually after our engineers review your drawing or sample.',
  },
]

export const labParts = [
  {
    id: 'feeder',
    name: 'Woodworking Feeder Stand Assembly',
    short: 'Feeder Stand',
    spec: 'Feeder stand assembly for woodworking machinery - cast base, column, clamp joint, arm and handwheel',
  },
  {
    id: 'shaft',
    name: 'CNC Precision Mechanical Parts',
    short: 'CNC Parts',
    spec: 'Precision CNC turned and milled mechanical parts - bushings, shafts, brackets and textile assemblies',
  },
  {
    id: 'housing',
    name: 'ME1160 Cast Bracket Housing',
    short: 'Bracket Housing',
    spec: 'Non-standard bracket housing milled on DATAN ME1160 - bored bearing seat, bolt bosses, chamfered faces',
  },
] as const

export const labLines = [
  {
    id: 'italy',
    name: 'Italy Woodworking Export',
    equipment: 'RFCZ20 / H36 lathes, DATAN centers, LIZZINI grinders',
    material: 'Cast iron, alloy steel, polished steel tube',
  },
  {
    id: 'textile',
    name: 'Domestic Textile Machinery',
    equipment: 'H36 / XQ6225, UK gear cutter, LIZZINI grinders',
    material: 'Carbon and alloy steel, aluminum alloy',
  },
  {
    id: 'custom',
    name: 'Non-Standard Drawing / Sample',
    equipment: 'DATAN ME1160 / ME650 / VL740 plus full turning line',
    material: 'Steel, cast iron, non-ferrous metals',
  },
] as const

export const labStages = [
  { id: 1, name: 'CNC Turning' },
  { id: 2, name: '3-Axis Milling' },
  { id: 3, name: 'Gear & Precision Grinding' },
  { id: 4, name: 'Sample-Matched QC' },
]

export const defaultNavLinks: NavItem[] = [
  { href: '/products', label: 'Products', mega: true },
  { href: '/cases', label: 'Cases' },
  { href: '/capabilities', label: 'Capabilities' },
  { href: '/quality', label: 'Quality' },
  { href: '/about', label: 'About' },
  { href: '/news', label: 'News' },
  { href: '/contact', label: 'Contact' },
]
