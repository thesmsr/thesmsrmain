import React, { useState } from "react";

const h = React.createElement;

const upcomingSlugs = new Set([
  "award",
  "merit_scholarship",
  "research-journal",
  "seminar_webinar",
  "gatepass",
  "mock_test",
  "research_guidance",
  "research_collaboration",
  "upcoming_14",
  "upcoming_15",
  "upcoming_16",
  "career_counseling",
  "career-counseling",
  "teachers_association",
  "trading_academy",
  "training_placement"
]);

const upcomingDetails = {
  "award": {
    title: "Awards",
    tagline: "Recognising excellence in education, research and academic leadership.",
    desc: "THE SMSR Academic and Research Awards programme is launching soon. Nominations, categories, and eligibility criteria will be announced shortly."
  },
  "merit_scholarship": {
    title: "Merit Scholarship",
    tagline: "Support for talented students who cannot bear educational tuition fees.",
    desc: "Our scholarship portal and application guidelines are currently being prepared to support motivated, impecunious students across the country."
  },
  "research-journal": {
    title: "Research Journal",
    tagline: "Publish original peer-reviewed research across scientific disciplines.",
    desc: "Our peer-reviewed research journal platform is under development. Call for papers, editorial board announcements, and submission guidelines will be published soon."
  },
  "seminar_webinar": {
    title: "FDP, Seminar, Webinar & Workshop",
    tagline: "Interactive virtual and in-person sessions with leading experts.",
    desc: "Upcoming schedule for academic seminars, global webinars, faculty development programmes, and student symposiums will be updated shortly."
  },
  "gatepass": {
    title: "Mathematics Study Hub",
    tagline: "Gateway access to academic resources, exams and institutional opportunities.",
    desc: "The GATEpass academic assessment and resource access system is launching soon. Registration details will be available on this portal."
  },
  "mock_test": {
    title: "Mock Test",
    tagline: "Practise under exam conditions before the real thing.",
    desc: "An upgraded, comprehensive mock test series designed by our expert educators is coming soon to help students excel in examinations."
  },
  "research_guidance": {
    title: "Research Guidance",
    tagline: "Move your research project forward with structured guidance from idea to final presentation.",
    desc: "THE SMSR Research Guidance programme is launching soon. Dedicated faculty mentors, methodology consultation slots, and review pathways will be announced shortly."
  },
  "research_collaboration": {
    title: "Research Collaboration",
    tagline: "Fostering inter-institutional partnerships, joint research initiatives and interdisciplinary scholarship.",
    desc: "Our cross-institutional Research Collaboration network is launching soon. Institutional partnership frameworks, joint grant proposals, and collaborative exchange programmes will be available shortly."
  },
  "upcoming_14": {
    title: "Upcoming",
    tagline: "Exciting new educational initiative launching soon.",
    desc: "A new academic initiative is being prepared by THE SMSR. Application dates, eligibility criteria, and participation details will be announced shortly."
  },
  "upcoming_15": {
    title: "Upcoming",
    tagline: "Exciting new academic initiative launching soon.",
    desc: "Our next educational outreach initiative is launching soon. Program guidelines and registration access will be available on this portal."
  },
  "upcoming_16": {
    title: "Upcoming",
    tagline: "Exciting new research initiative launching soon.",
    desc: "An innovative research initiative curated by our distinguished academic council is coming soon. Stay tuned for dates and participation details."
  },
  "career_counseling": {
    title: "Career Counseling",
    tagline: "Personalised career counselling, stream selection and professional path planning.",
    desc: "Our structured career counseling programme connects learners with experienced academic mentors to identify core strengths and plan realistic, fulfilling career pathways."
  },
  "career-counseling": {
    title: "Career Counseling",
    tagline: "Personalised career counselling, stream selection and professional path planning.",
    desc: "Our structured career counseling programme connects learners with experienced academic mentors to identify core strengths and plan realistic, fulfilling career pathways."
  },
  "teachers_association": {
    title: "Teachers' Association",
    tagline: "Connecting educators, institutions and researchers in a dedicated professional network.",
    desc: "THE SMSR Teachers' Association brings together school, college, and university educators to foster pedagogical exchange, academic representation, and collaborative growth."
  },
  "trading_academy": {
    title: "Trading Academy",
    tagline: "Educational programmes on financial markets, analytical strategies and quantitative methods.",
    desc: "THE SMSR Trading Academy provides structured training in financial literacy, market mathematics, data-driven analysis, and risk management principles."
  },
  "training_placement": {
    title: "Internship, Training & Placement",
    tagline: "Industry-focused training, corporate internships and career placement assistance.",
    desc: "Comprehensive skills training, corporate internship connections, and dedicated placement support to empower students embarking on their professional journeys."
  }
};

