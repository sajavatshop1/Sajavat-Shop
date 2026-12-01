import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { createAdminClient } from '../utils/supabase/server';

async function seed() {
  const supabase = createAdminClient();
  if (!supabase) {
    console.error(
      'Missing SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY) in .env. Add your Supabase secret key to seed protected tables.'
    );
    process.exit(1);
  }

  const dataDir = path.resolve(process.cwd(), 'data');
  const read = (name: string) => JSON.parse(fs.readFileSync(path.join(dataDir, name), 'utf8'));

  // 1. Products
  const products = read('products.json');
  const productRows = products.map((p: any) => ({
    id: p.id,
    name: p.name,
    sku: p.sku,
    category: p.category,
    category_label: p.categoryLabel,
    price: p.price,
    original_price: p.originalPrice ?? null,
    material: p.material || '',
    craft_heritage: p.craftHeritage || '',
    weight: p.weight || '',
    dimensions: p.dimensions || '',
    stock: p.stock ?? 0,
    featured: Boolean(p.featured),
    bestseller: Boolean(p.bestseller),
    highlight_category: p.highlightCategory ?? null,
    rating: p.rating ?? 5.0,
    reviews_count: p.reviewsCount ?? 0,
    images: p.images || {},
    description: p.description || '',
    specifications: p.specifications || [],
    pairings: p.pairings || [],
    finishes: p.finishes || []
  }));
  const { error: prodErr } = await supabase.from('products').upsert(productRows, { onConflict: 'id' });
  if (prodErr) throw prodErr;
  console.log(`Seeded ${productRows.length} products.`);

  // 2. Journal Articles
  const journal = read('journal.json');
  const journalRows = journal.map((a: any) => ({
    id: a.id,
    title: a.title,
    subtitle: a.subtitle || '',
    slug: a.slug,
    category: a.category,
    category_label: a.categoryLabel,
    read_time: a.readTime || '5 min read',
    author: a.author,
    author_title: a.authorTitle || '',
    author_bio: a.authorBio || '',
    date_label: a.date || '',
    published_iso_date: a.publishedIsoDate || null,
    modified_iso_date: a.modifiedIsoDate || null,
    image: a.image || '',
    lead_excerpt: a.leadExcerpt || '',
    key_takeaways: a.keyTakeaways || [],
    content: a.content || [],
    tags: a.tags || [],
    featured_product_ids: a.featuredProductIds || [],
    faqs: a.faqs || []
  }));
  const { error: artErr } = await supabase.from('journal_articles').upsert(journalRows, { onConflict: 'id' });
  if (artErr) throw artErr;
  console.log(`Seeded ${journalRows.length} journal articles.`);

  // 3. Site Settings & SEO Config
  const settings = read('settings.json');
  const { error: setErr } = await supabase.from('site_settings').upsert({ id: 'default', data: settings }, { onConflict: 'id' });
  if (setErr) throw setErr;
  console.log('Seeded site_settings.');

  const seo = read('seo.json');
  const { error: seoErr } = await supabase.from('seo_config').upsert({ id: 'default', data: seo }, { onConflict: 'id' });
  if (seoErr) throw seoErr;
  console.log('Seeded seo_config.');
}

seed().catch((err) => {
  console.error('Supabase seed failed:', err);
  process.exit(1);
});
