import React from "react";

const h = React.createElement;

export default function Footer({ settings = [], session }) {
  const setting = (key, fallback) => settings.find(item => item.key === key)?.value || fallback;
  const explore = [
    ["Awards", "#/service/award"],
    ["Merit Scholarship", "#/service/merit_scholarship"],
    ["Membership", "#/membership"],
    ["Donation", "#/donate"]
  ];
  const policies = [
    ["Terms & conditions", "#/terms"],
    ["Privacy policy", "#/privacy"],
    ["Refund policy", "#/refund"]
  ];

  const address = setting("footer_address", "8/1/2 Dr. U.N. Brahmachari Street (Loudon Street), Kolkata 700017");
  const phone = setting("footer_phone", "+91 9674666666");
  const email = setting("footer_email", "thesmsr18@gmail.com");
  const encodedAddress = encodeURIComponent(address.replace(/\(Loudon Street\)/i, "").trim());
  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodedAddress}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
  const mapDirectionsUrl = "https://maps.app.goo.gl/9kfBPbc6bbkZS8L97";

  const socialIcons = {
    facebook: "M12 2.04c-5.52 0-10 4.48-10 10.02 0 4.99 3.66 9.17 8.44 9.9v-7.02H8.06V12.05H6.04v-2.47h2.02V8.87c0-2.54 1.58-3.9 3.87-3.9 1.09 0 2.16.07 2.43.15v2.12h3.04l-2.35 2.62H9.25v2.63h4.58v3.28h-4.58V24c6.78-.77 12-5.64 12-11.95z",
    instagram: "M12 0c-6.62 0-12 5.38-12 12s5.38 12 12 12 12-5.38 12-12S18.62 0 12 0zm0 2c-5.52 0-10 4.48-10 10s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z",
    youtube: "M23.498 6.247c-1.798-2.09-4.766-3.076-8.243-2.052C11.248 4.79 6.002 5.248 2.498 6.69c-2.682 1.113-3.79 3.352-2.956 6.194.793 2.695 4.005 4.742 7.952 5.082 3.116.266 6.32-.234 9.06-2.196 3.026-2.177 3.816-5.565 2.34-7.888-.46-.717-.92-1.435-1.396-2.145zM8.834 10.493l2.552 1.432v-5.68l-2.552 1.432z",
    linkedin: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.75v20.491C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.242V1.754C24 .774 23.2 0 22.222 0z",
    twitter: "M23.954 4.569c-.885.389-1.83.654-2.825.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.097-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.761 1.579 7.9-.458-1.126-.78-2.4-.78-3.79 0-.907.184-1.76.498-2.558-1.07-.19-2.107-.336-3.086-.336-2.589 0-4.803 1.94-4.803 4.137 0 .284.033.564.096.842-3.355-.55-6.623-1.72-8.566-3.413-.527 1.002-.176 2.144.538 2.866-.155-.044-.306-.078-.465-.078-.116 0-.228.014-.34.037 1.297 2.034 4.283 3.366 6.945 3.432-3.607 2.38-8.127 1.843-10.497-.554-.474 2.627.878 5.102 2.537c-2.676-.245-5.205-1.3-6.934-2.634 1.09 3.41 4.36 5.843 8.064 5.912-3.816 2.977-8.584 2.52-11.951-.478 4.019 1.646 8.786 2.618 13.826 2.326-.985-1.532-1.57-3.349-1.57-5.326 0-.918.128-1.838.338-2.745 2.403 2.418 5.794 3.998 9.635 3.998 11.578 0 17.923-9.894 17.923-18.494 0-.282-.006-.562-.014-.843.957-1.154 1.832-2.362 2.604-3.65z"
  };

  return h("footer", { id: "contact" },
    h("div", { className: "wrap footer-grid" },
      // Column 1: Contact
      h("div", { className: "footer-contact" },
        h("p", { className: "eyebrow" }, "Contact"),
        h("p", { className: "footer-contact-item" },
          h("a", { href: `tel:${phone.replace(/\s+/g, "")}` },
            h("span", { className: "footer-item-icon" }, "📞"),
            phone
          )
        ),
        h("p", { className: "footer-contact-item" },
          h("a", { href: `mailto:${email}` },
            h("span", { className: "footer-item-icon" }, "✉️"),
            email
          )
        ),
        h("p", { className: "footer-contact-item" },
          h("span", { className: "footer-item-icon" }, "📍"),
          address
        )
      ),

      // Column 2: Explore Links
      h("div", { className: "footer-col" },
        h("h3", null, "Explore"),
        h("ul", null,
          explore.map(link => h("li", { key: link[0] }, h("a", { href: link[1] }, link[0])))
        )
      ),

      // Column 3: Policies Links
      h("div", { className: "footer-col" },
        h("h3", null, "Policies"),
        h("ul", null,
          policies.map(link => h("li", { key: link[0] }, h("a", { href: link[1] }, link[0])))
        )
      ),

      // Column 4: Location Map Card
      h("div", { className: "footer-map-col" },
        h("h3", null, "Office Location"),
        h("div", { className: "footer-map-card" },
          h("div", { className: "footer-map-frame-wrap" },
            h("iframe", {
              title: "THE SMSR Head Office Map",
              src: mapEmbedUrl,
              width: "100%",
              height: "155",
              style: { border: 0 },
              allowFullScreen: false,
              loading: "lazy",
              referrerPolicy: "no-referrer-when-downgrade"
            })
          ),
          h("div", { className: "footer-map-info" },
            h("div", { className: "footer-map-loc" },
              h("span", null, "📍"),
              h("span", null, "Kolkata, WB")
            ),
            h("a", {
              className: "footer-map-btn",
              href: mapDirectionsUrl,
              target: "_blank",
              rel: "noopener noreferrer",
              "aria-label": "Open directions to THE SMSR in Google Maps"
            },
              "Get directions",
              h("span", { style: { fontSize: "1.05em", marginLeft: "2px" } }, "↗")
            )
          )
        )
      ),

      // Bottom Row: Copyright & Socials & Back to Top
      h("div", { className: "footer-bottom" },
        h("span", null, "Copyright © " + new Date().getFullYear() + " - All Rights Reserved - THE SOCIETY OF MATHEMATICAL SCIENCES AND RESEARCH"),
        h("div", { className: "footer-socials" },
          h("a", { href: "#", target: "_blank", rel: "noopener noreferrer", "aria-label": "Facebook" },
            h("svg", { viewBox: "0 0 24 24", width: 22, height: 22, fill: "currentColor", style: { display: "block" } },
              h("path", { d: socialIcons.facebook })
            )
          ),
          h("a", { href: "#", target: "_blank", rel: "noopener noreferrer", "aria-label": "Instagram" },
            h("svg", { viewBox: "0 0 24 24", width: 22, height: 22, fill: "currentColor", style: { display: "block" } },
              h("path", { d: socialIcons.instagram })
            )
          ),
          h("a", { href: "#", target: "_blank", rel: "noopener noreferrer", "aria-label": "YouTube" },
            h("svg", { viewBox: "0 0 24 24", width: 22, height: 22, fill: "currentColor", style: { display: "block" } },
              h("path", { d: socialIcons.youtube })
            )
          ),
          h("a", { href: "#", target: "_blank", rel: "noopener noreferrer", "aria-label": "LinkedIn" },
            h("svg", { viewBox: "0 0 24 24", width: 22, height: 22, fill: "currentColor", style: { display: "block" } },
              h("path", { d: socialIcons.linkedin })
            )
          ),
          h("a", { href: "#", target: "_blank", rel: "noopener noreferrer", "aria-label": "Twitter" },
            h("svg", { viewBox: "0 0 24 24", width: 22, height: 22, fill: "currentColor", style: { display: "block" } },
              h("path", { d: socialIcons.twitter })
            )
          ),
        ),
        session?.user ? null : h("a", { href: "#/home", className: "back-to-top" }, "Back to top ↑")
      )
    )
  );
}
