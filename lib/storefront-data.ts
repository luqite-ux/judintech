import 'server-only'
import { unstable_cache } from 'next/cache'
import { getAdminSupabase } from '@/lib/supabase/server'
import {
  resolveLocalizedList,
  resolveLocalizedText,
  verifiedAssets,
  type CategorySlug,
  type StorefrontArticle,
  type StorefrontCategory,
  type StorefrontProduct,
  type StorefrontTenant,
} from '@/lib/engineering-reference'

function tenantId(): string {
  const id = process.env.NEXT_PUBLIC_TENANT_ID?.trim()
  if (!id) throw new Error('Missing NEXT_PUBLIC_TENANT_ID')
  return id
}

export const getStorefrontTenant = unstable_cache(
  async (locale = 'en'): Promise<StorefrontTenant> => {
    const id = tenantId()
    const sb = getAdminSupabase()
    const { data, error } = await sb
      .from('tenants')
      .select(
        'id, domain, name, logo_url, favicon_url, default_language, supported_languages, site_title_i18n, site_tagline_i18n, site_description_i18n, seo_title_i18n, seo_description_i18n, seo_keywords_i18n, contact_email, public_contact_email, contact_phone, contact_address_short, contact_address_i18n, extra_settings',
      )
      .eq('id', id)
      .single()
    if (error || !data) throw new Error(`Failed to fetch tenant ${id}: ${error?.message}`)
    const extra = (data.extra_settings ?? {}) as Record<string, unknown>
    const defLang = data.default_language || 'en'
    const phone = data.contact_phone || '+86 13858416778'
    const contactEmail = String(
      data.public_contact_email || data.contact_email || 'info@jiudingmachineryparts.com',
    ).trim()
    const kwRaw = data.seo_keywords_i18n as Record<string, unknown> | undefined
    const kwVal = kwRaw?.[locale] ?? kwRaw?.[defLang]
    const seoKeywords = Array.isArray(kwVal)
      ? kwVal.join(', ')
      : typeof kwVal === 'string'
        ? kwVal
        : 'precision CNC parts, woodworking feeder stand, textile mechanical parts, machined castings'

    const isZh = locale === 'zh'
    return {
      id: data.id,
      domain: data.domain || 'jiudingmachineryparts.com',
      name: data.name || 'judintech',
      legalName: isZh
        ? String(extra.legal_name_zh ?? '').trim() || '新昌县久鼎机械有限公司'
        : String(extra.legal_name_en ?? '').trim() || 'Xinchang County Jiuding Machinery Co., Ltd.',
      brandLockup: String(extra.brand_lockup ?? '').trim() || 'JUDINTECH',
      siteTitle: resolveLocalizedText(
        data.site_title_i18n as Record<string, unknown>,
        isZh ? 'JUDINTECH 久鼎机械 | 精密数控机械配件制造商' : 'JUDINTECH | Precision CNC Components Manufacturer',
        locale,
        defLang,
      ),
      siteTagline: resolveLocalizedText(
        data.site_tagline_i18n as Record<string, unknown>,
        isZh
          ? '定制送料机支架、精密轴类、机加工铸件及铝合金配件。'
          : 'Custom feeder stands, precision shafts, castings and aluminum assemblies.',
        locale,
        defLang,
      ),
      siteDescription: resolveLocalizedText(
        data.site_description_i18n as Record<string, unknown>,
        isZh
          ? '新昌县久鼎机械有限公司专注来图来样定制数控送料机支架、精密轴件、铸件及铝合金机械配件。'
          : 'Xinchang County Jiuding Machinery Co., Ltd. machines CNC feeder stands, shafts, castings and aluminum fittings from drawings or samples.',
        locale,
        defLang,
      ),
      seoTitle: resolveLocalizedText(
        data.seo_title_i18n as Record<string, unknown>,
        isZh ? 'JUDINTECH 久鼎机械 | 精密数控机械配件与送料机支架' : 'JUDINTECH | Precision CNC Parts & Feeder Stands',
        locale,
        defLang,
      ),
      seoDescription: resolveLocalizedText(
        data.seo_description_i18n as Record<string, unknown>,
        isZh
          ? '浙江新昌专业数控机加工厂，定制木工送料机支架、阶梯轴、铸件及铝合金机械配件，月产能30万至50万件。'
          : 'Custom CNC machining of woodworking feeder stands, stepped shafts, castings and aluminum parts in Xinchang, China. 300K-500K pcs monthly output.',
        locale,
        defLang,
      ),
      seoKeywords,
      logoUrl: data.logo_url || verifiedAssets.logo,
      faviconUrl: data.favicon_url || '/icon.png',
      contactPhone: phone,
      contactPhoneHref: `tel:${phone.replace(/\s+/g, '')}`,
      contactEmail,
      contactEmailHref: `mailto:${contactEmail}`,
      contactAddress: resolveLocalizedText(
        data.contact_address_i18n as Record<string, unknown>,
        isZh
          ? '浙江省绍兴市新昌县南明街道新荷南路99号'
          : 'No. 99 Xinhe South Road, Nanming Subdistrict, Xinchang County, Zhejiang, China',
        locale,
        defLang,
      ),
      contactAddressShort: isZh ? '浙江新昌' : data.contact_address_short || 'Xinchang, Zhejiang, China',
      creditCode: String(extra.uscc ?? '91330624313570856T'),
      founded: '2014-09-01',
      foundedLong: isZh ? '2014年9月1日' : String(extra.established_date ?? 'September 1, 2014'),
      legalRep: isZh ? '梁柏钢' : String(extra.legal_representative ?? 'Liang Baogang'),
      capital: isZh ? '人民币 50 万元' : String(extra.registered_capital ?? 'RMB 500,000'),
      defaultLanguage: defLang,
      supportedLanguages: Array.isArray(data.supported_languages) ? data.supported_languages : ['en'],
    }
  },
  ['judintech-tenant-v3'],
  { revalidate: 60 },
)