const serviceDetails = {
  "book-publication": {
    title: "Book Publication",
    intro: "Welcome to our book publication services! Whether you're an academician looking to publish your research work in an edited book or searching for text book publication with your ready manuscript, we've got you covered with ISBN.",
    sections: [
      [
        "Textbook Publication",
        "Are you an educator or expert in your field with valuable insights to share? Publishing a textbook is an excellent way to disseminate your knowledge and contribute to the academic community. We offer comprehensive textbook publication services, including editing, formatting and distribution, to ensure that your textbook reaches its intended audience and makes a meaningful impact in classrooms worldwide."
      ],
      [
        "Edited Book Publication",
        "We help to publish your article in an edited book. From coordinating submissions to managing the editing process, we'll work closely with you to create a cohesive and compelling edited volume that showcases the breadth and depth of scholarship in your field."
      ],
      [
        "Author Book Publication",
        "Have you written all articles, novel, memoir or non-fiction book that you're ready to share with the world? Our author book publication services are designed to support writers at every stage of the publishing process. From manuscript evaluation and editing to cover design and marketing, we'll help you bring your book to life and connect with readers who are eager to discover your story."
      ]
    ],
    callout: "No matter what type of book you're looking to publish, we're here to support you every step of the way. Contact us today to learn more about our book publication services and start turning your vision into reality!"
  },
  "conference_workshop": {
    title: "Conferences & Workshops",
    intro: "We are thrilled to collaborate with various colleges and institutes to bring you a wide range of workshops and conferences designed to enhance your learning and professional development.\n\nOur collaborative efforts with these esteemed institutions allow us to offer you access to top-notch events featuring expert speakers, thought leaders and industry practitioners. Whether you're a student looking to expand your knowledge in a particular field or a professional seeking to stay abreast of the latest trends and advancements, we have something for everyone.",
    sections: [
      [
        "Workshops & Diverse Topics",
        "Our workshops & Conferences cover a diverse array of topics, including technology, business, healthcare, education and more. From hands-on training sessions to interactive discussions and panel sessions, our workshops are designed to provide you with practical skills and valuable insights that you can apply in your academic and professional endeavours."
      ],
      [
        "Academic & Industry Conferences",
        "In addition to workshops, we also host conferences that bring together leading minds from academia, industry, and government to discuss key issues and explore new ideas in various fields. Our conferences feature keynote presentations, paper presentations, poster sessions, networking opportunities and paper publications, allowing you to engage with fellow participants and experts in your field of interest."
      ],
      [
        "Enriching Learning Experiences",
        "Whether you're a student, educator, researcher, or industry professional, we invite you to explore our upcoming events and join us for an enriching learning experience. Be sure to check our website regularly for updates on upcoming workshops and conferences, and don't miss out on the opportunity to expand your knowledge and network with like-minded individuals. We look forward to seeing you at one of our events soon!"
      ]
    ],
    callout: "Institutes, Colleges and Universities are welcome to collaborate with us!"
  },
  "faculty_development_programme": {
    title: "Faculty Development Program",
    intro: "Welcome to our Faculty Development Programme! We're committed to supporting the growth and success of faculty members through a comprehensive professional development initiative designed to enhance their teaching, research and leadership skills.\n\nOur programme offers a range of training sessions tailored to meet the diverse needs and interests of faculty members at all stages of their careers. Whether you're a new faculty member looking to sharpen your teaching skills, an experienced professor seeking to expand your research portfolio, or an administrator aspiring to enhance your leadership abilities, we have something for you.",
    sections: [
      [
        "Teaching and Learning Strategies",
        "Learn innovative teaching methods, effective assessment techniques, and strategies for promoting student engagement and success in the classroom."
      ],
      [
        "Research and Scholarship",
        "Develop your research skills, explore funding opportunities, and stay up-to-date on the latest trends and developments in your field."
      ],
      [
        "Technology Integration",
        "Discover new tools and technologies to enhance your teaching and research, including learning management systems, digital content creation tools, and online collaboration platforms."
      ],
      [
        "Professional Growth and Leadership",
        "Hone your leadership skills, cultivate a growth mind set, and learn how to navigate the academic landscape effectively."
      ]
    ],
    callout: "Our programme is designed to be flexible and accessible, with both in-person and virtual offerings available to accommodate busy schedules and diverse learning preferences. We also encourage faculty members to take advantage of one-on-one mentoring and coaching opportunities to receive personalized guidance and support tailored to their specific needs and goals.\n\nBy participating in our Faculty Development Programme, you'll not only enhance your own professional development but also contribute to a vibrant and dynamic academic community dedicated to excellence in teaching, research, and service. Join us today and take your career to the next level!"
  },
  "research_guidance": {
    title: "Research Guidance",
    intro: "Move your research project forward with structured guidance from idea to final presentation.",
    sections: [
      ["Find direction", "Clarify your research question, scope, objectives and the most useful path through the available literature."],
      ["Build stronger work", "Receive practical support with planning, methodology, academic writing, analysis and presentation."],
      ["For learners and scholars", "The service is designed for students, researchers and faculty members who want a clearer, more disciplined research process."]
    ]
  },
  "research_collaboration": {
    title: "Research Collaboration",
    intro: "Fostering inter-institutional partnerships, joint research initiatives and interdisciplinary scholarship.",
    sections: [
      ["Cross-institutional partnerships", "Connecting researchers from universities, institutes and industry to tackle complex mathematical and scientific challenges."],
      ["Joint publications & grants", "Facilitating co-authored papers in peer-reviewed journals, collaborative grant applications and book projects."],
      ["Academic exchange network", "Enabling faculty and scholar exchange programmes, shared lab resources and joint conference hosting."]
    ]
  },
  "donation": {
    title: "Donation",
    intro: "“THE SMSR” is a non-profit Public Charitable Trust situated in Kolkata. Main aim of the organization is to help impecunious talents. Your little contribution can fortify their backbone and they can pursue their educational dreams without hindrance.",
    sections: [
      [
        "Tier 1: Up to Rs. 2000/-",
        "Accepted modes: cash / cheque / DD / online transfer."
      ],
      [
        "Tier 2: Above Rs. 2000/-",
        "Accepted modes: cheque / DD / online transfer."
      ],
      [
        "Tax Exemption (80G & 12A)",
        "Contributions made to THE SMSR are eligible for tax exemption under sections 80G and 12A of the Income Tax Act."
      ]
    ],
    callout: "Together we can make a difference. Contributions are eligible for tax deduction under Section 80G."
  }
};

