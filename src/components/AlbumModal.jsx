import React, { useState, useEffect } from "react";
import { getAlbumImages } from "../lib/gallery.js";

const h = React.createElement;

export default function AlbumModal({ album, onClose }) {
  if (!album) return null;

  const images = getAlbumImages(album);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [viewMode, setViewMode] = useState("slideshow"); // "slideshow" | "grid"

  const count = images.length;
  const currentImage = images[currentIndex] || album.image_url;

  const nextPhoto = (e) => {
    if (e) e.stopPropagation();
    if (count > 0) setCurrentIndex((currentIndex + 1) % count);
  };

  const prevPhoto = (e) => {
    if (e) e.stopPropagation();
    if (count > 0) setCurrentIndex((currentIndex - 1 + count) % count);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") nextPhoto();
      else if (e.key === "ArrowLeft") prevPhoto();
    };
    window.addEventListener("keydown", handleKeyDown);
    // Lock scroll on background body
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [currentIndex, count]);

  return h("div", {
    className: "album-modal-backdrop",
    onClick: onClose,
    role: "dialog",
    "aria-modal": "true",
    "aria-label": album.title || "Album Gallery"
  },
    h("div", {
      className: "album-modal-container",
      onClick: e => e.stopPropagation()
    },
      // Header Bar
      h("div", { className: "album-modal-header" },
        h("div", { className: "album-modal-info" },
          h("div", { className: "album-modal-badge" }, `📸 Album • ${count} photo${count === 1 ? "" : "s"}`),
          h("h2", { className: "album-modal-title" }, album.title || "Gallery Album"),
          album.description && h("p", { className: "album-modal-desc" }, album.description)
        ),
        h("div", { className: "album-modal-controls" },
          count > 1 && h("button", {
            type: "button",
            className: "album-btn-toggle" + (viewMode === "grid" ? " active" : ""),
            onClick: () => setViewMode(v => v === "slideshow" ? "grid" : "slideshow"),
            title: viewMode === "slideshow" ? "View all photos as grid" : "Switch to slideshow"
          }, viewMode === "slideshow" ? "⊞ View Grid" : "🖼️ Slideshow"),
          h("button", {
            type: "button",
            className: "album-btn-close",
            onClick: onClose,
            "aria-label": "Close album"
          }, "✕")
        )
      ),

      // Body: Slideshow or Grid
      viewMode === "slideshow" ? (
        h("div", { className: "album-slideshow" },
          // Main Stage
          h("div", { className: "album-main-stage" },
            count > 1 && h("button", {
              type: "button",
              className: "album-nav-arrow prev",
              onClick: prevPhoto,
              "aria-label": "Previous photo"
            }, "‹"),
            h("div", { className: "album-image-wrapper" },
              currentImage ? h("img", {
                src: currentImage,
                alt: `${album.title} - Photo ${currentIndex + 1}`,
                className: "album-main-image"
              }) : h("div", { className: "album-no-image" }, "No image available")
            ),
            count > 1 && h("button", {
              type: "button",
              className: "album-nav-arrow next",
              onClick: nextPhoto,
              "aria-label": "Next photo"
            }, "›")
          ),

          // Bottom Bar & Thumbnails
          h("div", { className: "album-bottom-bar" },
            count > 1 && h("span", { className: "album-counter" }, `${currentIndex + 1} of ${count}`),
            count > 1 && h("div", { className: "album-thumbnails-row" },
              images.map((imgUrl, idx) => h("button", {
                key: idx,
                type: "button",
                className: "album-thumb-btn" + (idx === currentIndex ? " active" : ""),
                onClick: () => setCurrentIndex(idx)
              },
                h("img", { src: imgUrl, alt: `Thumb ${idx + 1}` })
              ))
            )
          )
        )
      ) : (
        // Grid View
        h("div", { className: "album-grid-view" },
          images.map((imgUrl, idx) => h("div", {
            key: idx,
            className: "album-grid-item" + (idx === currentIndex ? " selected" : ""),
            onClick: () => {
              setCurrentIndex(idx);
              setViewMode("slideshow");
            }
          },
            h("img", { src: imgUrl, alt: `${album.title} ${idx + 1}` }),
            h("span", { className: "album-grid-idx" }, idx + 1)
          ))
        )
      )
    )
  );
}
