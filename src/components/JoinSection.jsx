import React from "react";

const h = React.createElement;

export default function JoinSection({ sections, session }) {
  const hasCmsSections = Array.isArray(sections) && sections.length > 0;
  const intro = sections?.find(section => section.section_key === "join-intro");
  const cmsCards = hasCmsSections ? sections.filter(section => ["join-student", "join-faculty"].includes(section.section_key)) : [];
  const resolveRegistrationUrl = (card, defaultRole) => {
    let url = card.link_url || "";
    if (!url || url.includes("forms.gle") || url.includes("google.com/forms")) {
      return `#/membership?role=${defaultRole}&mode=register`;
    }
    return url;
  };

  let cards = (cmsCards.length > 0 ? cmsCards : [
    { section_key: "join-student", title: "Join as a student", body: "Find guidance, scholarships, coaching, mock tests and career support built around your next step.", link_label: "Student registration", link_url: "#/membership?role=Student&mode=register" },
    { section_key: "join-faculty", title: "Join as a faculty member", body: "Contribute your experience through research, teaching, workshops, mentoring and our academic network.", link_label: "Faculty registration", link_url: "#/membership?role=Faculty&mode=register" }
  ]).map(card => {
    const isStudent = card.section_key === "join-student" || (card.title && card.title.toLowerCase().includes("student")) || (card.link_label && card.link_label.toLowerCase().includes("student"));
    const isFaculty = card.section_key === "join-faculty" || (card.title && card.title.toLowerCase().includes("faculty")) || (card.link_label && card.link_label.toLowerCase().includes("faculty"));
    const role = isStudent ? "Student" : isFaculty ? "Faculty" : "Member";
    return {
      ...card,
      link_url: resolveRegistrationUrl(card, role)
    };
  });

  if (session?.user) {
    cards = cards.filter(card => !(card.link_url && (card.link_url.includes("membership") || card.link_url.includes("forms.gle"))));
    if (cards.length === 0) {
      cards = [{ title: "Your membership", body: "You are already signed in. Access your account to view your dashboard and registration status.", link_label: "Go to dashboard", link_url: "#/dashboard" }];
    }
  }

  const headEyebrow = intro?.eyebrow || "Join the trust";
  const headTitle = intro?.title || "Choose how you want to take part";
  const headBody = intro?.body || "Students, academic staff, graduates and supporters can all find a place in The SMSR community.";

  return h("section", { id: "join", className: "join-section" }, h("div", { className: "wrap" },
    h("div", { className: "head" },
      h("p", { className: "eyebrow" }, headEyebrow),
      h("h2", null, headTitle),
      h("p", null, headBody)
    ),
    h("div", { className: "join-grid" },
      cards.map((card, index) => h("article", { className: "join-card", key: card.section_key || index },
        h("span", { className: "join-number" }, "0" + (index + 1)),
        h("h3", null, card.title),
        h("p", null, card.body),
        card.link_url && h("a", {
          className: "btn alt primary",
          href: card.link_url,
          target: card.link_url.startsWith("http") ? "_blank" : undefined,
          rel: card.link_url.startsWith("http") ? "noopener noreferrer" : undefined
        }, card.link_label || "Learn more")
      ))
    )
  ));
}