export const getCategories = unstable_cache(
  async (locale = 'en'): Promise<StorefrontCategory[]> => {
    const id = tenantId()
    const sb = getAdminSupabase()
    const { data, error } = await sb
      .from('product_categories')
      .select(
        'id, slug, name, name_en, name_i18n, description, description_en, description_i18n, icon, sort_order, is_active, extra_data',
      )
      .eq('tenant_id', id)
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
    if (error) throw new Error(`Failed to fetch categories: ${error.message}`)
    return (data ?? []).map((row) => {
      const extra = (row.extra_data ?? {}) as Record<string, unknown>
      return {
        id: row.id,
        slug: row.slug as CategorySlug,
        name: resolveLocalizedText(row.name_i18n as Record<string, unknown>, row.name_en || row.name, locale),
        description: resolveLocalizedText(
          row.description_i18n as Record<string, unknown>,
          row.description_en || row.description || '',
          locale,
        ),
        image: row.icon || '',
        materials: Array.isArray(extra.resins) ? extra.resins.map(String) : [],
        items: Array.isArray(extra.items) ? extra.items.map(String) : [],
        sortOrder: row.sort_order ?? 0,
      }
    })
  },
  ['judintech-categories-v2'],
  { revalidate: 60 },
)

function mapProductRow(row: Record<string, unknown>, locale: string): StorefrontProduct {
  const isZh = locale === 'zh'
  const extra = (row.extra_data ?? {}) as Record<string, unknown>
  const specsObj = (row.specs ?? {}) as Record<string, unknown>
  const specsRows =
    isZh && Array.isArray(extra.specs_rows_zh)
      ? (extra.specs_rows_zh as [string, string][])
      : Array.isArray(extra.specs_rows)
        ? (extra.specs_rows as [string, string][])
        : Object.entries(specsObj).map(([k, v]) => [k, String(v ?? '')] as [string, string])
  const specsMap = Object.fromEntries(specsRows)
  const rawGallery = Array.isArray(extra.gallery) ? extra.gallery.map(String) : []
  const primaryImage = String(row.image_url ?? '')
  const gallery = [...(primaryImage ? [primaryImage] : []), ...rawGallery.filter((u) => u && u !== primaryImage)]
  const description = resolveLocalizedText(
    row.description_i18n as Record<string, unknown>,
    String(row.description_en || row.description || ''),
    locale,
  )
  const overview = resolveLocalizedText(
    row.overview_i18n as Record<string, unknown>,
    String(row.overview_en || row.overview || description),
    locale,
  )

  return {
    id: String(row.id),
    slug: String(row.slug),
    productKey: String(extra.product_key ?? row.slug),
    name: resolveLocalizedText(
      row.name_i18n as Record<string, unknown>,
      String(row.name_en || row.name || ''),
      locale,
    ),
    model: String(row.model ?? ''),
    category: (row.category_slug || row.category || 'woodworking-machinery-parts') as CategorySlug,
    image: primaryImage,
    gallery,
    summary: description,
    description,
    overview,
    specs: specsRows,
    process:
      specsMap['加工工艺'] ||
      specsMap.Processes ||
      specsMap.process ||
      (isZh ? '数控车削、三轴铣削、精密磨削' : 'CNC turning, 3-axis milling, precision grinding'),
    materials:
      specsMap['常用材质'] ||
      specsMap.Materials ||
      specsMap.materials ||
      (isZh ? '碳钢、铸铁、铝合金' : 'Steel, cast iron, aluminum alloy'),
    features: resolveLocalizedList(row.features_i18n as Record<string, unknown>, row.features, locale),
    applications: resolveLocalizedList(
      row.applications_i18n as Record<string, unknown>,
      row.applications,
      locale,
    ),
    advantages: resolveLocalizedList(
      row.advantages_i18n as Record<string, unknown>,
      row.advantages,
      locale,
    ),
    sortOrder: Number(row.sort_order ?? 0),
  }
}

