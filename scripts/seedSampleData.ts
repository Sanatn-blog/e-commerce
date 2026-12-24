/**
 * Adds sample categories, products, banners and a promo code for testing.
 * Images are copied to Cloudinary, each under 500 KB. Safe to run again:
 * anything that already exists is skipped.
 *
 *   npx tsx scripts/seedSampleData.ts           add
 *   npx tsx scripts/seedSampleData.ts --remove  remove only what this added
 */
import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import { deleteImage, uploadImage } from "@/lib/cloudinary";
import Carousel from "@/models/Carousel";
import Category from "@/models/Category";
import Product from "@/models/Product";
import PromoCode from "@/models/PromoCode";

const FOLDER = "sample";
const DAY = 24 * 60 * 60 * 1000;

const PHOTOS = {
  redGown: "1595777457583-95e059d581b8",
  whiteDress: "1515372039744-b8f02a3ae446",
  purpleGown: "1566174053879-31528523f8ae",
  poncho: "1434389677669-e08b4cac3105",
  jeans: "1541099649105-f69ad21f3246",
  whiteTee: "1521572163474-6864f9cf17ab",
  blackTee: "1583743814966-8936f5b7be1a",
  chinos: "1473966968600-fa801b869a1a",
  leatherJacket: "1551028719-00167b16eac5",
  bomber: "1591047139829-d91aecb6caea",
  shirts: "1602810318383-e386cc2a3ccf",
  hoodie: "1556821840-3a63f95609a7",
  kidsCardigan: "1519238263530-99bdd11df2ea",
  kidsTee: "1622290291468-a28f7a7dc6a8",
  redRunner: "1542291026-7eec264c27ff",
  brownSneaker: "1549298916-b41d501d3772",
  greyRunner: "1460353581641-37baddab0fa2",
  greenShoe: "1560343090-f0409e92791a",
  handbag: "1584917865442-de89df76afd3",
  wovenBag: "1590874103328-eac38a683ce7",
  backpack: "1553062407-98eeb64c6a62",
  watch: "1523275335684-37898b6baf30",
  sunglasses: "1572635196237-14b3f281503f",
  roundGlasses: "1511499767150-a48a237f0083",
  cap: "1588850561407-ed78c282e89b",
  shopper: "1483985988355-763728e1935b",
  rail: "1490481651871-ab68de25d43d",
  store: "1441986300917-64674bd600d8",
};
type Photo = keyof typeof PHOTOS;

const categories: [string, string, Photo][] = [
  ["Men", "men", "bomber"],
  ["Women", "women", "whiteDress"],
  ["Kids", "kids", "kidsCardigan"],
  ["Shoes", "shoes", "brownSneaker"],
  ["Accessories", "accessories", "handbag"],
  ["Sale", "sale", "shopper"],
];

interface SampleProduct {
  name: string;
  category: string;
  subcategory: string;
  photo: Photo;
  price: number;
  originalPrice?: number;
  stock?: number;
  ageInDays?: number;
  sizes?: string[];
  colors: string[];
  description: string;
}

const ADULT = ["S", "M", "L", "XL"];
const KIDS = ["2-3Y", "4-5Y", "6-7Y"];
const WAIST = ["28", "30", "32", "34"];
const FEET = ["6", "7", "8", "9", "10"];

