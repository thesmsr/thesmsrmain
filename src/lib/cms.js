import { supabase } from "./supabase.js";
import { canonicalServices } from "../data.js";
import { mergeGallery, defaultAlbums } from "./gallery.js";

const deprecatedSlugs = new Set([
  "coaching_institute",
  "teachers_bureau",
  "faculty_development_programme",
  "faculty_development",
  "faculty-development",
  "career-counseling",
  "career-counselling",
  "career_counselling"
]);

const legacySeedTitles = new Set([
  "research journal",
  "book publication",
  "conference & workshop",
  "faculty development",
  "faculty development programme",
  "research guidance",
  "intelligence test",
  "merit scholarship",
  "mock test",
  "training & placement",
  "training and placement",
  "career counselling",
  "career counseling",
  "fdp, seminar, webinar & workshop"
]);

export function mergeServices(dbServices = []) {
  const dbMap = new Map();
  (dbServices || []).forEach(item => {
    if (item && item.slug) {
      dbMap.set(item.slug, item);
      // Map hyphenated or alternate career counseling slug to canonical career_counseling
      if ((item.slug === "career-counseling" || item.slug === "career-counselling" || item.slug === "career_counselling") && !dbMap.has("career_counseling")) {
        dbMap.set("career_counseling", { ...item, slug: "career_counseling" });
      }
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

  // Include only genuine extra non-deprecated, non-duplicate services created in Supabase
  const isDuplicateOrDeprecated = item => {
    if (!item || !item.slug) return true;
    const slugNorm = item.slug.trim().toLowerCase().replace(/-/g, "_");
    const titleNorm = (item.title || "").trim().toLowerCase();
    if (deprecatedSlugs.has(item.slug) || deprecatedSlugs.has(slugNorm)) return true;
    if (legacySeedTitles.has(titleNorm)) return true;
    return canonicalServices.some(c =>
      c.slug === item.slug ||
      c.slug === slugNorm ||
      c.title.trim().toLowerCase() === titleNorm
    );
  };

  const extraServices = (dbServices || []).filter(item => !isDuplicateOrDeprecated(item));

  return [...mergedCanonical, ...extraServices];
}

export function sanitizeText(str) {
  if (typeof str !== "string") return str;
  return str
    .replace(/knowledgereview08@gmail\.com/gi, "thesmsr18@gmail.com")
    .replace(/\+?91[\s-]?8017555556|8017555556/g, "+91 9674666666")
    .replace(/\b2008\b/g, "2018")
    .replace(/\bthe\s+knowledge\s+review\b/gi, "The SMSR")
    .replace(/\ba\s+knowledge\s+review\b/gi, "The SMSR")
    .replace(/knowledge\s+review/gi, match => match === match.toUpperCase() ? "THE SMSR" : "The SMSR")
    .replace(/\bthe\s+smsr\b/gi, "The SMSR")
    .replace(/\bSMSR\b/g, "The SMSR")
    .replace(/\b(the|a)\s+The\s+SMSR\b/gi, "The SMSR")
    .replace(/\b(the|a)\s+THE\s+SMSR\b/gi, "THE SMSR")
    .replace(/\bThe\s+The\s+SMSR\b/g, "The SMSR")
    .replace(/\bTHE\s+THE\s+SMSR\b/g, "THE SMSR");
}

export function deepSanitize(val) {
  if (typeof val === "string") return sanitizeText(val);
  if (Array.isArray(val)) return val.map(deepSanitize);
  if (val && typeof val === "object") {
    const res = {};
    for (const [k, v] of Object.entries(val)) {
      // Don't modify internal URLs or IDs
      if (k === "id" || k === "slug" || k === "key" || k === "section_key" || k === "user_id" || k === "image_url") {
        res[k] = v;
      } else {
        res[k] = deepSanitize(v);
      }
    }
    return res;
  }
  return val;
}

export async function loadCms() {
  if (!supabase) return { services: canonicalServices, gallery: defaultAlbums };

  // Proactively clean up deprecated legacy rows and refresh training_placement in background
  try {
    for (const slug of deprecatedSlugs) {
      supabase.from("services").delete().eq("slug", slug).then(() => {});
    }
    supabase.from("services").update({ title: "Internship, Training & Placement" }).eq("slug", "training_placement").then(() => {});
  } catch (_) {}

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
    services: deepSanitize(servicesData),
    gallery: galleryData,
    reviews: deepSanitize(reviews.data || []),
    pages: deepSanitize(pages.data || []),
    notifications: deepSanitize(notifications.data || []),
    pageSections: pageSections.error ? undefined : deepSanitize(pageSections.data || []),
    settings: settings.error ? undefined : deepSanitize(settings.data || [])
  };
}
