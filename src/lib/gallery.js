export function getAlbumImages(item) {
  if (!item) return [];

  // 1. If images is already an array of URLs
  if (Array.isArray(item.images) && item.images.length > 0) {
    return item.images.map(s => String(s).trim()).filter(Boolean);
  }

  // 2. If item is an array (e.g. [title, desc, image_url])
  const raw = item.image_url || (Array.isArray(item) ? item[2] : "");
  if (!raw) return [];

  // 3. If raw is JSON string
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map(s => String(s).trim()).filter(Boolean);
        }
      } catch {}
    }
    // 4. If raw contains multiple URLs separated by newlines
    if (trimmed.includes("\n")) {
      const list = trimmed.split(/[\n\r]+/).map(s => s.trim()).filter(Boolean);
      if (list.length > 0) return list;
    }
    return [trimmed];
  }

  return [];
}

export const defaultAlbums = [
  {
    id: "research-journal",
    title: "Research journal",
    description: "Ideas published and shared with a wider academic community.",
    image_url: "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=1200&q=80",
    images: [
      "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1532012164546-f432f2e3edd4?auto=format&fit=crop&w=1200&q=80"
    ],
    sort_order: 1
  },
  {
    id: "conferences-workshops",
    title: "Conferences & workshops",
    description: "Teachers, researchers and learners meeting to exchange knowledge.",
    image_url: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80",
    images: [
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80"
    ],
    sort_order: 2
  },
  {
    id: "learning-in-action",
    title: "Learning in action",
    description: "Practical guidance that turns curiosity into confident next steps.",
    image_url: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80",
    images: [
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&w=1200&q=80"
    ],
    sort_order: 3
  },
  {
    id: "student-support",
    title: "Student support",
    description: "Scholarships, coaching and resources that help learners keep moving forward.",
    image_url: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80",
    images: [
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1519452635265-7b1fbfd1e4e0?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1571260899304-425eee4c7efc?auto=format&fit=crop&w=1200&q=80"
    ],
    sort_order: 4
  },
  {
    id: "faculty-community",
    title: "Faculty community",
    description: "Educators and professionals sharing experience, research and opportunity.",
    image_url: "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=1200&q=80",
    images: [
      "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1531545514256-b1400bc00f31?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1558021212-51b6ecfa0db9?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1200&q=80"
    ],
    sort_order: 5
  },
  {
    id: "training-placement",
    title: "Training & placement",
    description: "Building practical skills and stronger pathways into professional life.",
    image_url: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80",
    images: [
      "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1200&q=80"
    ],
    sort_order: 6
  }
];

export function mergeGallery(dbGallery = []) {
  if (!Array.isArray(dbGallery) || dbGallery.length === 0) {
    return defaultAlbums;
  }

  // Merge each DB item
  return dbGallery.map((dbItem, index) => {
    const fallback = defaultAlbums[index] || defaultAlbums[0];
    const images = getAlbumImages(dbItem);
    const hasImages = images.length > 0;

    return {
      ...fallback,
      ...dbItem,
      title: dbItem.title || fallback.title,
      description: dbItem.description || fallback.description,
      image_url: hasImages ? images[0] : fallback.image_url,
      images: hasImages ? images : fallback.images,
      sort_order: dbItem.sort_order ?? fallback.sort_order ?? (index + 1)
    };
  });
}