export const getProducts = unstable_cache(
  async (locale = 'en'): Promise<StorefrontProduct[]> => {
    const id = tenantId()
    const sb = getAdminSupabase()
    const { data, error } = await sb
      .from('products')
      .select(
        'id, slug, name, name_en, name_i18n, description, description_en, description_i18n, overview, overview_en, overview_i18n, model, category, category_slug, image_url, features, features_i18n, applications, applications_i18n, advantages, advantages_i18n, specs, sort_order, extra_data',
      )
      .eq('tenant_id', id)
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
    if (error) throw new Error(`Failed to fetch products: ${error.message}`)
    return (data ?? []).map((row) => mapProductRow(row as Record<string, unknown>, locale))
  },
  ['judintech-products-v2'],
  { revalidate: 60 },
)

export const getProductBySlug = unstable_cache(
  async (slug: string, locale = 'en'): Promise<StorefrontProduct | null> => {
    const id = tenantId()
    const sb = getAdminSupabase()
    const { data, error } = await sb
      .from('products')
      .select(
        'id, slug, name, name_en, name_i18n, description, description_en, description_i18n, overview, overview_en, overview_i18n, model, category, category_slug, image_url, features, features_i18n, applications, applications_i18n, advantages, advantages_i18n, specs, sort_order, extra_data',
      )
      .eq('tenant_id', id)
      .eq('slug', slug)
      .eq('is_active', true)
      .maybeSingle()
    if (error) throw new Error(`Failed to fetch product ${slug}: ${error.message}`)
    return data ? mapProductRow(data as Record<string, unknown>, locale) : null
  },
  ['judintech-product-detail-v2'],
  { revalidate: 60 },
)

export const getArticles = unstable_cache(
  async (locale = 'en'): Promise<StorefrontArticle[]> => {
    const id = tenantId()
    const sb = getAdminSupabase()
    const { data, error } = await sb
      .from('articles')
      .select(
        'id, slug, title, title_en, title_i18n, excerpt, excerpt_en, excerpt_i18n, content, content_en, content_i18n, featured_image, published_at, sort_order, seo_title, seo_description, is_published, archived_at',
      )
      .eq('tenant_id', id)
      .eq('is_published', true)
      .is('archived_at', null)
      .order('sort_order', { ascending: true })
      .order('published_at', { ascending: false, nullsFirst: false })
      .order('id', { ascending: true })
    if (error) throw new Error(`Failed to fetch articles: ${error.message}`)
    return (data ?? []).map((row) => ({
      id: row.id,
      slug: row.slug,
      title: resolveLocalizedText(
        row.title_i18n as Record<string, unknown>,
        row.title_en || row.title || '',
        locale,
      ),
      excerpt: resolveLocalizedText(
        row.excerpt_i18n as Record<string, unknown>,
        row.excerpt_en || row.excerpt || '',
        locale,
      ),
      content: resolveLocalizedText(
        row.content_i18n as Record<string, unknown>,
        row.content_en || row.content || '',
        locale,
      ),
      featuredImage: row.featured_image ?? null,
      publishedAt: row.published_at ?? null,
      sortOrder: row.sort_order ?? 0,
      seoTitle: row.seo_title ?? undefined,
      seoDescription: row.seo_description ?? undefined,
    }))
  },
  ['judintech-articles-v1'],
  { revalidate: 60 },
)

export const getArticleBySlug = unstable_cache(
  async (slug: string, locale = 'en'): Promise<StorefrontArticle | null> => {
    const id = tenantId()
    const sb = getAdminSupabase()
    const { data, error } = await sb
      .from('articles')
      .select(
        'id, slug, title, title_en, title_i18n, excerpt, excerpt_en, excerpt_i18n, content, content_en, content_i18n, featured_image, published_at, sort_order, seo_title, seo_description',
      )
      .eq('tenant_id', id)
      .eq('slug', slug)
      .eq('is_published', true)
      .is('archived_at', null)
      .maybeSingle()
    if (error) throw new Error(`Failed to fetch article ${slug}: ${error.message}`)
    if (!data) return null
    return {
      id: data.id,
      slug: data.slug,
      title: resolveLocalizedText(
        data.title_i18n as Record<string, unknown>,
        data.title_en || data.title || '',
        locale,
      ),
      excerpt: resolveLocalizedText(
        data.excerpt_i18n as Record<string, unknown>,
        data.excerpt_en || data.excerpt || '',
        locale,
      ),
      content: resolveLocalizedText(
        data.content_i18n as Record<string, unknown>,
        data.content_en || data.content || '',
        locale,
      ),
      featuredImage: data.featured_image ?? null,
      publishedAt: data.published_at ?? null,
      sortOrder: data.sort_order ?? 0,
      seoTitle: data.seo_title ?? undefined,
      seoDescription: data.seo_description ?? undefined,
    }
  },
  ['judintech-article-detail-v1'],
  { revalidate: 60 },
)
