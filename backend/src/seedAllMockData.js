import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Category from './models/Category.js';
import Store from './models/Store.js';
import Coupon from './models/Coupon.js';
import BlogPost from './models/BlogPost.js';
import User from './models/User.js';
import slugify from 'slugify';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

// Paths to data files
const CATEGORIES_PATH = path.join(__dirname, '../../frontend/src/data/categories.js');
const STORES_PATH = path.join(__dirname, '../../frontend/src/data/storePageData.js');
const BLOGS_PATH = path.join(__dirname, '../../frontend/src/data/blogPage.js');
const POSTS_PATH = path.join(__dirname, '../../frontend/src/data/posts.js');
const MAPPING_PATH = path.join(__dirname, '../cloudinary_mapping.json');
const CATEGORY_DETAILS_PATH = path.join(__dirname, '../../frontend/src/data/categoryDetailsData.js');

// Helper to evaluate static JS export files
function loadJSData(filePath) {
  if (!fs.existsSync(filePath)) {
    console.error(`File not found: ${filePath}`);
    return null;
  }
  let content = fs.readFileSync(filePath, 'utf8');
  // Strip out "export const variableName = "
  content = content.replace(/export\s+const\s+\w+\s*=\s*/, '');
  // Strip out trailing semicolon if any
  content = content.trim();
  if (content.endsWith(';')) {
    content = content.slice(0, -1);
  }
  try {
    return (new Function(`return (${content});`))();
  } catch (err) {
    console.error(`Failed to parse JS data from ${filePath}:`, err.message);
    return null;
  }
}

