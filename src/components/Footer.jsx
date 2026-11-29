import React from "react";

const h = React.createElement;

export default function Footer({ settings = [], session }) {
  const setting = (key, fallback) => settings.find(item => item.key === key)?.value || fallback;
  const explore = [
    ["About THE SMSR", "#/about"],
    ["Gallery", "#/gallery"],
    ["Donation", "#/donate"],
    session?.user ? ["Dashboard", "#/dashboard"] : ["Membership", "#/membership"]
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
  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodedAddress}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  const mapDirectionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;

  return h("footer", { id: "contact" },
    h("div", { className: "wrap footer-grid" },
      // Column 1: Contact THE SMSR
      h("div", { className: "footer-contact" },
        h("p", { className: "eyebrow" }, setting("footer_eyebrow", "Contact THE SMSR")),
        h("h2", null, setting("footer_title", "Let’s build access to learning together.")),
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
              height: "170",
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

      // Bottom Row: Copyright & Back to Top
      h("div", { className: "footer-bottom" },
        h("span", null, setting("footer_copyright", "THE SMSR · Since 2018")),
        session?.user ? null : h("a", { href: "#/home", className: "back-to-top" }, "Back to top ↑")
      )
    )
  );
}
