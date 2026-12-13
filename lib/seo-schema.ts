/**
 * Standard JSON-LD structured data generator for industrial storefront pages.
 * Covers Organization / WebSite / BreadcrumbList / Product(additionalProperty) / FAQPage / Article.
 * Note: Commercial product pages omit offers / price / aggregateRating / review.
 */

export interface OrganizationInput {
  siteUrl: string;
  legalName: string;
  brandName: string;
  logoUrl: string;
  email?: string;
  telephone?: string;
  address?: {
    streetAddress?: string;
    addressLocality?: string;
    addressRegion?: string;
    addressCountry: string;
  };
  sameAs?: string[];
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export interface ProductProperty {
  name: string;
  value: string;
}

export interface ProductSchemaInput {
  name: string;
  sku: string;
  url: string;
  image: string | string[];
  brandName: string;
  manufacturerName: string;
  description: string;
  category: string;
  /** Populate only verified published technical specs; keep numeric values intact across translations. */
  additionalProperty: ProductProperty[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ArticleSchemaInput {
  headline: string;
  description: string;
  url: string;
  image?: string;
  datePublished?: string;
  dateModified?: string;
  authorName: string;
  publisherName: string;
  publisherLogo?: string;
}

/** Escape closing script sequences cleanly */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function buildOrganizationAndWebsiteSchema(input: OrganizationInput) {
  const base = input.siteUrl.replace(/\/+$/, '');
  const org: Record<string, unknown> = {
    '@type': 'Organization',
    '@id': `${base}/#organization`,
    name: input.legalName,
    alternateName: input.brandName !== input.legalName ? input.brandName : undefined,
    url: `${base}/`,
    logo: input.logoUrl,
    ...(input.email ? { email: input.email } : {}),
    ...(input.telephone ? { telephone: input.telephone } : {}),
    ...(input.address
      ? {
          address: {
            '@type': 'PostalAddress',
            ...input.address,
          },
        }
      : {}),
    ...(input.sameAs?.length ? { sameAs: input.sameAs } : {}),
  };

  const website: Record<string, unknown> = {
    '@type': 'WebSite',
    '@id': `${base}/#website`,
    url: `${base}/`,
    name: input.brandName,
    publisher: { '@id': `${base}/#organization` },
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [org, website],
  };
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/**
 * Build Product JSON-LD for inquiry-only industrial series.
 * Deliberately omits offers / price / aggregateRating / review.
 */
export function buildB2BProductSchema(input: ProductSchemaInput) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: input.name,
    sku: input.sku,
    url: input.url,
    image: input.image,
    brand: {
      '@type': 'Brand',
      name: input.brandName,
    },
    manufacturer: {
      '@type': 'Organization',
      name: input.manufacturerName,
    },
    description: input.description,
    category: input.category,
    additionalProperty: input.additionalProperty
      .filter((p) => p.name.trim() && p.value.trim())
      .map((p) => ({
        '@type': 'PropertyValue',
        name: p.name.trim(),
        value: p.value.trim(),
      })),
  };
}

export function buildFaqPageSchema(items: FaqItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items
      .filter((i) => i.question.trim() && i.answer.trim())
      .map((i) => ({
        '@type': 'Question',
        name: i.question.trim(),
        acceptedAnswer: {
          '@type': 'Answer',
          text: i.answer.trim(),
        },
      })),
  };
}

export function buildArticleSchema(input: ArticleSchemaInput) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: input.headline,
    description: input.description,
    mainEntityOfPage: input.url,
    ...(input.image ? { image: input.image } : {}),
    ...(input.datePublished ? { datePublished: input.datePublished } : {}),
    ...(input.dateModified ? { dateModified: input.dateModified } : {}),
    author: {
      '@type': 'Organization',
      name: input.authorName,
    },
    publisher: {
      '@type': 'Organization',
      name: input.publisherName,
      ...(input.publisherLogo
        ? {
            logo: {
              '@type': 'ImageObject',
              url: input.publisherLogo,
            },
          }
        : {}),
    },
  };
}

export function siteOriginForDomain(domain?: string | null): string {
  const clean = (domain || 'jiudingmachineryparts.com')
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '')
  return `https://${clean || 'jiudingmachineryparts.com'}`
}