const products: SampleProduct[] = [
  { name: "Flowing Red Gown", category: "women", subcategory: "Dresses", photo: "redGown", price: 2499, originalPrice: 3999, sizes: ADULT, colors: ["Red"], description: "Floor-length gown with a full, flowing skirt." },
  { name: "Off-Shoulder White Dress", category: "women", subcategory: "Dresses", photo: "whiteDress", price: 1299, originalPrice: 1999, sizes: ADULT, colors: ["White"], description: "Light off-shoulder dress for warm days." },
  { name: "Purple Evening Gown", category: "women", subcategory: "Dresses", photo: "purpleGown", price: 3499, sizes: ADULT, colors: ["Purple"], ageInDays: 60, description: "Fitted off-shoulder gown for evening occasions." },
  { name: "Fringed Knit Poncho", category: "women", subcategory: "Tops", photo: "poncho", price: 1199, sizes: ["Free Size"], colors: ["Cream"], description: "Open-knit poncho finished with a fringed hem." },
  { name: "Patchwork Denim Jeans", category: "women", subcategory: "Denim", photo: "jeans", price: 1499, originalPrice: 2499, sizes: WAIST, colors: ["Blue"], ageInDays: 45, description: "Relaxed jeans with patches and a distressed knee." },
  { name: "Classic White T-Shirt", category: "men", subcategory: "Shirts", photo: "whiteTee", price: 499, sizes: ADULT, colors: ["White"], description: "Plain crew-neck cotton t-shirt." },
  { name: "Black Printed T-Shirt", category: "men", subcategory: "Shirts", photo: "blackTee", price: 599, originalPrice: 899, sizes: ADULT, colors: ["Black"], description: "Black crew-neck t-shirt with a small chest print." },
  { name: "Casual Cotton Shirt", category: "men", subcategory: "Shirts", photo: "shirts", price: 1099, sizes: ADULT, colors: ["Grey", "Cream", "Maroon"], description: "Button-down cotton shirt in three colours." },
  { name: "Khaki Jogger Chinos", category: "men", subcategory: "Pants", photo: "chinos", price: 1299, originalPrice: 1799, sizes: WAIST, colors: ["Khaki"], ageInDays: 50, description: "Tapered chinos with a cuffed ankle." },
  { name: "Black Biker Jacket", category: "men", subcategory: "Outerwear", photo: "leatherJacket", price: 4999, originalPrice: 7999, stock: 4, sizes: ADULT, colors: ["Black"], description: "Biker-style jacket with zip details." },
  { name: "Rust Bomber Jacket", category: "men", subcategory: "Outerwear", photo: "bomber", price: 2299, stock: 0, sizes: ADULT, colors: ["Rust"], description: "Lightweight zip-up bomber jacket." },
  { name: "Grey Pullover Hoodie", category: "men", subcategory: "Outerwear", photo: "hoodie", price: 1399, sizes: ADULT, colors: ["Grey"], description: "Soft pullover hoodie for everyday wear." },
  { name: "Kids Button Cardigan", category: "kids", subcategory: "Outerwear", photo: "kidsCardigan", price: 899, originalPrice: 1299, sizes: KIDS, colors: ["Navy"], description: "Navy cardigan with contrast trim." },
  { name: "Kids White T-Shirt", category: "kids", subcategory: "Tops", photo: "kidsTee", price: 349, sizes: KIDS, colors: ["White"], description: "Soft plain t-shirt for kids." },
  { name: "Red Running Shoes", category: "shoes", subcategory: "Running", photo: "redRunner", price: 2999, originalPrice: 4499, sizes: FEET, colors: ["Red"], description: "Lightweight running shoes with a cushioned sole." },
  { name: "Grey Mesh Trainers", category: "shoes", subcategory: "Running", photo: "greyRunner", price: 2799, sizes: FEET, colors: ["Grey"], description: "Breathable mesh trainers for daily runs." },
  { name: "Tan Low-Top Sneakers", category: "shoes", subcategory: "Sneakers", photo: "brownSneaker", price: 2599, originalPrice: 3299, sizes: FEET, colors: ["Tan"], description: "Low-top sneakers with a white rubber sole." },
  { name: "Green Suede Shoes", category: "shoes", subcategory: "Formal", photo: "greenShoe", price: 1999, sizes: FEET, colors: ["Green"], ageInDays: 40, description: "Slip-on suede shoes with punched detailing." },
  { name: "Red Top-Handle Handbag", category: "accessories", subcategory: "Bags", photo: "handbag", price: 2199, originalPrice: 3499, colors: ["Red"], description: "Structured handbag with a top handle." },
  { name: "Woven Orange Handbag", category: "accessories", subcategory: "Bags", photo: "wovenBag", price: 1899, colors: ["Orange"], description: "Handbag with a woven body and flap closure." },
  { name: "Navy Everyday Backpack", category: "accessories", subcategory: "Bags", photo: "backpack", price: 1499, originalPrice: 1999, colors: ["Navy"], description: "Simple backpack with a front zip pocket." },
  { name: "Minimal White Watch", category: "accessories", subcategory: "Watches", photo: "watch", price: 2499, colors: ["White"], description: "Round-dial watch with a white strap." },
  { name: "Black Classic Sunglasses", category: "accessories", subcategory: "Eyewear", photo: "sunglasses", price: 799, originalPrice: 1299, colors: ["Black"], description: "Black square-frame sunglasses." },
  { name: "Round Metal Sunglasses", category: "accessories", subcategory: "Eyewear", photo: "roundGlasses", price: 899, colors: ["Gold"], description: "Round sunglasses with a thin metal frame." },
  { name: "White Trucker Cap", category: "accessories", subcategory: "Hats", photo: "cap", price: 399, colors: ["White"], description: "Mesh-back cap with a curved brim." },
];

