import {
  supabase,
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  SUPABASE_SQL_SCHEMA,
  isSupabaseConfigured,
  SUPABASE_CONFIG_ERROR
} from './supabase';
import {
  PERFUMES as SEED_PERFUMES,
  DEFAULT_COUPONS,
  DEFAULT_STORE_SETTINGS,
  DEFAULT_HOMEPAGE_CATEGORIES,
  DEFAULT_HERO_SPOTLIGHT
} from '../data/perfumes';

export const REQUIRED_TABLES = [
  'products',
  'categories',
  'orders',
  'profiles',
  'reviews',
  'store_settings',
  'coupons'
] as const;

export type TableName = (typeof REQUIRED_TABLES)[number];

export interface TableHealthStatus {
  table: TableName;
  existsInCloud: boolean;
  rowCount: number;
  mode: 'supabase_cloud' | 'error';
  message: string;
  errorMessage?: string;
}

export interface InitDatabaseResult {
  allCloudTablesReady: boolean;
  seededCount: number;
  catalogSeeded: boolean;
  tables: TableHealthStatus[];
  summaryMessage: string;
  errorMessage?: string;
  timestamp: string;
}

const INIT_STATE_STORAGE_KEY = 'al_azhar_db_init_state_v2';
const SUPABASE_STEP_TIMEOUT_MS = 7000;

async function withTimeout<T>(
  promise: PromiseLike<T>,
  ms: number,
  label: string
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      Promise.resolve(promise),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(new Error(`${label} timed out after ${Math.round(ms / 1000)}s`));
        }, ms);
      })
    ]);
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}

/**
 * Attempts to execute DDL SQL via common Supabase RPC helper functions or REST endpoints
 * if available on the project, gracefully falling back without throwing if restricted by PostgREST.
 */