const dmitFaqs = [
  {
    q: "1. Does Dermatoglyphics test help us?",
    lead: "Dermatoglyphics test helps us to know the child for the following measurements:",
    list: [
      "a. Brain functioning.",
      "b. Learning ability and their channel of learning such as visual, auditory etc.",
      "c. Inborn multiple intelligence."
    ],
    tail: "Sometimes we can't understand our child's true ability. This test helps us to know our child's inborn ability of various parameters of learning and interest which will help them to choose their career or in future study. If, we follow the same, successful rate or learning outcomes will be better."
  },
  {
    q: "2. How reliable Dermatoglyphics test?",
    lead: "Dermatoglyphics test is an exhaustive research outcome. It has been developed by scientists and research experts from worldwide renowned universities based on knowledge from the fields of Genetics, Embryology, Dermatoglyphics, Psychology and Neuroscience. This is the science of communication between Brain and Fingerprints. Our fingerprints are determined by our DNA and they have a direct co-relation to our brain's makeup. At the 13th week of an embryo in the womb, finger ridges which cannot be changed in one's lifetime begin to appear and get completed until the 24th week. This is in tandem with the embryo's brain development. There is a very high degree of accuracy on the outcome of the DMIT analysis based on this co-relation of the brain and fingerprints formation."
  },
  {
    q: "3. What is Intelligence Test?",
    lead: "Intelligence Test is a modern method of career counseling to choose the best fitted career of your children with the help of statistical & mathematical analysis."
  },
  {
    q: "4. What is the purpose of Intelligence Test?",
    lead: "By doing Intelligence Test you are able to aware your children's inborn talents by which he/she can minimize his/her labour to maximize his/her success."
  },
  {
    q: "5. What are the parameters known by Intelligence Test?",
    lead: "(i) Inborn Talents (ii) Multiple Intelligence (iii) Learning Style (iv) Personality Type (v) Stream Selection (sc/arts/comm) (vi) Extra Curriculum Activity"
  },
  {
    q: "6. What is our UNIK report?",
    lead: "Ur Neurological Impression Knowledge Report."
  },
  {
    q: "7. How does Dermatoglyphics different the IQ test?",
    lead: "IQ test is different from the Dermatoglyphics test because Dermatoglyphics test will analyze the data collected from Biometric capture. IQ mainly deals with logical and mathematical intelligence test. Sometimes IQ test may vary due to the different mood and emotion. But, Dermatoglyphics test is totally unique test for children as well as for any age group."
  },
  {
    q: "8. Is this test applicable for any age group?",
    lead: "Yes, this test is applicable for any age group from 5+ years. Logic behind this is Finger's ridge pattern and their count will be unique after 5 years of age group. This test is applicable for for any age group of people to know better about themselves."
  },
  {
    q: "9. Is my report good or bad?",
    lead: "This report is not a blood test report or even an IQ test report that it would be good or bad. This is an insight into your congenital abilities and hence it would help you to understand yourself better. If utilized correctly, the report helps you for long time."
  }
];

