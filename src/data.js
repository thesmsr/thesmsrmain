export const SITE = "https://www.knowledgereview.org/";

export const canonicalServices = [
  {
    slug: "award",
    title: "Award",
    summary: "Recognising excellence in education, research and academic leadership.",
    sort_order: 1
  },
  {
    slug: "merit_scholarship",
    title: "Merit Scholarship",
    summary: "Support for talented students who can’t pay tuition fees.",
    sort_order: 2
  },
  {
    slug: "research-journal",
    title: "Research Journals",
    summary: "Publish original peer-reviewed research across scientific disciplines.",
    sort_order: 3
  },
  {
    slug: "book-publication",
    title: "Book Publication",
    summary: "Take a manuscript all the way to a published book with ISBN.",
    sort_order: 4
  },
  {
    slug: "conference_workshop",
    title: "Conferences",
    summary: "Host or attend academic conferences and meet global peers.",
    sort_order: 5
  },
  {
    slug: "faculty_development_programme",
    title: "Faculty Development Program",
    summary: "Practical programmes that strengthen pedagogy and research.",
    sort_order: 6
  },
  {
    slug: "seminar_webinar",
    title: "Seminar & Webinar",
    summary: "Interactive virtual and in-person sessions with leading experts.",
    sort_order: 7
  },
  {
    slug: "gatepass",
    title: "GATEpass",
    summary: "Gateway access to academic resources, exams and institutional opportunities.",
    sort_order: 8
  },
  {
    slug: "mock_test",
    title: "Mock Test",
    summary: "Practise under exam conditions before the real thing.",
    sort_order: 9
  },
  {
    slug: "intelligence_test",
    title: "Intelligence Test",
    summary: "A structured assessment of cognitive ability and learning style.",
    sort_order: 10
  },
  {
    slug: "research_guidance",
    title: "Research Guidance",
    summary: "One-to-one mentoring for your research project from start to finish.",
    sort_order: 11
  },
  {
    slug: "research_collaboration",
    title: "Research Collaboration",
    summary: "Cross-institutional partnerships and collaborative academic initiatives.",
    sort_order: 12
  },
  {
    slug: "donation",
    title: "Donation",
    summary: "Support underprivileged students and educational experiments with tax-exempt contributions (80G/12A).",
    sort_order: 13
  }
];

export const services = canonicalServices.map(s => [s.title, s.summary, s.slug + ".html"]);

export const people = [
  ["Dr. Ayan Shee", "Assistant Professor, Optometry, Eminent College of Management and Technology, Barasat", "Journal publication"],
  ["Soumen Santra", "Assistant Professor, MCA, Techno International New Town, Kolkata", "Book publication"],
  ["Dr. Bishnupada Das", "Secretary, Surendralal Das Teachers’ Training College, Howrah", "Workshop"],
  ["Dr. Paula Serdeira Azevedo", "Associate Professor, University of Algarve, Portugal", "Conference"],
  ["Jyoti Shaw", "Management Trainee, Tata Consultancy Services, Kolkata", "Training & placement"],
  ["Sushil Gupta", "Ex-Senior Vice President, Aditya Birla Group", "Career counselling"]
];