// Helper to resolve Cloudinary URLs from local image paths
function getCloudinaryUrl(localPath, mapping) {
  if (!localPath) return '';
  // Convert /images/stores/yeW4LBo.png -> stores/yeW4LBo.png
  let relPath = localPath.replace(/^\/?images\//, '');
  relPath = relPath.replace(/^\/?/, '');
  // Normalize windows/linux paths
  relPath = relPath.replace(/\\/g, '/');
  
  if (mapping[relPath]) {
    return mapping[relPath];
  }
  // Try case insensitive fallback
  const lowerRelPath = relPath.toLowerCase();
  for (const key of Object.keys(mapping)) {
    if (key.toLowerCase() === lowerRelPath) {
      return mapping[key];
    }
  }
  
  return localPath; // fallback to original path if not found in Cloudinary mapping
}

async function runSeeder() {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB.');

    // 1. Get or create Admin user
    let adminUser = await User.findOne({ role: 'admin' });
    if (!adminUser) {
      adminUser = await User.create({
        name: 'Admin',
        email: 'admin@couponreals.com',
        password: 'AdminPassword123!',
        role: 'admin',
        status: 'active'
      });
      console.log('Created default admin user.');
    } else {
      console.log('Found existing admin user:', adminUser.email);
    }

    // Load mappings
    let mapping = {};
    if (fs.existsSync(MAPPING_PATH)) {
      mapping = JSON.parse(fs.readFileSync(MAPPING_PATH, 'utf8'));
      console.log(`Loaded Cloudinary image mapping with ${Object.keys(mapping).length} entries.`);
    } else {
      console.warn('Warning: cloudinary_mapping.json not found! Using raw image URLs instead.');
    }

    // Clear existing data (except users)
    console.log('Clearing old categories, stores, coupons, and blog posts...');
    await Category.deleteMany({});
    await Store.deleteMany({});
    await Coupon.deleteMany({});
    await BlogPost.deleteMany({});
    console.log('Collections cleared.');

    // 2. Load Categories
    console.log('Loading categories...');
    const rawCategories = loadJSData(CATEGORIES_PATH) || [];
    console.log(`Parsed ${rawCategories.length} categories from mock data.`);

    const categoryMap = new Map(); // slug -> category Object ID
    
    for (const cat of rawCategories) {
      const dbCat = await Category.create({
        name: cat.name,
        slug: cat.slug,
        icon: cat.icon || 'mdi-tag-outline',
        type: 'both',
        status: 'active'
      });
      categoryMap.set(cat.slug, dbCat._id);
    }

    // Seed default sales events
    const defaultEvents = [
      { name: 'Christmas Sales', slug: 'christmas-sales', icon: 'mdi-gift-outline' },
      { name: 'Black Friday Sales', slug: 'black-friday-sales', icon: 'mdi-tag-outline' },
      { name: 'Halloween Sales', slug: 'halloween-sales', icon: 'mdi-ghost-outline' },
      { name: 'New Year\'s Eve Sale', slug: 'new-years-eve-sale', icon: 'mdi-glass-cocktail' },
      { name: 'Thanksgiving Sales', slug: 'thanksgiving-sales', icon: 'mdi-food-apple' },
      { name: 'Valentine\'s Day', slug: 'valentines-day', icon: 'mdi-heart-outline' },
      { name: 'Earth Day', slug: 'earth-day', icon: 'mdi-earth' }
    ];

    for (const evt of defaultEvents) {
      // Check if already exists from categories file
      if (categoryMap.has(evt.slug)) {
        await Category.updateOne({ slug: evt.slug }, { type: 'event', icon: evt.icon });
      } else {
        const dbCat = await Category.create({
          name: evt.name,
          slug: evt.slug,
          icon: evt.icon,
          type: 'event',
          status: 'active'
        });
        categoryMap.set(evt.slug, dbCat._id);
      }
    }
    console.log(`Seeded ${categoryMap.size} categories (including event categories).`);

    // 3. Load Store Page Data & Coupons
    console.log('Loading store data...');
    const rawStoreData = loadJSData(STORES_PATH) || {};
    const storeKeys = Object.keys(rawStoreData);
    console.log(`Parsed ${storeKeys.length} stores from mock data.`);

    const storeSlugMap = new Map(); // store slug -> store ID

    // Seed stores first
    for (const slug of storeKeys) {
      const storeData = rawStoreData[slug];
      const logoUrl = getCloudinaryUrl(storeData.logo, mapping);

      // Map categories
      const storeCategories = [];
      // If categories is not explicitly defined in rawStoreData, check if we can assign some default categories
      // Let's add default category based on store characteristics or others
      const defaultCat = categoryMap.get('others') || categoryMap.get('fashion-style') || Array.from(categoryMap.values())[0];
      if (defaultCat) {
        storeCategories.push(defaultCat);
      }

      const dbStore = await Store.create({
        name: storeData.name,
        slug: storeData.slug || slug,
        title: storeData.title || `${storeData.name} Coupons & Promo Codes`,
        logo: logoUrl,
        ratingValue: storeData.ratingValue || 5.0,
        ratingCount: storeData.ratingCount || 10,
        description: storeData.description || '',
        categories: storeCategories,
        howToApply: storeData.howToApply || [],
        faqs: storeData.faqs || [],
        isPopular: true,
        status: 'active'
      });

      storeSlugMap.set(dbStore.slug, dbStore._id);

      // Seed coupons for this store
      if (storeData.coupons && Array.isArray(storeData.coupons)) {
        for (const coup of storeData.coupons) {
          await Coupon.create({
            store: dbStore._id,
            title: coup.title,
            discount: coup.discount || '',
            helperText: coup.helperText || '',
            isCode: coup.isCode || false,
            code: coup.code || '',
            dealUrl: coup.url || '',
            verified: coup.verified || true,
            status: 'active'
          });
        }
      }
    }
    console.log(`Seeded ${storeSlugMap.size} stores with their coupons.`);

    // 3.1 Load Category Details (Stores & Descriptions)
    console.log('Loading category details stores...');
    const rawCategoryDetails = loadJSData(CATEGORY_DETAILS_PATH) || {};
    const categoryDetailsKeys = Object.keys(rawCategoryDetails);
    console.log(`Parsed ${categoryDetailsKeys.length} categories from category details.`);

    let additionalStoresCount = 0;
    let additionalCouponsCount = 0;

    for (const catSlug of categoryDetailsKeys) {
      const catData = rawCategoryDetails[catSlug];
      const categoryId = categoryMap.get(catSlug);
      if (!categoryId) {
        console.warn(`Warning: Category ${catSlug} not found in categoryMap!`);
        continue;
      }
      
      // Update category description if present
      if (catData.description) {
        await Category.findByIdAndUpdate(categoryId, { description: catData.description });
      }

      if (catData.stores && Array.isArray(catData.stores)) {
        console.log(`Seeding/linking ${catData.stores.length} stores for category ${catSlug}...`);
        for (const store of catData.stores) {
          const storeSlug = store.slug;
          const logoUrl = getCloudinaryUrl(store.logo, mapping);
          
          let dbStoreId = storeSlugMap.get(storeSlug);
          
          if (dbStoreId) {
            // Store already exists, link category
            await Store.findByIdAndUpdate(dbStoreId, {
              $addToSet: { categories: categoryId }
            });
          } else {
            // Store doesn't exist, create it
            const ratingValue = (4.0 + Math.random() * 0.9).toFixed(1);
            const ratingCount = Math.floor(10 + Math.random() * 140);
            
            const dbStore = await Store.create({
              name: store.name,
              slug: storeSlug,
              title: `${store.name} Coupons & Promo Codes`,
              logo: logoUrl,
              ratingValue: parseFloat(ratingValue),
              ratingCount: ratingCount,
              description: store.description || `Get the latest ${store.name} coupons, promo codes, and deals to save money on your next purchase.`,
              categories: [categoryId],
              howToApply: [
                "Find the coupon you want to use and click 'Show Code' or 'Get Deal'.",
                "Copy the promo code if one is shown, or simply wait for the discount to be automatically applied.",
                "Paste the code into the promo code field during checkout on the official store website.",
                "Enjoy your savings!"
              ],
              faqs: [
                {
                  question: `How do I use a coupon for ${store.name}?`,
                  answer: `To use a coupon for ${store.name}, copy the code and enter it in the coupon box during checkout on the store's website. If it is a deal, the discount will be applied automatically.`
                },
                {
                  question: `Does ${store.name} offer free shipping?`,
                  answer: `Many stores offer free shipping when you reach a minimum order value or during special sales events. Check our active coupons list for any free shipping deals.`
                }
              ],
              isPopular: Math.random() > 0.6,
              status: 'active'
            });
            
            storeSlugMap.set(storeSlug, dbStore._id);
            dbStoreId = dbStore._id;
            additionalStoresCount++;

            // Generate coupons
            let couponCount = 5;
            if (store.totalCoupons) {
              const match = store.totalCoupons.match(/(\d+)/);
              if (match) {
                couponCount = parseInt(match[1], 10);
              }
            }
            
            const couponTemplates = [
              { discount: '10% OFF', title: '10% Off Your Next Purchase' },
              { discount: '15% OFF', title: 'Save 15% on All Orders' },
              { discount: '20% OFF', title: 'Get 20% Off Storewide for New Customers' },
              { discount: 'Free Shipping', title: 'Free Shipping on All Domestic Orders' },
              { discount: '5% OFF', title: 'Extra 5% Off Sitewide (Limited Time)' },
              { discount: 'BOGO', title: 'Buy One Get One 50% Off (Selected Items)' },
              { discount: '$10 OFF', title: '$10 Off Orders Over $100' },
              { discount: '$25 OFF', title: 'Save $25 When You Spend $200 or More' },
              { discount: 'Sale', title: 'Shop the Clearance Sale & Save Up to 70%' },
              { discount: '15% OFF', title: 'Exclusive 15% Off Promo Code' }
            ];
            
            for (let i = 0; i < couponCount; i++) {
              const template = couponTemplates[i % couponTemplates.length];
              const isCode = i % 2 === 0;
              const code = isCode ? `SAVE${template.discount.replace(/[^0-9A-Z]/g, '')}${i+1}` : '';
              
              await Coupon.create({
                store: dbStoreId,
                title: template.title,
                discount: template.discount,
                helperText: `Use this coupon code to save at ${store.name}. Discount applies at checkout.`,
                isCode: isCode,
                code: code,
                dealUrl: 'https://pbee.me/k8GUDWT',
                verified: true,
                status: 'active'
              });
              additionalCouponsCount++;
            }
          }
        }
      }
    }
    console.log(`Seeded ${additionalStoresCount} new category-specific stores with ${additionalCouponsCount} coupons.`);

    // 4. Load Blog Posts
    console.log('Loading blog posts...');
    const rawBlogs = loadJSData(BLOGS_PATH) || [];
    const rawPostsList = loadJSData(POSTS_PATH) || [];
    console.log(`Parsed ${rawBlogs.length} blog posts.`);

    // Map title to category slug from post URLs
    const blogCategoryMapping = new Map();
    for (const post of rawPostsList) {
      if (post.url && post.title) {
        // Example URL: https://www.couponreals.com/blog/store-review/honest-xgody-review-...
        const match = post.url.match(/\/blog\/([^/]+)\//);
        if (match && match[1]) {
          blogCategoryMapping.set(post.title.toLowerCase().trim(), match[1]);
        }
      }
    }

    let seededBlogsCount = 0;
    for (const post of rawBlogs) {
      const thumbnailUrl = getCloudinaryUrl(post.image, mapping);
      
      // Determine category
      let catSlug = blogCategoryMapping.get(post.title.toLowerCase().trim());
      if (!catSlug) {
        catSlug = 'others';
      }

      // Ensure category exists or get ID
      let categoryId = categoryMap.get(catSlug);
      if (!categoryId) {
        // create category dynamically if not found
        const name = catSlug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
        const newCat = await Category.create({
          name: name,
          slug: catSlug,
          type: 'blog',
          status: 'active'
        });
        categoryMap.set(catSlug, newCat._id);
        categoryId = newCat._id;
      }

      await BlogPost.create({
        title: post.title,
        slug: post.slug || slugify(post.title, { lower: true, strict: true }),
        excerpt: post.excerpt || '',
        content: post.content || post.excerpt || '',
        thumbnail: thumbnailUrl,
        category: categoryId,
        status: 'published',
        author: adminUser._id,
        publishedAt: new Date(),
        seoTitle: post.title,
        seoDescription: post.excerpt || ''
      });
      seededBlogsCount++;
    }

    console.log(`Seeded ${seededBlogsCount} blog posts.`);
    console.log('\n🎉 Database seeding completed successfully with Cloudinary URLs!');
    process.exit(0);

  } catch (err) {
    console.error('❌ Error during seeding:', err);
    process.exit(1);
  }
}

runSeeder();