function renderChevron(isOpen, className) {
  return h("svg", {
    className: className + (isOpen ? " open" : ""),
    width: "18",
    height: "18",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2.5",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    style: {
      transition: "transform 0.25s ease",
      transform: isOpen ? "rotate(180deg)" : "rotate(0deg)"
    }
  },
    h("polyline", { points: "6 9 12 15 18 9" })
  );
}

function IntelligenceTestPage({ session }) {
  // DMIT dropdowns: mutual exclusion (only one open at a time)
  const [openDmitDropdown, setOpenDmitDropdown] = useState("multipleIntelligence");
  // FAQ accordion: mutual exclusion (only one open at a time)
  const [openFaq, setOpenFaq] = useState(0);

  const handleDmitHover = (key) => {
    setOpenDmitDropdown(key);
  };

  const handleDmitToggle = (key) => {
    setOpenDmitDropdown(prev => prev === key ? null : key);
  };

  const handleFaqToggle = (idx) => {
    setOpenFaq(prev => prev === idx ? null : idx);
  };

  const isMiOpen = openDmitDropdown === "multipleIntelligence";
  const isLsOpen = openDmitDropdown === "learningStyles";

  return h("div", { className: "page-view service-page" },
    // Page Intro with aligned broad typography
    h("div", { className: "page-intro wrap" },
      h("p", { className: "eyebrow" }, "THE SMSR Assessment Service"),
      h("h1", null, "Intelligence Test"),
      h("p", { className: "dmit-page-subtitle" },
        "Brain Fingerprinting Analysis (BFA) and Dermatoglyphics Multiple Intelligence Test (DMIT)"
      )
    ),

    h("section", { className: "page-section" },
      h("div", { className: "wrap dmit-container" },
        // 1. Scientific Foundation: Dual-Card Overview Layout
        h("div", { className: "dmit-overview-grid" },
          // Card 1: BFA
          h("div", { className: "dmit-overview-card" },
            h("span", { className: "dmit-overview-badge" }, "🧠 Brainwave Analysis"),
            h("h3", null, "Brain Fingerprinting Analysis (BFA)"),
            h("p", null, "Brain fingerprinting Analysis (BFA) detects hidden information stored in the brain by measuring brainwaves. When the brain processes information in specific ways, characteristic brainwave patterns can be detected through computer analysis of the brain responses."),
            h("p", null, "Brain fingerprinting Analysis provides an objective method to detect characteristics of human brain which will also reflect to the human nature. BFA could be done by Dermatoglyphics Multiple Intelligence Test (DMIT).")
          ),

          // Card 2: DMIT
          h("div", { className: "dmit-overview-card" },
            h("span", { className: "dmit-overview-badge" }, "🔬 Dermatoglyphic Science"),
            h("h3", null, "Dermatoglyphics Multiple Intelligence Test (DMIT)"),
            h("p", null, "DMIT is a set of evaluation systems developed by scientists and medical experts based on Genetics, Embryology, Dermatoglyphics, Neuroscience and Paediatrics Psychology through methods of observation, record, comparison and summarization in combination with clinical experience."),
            h("p", null, "Dr. Harold Cummins projected the word ‘Dermatoglyphics’ – the scientific study of skin ridge patterns found on the palms of human hands. Dr. Cummins achieved world recognition as the “Father of Dermatoglyphics”.")
          )
        ),

        // 2. Main Two-Column Orientation Grid (WHAT DMIT DO? on left, RESULT OF DMIT on right)
        h("div", { className: "dmit-main-grid" },
          // Left Column: 10 Evaluated Dimensions
          h("div", { className: "dmit-parameters-col" },
            h("div", { className: "dmit-col-head" },
              h("h2", { className: "dmit-subhead" }, "WHAT DMIT DO?"),
              h("p", { className: "dmit-col-desc" }, "10 core scientific dimensions evaluated through comprehensive dermatoglyphic analysis.")
            ),

            h("div", { className: "dmit-items-list" },
              // 1. DISC Assessment
              h("div", { className: "dmit-item-box" },
                h("div", { className: "dmit-item-static" },
                  h("span", { className: "dmit-item-arrow" }, "➤"),
                  "DISC ASSESSMENT BY SWOT ANALYSIS"
                )
              ),

              // 2. MULTIPLE INTELLIGENCE (Interactive Dropdown with hover & click)
              h("div", {
                className: "dmit-item-box has-dropdown" + (isMiOpen ? " active" : ""),
                onMouseEnter: () => handleDmitHover("multipleIntelligence")
              },
                h("button", {
                  type: "button",
                  className: "dmit-item-btn",
                  onClick: () => handleDmitToggle("multipleIntelligence"),
                  "aria-expanded": isMiOpen
                },
                  h("span", null,
                    h("span", { className: "dmit-item-arrow" }, "➤"),
                    "MULTIPLE INTELLIGENCE"
                  ),
                  renderChevron(isMiOpen, "dmit-chevron")
                ),
                isMiOpen && h("div", { className: "dmit-white-dropdown" },
                  h("ul", null,
                    h("li", null, "INTRAPERSONAL INTELLIGENCE"),
                    h("li", null, "INTERPERSONAL INTELLIGENCE"),
                    h("li", null, "LOGICAL/MATHEMATICAL INTELLIGENCE"),
                    h("li", null, "IMAGINATION INTELLIGENCE"),
                    h("li", null, "BODILY KINESTHETIC INTELLIGENCE",
                      h("ul", null,
                        h("li", null, "FINE MOTOR"),
                        h("li", null, "GROSS MOTOR")
                      )
                    ),
                    h("li", null, "LINGUISTIC/VERBAL INTELLIGENCE"),
                    h("li", null, "MUSICAL INTELLIGENCE"),
                    h("li", null, "NATURALIST/OBSERVATION INTELLIGENCE"),
                    h("li", null, "VISUAL/SPATIAL INTELLIGENCE")
                  )
                )
              ),

              // 3. TFRC
              h("div", { className: "dmit-item-box" },
                h("div", { className: "dmit-item-static" },
                  h("span", { className: "dmit-item-arrow" }, "➤"),
                  "TOTAL FINGER RIDGE COUNT (TFRC)"
                )
              ),

              // 4. Brain Dominance
              h("div", { className: "dmit-item-box" },
                h("div", { className: "dmit-item-static" },
                  h("span", { className: "dmit-item-arrow" }, "➤"),
                  "BRAIN DOMINANCE"
                )
              ),

              // 5. Judgement Ability
              h("div", { className: "dmit-item-box" },
                h("div", { className: "dmit-item-static" },
                  h("span", { className: "dmit-item-arrow" }, "➤"),
                  "JUDGEMENT ABILITY USING SENSES"
                )
              ),

              // 6. Thought Process
              h("div", { className: "dmit-item-box" },
                h("div", { className: "dmit-item-static" },
                  h("span", { className: "dmit-item-arrow" }, "➤"),
                  "THOUGHT PROCESS"
                )
              ),

              // 7. Leadership Style
              h("div", { className: "dmit-item-box" },
                h("div", { className: "dmit-item-static" },
                  h("span", { className: "dmit-item-arrow" }, "➤"),
                  "LEADERSHIP STYLE"
                )
              ),

              // 8. Quotients
              h("div", { className: "dmit-item-box" },
                h("div", { className: "dmit-item-static" },
                  h("span", { className: "dmit-item-arrow" }, "➤"),
                  "QUOTIENTS"
                )
              ),

              // 9. LEARNING STYLES (Interactive Dropdown with hover & click)
              h("div", {
                className: "dmit-item-box has-dropdown" + (isLsOpen ? " active" : ""),
                onMouseEnter: () => handleDmitHover("learningStyles")
              },
                h("button", {
                  type: "button",
                  className: "dmit-item-btn",
                  onClick: () => handleDmitToggle("learningStyles"),
                  "aria-expanded": isLsOpen
                },
                  h("span", null,
                    h("span", { className: "dmit-item-arrow" }, "➤"),
                    "LEARNING STYLES"
                  ),
                  renderChevron(isLsOpen, "dmit-chevron")
                ),
                isLsOpen && h("div", { className: "dmit-white-dropdown" },
                  h("ul", null,
                    h("li", null, "VISUAL LEARNER"),
                    h("li", null, "AUDITORY LEARNER"),
                    h("li", null, "KINESTHETIC LEARNER")
                  )
                )
              ),

              // 10. ATD Angle
              h("div", { className: "dmit-item-box" },
                h("div", { className: "dmit-item-static" },
                  h("span", { className: "dmit-item-arrow" }, "➤"),
                  "ATD (AXIAL TRIDUS RADII) ANGLE"
                )
              )
            )
          ),

          // Right Column: Result of DMIT & Practical Application
          h("div", { className: "dmit-results-col" },
            h("div", { className: "dmit-col-head" },
              h("h2", { className: "dmit-subhead" }, "RESULT OF DMIT"),
              h("p", { className: "dmit-col-desc" }, "Actionable guidance and clarity gained from the assessment.")
            ),

            h("div", { className: "dmit-results-stack" },
              h("div", { className: "dmit-result-card" },
                h("span", { className: "service-detail-number" }, "01"),
                h("h3", null, "Stream Selection"),
                h("p", null, "Accurate academic guidance aligning subjects with innate cognitive strengths (Science, Commerce, Arts).")
              ),
              h("div", { className: "dmit-result-card" },
                h("span", { className: "service-detail-number" }, "02"),
                h("h3", null, "Detailed Career Options"),
                h("p", null, "Personalized roadmaps for higher education and future professional pathways based on inborn talents.")
              ),
              h("div", { className: "dmit-result-card" },
                h("span", { className: "service-detail-number" }, "03"),
                h("h3", null, "Extra Curricular Activity"),
                h("p", null, "Discover natural talents in arts, sports, logic and leadership beyond academics.")
              ),
              h("div", { className: "dmit-unik-card" },
                h("span", { className: "dmit-unik-badge" }, "📋 UNIK Report"),
                h("h4", null, "Ur Neurological Impression Knowledge"),
                h("p", null, "Applicable for any age group from 5+ years. Understand congenital abilities to maximize success with focused effort."),
                h("a", { className: "btn sm", href: session?.user ? "#/dashboard" : "#/membership" }, "Schedule Assessment")
              )
            )
          )
        ),

        // 3. Frequently Asked Questions Section (9 questions, mutual exclusion toggle)
        h("div", { className: "dmit-faq-section" },
          h("h2", null, "Frequently Asked Questions"),
          h("p", { className: "faq-lead" }, "Find clarity on Brain Fingerprinting Analysis, testing methodology, and how DMIT empowers students and educators."),
          h("div", { className: "faq-accordion" },
            dmitFaqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return h("div", {
                className: "faq-item" + (isOpen ? " open" : ""),
                key: idx
              },
                h("button", {
                  type: "button",
                  className: "faq-header",
                  onClick: () => handleFaqToggle(idx),
                  "aria-expanded": isOpen
                },
                  h("span", null, faq.q),
                  renderChevron(isOpen, "faq-chevron")
                ),
                isOpen && h(React.Fragment, null,
                  h("div", { className: "faq-accent-bar" }),
                  h("div", { className: "faq-body" },
                    faq.lead && h("p", null, faq.lead),
                    faq.list && h("ul", { className: "faq-list" },
                      faq.list.map((item, liIdx) => h("li", { key: liIdx }, item))
                    ),
                    faq.tail && h("p", null, faq.tail)
                  )
                )
              );
            })
          )
        ),

        // 4. Inquire & Action CTA Card
        h("div", { className: "dmit-cta-card" },
          h("div", { className: "dmit-cta-info" },
            h("h3", null, "Ready to Unlock Your Inborn Potential?"),
            h("p", null, "Book a personalized Brain Fingerprinting Analysis & DMIT assessment with THE SMSR experts.")
          ),
          h("div", { className: "dmit-cta-actions" },
            h("a", { className: "btn", href: session?.user ? "#/dashboard" : "#/membership" }, "Inquire about Intelligence Test"),
            h("a", { className: "btn alt", href: "#/services" }, "Back to services")
          )
        )
      )
    )
  );
}

