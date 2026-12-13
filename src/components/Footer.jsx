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

  const renderSocialIcon = name => {
    const props = { viewBox: "0 0 24 24", width: 18, height: 18, style: { display: "block" } };
    if (name === "facebook") {
      return h("svg", { ...props, fill: "currentColor" },
        h("path", { d: "M15.12 5.32H17V2.14A26.11 26.11 0 0 0 14.26 2c-2.72 0-4.58 1.66-4.58 4.7v2.62H6.61v3.56h3.07V22h3.68v-9.12h3.06l.46-3.56h-3.52V7.05c0-1.05.28-1.73 1.76-1.73z" })
      );
    }
    if (name === "instagram") {
      return h("svg", { ...props, fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" },
        h("rect", { x: 2, y: 2, width: 20, height: 20, rx: 5, ry: 5 }),
        h("circle", { cx: 12, cy: 12, r: 4 }),
        h("circle", { cx: 17.5, cy: 6.5, r: 1, fill: "currentColor", stroke: "none" })
      );
    }
    if (name === "youtube") {
      return h("svg", { ...props, fill: "currentColor" },
        h("path", { d: "M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" })
      );
    }
    if (name === "linkedin") {
      return h("svg", { ...props, fill: "currentColor" },
        h("path", { d: "M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" })
      );
    }
    return h("svg", { ...props, fill: "currentColor" },
      h("path", { d: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" })
    );
  };

  return h("footer", { id: "contact" },
    h("div", { className: "wrap footer-grid" },
      // Column 1: Contact
      h("div", { className: "footer-contact" },
        h("h3", null, "Contact"),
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
              height: "112",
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
          h("a", { href: "#", target: "_blank", rel: "noopener noreferrer", "aria-label": "Facebook" }, renderSocialIcon("facebook")),
          h("a", { href: "#", target: "_blank", rel: "noopener noreferrer", "aria-label": "Instagram" }, renderSocialIcon("instagram")),
          h("a", { href: "#", target: "_blank", rel: "noopener noreferrer", "aria-label": "YouTube" }, renderSocialIcon("youtube")),
          h("a", { href: "#", target: "_blank", rel: "noopener noreferrer", "aria-label": "LinkedIn" }, renderSocialIcon("linkedin")),
          h("a", { href: "#", target: "_blank", rel: "noopener noreferrer", "aria-label": "Twitter" }, renderSocialIcon("twitter"))
        ),
        session?.user ? null : h("a", { href: "#/home", className: "back-to-top" }, "Back to top ↑")
      )
    )
  );
}
