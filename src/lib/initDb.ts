import { supabase, SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SQL_SCHEMA } from './supabase';
import {
  PERFUMES as SEED_PERFUMES,
  DEFAULT_COUPONS,
  DEFAULT_STORE_SETTINGS
} from '../data/perfumes';

export const REQUIRED_TABLES = [
  'profiles',
  'products',
  'product_variants',
  'product_notes',
  'product_images',
  'orders',
  'order_items',
  'coupons',
  'store_settings'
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

/**
 * Attempts to execute DDL SQL via common Supabase RPC helper functions or REST endpoints
 * if available on the project, gracefully falling back without throwing if restricted by PostgREST.
 */
async function attemptAutoCreateTablesViaRpcOrRest(): Promise<boolean> {
  const rpcCandidates = ['exec_sql', 'run_sql', 'execute_sql', 'pg_query'];

  for (const fnName of rpcCandidates) {
    try {
      const { error } = await supabase.rpc(fnName, {
        sql: SUPABASE_SQL_SCHEMA,
        query: SUPABASE_SQL_SCHEMA,
        sql_query: SUPABASE_SQL_SCHEMA
      });
      if (!error) {
        return true;
      }
    } catch {
      // Ignore and try next candidate
    }
  }

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`
      },
      body: JSON.stringify({ sql: SUPABASE_SQL_SCHEMA })
    });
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
    const { count, error } = await supabase
      .from(table)
      .select('*', { count: 'exact', head: true });

    if (error) {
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
 *  - `catalog_seeded = true` boolean column on `store_settings`
 *  - `hero_spotlight.catalog_seeded = true` JSON fallback if column hasn't been added yet
 *  - `key = 'catalog_seeded'`, `value = true | 'true'` if using a key-value store_settings layout
 */
export async function checkCatalogSeededInSupabase(): Promise<{
  catalogSeeded: boolean;
  settingsRows: any[];
  error?: string;
}> {
  try {
    const { data, error } = await supabase.from('store_settings').select('*');
    if (error) {
      return { catalogSeeded: false, settingsRows: [], error: error.message };
    }
    const rows = Array.isArray(data) ? data : [];
    const seeded = rows.some(
      (row: any) =>
        row?.catalog_seeded === true ||
        row?.hero_spotlight?.catalog_seeded === true ||
        row?.hero_spotlight?._catalog_seeded === true ||
        (row?.key === 'catalog_seeded' &&
          (row?.value === true || row?.value === 'true' || row?.value === 1))
    );
    return { catalogSeeded: seeded, settingsRows: rows };
  } catch (err: any) {
    return {
      catalogSeeded: false,
      settingsRows: [],
      error: err?.message || 'Unable to read store_settings'
    };
  }
}

/**
 * Persists `catalog_seeded = true` in Supabase `store_settings` so the hardcoded
 * catalog is NEVER re-seeded again, even if the admin deletes all products.
 */
export async function markCatalogSeededInSupabase(): Promise<void> {
  try {
    // 1. Try updating dedicated `catalog_seeded` column on row id = 1
    const { error: colErr } = await supabase
      .from('store_settings')
      .upsert(
        {
          id: 1,
          store_name: DEFAULT_STORE_SETTINGS.store_name,
          whatsapp_number: DEFAULT_STORE_SETTINGS.whatsapp_number,
          contact_email: DEFAULT_STORE_SETTINGS.contact_email,
          instagram_url: DEFAULT_STORE_SETTINGS.instagram_url,
          free_shipping_threshold: DEFAULT_STORE_SETTINGS.free_shipping_threshold,
          shipping_charge: DEFAULT_STORE_SETTINGS.shipping_charge,
          catalog_seeded: true
        },
        { onConflict: 'id' }
      );

    if (!colErr) {
      return;
    }

    // 2. If `catalog_seeded` column doesn't exist yet on live table, store flag inside `hero_spotlight` JSONB
    if (/column|schema cache|42703|PGRST204/i.test(`${colErr.code || ''} ${colErr.message || ''}`)) {
      const { data: existingRow } = await supabase
        .from('store_settings')
        .select('*')
        .eq('id', 1)
        .maybeSingle();

      const currentHero =
        existingRow?.hero_spotlight && typeof existingRow.hero_spotlight === 'object'
          ? existingRow.hero_spotlight
          : {};

      const { error: jsonErr } = await supabase
        .from('store_settings')
        .upsert(
          {
            id: 1,
            store_name: existingRow?.store_name || DEFAULT_STORE_SETTINGS.store_name,
            whatsapp_number: existingRow?.whatsapp_number || DEFAULT_STORE_SETTINGS.whatsapp_number,
            contact_email: existingRow?.contact_email || DEFAULT_STORE_SETTINGS.contact_email,
            instagram_url: existingRow?.instagram_url || DEFAULT_STORE_SETTINGS.instagram_url,
            free_shipping_threshold:
              existingRow?.free_shipping_threshold ?? DEFAULT_STORE_SETTINGS.free_shipping_threshold,
            shipping_charge:
              existingRow?.shipping_charge ?? DEFAULT_STORE_SETTINGS.shipping_charge,
            hero_spotlight: {
              ...currentHero,
              catalog_seeded: true,
              _catalog_seeded: true
            }
          },
          { onConflict: 'id' }
        );

      if (!jsonErr) return;

      // 3. Key-value store_settings fallback (`key`, `value`)
      await supabase
        .from('store_settings')
        .upsert({ key: 'catalog_seeded', value: true } as any, { onConflict: 'key' } as any);
    }
  } catch {
    // Non-fatal fallback
  }
}

/**
 * One-time cloud migration & schema health check:
 * - Supabase is the ONLY source of truth for products (never seeds into localStorage).
 * - If `catalog_seeded` is false/missing in `store_settings` AND `products` table is empty (0 rows),
 *   uploads the initial catalog once and sets `catalog_seeded = true` in `store_settings`.
 * - Once `catalog_seeded = true`, NEVER auto-reseeds even when `products` has 0 rows.
 */
export async function initializeAndSeedDatabase(
  forceSeed = false
): Promise<InitDatabaseResult> {
  // Remove any legacy local product caches so deleted items never return from localStorage
  try {
    localStorage.removeItem('al_azhar_local_perfumes_v4');
    localStorage.removeItem('al_azhar_custom_products');
    localStorage.removeItem('al_azhar_deleted_product_ids_v1');
    localStorage.removeItem('al_azhar_homepage_curation_v1');
  } catch {
    // ignore
  }

  // 1. Check all required tables in parallel
  let statuses = await Promise.all(REQUIRED_TABLES.map((t) => checkSingleTableStatus(t)));
  const anyMissing = statuses.some((s) => !s.existsInCloud);

  if (anyMissing) {
    const createdViaRpc = await attemptAutoCreateTablesViaRpcOrRest();
    if (createdViaRpc) {
      statuses = await Promise.all(REQUIRED_TABLES.map((t) => checkSingleTableStatus(t)));
    }
  }

  let seededCount = 0;

  // 2. Seed default store_settings if table exists and is empty
  const settingsStatus = statuses.find((s) => s.table === 'store_settings');
  if (settingsStatus?.existsInCloud && settingsStatus.rowCount === 0) {
    try {
      const { error: insErr } = await supabase.from('store_settings').upsert(
        {
          id: 1,
          store_name: DEFAULT_STORE_SETTINGS.store_name,
          whatsapp_number: DEFAULT_STORE_SETTINGS.whatsapp_number,
          contact_email: DEFAULT_STORE_SETTINGS.contact_email,
          instagram_url: DEFAULT_STORE_SETTINGS.instagram_url,
          free_shipping_threshold: DEFAULT_STORE_SETTINGS.free_shipping_threshold,
          shipping_charge: DEFAULT_STORE_SETTINGS.shipping_charge,
          catalog_seeded: false
        },
        { onConflict: 'id' }
      );
      if (insErr && /column|schema cache|42703|PGRST204/i.test(`${insErr.code || ''} ${insErr.message || ''}`)) {
        await supabase.from('store_settings').upsert(
          {
            id: 1,
            store_name: DEFAULT_STORE_SETTINGS.store_name,
            whatsapp_number: DEFAULT_STORE_SETTINGS.whatsapp_number,
            contact_email: DEFAULT_STORE_SETTINGS.contact_email,
            instagram_url: DEFAULT_STORE_SETTINGS.instagram_url,
            free_shipping_threshold: DEFAULT_STORE_SETTINGS.free_shipping_threshold,
            shipping_charge: DEFAULT_STORE_SETTINGS.shipping_charge
          },
          { onConflict: 'id' }
        );
      }
    } catch {
      // ignore
    }
  }

  // 3. Seed default coupons if table exists and is empty
  const couponsStatus = statuses.find((s) => s.table === 'coupons');
  if (couponsStatus?.existsInCloud && couponsStatus.rowCount === 0) {
    try {
      await supabase.from('coupons').upsert(
        DEFAULT_COUPONS.map((c) => ({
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

  // 4. One-Time Cloud Migration Logic for `products`
  const productsStatus = statuses.find((s) => s.table === 'products');
  const seededCheck = settingsStatus?.existsInCloud
    ? await checkCatalogSeededInSupabase()
    : { catalogSeeded: false, settingsRows: [] };
  let catalogSeeded = seededCheck.catalogSeeded;

  if (productsStatus?.existsInCloud) {
    if (productsStatus.rowCount > 0 && !catalogSeeded && !forceSeed) {
      // Products already exist in Supabase — lock `catalog_seeded = true` so future deletions never re-seed
      await markCatalogSeededInSupabase();
      catalogSeeded = true;
    } else if ((!catalogSeeded && productsStatus.rowCount === 0) || forceSeed) {
      // Perform one-time batch upload of SEED_PERFUMES into Supabase `products`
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
            title: perfume.name,
            name: perfume.name,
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
            longevity: perfume.longevity,
            concentration: perfume.concentration,
            price: primaryVar.price,
            original_price: primaryVar.originalPrice,
            is_featured: perfume.isFeatured,
            is_bestseller: perfume.isBestseller,
            is_published: true,
            show_on_homepage: showOnHome,
            homepage_order: globalIdx + 1,
            homepage_badge: badge,
            status: 'active',
            images: [],
            variants: perfume.variants,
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
            .upsert(payload, { onConflict: 'slug' })
            .select('id, slug');

          if (
            upsertRes.error &&
            !useCoreFallback &&
            /column|schema cache|42703|PGRST204/i.test(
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

          if (!upsertRes.error && Array.isArray(upsertRes.data)) {
            seededCount += upsertRes.data.length;

            // Sync normalized child tables in parallel batches
            const idBySlug = new Map<string, string>(
              upsertRes.data.map((r: any) => [String(r.slug), String(r.id)])
            );
            const dbIds = Array.from(idBySlug.values());

            if (dbIds.length > 0) {
              const variantInserts: any[] = [];
              const noteInserts: any[] = [];
              const imageInserts: any[] = [];

              for (const perfume of batch) {
                const dbId = idBySlug.get(perfume.slug);
                if (!dbId) continue;

                for (const v of perfume.variants) {
                  variantInserts.push({
                    product_id: dbId,
                    size_ml: v.sizeMl,
                    price: v.originalPrice,
                    sale_price: v.price,
                    stock_quantity: v.stockQuantity,
                    sku: v.sku
                  });
                }

                noteInserts.push({
                  product_id: dbId,
                  top_notes: perfume.pyramid.top.map((n) => n.name),
                  middle_notes: perfume.pyramid.heart.map((n) => n.name),
                  base_notes: perfume.pyramid.base.map((n) => n.name)
                });

                perfume.images.forEach((imgUrl, imgIdx) => {
                  imageInserts.push({
                    product_id: dbId,
                    image_url: imgUrl,
                    is_primary: imgIdx === 0,
                    display_order: imgIdx
                  });
                });
              }

              await Promise.allSettled([
                (async () => {
                  await supabase.from('product_variants').delete().in('product_id', dbIds);
                  if (variantInserts.length > 0) {
                    await supabase.from('product_variants').insert(variantInserts);
                  }
                })(),
                (async () => {
                  await supabase.from('product_notes').delete().in('product_id', dbIds);
                  if (noteInserts.length > 0) {
                    await supabase.from('product_notes').insert(noteInserts);
                  }
                })(),
                (async () => {
                  await supabase.from('product_images').delete().in('product_id', dbIds);
                  if (imageInserts.length > 0) {
                    await supabase.from('product_images').insert(imageInserts);
                  }
                })()
              ]);
            }
          }
        } catch {
          // Continue batch safely
        }
      }

      if (seededCount > 0) {
        await markCatalogSeededInSupabase();
        catalogSeeded = true;
      }

      statuses = await Promise.all(REQUIRED_TABLES.map((t) => checkSingleTableStatus(t)));
    }
  }

  const productsError = productsStatus?.errorMessage || settingsStatus?.errorMessage;
  const allCloudTablesReady = Boolean(productsStatus?.existsInCloud && settingsStatus?.existsInCloud);

  const result: InitDatabaseResult = {
    allCloudTablesReady,
    seededCount,
    catalogSeeded,
    tables: statuses,
    errorMessage: productsError,
    summaryMessage: allCloudTablesReady
      ? `Supabase Cloud Connected (${productsStatus?.rowCount ?? 0} live products in database).`
      : `Cloud Sync Error: ${productsError || 'Required Supabase tables are missing.'}`,
    timestamp: new Date().toLocaleTimeString('en-IN')
  };

  try {
    localStorage.setItem(INIT_STATE_STORAGE_KEY, JSON.stringify(result));
  } catch {
    // ignore
  }

  return result;
}