async function attemptAutoCreateTablesViaRpcOrRest(): Promise<boolean> {
  const rpcCandidates = ['exec_sql', 'run_sql', 'execute_sql', 'pg_query'];

  for (const fnName of rpcCandidates) {
    try {
      const { error } = await withTimeout(
        supabase.rpc(fnName, {
          sql: SUPABASE_SQL_SCHEMA,
          query: SUPABASE_SQL_SCHEMA,
          sql_query: SUPABASE_SQL_SCHEMA
        }),
        4000,
        `RPC ${fnName}`
      );
      if (!error) {
        return true;
      }
    } catch {
      // Ignore and try next candidate
    }
  }

  try {
    const controller = new AbortController();
    const abortTimer = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`
      },
      body: JSON.stringify({ sql: SUPABASE_SQL_SCHEMA }),
      signal: controller.signal
    });
    clearTimeout(abortTimer);
    if (res.ok) {
      return true;
    }
  } catch {
    // Graceful no-op
  }

  return false;
}

/**
 * Safely probes a single Supabase table without throwing on 404 / PGRST205 / 42P01
 */
export async function checkSingleTableStatus(table: TableName): Promise<TableHealthStatus> {
  try {
    const { count, error } = await withTimeout(
      supabase.from(table).select('*', { count: 'exact', head: true }),
      SUPABASE_STEP_TIMEOUT_MS,
      `Table check (${table})`
    );

    if (error) {
      console.error(`[AL AZHAR] Table check error (${table}):`, error.message);
      return {
        table,
        existsInCloud: false,
        rowCount: 0,
        mode: 'error',
        message: `Cloud Error: ${error.message}`,
        errorMessage: error.message
      };
    }

    return {
      table,
      existsInCloud: true,
      rowCount: count ?? 0,
      mode: 'supabase_cloud',
      message: `Cloud Table Active (${count ?? 0} rows)`
    };
  } catch (err: any) {
    const msg = err?.message || 'Unable to reach Supabase';
    console.error(`[AL AZHAR] Table check exception (${table}):`, msg);
    return {
      table,
      existsInCloud: false,
      rowCount: 0,
      mode: 'error',
      message: `Cloud Error: ${msg}`,
      errorMessage: msg
    };
  }
}

/**
 * Checks whether the one-time catalog migration has already occurred in Supabase `store_settings`.
 * Supports:
 *  - `key = 'catalog_seeded'`, `value = true | 'true'` (primary key-value layout)
 *  - Legacy `catalog_seeded = true` boolean column on `store_settings`
 */
export async function checkCatalogSeededInSupabase(): Promise<{
  catalogSeeded: boolean;
  settingsRows: any[];
  error?: string;
}> {
  try {
    const { data, error } = await withTimeout(
      supabase.from('store_settings').select('*'),
      SUPABASE_STEP_TIMEOUT_MS,
      'Read store_settings'
    );
    if (error) {
      console.error('[AL AZHAR] store_settings check error:', error.message);
      return { catalogSeeded: false, settingsRows: [], error: error.message };
    }
    const rows = Array.isArray(data) ? data : [];
    const seeded = rows.some(
      (row: any) =>
        (row?.key === 'catalog_seeded' &&
          (row?.value === true || row?.value === 'true' || row?.value === 1)) ||
        row?.catalog_seeded === true ||
        row?.hero_spotlight?.catalog_seeded === true ||
        row?.hero_spotlight?._catalog_seeded === true
    );
    return { catalogSeeded: seeded, settingsRows: rows };
  } catch (err: any) {
    const msg = err?.message || 'Unable to read store_settings';
    console.error('[AL AZHAR] store_settings check exception:', msg);
    return {
      catalogSeeded: false,
      settingsRows: [],
      error: msg
    };
  }
}

/**
 * Persists `catalog_seeded = true` in Supabase `store_settings` so the hardcoded
 * catalog is NEVER re-seeded again, even if the admin deletes all products.
 */
export async function markCatalogSeededInSupabase(): Promise<void> {
  try {
    // 1. Primary Key-Value store_settings layout (`key`, `value`, `updated_at`)
    const { error: kvErr } = await supabase.from('store_settings').upsert(
      {
        key: 'catalog_seeded',
        value: true,
        updated_at: new Date().toISOString()
      },
      { onConflict: 'key' }
    );

    if (!kvErr) {
      return;
    }

    // 2. Fallback to legacy row-based `id: 1` layout if an older `store_settings` table exists
    const { error: colErr } = await supabase.from('store_settings').upsert(
      {
        id: 1,
        store_name: DEFAULT_STORE_SETTINGS.store_name,
        whatsapp_number: DEFAULT_STORE_SETTINGS.whatsapp_number,
        contact_email: DEFAULT_STORE_SETTINGS.contact_email,
        instagram_url: DEFAULT_STORE_SETTINGS.instagram_url,
        free_shipping_threshold: DEFAULT_STORE_SETTINGS.free_shipping_threshold,
        shipping_charge: DEFAULT_STORE_SETTINGS.shipping_charge,
        catalog_seeded: true
      } as any,
      { onConflict: 'id' } as any
    );

    if (colErr) {
      const { data: existingRow } = await supabase
        .from('store_settings')
        .select('*')
        .eq('id', 1)
        .maybeSingle();

      if (existingRow) {
        const currentHero =
          existingRow?.hero_spotlight && typeof existingRow.hero_spotlight === 'object'
            ? existingRow.hero_spotlight
            : {};

        await supabase
          .from('store_settings')
          .update({
            hero_spotlight: {
              ...currentHero,
              catalog_seeded: true,
              _catalog_seeded: true
            }
          } as any)
          .eq('id', 1);
      }
    }
  } catch {
    // Non-fatal fallback
  }
}

/**
 * One-time cloud migration & schema health check:
 * - Supabase is the ONLY source of truth for products, categories, settings, orders, profiles, reviews, and coupons.
 * - If `catalog_seeded` is false/missing in `store_settings` AND `products` table is empty (0 rows),
 *   uploads the initial 83+ perfumes & attars + categories once and sets `catalog_seeded = true` in `store_settings`.
 * - Once `catalog_seeded = true`, NEVER auto-reseeds even when `products` or `categories` have 0 rows.
 */
export async function initializeAndSeedDatabase(
  forceSeed = false
): Promise<InitDatabaseResult> {
  if (!isSupabaseConfigured) {
    return {
      allCloudTablesReady: false,
      seededCount: 0,
      catalogSeeded: false,
      tables: REQUIRED_TABLES.map((t) => ({
        table: t,
        existsInCloud: false,
        rowCount: 0,
        mode: 'error',
        message: SUPABASE_CONFIG_ERROR || 'Supabase is not configured.',
        errorMessage: SUPABASE_CONFIG_ERROR || 'Supabase is not configured.'
      })),
      errorMessage: SUPABASE_CONFIG_ERROR || 'Supabase environment variables are missing.',
      summaryMessage: SUPABASE_CONFIG_ERROR || 'Supabase environment variables are missing.',
      timestamp: new Date().toLocaleTimeString('en-IN')
    };
  }

  // Remove any legacy local product caches so deleted items never return from localStorage
  try {
    localStorage.removeItem('al_azhar_local_perfumes_v4');
    localStorage.removeItem('al_azhar_custom_products');
    localStorage.removeItem('al_azhar_deleted_product_ids_v1');
    localStorage.removeItem('al_azhar_homepage_curation_v1');
  } catch {
    // ignore
  }

  // 1. Check all required tables in parallel (with timeout)
  let statuses = await Promise.all(REQUIRED_TABLES.map((t) => checkSingleTableStatus(t)));
  const missingBySchema = statuses.some(
    (s) =>
      !s.existsInCloud &&
      /does not exist|PGRST205|42P01|404|could not find the table/i.test(s.errorMessage || '')
  );

  if (missingBySchema) {
    const createdViaRpc = await attemptAutoCreateTablesViaRpcOrRest();
    if (createdViaRpc) {
      statuses = await Promise.all(REQUIRED_TABLES.map((t) => checkSingleTableStatus(t)));
    }
  }

  let seededCount = 0;

  // 2. Ensure default store_settings (`global_settings` & `hero_spotlight`) exist if empty
  const settingsStatus = statuses.find((s) => s.table === 'store_settings');
  const seededCheck = settingsStatus?.existsInCloud
    ? await checkCatalogSeededInSupabase()
    : { catalogSeeded: false, settingsRows: [] };

  if (settingsStatus?.existsInCloud) {
    const rows = seededCheck.settingsRows || [];
    const hasGlobal = rows.some((r: any) => r?.key === 'global_settings' || r?.id === 1);
    const hasHero = rows.some(
      (r: any) =>
        r?.key === 'hero_spotlight' ||
        (r?.id === 1 && r?.hero_spotlight && r?.hero_spotlight?.headlineTitle)
    );

    try {
      if (!hasGlobal) {
        await supabase.from('store_settings').upsert(
          {
            key: 'global_settings',
            value: DEFAULT_STORE_SETTINGS,
            updated_at: new Date().toISOString()
          },
          { onConflict: 'key' }
        );
      }
      if (!hasHero) {
        await supabase.from('store_settings').upsert(
          {
            key: 'hero_spotlight',
            value: DEFAULT_HERO_SPOTLIGHT,
            updated_at: new Date().toISOString()
          },
          { onConflict: 'key' }
        );
      }
    } catch {
      // Ignore if legacy schema differs
    }
  }

  // 3. Seed default coupons once if table exists and is empty
  const couponsStatus = statuses.find((s) => s.table === 'coupons');
  if (couponsStatus?.existsInCloud && couponsStatus.rowCount === 0 && (!seededCheck.catalogSeeded || forceSeed)) {
    try {
      await supabase.from('coupons').upsert(
        DEFAULT_COUPONS.map((c) => ({
          id: c.id,
          code: c.code,
          discount_type: c.discount_type,
          discount_value: c.discount_value,
          min_order_value: c.min_order_value,
          max_discount: c.max_discount,
          is_active: c.is_active
        })),
        { onConflict: 'code' }
      );
    } catch {
      // ignore
    }
  }

  // 4. One-Time Seed for `categories` if empty and not yet seeded
  const categoriesStatus = statuses.find((s) => s.table === 'categories');
  if (
    categoriesStatus?.existsInCloud &&
    ((!seededCheck.catalogSeeded && categoriesStatus.rowCount === 0) || forceSeed)
  ) {
    try {
      await supabase.from('categories').upsert(
        DEFAULT_HOMEPAGE_CATEGORIES.map((cat) => ({
          id: cat.id,
          name: cat.name,
          image_url: cat.imageUrl || '',
          filter_type: 'url',
          filter_value: cat.targetUrl || '/shop',
          target_url: cat.targetUrl || '/shop',
          display_order: cat.displayOrder ?? 1,
          main_category_fallback: cat.mainCategoryFallback || 'Perfume',
          perfume_name_fallback: cat.perfumeNameFallback || cat.name,
          size_ml_fallback: cat.sizeMlFallback || 50
        })),
        { onConflict: 'id' }
      );
    } catch {
      // ignore
    }
  }

  // 4b. One-Time Seed for initial `reviews` if empty and not yet seeded
  const reviewsStatus = statuses.find((s) => s.table === 'reviews');
  if (
    reviewsStatus?.existsInCloud &&
    ((!seededCheck.catalogSeeded && reviewsStatus.rowCount === 0) || forceSeed)
  ) {
    try {
      const reviewerPool = [
        'Nawab Zafar Jung',
        'Arundhati Singhania',
        'Dr. Farhan Qureshi',
        'Zoya Merchant',
        'Vikramaditya Rathore',
        'Syed Murtaza Ali'
      ];
      const titlePool = [
        'Unmatched projection and royal sillage!',
        'True extrait concentration — lasts over 14 hours effortlessly',
        'Pure artisanal luxury in every drop',
        'Authentic Arabian richness with smooth sandalwood dry-down'
      ];
      const starterReviews = SEED_PERFUMES.map((perfume, idx) => {
        const isAttar = perfume.mainCategory === 'Attar';
        return {
          id: `rev-seed-${perfume.slug}-1`,
          product_id: perfume.id,
          product_slug: perfume.slug,
          product_name: perfume.name,
          reviewer_name: reviewerPool[idx % reviewerPool.length],
          rating: 5,
          title: titlePool[idx % titlePool.length],
          comment: isAttar
            ? `The purity of ${perfume.name} is extraordinary. Just a single swipe on the pulse points fills the room with warm ${perfume.keyNotes.slice(0, 2).join(' and ')} notes and lingers on fabric for days.`
            : `Ordered the 50ml flacon of ${perfume.name} and the oil concentration rivals niche houses costing five times as much. Settling into a regal ${perfume.subCategory} trail.`,
          size_purchased: isAttar ? '6ml' : '50ml',
          verified_buyer: true
        };
      });
      for (let i = 0; i < starterReviews.length; i += 50) {
        await supabase
          .from('reviews')
          .upsert(starterReviews.slice(i, i + 50), { onConflict: 'id' });
      }
    } catch {
      // ignore
    }
  }

  // 5. One-Time Cloud Migration Logic for `products`
  const productsStatus = statuses.find((s) => s.table === 'products');
  let catalogSeeded = seededCheck.catalogSeeded;
  let seedErrorMessage: string | undefined;

  if (productsStatus?.existsInCloud) {
    if (productsStatus.rowCount > 0 && !catalogSeeded && !forceSeed) {
      // Products already exist in Supabase — lock `catalog_seeded = true` so future deletions never re-seed
      await markCatalogSeededInSupabase();
      catalogSeeded = true;
    } else if ((!catalogSeeded && productsStatus.rowCount === 0) || forceSeed) {
      // Perform batch upload of SEED_PERFUMES into Supabase `products`
      const BATCH_SIZE = 25;
      let useCoreFallback = false;

      for (let i = 0; i < SEED_PERFUMES.length; i += BATCH_SIZE) {
        const batch = SEED_PERFUMES.slice(i, i + BATCH_SIZE);

        const buildRichRow = (perfume: (typeof SEED_PERFUMES)[number], idxOffset: number) => {
          const globalIdx = i + idxOffset;
          const mainCat = perfume.mainCategory === 'Attar' ? 'Attar' : 'Perfume';
          const subCat = perfume.subCategory || perfume.family;
          const encodedFam = mainCat === 'Attar' ? `Attar::${subCat}` : subCat;
          const primaryVar = perfume.variants[0] || { price: 999, originalPrice: 1399 };
          const showOnHome = Boolean(perfume.isBestseller || mainCat === 'Attar' || globalIdx < 12);
          const badge = perfume.isBestseller
            ? 'Bestseller'
            : perfume.isFeatured
            ? 'Royal Pick'
            : 'New Arrival';
          const topNotesStr = perfume.pyramid.top.map((n) => n.name).join(', ');
          const heartNotesStr = perfume.pyramid.heart.map((n) => n.name).join(', ');
          const baseNotesStr = perfume.pyramid.base.map((n) => n.name).join(', ');
          const anyInStock = perfume.variants.some((v) => v.inStock !== false && v.stockQuantity > 0);
          const metaEnvelope = {
            name: perfume.name,
            mainCategory: mainCat,
            subCategory: subCat,
            variants: perfume.variants,
            images: [],
            pyramid: perfume.pyramid,
            showOnHomepage: showOnHome,
            isPublished: true,
            isFeatured: perfume.isFeatured,
            isBestseller: perfume.isBestseller,
            homepageOrder: globalIdx + 1,
            homepageBadge: badge
          };

          return {
            id: perfume.id,
            name: perfume.name,
            title: perfume.name,
            slug: perfume.slug,
            subtitle: perfume.subtitle,
            arabic_title: perfume.arabicTitle,
            description: perfume.story,
            story: perfume.story,
            short_description: perfume.shortDescription,
            main_category: mainCat,
            sub_category: subCat,
            fragrance_family: encodedFam,
            gender: perfume.gender,
            price: primaryVar.price,
            mrp: primaryVar.originalPrice,
            original_price: primaryVar.originalPrice,
            variants: perfume.variants,
            images: [],
            image_url: '',
            top_notes: topNotesStr,
            heart_notes: heartNotesStr,
            base_notes: baseNotesStr,
            longevity: perfume.longevity,
            projection: perfume.sillage || 'Royal Trail',
            occasion: mainCat === 'Attar' ? 'Daily Sunnah & Ceremonial' : 'Evening & Royal Occasions',
            concentration: perfume.concentration,
            is_featured: perfume.isFeatured,
            is_bestseller: perfume.isBestseller,
            show_on_homepage: showOnHome,
            is_published: true,
            in_stock: anyInStock,
            homepage_order: globalIdx + 1,
            homepage_badge: badge,
            status: 'active',
            pyramid: perfume.pyramid,
            key_notes: perfume.keyNotes,
            metadata: metaEnvelope
          };
        };

        const buildCoreRow = (perfume: (typeof SEED_PERFUMES)[number], idxOffset: number) => {
          const globalIdx = i + idxOffset;
          const mainCat = perfume.mainCategory === 'Attar' ? 'Attar' : 'Perfume';
          const subCat = perfume.subCategory || perfume.family;
          const encodedFam = mainCat === 'Attar' ? `Attar::${subCat}` : subCat;
          const showOnHome = Boolean(perfume.isBestseller || mainCat === 'Attar' || globalIdx < 12);
          const badge = perfume.isBestseller
            ? 'Bestseller'
            : perfume.isFeatured
            ? 'Royal Pick'
            : 'New Arrival';
          const metaEnvelope = {
            name: perfume.name,
            mainCategory: mainCat,
            subCategory: subCat,
            variants: perfume.variants,
            images: [],
            pyramid: perfume.pyramid,
            showOnHomepage: showOnHome,
            isPublished: true,
            isFeatured: perfume.isFeatured,
            isBestseller: perfume.isBestseller,
            homepageOrder: globalIdx + 1,
            homepageBadge: badge
          };
          const packedDescription = `${perfume.story}\n<!--AL_AZHAR_META:${JSON.stringify(metaEnvelope)}-->`;
          return {
            title: perfume.name,
            slug: perfume.slug,
            description: packedDescription,
            fragrance_family: encodedFam,
            gender: perfume.gender,
            longevity: perfume.longevity,
            is_featured: perfume.isFeatured,
            is_bestseller: perfume.isBestseller,
            status: 'active'
          };
        };

        try {
          let payload = useCoreFallback
            ? batch.map((p, idx) => buildCoreRow(p, idx))
            : batch.map((p, idx) => buildRichRow(p, idx));

          let upsertRes = await supabase
            .from('products')
            .upsert(payload, { onConflict: useCoreFallback ? 'slug' : 'id' })
            .select('id, slug');

          if (
            upsertRes.error &&
            !useCoreFallback &&
            /column|schema cache|42703|PGRST204|invalid input syntax for type uuid/i.test(
              `${upsertRes.error.code || ''} ${upsertRes.error.message || ''}`
            )
          ) {
            useCoreFallback = true;
            payload = batch.map((p, idx) => buildCoreRow(p, idx));
            upsertRes = await supabase
              .from('products')
              .upsert(payload, { onConflict: 'slug' })
              .select('id, slug');
          }

          if (upsertRes.error && !seedErrorMessage) {
            seedErrorMessage = upsertRes.error.message;
          }

          if (!upsertRes.error && Array.isArray(upsertRes.data)) {
            seededCount += upsertRes.data.length;
          }
        } catch (err: any) {
          if (!seedErrorMessage) {
            seedErrorMessage = err?.message || 'Unable to seed products table';
          }
        }
      }

      if (seededCount > 0) {
        await markCatalogSeededInSupabase();
        catalogSeeded = true;
      }

      statuses = await Promise.all(REQUIRED_TABLES.map((t) => checkSingleTableStatus(t)));
    }
  }

  const publicStorefrontTables: ReadonlySet<TableName> = new Set([
    'products',
    'categories',
    'reviews',
    'store_settings',
    'coupons'
  ]);
  const missingTables = statuses.filter(
    (s) =>
      !s.existsInCloud &&
      (publicStorefrontTables.has(s.table) ||
        !/permission denied|42501|row-level security/i.test(s.errorMessage || ''))
  );
  const firstError = missingTables[0]?.errorMessage || seedErrorMessage;
  const allCloudTablesReady = missingTables.length === 0;
  const finalProductsCount = statuses.find((s) => s.table === 'products')?.rowCount ?? 0;
  const finalCategoriesCount = statuses.find((s) => s.table === 'categories')?.rowCount ?? 0;

  const result: InitDatabaseResult = {
    allCloudTablesReady,
    seededCount,
    catalogSeeded,
    tables: statuses,
    errorMessage: firstError,
    summaryMessage: allCloudTablesReady && !seedErrorMessage
      ? `Supabase Cloud Connected (${finalProductsCount} live products, ${finalCategoriesCount} categories synced).`
      : `Cloud Sync Error: ${firstError || `Missing tables: ${missingTables.map((t) => t.table).join(', ')}`}`,
    timestamp: new Date().toLocaleTimeString('en-IN')
  };

  try {
    localStorage.setItem(INIT_STATE_STORAGE_KEY, JSON.stringify(result));
  } catch {
    // ignore
  }

  return result;
}
