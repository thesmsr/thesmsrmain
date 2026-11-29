import React, { useState } from "react";
import AlbumModal from "./AlbumModal.jsx";
import { getAlbumImages, defaultAlbums, mergeGallery } from "../lib/gallery.js";

const h = React.createElement;

export default function GallerySection({ items, section }) {
  const [activeAlbum, setActiveAlbum] = useState(null);

  const albums = Array.isArray(items) && items.length > 0
    ? mergeGallery(items)
    : defaultAlbums;

  return h("section", { id: "gallery", className: "gallery-section" },
    h("div", { className: "wrap" },
      h("div", { className: "head" },
        h("p", { className: "eyebrow" }, section?.eyebrow || "Gallery"),
        h("h2", null, section?.title || "A record of learning in motion"),
        h("p", null, section?.body || "Explore the work, gatherings and people that make the SMSR community active.")
      ),
      h("div", { className: "gallery-grid" },
        albums.map((album, index) => {
          const images = getAlbumImages(album);
          const count = images.length;
          const cover = images[0] || album.image_url;

          return h("div", {
            key: album.id || album.title || index,
            className: `gallery-item gallery-item-${(index % 6) + 1}`,
            onClick: () => setActiveAlbum(album),
            role: "button",
            tabIndex: 0,
            "aria-label": `Open album: ${album.title}`,
            onKeyDown: (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setActiveAlbum(album);
              }
            },
            style: cover ? {
              backgroundImage: `linear-gradient(180deg, rgba(8,16,38,0.2) 0%, rgba(8,16,38,0.65) 50%, rgba(8,16,38,0.92) 100%), url("${cover}")`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat"
            } : undefined
          },
            h("div", { className: "gallery-card-top" },
              h("span", { className: "gallery-index" }, "0" + (index + 1)),
              count > 0 && h("span", { className: "gallery-count-pill" }, `📸 ${count} photo${count === 1 ? "" : "s"}`)
            ),
            h("div", { className: "gallery-card-bottom" },
              h("h3", null, album.title),
              album.description && h("p", null, album.description),
              h("span", { className: "more" }, "View gallery", h("span", { className: "arrow", style: { marginLeft: "6px" } }, "→"))
            )
          );
        })
      )
    ),
    activeAlbum && h(AlbumModal, {
      album: activeAlbum,
      onClose: () => setActiveAlbum(null)
    })
  );
}
