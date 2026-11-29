import { supabase } from "./supabase.js";
import { canonicalServices } from "../data.js";
import { mergeGallery, defaultAlbums } from "./gallery.js";

const deprecatedSlugs = new Set(["coaching_institute", "career-counseling", "teachers_bureau", "training_placement"]);

const legacySeedTitles = new Set([
  "research journal",
  "book publication",
  "conference & workshop",
  "faculty development",
  "research guidance",
  "intelligence test",
  "merit scholarship",
  "mock test"
]);

export function mergeServices(dbServices = []) {
  const dbMap = new Map();
  (dbServices || []).forEach(item => {
    if (item && item.slug) {
      dbMap.set(item.slug, item);
    }
  });

  // Map canonical services with DB overrides if present
  const mergedCanonical = canonicalServices.map(canonical => {
    const dbItem = dbMap.get(canonical.slug);
    if (!dbItem) return canonical;
    const isLegacySeedTitle = dbItem.title && legacySeedTitles.has(dbItem.title.trim().toLowerCase());
    return {
      ...canonical,
      ...dbItem,
      title: (!dbItem.title || isLegacySeedTitle) ? canonical.title : dbItem.title,
      summary: dbItem.summary || canonical.summary,
      sort_order: canonical.sort_order
    };
  });

  // Include any extra non-deprecated services created in Supabase
  const extraServices = (dbServices || []).filter(item =>
    item && item.slug && !deprecatedSlugs.has(item.slug) && !canonicalServices.some(c => c.slug === item.slug)
  );

  return [...mergedCanonical, ...extraServices];
}

export async function loadCms() {
  if (!supabase) return { services: canonicalServices, gallery: defaultAlbums };
  const [servicesRes, gallery, reviews, pages, notifications, pageSections, settings] = await Promise.all([
    supabase.from("services").select("*").order("sort_order"),
    supabase.from("gallery_items").select("*").order("sort_order"),
    supabase.from("reviews").select("*").order("sort_order"),
    supabase.from("site_content").select("*"),
    supabase.from("notifications").select("*").order("published_at", { ascending: false }),
    supabase.from("page_sections").select("*").order("sort_order"),
    supabase.from("site_settings").select("*")
  ]);

  const servicesData = mergeServices(servicesRes.data);
  const galleryData = mergeGallery(gallery.data);

  return {
    services: servicesData,
    gallery: galleryData,
    reviews: reviews.data || [],
    pages: pages.data || [],
    notifications: notifications.data || [],
    pageSections: pageSections.error ? undefined : pageSections.data || [],
    settings: settings.error ? undefined : settings.data || []
  };
}