const banners: [string, string, Photo, string][] = [
  ["Shop women's styles", "New dresses, tops and denim", "shopper", "/women"],
  ["New arrivals", "See what we just added", "rail", "/new-arrivals"],
  ["Shop men's styles", "Shirts, jackets and more", "store", "/men"],
];

const uploaded = new Map<string, { public_id: string; url: string }>();

async function photo(name: Photo, crop: string) {
  const key = `${name}-${crop}`;
  const done = uploaded.get(key);
  if (done) return done;

  const res = await fetch(
    `https://images.unsplash.com/photo-${PHOTOS[name]}?q=85&fm=jpg&fit=crop&${crop}`
  );
  if (!res.ok) throw new Error(`Could not download ${name}: ${res.status}`);

  const { public_id, url, bytes } = await uploadImage(
    Buffer.from(await res.arrayBuffer()),
    FOLDER,
    key.replace(/[^\w-]+/g, "-")
  );
  console.log(`  ${key}: ${Math.round(bytes / 1000)} KB`);
  uploaded.set(key, { public_id, url });
  return { public_id, url };
}

const CARD = "w=1000&h=1250";
const BANNER = "w=1920&h=810";

async function add() {
  for (const [index, [name, slug, image]] of categories.entries()) {
    if (await Category.exists({ slug })) continue;
    const { url } = await photo(image, CARD);
    await Category.create({ name, slug, image: url, order: index + 1 });
  }

  for (const { photo: image, ageInDays = 0, stock = 25, ...rest } of products) {
    if (await Product.exists({ name: rest.name })) continue;
    const createdAt = new Date(Date.now() - ageInDays * DAY);
    const discount = rest.originalPrice
      ? Math.round((1 - rest.price / rest.originalPrice) * 100)
      : undefined;
    await Product.create({
      ...rest,
      discount,
      stock,
      createdAt,
      images: [await photo(image, CARD)],
    });
  }

  for (const [index, [title, subtitle, image, link]] of banners.entries()) {
    if (await Carousel.exists({ title })) continue;
    const { url } = await photo(image, BANNER);
    await Carousel.create({ title, subtitle, image: url, link, order: index });
  }

  if (!(await PromoCode.exists({ code: "SAMPLE10" }))) {
    await PromoCode.create({
      code: "SAMPLE10",
      description: "Sample code: 10% off orders over ₹500",
      discountType: "percentage",
      discountValue: 10,
      minPurchaseAmount: 500,
      maxDiscountAmount: 500,
      startDate: new Date(Date.now() - DAY),
      endDate: new Date(Date.now() + 90 * DAY),
    });
  }
}

async function remove() {
  const inFolder = new RegExp(`/${FOLDER}/`);
  const [sampleProducts, sampleCategories, sampleBanners] = await Promise.all([
    Product.find({ "images.url": inFolder }).lean(),
    Category.find({ image: inFolder }).lean(),
    Carousel.find({ image: inFolder }).lean(),
  ]);

  const urls = [
    ...sampleProducts.flatMap((p) => p.images.map((image) => image.url)),
    ...sampleCategories.map((c) => c.image as string),
    ...sampleBanners.map((b) => b.image),
  ].filter((url) => inFolder.test(url));
  const publicIds = new Set(
    urls.map((url) => `${FOLDER}/${url.split("/").pop()!.split(".")[0]}`)
  );

  const ids = (docs: { _id: unknown }[]) => ({
    _id: { $in: docs.map((doc) => doc._id) },
  });
  await Product.deleteMany(ids(sampleProducts));
  await Category.deleteMany(ids(sampleCategories));
  await Carousel.deleteMany(ids(sampleBanners));
  await PromoCode.deleteOne({ code: "SAMPLE10" });
  for (const publicId of publicIds) await deleteImage(publicId);
}

async function main() {
  await connectDB();
  if (process.argv.includes("--remove")) await remove();
  else await add();

  console.log({
    categories: await Category.countDocuments(),
    products: await Product.countDocuments(),
    banners: await Carousel.countDocuments(),
    promoCodes: await PromoCode.countDocuments(),
  });
}

main()
  .catch((error) => {
    console.error("Sample data failed:", error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