export default function ServicePage({ slug, content, sections, cmsAvailable, session }) {
  // 1. Intelligence Test Page
  if (slug === "intelligence_test") {
    return h(IntelligenceTestPage, { session });
  }

  // 2. Upcoming Service Pages
  if (upcomingSlugs.has(slug)) {
    const upInfo = upcomingDetails[slug] || { title: content?.title || "Upcoming Service", tagline: "Coming soon", desc: "This service will launch soon." };
    return h("div", { className: "page-view service-page" },
      h("div", { className: "page-intro wrap" },
        h("p", { className: "eyebrow" }, "THE SMSR Service • Coming Soon"),
        h("h1", null, upInfo.title),
        h("p", null, upInfo.tagline)
      ),
      h("section", { className: "page-section wrap" },
        h("div", { className: "upcoming-hero" },
          h("div", { className: "upcoming-badge" }, "🚀 UPCOMING"),
          h("h2", null, `${upInfo.title} is Coming Soon`),
          h("p", null, upInfo.desc),
          h("div", { style: { display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" } },
            h("a", { className: "btn", href: session?.user ? "#/dashboard" : "#/membership" }, "Express interest / Inquire"),
            h("a", { className: "btn alt", href: "#/services" }, "Back to services")
          )
        )
      ),
      h("div", { className: "service-page-actions wrap" },
        h("a", { className: "btn alt", href: "#/services" }, "← Back to all services")
      )
    );
  }

  // 3. Detailed Service Pages
  const fallback = serviceDetails[slug] || serviceDetails["book-publication"];
  const service = {
    title: content?.title || fallback?.title || "THE SMSR Service",
    intro: content?.summary || content?.body || fallback?.intro || "",
    sections: Array.isArray(sections) && sections.length
      ? sections.map(section => [section.title, section.body])
      : (fallback?.sections || []),
    callout: fallback?.callout
  };

  return h("div", { className: "page-view service-page" },
    h("div", { className: "page-intro wrap" },
      h("p", { className: "eyebrow" }, "THE SMSR Service"),
      h("h1", null, service.title),
      h("div", { style: { whiteSpace: "pre-line", color: "var(--muted)", marginTop: "12px", fontSize: "1.08rem", lineHeight: "1.7", maxWidth: "80ch" } }, service.intro)
    ),

    service.sections.length > 0 && h("section", { className: "page-section" },
      h("div", { className: "wrap service-detail-grid" },
        service.sections.map((section, index) => h("article", { className: "service-detail", key: section[0] + index },
          h("span", { className: "service-detail-number" }, "0" + (index + 1)),
          h("h2", null, section[0]),
          h("p", null, section[1])
        ))
      )
    ),

    service.callout && h("section", { className: "wrap" },
      h("div", { className: "service-callout-box" },
        h("p", { style: { margin: 0, whiteSpace: "pre-line" } }, service.callout)
      )
    ),

    h("div", { className: "service-page-actions wrap" },
      h("a", { className: "btn", href: session?.user ? "#/dashboard" : "#/membership" }, "Ask about this service"),
      h("a", { className: "btn alt", href: "#/services" }, "Back to services")
    )
  );
}
